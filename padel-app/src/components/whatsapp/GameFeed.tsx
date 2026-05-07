'use client'

import { useState, useEffect, useCallback } from 'react'
import { GameCard } from './GameCard'
import type { GameWithRsvp } from '@/types'

export function GameFeed() {
  const [games, setGames] = useState<GameWithRsvp[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchGames = useCallback(async () => {
    try {
      const res = await fetch('/api/whatsapp/games?limit=30')
      if (!res.ok) throw new Error('Failed to fetch')
      const data = await res.json()
      setGames(data.games)
    } catch (e) {
      setError('Failed to load games. Is the WhatsApp daemon running?')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchGames()
    const interval = setInterval(fetchGames, 30000)
    return () => clearInterval(interval)
  }, [fetchGames])

  const handleRsvp = async (gameId: string, response: 'YES' | 'NO' | 'MAYBE') => {
    await fetch('/api/whatsapp/rsvp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameId, response }),
    })
    // Optimistic update
    setGames((prev) =>
      prev.map((g) => {
        if (g.id !== gameId) return g
        return {
          ...g,
          rsvps: [{ ...g.rsvps[0], gameId, userId: 'local-user', response, id: 'optimistic', replySent: false, replyText: null, createdAt: new Date(), updatedAt: new Date() }],
        }
      })
    )
  }

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 bg-slate-100 rounded-xl animate-pulse" />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12 text-slate-500">
        <p className="text-4xl mb-3">⚠️</p>
        <p>{error}</p>
      </div>
    )
  }

  if (!games.length) {
    return (
      <div className="text-center py-12 text-slate-500">
        <p className="text-4xl mb-3">💬</p>
        <p className="font-medium">No games detected yet.</p>
        <p className="text-sm mt-1">Start the WhatsApp daemon and enable tracking for your padel groups.</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {games.map((game) => (
        <GameCard key={game.id} game={game} onRsvp={handleRsvp} />
      ))}
    </div>
  )
}
