import { db } from '@/lib/db'
import type { NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const limit = Math.min(parseInt(searchParams.get('limit') ?? '20'), 100)
  const page = Math.max(parseInt(searchParams.get('page') ?? '1'), 1)

  try {
    const [games, total] = await Promise.all([
      db.game.findMany({
        take: limit,
        skip: (page - 1) * limit,
        orderBy: { createdAt: 'desc' },
        include: {
          group: { select: { name: true } },
          rsvps: { where: { userId: 'local-user' } },
        },
      }),
      db.game.count(),
    ])

    return Response.json({ games, total, page, limit })
  } catch (error) {
    console.error('[API] GET /whatsapp/games', error)
    return Response.json({ error: 'Failed to fetch games' }, { status: 500 })
  }
}
