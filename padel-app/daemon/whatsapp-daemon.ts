import makeWASocket, {
  DisconnectReason,
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
} from '@whiskeysockets/baileys'
import type { WASocket } from '@whiskeysockets/baileys'
import { Boom } from '@hapi/boom'
import * as qrcode from 'qrcode-terminal'
import { PrismaClient } from '../src/generated/prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import path from 'path'
import { parseGameFromMessage } from './message-parser'

const dbUrl = (process.env.DATABASE_URL ?? 'file:./dev.db').replace('file:', '')
const resolvedPath = path.isAbsolute(dbUrl) ? dbUrl : path.resolve(process.cwd(), dbUrl)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const prisma = new (PrismaClient as any)({ adapter: new PrismaBetterSqlite3({ url: resolvedPath }) })
const AUTH_DIR = './baileys-auth'

async function connectToWhatsApp(): Promise<void> {
  const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR)
  const { version } = await fetchLatestBaileysVersion()

  const sock: WASocket = makeWASocket({
    version,
    auth: state,
    printQRInTerminal: false,
  })

  sock.ev.on('creds.update', saveCreds)

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update

    if (qr) {
      console.log('\n📱 Scan this QR code with WhatsApp on your phone:\n')
      qrcode.generate(qr, { small: true })
    }

    if (connection === 'close') {
      const statusCode = (lastDisconnect?.error as Boom)?.output?.statusCode
      const shouldReconnect = statusCode !== DisconnectReason.loggedOut

      console.log(`[WhatsApp] Connection closed (${statusCode}). Reconnect: ${shouldReconnect}`)

      if (shouldReconnect) {
        setTimeout(() => connectToWhatsApp(), 3000)
      } else {
        console.log('[WhatsApp] Logged out. Delete baileys-auth/ and restart to re-authenticate.')
        process.exit(1)
      }
    } else if (connection === 'open') {
      console.log('[WhatsApp] Connected ✅')
      await updateHeartbeat()
    }
  })

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return

    for (const msg of messages) {
      if (!msg.message || msg.key.fromMe) continue

      const jid = msg.key.remoteJid
      if (!jid?.endsWith('@g.us')) continue

      // Ensure group record exists
      await ensureGroup(sock, jid)

      const group = await prisma.whatsAppGroup.findUnique({ where: { id: jid } })
      if (!group?.isTracked) continue

      const text =
        msg.message.conversation ??
        msg.message.extendedTextMessage?.text ??
        ''

      if (!text.trim()) continue

      const parsed = parseGameFromMessage(text)
      if (!parsed.isGame) continue

      try {
        await prisma.game.upsert({
          where: { messageId: msg.key.id! },
          update: {},
          create: {
            groupId: jid,
            messageId: msg.key.id!,
            rawMessage: text,
            parsedDate: parsed.date ?? null,
            parsedVenue: parsed.venue ?? null,
            parsedMaxPlayers: parsed.maxPlayers ?? null,
          },
        })
        console.log(`[WhatsApp] Game detected in ${group.name}: "${text.slice(0, 60)}..."`)
      } catch (err) {
        console.error('[WhatsApp] Failed to save game:', err)
      }
    }
  })

  // Poll for unsent RSVPs every 5 seconds
  setInterval(async () => {
    await flushPendingRsvps(sock)
  }, 5000)

  // Update heartbeat every 60 seconds
  setInterval(async () => {
    await updateHeartbeat()
  }, 60000)
}

async function ensureGroup(sock: WASocket, jid: string): Promise<void> {
  const existing = await prisma.whatsAppGroup.findUnique({ where: { id: jid } })
  if (existing) return

  let name = jid
  try {
    const metadata = await sock.groupMetadata(jid)
    name = metadata.subject
  } catch {
    // ignore
  }

  await prisma.whatsAppGroup.upsert({
    where: { id: jid },
    update: { name },
    create: { id: jid, name, isTracked: false },
  })
  console.log(`[WhatsApp] Discovered new group: "${name}"`)
}

async function flushPendingRsvps(sock: WASocket): Promise<void> {
  const pending = await prisma.gameRsvp.findMany({
    where: { replySent: false },
    include: { game: { select: { groupId: true } } },
  })

  for (const rsvp of pending) {
    const text = rsvp.replyText ?? (rsvp.response === 'YES' ? '✅ Count me in!' : '❌ Can\'t make it this time!')
    try {
      await sock.sendMessage(rsvp.game.groupId, { text })
      await prisma.gameRsvp.update({
        where: { id: rsvp.id },
        data: { replySent: true },
      })
      console.log(`[WhatsApp] RSVP sent (${rsvp.response}): "${text}"`)
    } catch (err) {
      console.error('[WhatsApp] Failed to send RSVP:', err)
    }
  }
}

async function updateHeartbeat(): Promise<void> {
  await prisma.whatsAppSession.upsert({
    where: { id: 'singleton' },
    update: { updatedAt: new Date() },
    create: { id: 'singleton', sessionData: '{}' },
  })
}

connectToWhatsApp().catch((err) => {
  console.error('[WhatsApp] Fatal error:', err)
  process.exit(1)
})

process.on('SIGINT', async () => {
  console.log('\n[WhatsApp] Shutting down...')
  await prisma.$disconnect()
  process.exit(0)
})
