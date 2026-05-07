'use client'

import { useState, useEffect } from 'react'
import { formatGameDate } from '@/lib/utils'
import type { GameWithRsvp } from '@/types'
import Link from 'next/link'

export function RecentGamesWidget() {
  const [games, setGames] = useState<GameWithRsvp[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/whatsapp/games?limit=3')
      .then((r) => r.json())
      .then((d) => setGames(d.games ?? []))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-slate-800">Recent Game Announcements</h2>
        <Link href="/whatsapp" className="text-xs text-emerald-600 hover:text-emerald-700">
          View all →
        </Link>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => <div key={i} className="h-12 bg-slate-100 rounded-lg animate-pulse" />)}
        </div>
      ) : !games.length ? (
        <p className="text-sm text-slate-400 text-center py-4">No games detected yet.</p>
      ) : (
        <div className="space-y-3">
          {games.map((game) => (
            <div key={game.id} className="flex items-start gap-3">
              <span className="text-lg">💬</span>
              <div className="min-w-0">
                <p className="text-sm text-slate-700 line-clamp-2">{game.rawMessage}</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {game.group.name}{game.parsedDate ? ` · ${formatGameDate(game.parsedDate)}` : ''}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
