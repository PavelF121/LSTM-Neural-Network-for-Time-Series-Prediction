import { db } from '@/lib/db'
import type { NextRequest } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { slotId } = body as { slotId: string }

    if (!slotId) {
      return Response.json({ error: 'slotId required' }, { status: 400 })
    }

    const slot = await db.courtSlot.findUnique({
      where: { id: slotId },
      include: { venue: true },
    })

    if (!slot) {
      return Response.json({ error: 'Slot not found' }, { status: 404 })
    }

    // For Playtomic: redirect to Playtomic booking URL
    // For Pop Padel / Prime Padel: redirect to their booking pages
    if (slot.bookingUrl) {
      return Response.json({ bookingUrl: slot.bookingUrl, venue: slot.venue.name })
    }

    return Response.json(
      { error: 'No booking URL available for this slot. Please book directly.' },
      { status: 422 }
    )
  } catch (error) {
    console.error('[API] POST /courts/book', error)
    return Response.json({ error: 'Failed to process booking' }, { status: 500 })
  }
}
