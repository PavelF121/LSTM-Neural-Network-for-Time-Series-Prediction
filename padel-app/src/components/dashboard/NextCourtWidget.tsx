'use client'

import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { formatPrice } from '@/lib/utils'
import type { SlotWithVenue } from '@/types'
import Link from 'next/link'

const SOURCE_LABELS: Record<string, string> = {
  PLAYTOMIC: 'Playtomic',
  PRIME_PADEL: 'Prime Padel',
  POP_PADEL: 'Pop Padel',
}

export function NextCourtWidget() {
  const [slot, setSlot] = useState<SlotWithVenue | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const today = format(new Date(), 'yyyy-MM-dd')
    fetch(`/api/courts/availability?date=${today}`)
      .then((r) => r.json())
      .then((d) => {
        const available = (d.slots ?? []).filter((s: SlotWithVenue) => {
          return s.isAvailable && new Date(s.startTime) > new Date()
        })
        setSlot(available[0] ?? null)
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-slate-800">Next Available Court</h2>
        <Link href="/courts" className="text-xs text-emerald-600 hover:text-emerald-700">
          View all →
        </Link>
      </div>

      {loading ? (
        <div className="h-16 bg-slate-100 rounded-lg animate-pulse" />
      ) : !slot ? (
        <p className="text-sm text-slate-400 text-center py-4">No available courts today.</p>
      ) : (
        <div className="flex items-center gap-4">
          <span className="text-3xl">🎾</span>
          <div>
            <p className="font-semibold text-slate-800">{slot.courtName}</p>
            <p className="text-sm text-slate-500">
              {SOURCE_LABELS[slot.venue.source]} · {format(new Date(slot.startTime), 'h:mm a')}–{format(new Date(slot.endTime), 'h:mm a')}
            </p>
            <p className="text-sm font-medium text-emerald-700 mt-0.5">
              {formatPrice(slot.priceAmount, slot.currency)}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
