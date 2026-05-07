'use client'

import { useState, useEffect } from 'react'
import { format, addDays, subDays } from 'date-fns'
import { formatPrice, cn } from '@/lib/utils'
import type { SlotWithVenue } from '@/types'

const SOURCE_COLORS: Record<string, string> = {
  PLAYTOMIC: 'bg-blue-100 text-blue-700',
  PRIME_PADEL: 'bg-purple-100 text-purple-700',
  POP_PADEL: 'bg-orange-100 text-orange-700',
}

const SOURCE_LABELS: Record<string, string> = {
  PLAYTOMIC: 'Playtomic',
  PRIME_PADEL: 'Prime Padel',
  POP_PADEL: 'Pop Padel',
}

export function VenueCalendar() {
  const [date, setDate] = useState(new Date())
  const [slots, setSlots] = useState<SlotWithVenue[]>([])
  const [loading, setLoading] = useState(true)
  const [sources, setSources] = useState<string[]>(['PLAYTOMIC', 'PRIME_PADEL', 'POP_PADEL'])
  const [bookingSlot, setBookingSlot] = useState<SlotWithVenue | null>(null)

  useEffect(() => {
    setLoading(true)
    const dateStr = format(date, 'yyyy-MM-dd')
    const sourceParam = sources.join(',')
    fetch(`/api/courts/availability?date=${dateStr}&source=${sourceParam}`)
      .then((r) => r.json())
      .then((d) => setSlots(d.slots ?? []))
      .finally(() => setLoading(false))
  }, [date, sources])

  const toggleSource = (source: string) => {
    setSources((prev) =>
      prev.includes(source) ? prev.filter((s) => s !== source) : [...prev, source]
    )
  }

  const handleBook = async (slot: SlotWithVenue) => {
    const res = await fetch('/api/courts/book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slotId: slot.id }),
    })
    const data = await res.json()
    if (data.bookingUrl) {
      window.open(data.bookingUrl, '_blank')
    }
    setBookingSlot(null)
  }

  return (
    <div className="space-y-4">
      {/* Date navigation */}
      <div className="flex items-center gap-3 bg-white rounded-xl border border-slate-200 p-3">
        <button
          onClick={() => setDate(subDays(date, 1))}
          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
        >
          ‹
        </button>
        <span className="flex-1 text-center font-medium text-slate-700">
          {format(date, 'EEEE, d MMMM yyyy')}
        </span>
        <button
          onClick={() => setDate(addDays(date, 1))}
          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
        >
          ›
        </button>
        <button
          onClick={() => setDate(new Date())}
          className="text-xs text-emerald-600 hover:text-emerald-700 font-medium px-2 py-1 rounded border border-emerald-200 hover:bg-emerald-50"
        >
          Today
        </button>
      </div>

      {/* Source filters */}
      <div className="flex gap-2 flex-wrap">
        {['PLAYTOMIC', 'PRIME_PADEL', 'POP_PADEL'].map((source) => (
          <button
            key={source}
            onClick={() => toggleSource(source)}
            className={cn(
              'px-3 py-1.5 rounded-full text-xs font-medium border transition-colors',
              sources.includes(source)
                ? SOURCE_COLORS[source] + ' border-current'
                : 'bg-slate-100 text-slate-400 border-slate-200'
            )}
          >
            {SOURCE_LABELS[source]}
          </button>
        ))}
      </div>

      {/* Slots */}
      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : !slots.length ? (
        <div className="text-center py-12 text-slate-500">
          <p className="text-4xl mb-3">🎾</p>
          <p>No slots found for this date.</p>
          <p className="text-sm mt-1 text-slate-400">Court data syncs every 10 minutes from Playtomic.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {slots.map((slot) => (
            <div
              key={slot.id}
              className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    'text-xs font-medium px-2 py-0.5 rounded-full',
                    SOURCE_COLORS[slot.venue.source]
                  )}
                >
                  {SOURCE_LABELS[slot.venue.source]}
                </span>
                <div>
                  <p className="font-medium text-slate-800 text-sm">{slot.courtName}</p>
                  <p className="text-xs text-slate-500">
                    {format(new Date(slot.startTime), 'h:mm a')} – {format(new Date(slot.endTime), 'h:mm a')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-slate-700">
                  {formatPrice(slot.priceAmount, slot.currency)}
                </span>
                {slot.isAvailable ? (
                  <button
                    onClick={() => setBookingSlot(slot)}
                    className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700"
                  >
                    Book
                  </button>
                ) : (
                  <span className="text-xs text-slate-400 font-medium">Booked</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Booking confirmation modal */}
      {bookingSlot && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
          onClick={() => setBookingSlot(null)}
        >
          <div
            className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-slate-800 mb-4">Confirm Booking</h3>
            <div className="space-y-2 mb-6 text-sm text-slate-600">
              <p>
                <span className="font-medium">Venue:</span> {bookingSlot.venue.name}
              </p>
              <p>
                <span className="font-medium">Court:</span> {bookingSlot.courtName}
              </p>
              <p>
                <span className="font-medium">Time:</span>{' '}
                {format(new Date(bookingSlot.startTime), 'EEE d MMM, h:mm a')} –{' '}
                {format(new Date(bookingSlot.endTime), 'h:mm a')}
              </p>
              <p>
                <span className="font-medium">Price:</span>{' '}
                {formatPrice(bookingSlot.priceAmount, bookingSlot.currency)}
              </p>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              You'll be redirected to {SOURCE_LABELS[bookingSlot.venue.source]} to complete the booking.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setBookingSlot(null)}
                className="flex-1 py-2 rounded-lg border border-slate-200 text-slate-600 text-sm hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleBook(bookingSlot)}
                className="flex-1 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700"
              >
                Open Booking
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
