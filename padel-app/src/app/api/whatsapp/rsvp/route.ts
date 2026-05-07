import { db } from '@/lib/db'
import type { NextRequest } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { gameId, response, replyText } = body as {
      gameId: string
      response: 'YES' | 'NO' | 'MAYBE'
      replyText?: string
    }

    if (!gameId || !['YES', 'NO', 'MAYBE'].includes(response)) {
      return Response.json({ error: 'Invalid request' }, { status: 400 })
    }

    const defaultReplies: Record<string, string> = {
      YES: '✅ Count me in!',
      NO: '❌ Can\'t make it this time, have fun!',
      MAYBE: '🤔 Maybe — will confirm shortly!',
    }

    const rsvp = await db.gameRsvp.upsert({
      where: { gameId_userId: { gameId, userId: 'local-user' } },
      update: {
        response,
        replyText: replyText ?? defaultReplies[response],
        replySent: false,
        updatedAt: new Date(),
      },
      create: {
        gameId,
        userId: 'local-user',
        response,
        replyText: replyText ?? defaultReplies[response],
        replySent: false,
      },
    })

    return Response.json({ rsvp })
  } catch (error) {
    console.error('[API] POST /whatsapp/rsvp', error)
    return Response.json({ error: 'Failed to save RSVP' }, { status: 500 })
  }
}
