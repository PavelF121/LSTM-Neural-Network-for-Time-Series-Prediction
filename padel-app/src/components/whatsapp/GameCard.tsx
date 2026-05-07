'use client'

import { useState } from 'react'
import { formatGameDate, cn } from '@/lib/utils'
import type { GameWithRsvp } from '@/types'

interface Props {
  game: GameWithRsvp
  onRsvp: (gameId: string, response: 'YES' | 'NO' | 'MAYBE') => Promise<void>
}

const rsvpColors: Record<string, string> = {
  YES: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  NO: 'bg-red-100 text-red-700 border-red-200',
  MAYBE: 'bg-amber-100 text-amber-700 border-amber-200',
}

export function GameCard({ game, onRsvp }: Props) {
  const [loading, setLoading] = useState<string | null>(null)
  const [expanded, setExpanded] = useState(false)

  const currentRsvp = game.rsvps[0]?.response

  async function handleRsvp(response: 'YES' | 'NO' | 'MAYBE') {
    setLoading(response)
    try {
      await onRsvp(game.id, response)
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
              {game.group.name}
            </span>
            {currentRsvp && (
              <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full border', rsvpColors[currentRsvp])}>
                {currentRsvp === 'YES' ? '✅ Going' : currentRsvp === 'NO' ? '❌ Not going' : '🤔 Maybe'}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-3 text-sm text-slate-600 mb-2">
            {game.parsedDate && (
              <span>📅 {formatGameDate(game.parsedDate)}</span>
            )}
            {game.parsedVenue && (
              <span>📍 {game.parsedVenue}</span>
            )}
            {game.parsedMaxPlayers && (
              <span>👥 {game.parsedMaxPlayers} players</span>
            )}
          </div>

          <p
            className={cn('text-sm text-slate-500 cursor-pointer', !expanded && 'line-clamp-2')}
            onClick={() => setExpanded(!expanded)}
          >
            {game.rawMessage}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100">
        <span className="text-xs text-slate-400 mr-auto">RSVP:</span>
        {(['YES', 'MAYBE', 'NO'] as const).map((r) => (
          <button
            key={r}
            onClick={() => handleRsvp(r)}
            disabled={loading !== null}
            className={cn(
              'px-3 py-1 rounded-lg text-xs font-medium border transition-colors',
              currentRsvp === r
                ? rsvpColors[r]
                : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100',
              loading === r && 'opacity-50 cursor-wait'
            )}
          >
            {loading === r ? '...' : r === 'YES' ? '✅ Yes' : r === 'NO' ? '❌ No' : '🤔 Maybe'}
          </button>
        ))}
      </div>
    </div>
  )
}
