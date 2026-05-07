'use client'

import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { formatDeadline, cn } from '@/lib/utils'
import type { Tournament, MyTournamentStatus } from '@/types'

const SOURCE_COLORS: Record<string, string> = {
  APPT: 'bg-blue-100 text-blue-700',
  FIP: 'bg-indigo-100 text-indigo-700',
  MANUAL: 'bg-slate-100 text-slate-600',
}

const MY_STATUS_COLORS: Record<MyTournamentStatus, string> = {
  NOT_REGISTERED: 'bg-slate-100 text-slate-500',
  APPLIED: 'bg-amber-100 text-amber-700',
  REGISTERED: 'bg-emerald-100 text-emerald-700',
  WITHDRAWN: 'bg-red-100 text-red-500',
}

const MY_STATUS_LABELS: Record<MyTournamentStatus, string> = {
  NOT_REGISTERED: 'Not Registered',
  APPLIED: 'Applied',
  REGISTERED: 'Registered ✅',
  WITHDRAWN: 'Withdrawn',
}

export function TournamentList() {
  const [tournaments, setTournaments] = useState<Tournament[]>([])
  const [loading, setLoading] = useState(true)
  const [sourceFilter, setSourceFilter] = useState<string[]>(['APPT', 'FIP', 'MANUAL'])
  const [showAll, setShowAll] = useState(false)

  useEffect(() => {
    setLoading(true)
    const statusParam = showAll ? 'ALL' : 'UPCOMING'
    fetch(`/api/tournaments?status=${statusParam}`)
      .then((r) => r.json())
      .then((d) => setTournaments(d.tournaments ?? []))
      .finally(() => setLoading(false))
  }, [showAll])

  const updateStatus = async (id: string, myStatus: MyTournamentStatus) => {
    const res = await fetch(`/api/tournaments/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ myStatus }),
    })
    const data = await res.json()
    setTournaments((prev) =>
      prev.map((t) => (t.id === id ? { ...t, myStatus: data.tournament.myStatus } : t))
    )
  }

  const filtered = tournaments.filter((t) => sourceFilter.includes(t.source))

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <div className="flex gap-2">
          {['APPT', 'FIP', 'MANUAL'].map((source) => (
            <button
              key={source}
              onClick={() =>
                setSourceFilter((prev) =>
                  prev.includes(source) ? prev.filter((s) => s !== source) : [...prev, source]
                )
              }
              className={cn(
                'px-3 py-1.5 rounded-full text-xs font-medium border transition-colors',
                sourceFilter.includes(source)
                  ? SOURCE_COLORS[source] + ' border-current'
                  : 'bg-slate-100 text-slate-400 border-slate-200'
              )}
            >
              {source}
            </button>
          ))}
        </div>
        <button
          onClick={() => setShowAll(!showAll)}
          className="text-xs text-slate-500 hover:text-slate-700"
        >
          {showAll ? 'Show upcoming only' : 'Show all tournaments'}
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-slate-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : !filtered.length ? (
        <div className="text-center py-12 text-slate-500">
          <p className="text-4xl mb-3">🏆</p>
          <p>No tournaments found.</p>
          <p className="text-sm mt-1 text-slate-400">Tournament data syncs daily from APPT and FIP.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((tournament) => (
            <div
              key={tournament.id}
              className="bg-white rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', SOURCE_COLORS[tournament.source])}>
                      {tournament.source}
                    </span>
                    {tournament.category && (
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        {tournament.category}
                      </span>
                    )}
                  </div>
                  <h3 className="font-semibold text-slate-800 text-sm mb-1">{tournament.name}</h3>
                  <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                    <span>📅 {format(new Date(tournament.startDate), 'd MMM')} – {format(new Date(tournament.endDate), 'd MMM yyyy')}</span>
                    {tournament.location && <span>📍 {tournament.location}</span>}
                    {tournament.registrationDeadline && (
                      <span className="text-amber-600">
                        ⏰ Deadline {formatDeadline(tournament.registrationDeadline)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <select
                    value={tournament.myStatus}
                    onChange={(e) => updateStatus(tournament.id, e.target.value as MyTournamentStatus)}
                    className={cn(
                      'text-xs font-medium px-2 py-1 rounded-lg border cursor-pointer appearance-none',
                      MY_STATUS_COLORS[tournament.myStatus]
                    )}
                  >
                    {(Object.keys(MY_STATUS_LABELS) as MyTournamentStatus[]).map((s) => (
                      <option key={s} value={s}>{MY_STATUS_LABELS[s]}</option>
                    ))}
                  </select>

                  {tournament.registrationUrl && (
                    <a
                      href={tournament.registrationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-emerald-600 hover:text-emerald-700 font-medium"
                    >
                      Register →
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
