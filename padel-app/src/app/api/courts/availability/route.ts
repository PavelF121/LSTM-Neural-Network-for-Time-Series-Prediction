import { db } from '@/lib/db'
import type { NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const dateStr = searchParams.get('date') ?? new Date().toISOString().split('T')[0]
  const sourceFilter = searchParams.get('source')?.split(',')

  const date = new Date(dateStr)
  const dayStart = new Date(date)
  dayStart.setHours(0, 0, 0, 0)
  const dayEnd = new Date(date)
  dayEnd.setHours(23, 59, 59, 999)

  try {
    const slots = await db.courtSlot.findMany({
      where: {
        startTime: { gte: dayStart, lte: dayEnd },
        ...(sourceFilter
          ? { venue: { source: { in: sourceFilter as any } } }
          : {}),
      },
      include: { venue: true },
      orderBy: [{ venue: { source: 'asc' } }, { startTime: 'asc' }],
    })

    return Response.json({ slots, date: dateStr })
  } catch (error) {
    console.error('[API] GET /courts/availability', error)
    return Response.json({ error: 'Failed to fetch availability' }, { status: 500 })
  }
}
