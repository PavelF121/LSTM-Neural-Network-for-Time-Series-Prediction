import { db } from '@/lib/db'
import { generateCalendar } from '@/lib/calendar/ical'

export async function GET() {
  try {
    const [games, slots] = await Promise.all([
      db.game.findMany({
        where: {
          parsedDate: { gte: new Date() },
          status: { in: ['ANNOUNCED', 'CONFIRMED'] },
        },
        include: { rsvps: { where: { userId: 'local-user', response: 'YES' } } },
        orderBy: { parsedDate: 'asc' },
        take: 50,
      }),
      db.courtSlot.findMany({
        where: {
          startTime: { gte: new Date() },
          isAvailable: false,
        },
        include: { venue: true },
        orderBy: { startTime: 'asc' },
        take: 50,
      }),
    ])

    const icsContent = generateCalendar(games, slots)

    return new Response(icsContent, {
      headers: {
        'Content-Type': 'text/calendar; charset=utf-8',
        'Content-Disposition': 'attachment; filename="padel-hq.ics"',
      },
    })
  } catch (error) {
    console.error('[API] GET /calendar/export', error)
    return Response.json({ error: 'Failed to generate calendar' }, { status: 500 })
  }
}
