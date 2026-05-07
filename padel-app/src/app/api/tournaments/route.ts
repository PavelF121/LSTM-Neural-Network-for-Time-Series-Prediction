import { db } from '@/lib/db'
import type { NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const source = searchParams.get('source')?.split(',')
  const status = searchParams.get('status') ?? 'UPCOMING'

  try {
    const tournaments = await db.tournament.findMany({
      where: {
        ...(status !== 'ALL' ? { status: status as any } : {}),
        ...(source ? { source: { in: source as any } } : {}),
      },
      orderBy: { startDate: 'asc' },
    })

    return Response.json({ tournaments })
  } catch (error) {
    console.error('[API] GET /tournaments', error)
    return Response.json({ error: 'Failed to fetch tournaments' }, { status: 500 })
  }
}
