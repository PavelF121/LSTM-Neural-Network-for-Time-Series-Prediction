import ical from 'ical-generator'
import type { Game, CourtSlot, Venue } from '@/generated/prisma/client'

type SlotWithVenue = CourtSlot & { venue: Venue }

export function generateCalendar(
  games: (Game & { rsvps?: { response: string }[] })[],
  slots: SlotWithVenue[]
): string {
  const cal = ical({ name: 'Padel HQ' })

  for (const game of games) {
    if (!game.parsedDate) continue

    const start = new Date(game.parsedDate)
    const end = new Date(start.getTime() + 90 * 60000) // default 90 min

    cal.createEvent({
      start,
      end,
      summary: `🏓 Padel Game${game.parsedVenue ? ` @ ${game.parsedVenue}` : ''}`,
      description: game.rawMessage,
      location: game.parsedVenue ?? undefined,
    })
  }

  for (const slot of slots) {
    cal.createEvent({
      start: new Date(slot.startTime),
      end: new Date(slot.endTime),
      summary: `🎾 ${slot.venue.name} — ${slot.courtName}`,
      description: slot.priceAmount
        ? `${slot.currency} ${slot.priceAmount.toFixed(2)}`
        : undefined,
      location: slot.venue.address ?? slot.venue.name,
      url: slot.bookingUrl ?? undefined,
    })
  }

  return cal.toString()
}
