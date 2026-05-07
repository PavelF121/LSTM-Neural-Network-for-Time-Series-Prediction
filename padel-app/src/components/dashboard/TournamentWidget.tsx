'use client'

import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { formatDeadline } from '@/lib/utils'
import type { Tournament } from '@/types'
import Link from 'next/link'

export function TournamentWidget() {
  const [tournament, setTournament] = useState<Tournament | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/tournaments?status=UPCOMING')
      .then((r) => r.json())
      .then((d) => {
        const upcoming = (d.tournaments ?? []).sort(
          (a: Tournament, b: Tournament) =>
            new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
        )
        setTournament(upcoming[0] ?? null)
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-slate-800">Upcoming Tournament</h2>
        <Link href="/tournaments" className="text-xs text-emerald-600 hover:text-emerald-700">
          View all →
        </Link>
      </div>

      {loading ? (
        <div className="h-16 bg-slate-100 rounded-lg animate-pulse" />
      ) : !tournament ? (
        <p className="text-sm text-slate-400 text-center py-4">No upcoming tournaments.</p>
      ) : (
        <div className="flex items-start gap-4">
          <span className="text-3xl">🏆</span>
          <div>
            <p className="font-semibold text-slate-800">{tournament.name}</p>
            <p className="text-sm text-slate-500">
              {format(new Date(tournament.startDate), 'd MMM yyyy')} · {tournament.location ?? 'TBC'}
            </p>
            {tournament.registrationDeadline && (
              <p className="text-xs text-amber-600 font-medium mt-1">
                ⏰ Registration {formatDeadline(tournament.registrationDeadline)}
              </p>
            )}
            <p className="text-xs mt-1">
              <span className={`px-2 py-0.5 rounded-full font-medium ${
                tournament.myStatus === 'REGISTERED' ? 'bg-emerald-100 text-emerald-700' :
                tournament.myStatus === 'APPLIED' ? 'bg-amber-100 text-amber-700' :
                'bg-slate-100 text-slate-500'
              }`}>
                {tournament.myStatus.replace('_', ' ')}
              </span>
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
