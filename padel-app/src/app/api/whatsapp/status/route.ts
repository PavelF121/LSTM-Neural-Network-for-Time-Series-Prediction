import { db } from '@/lib/db'

export async function GET() {
  try {
    const session = await db.whatsAppSession.findFirst({
      orderBy: { updatedAt: 'desc' },
    })

    if (!session) {
      return Response.json({ connected: false, lastSeen: null })
    }

    // Consider connected if heartbeat within last 2 minutes
    const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000)
    const connected = session.updatedAt > twoMinutesAgo

    return Response.json({ connected, lastSeen: session.updatedAt })
  } catch {
    return Response.json({ connected: false, lastSeen: null }, { status: 500 })
  }
}
