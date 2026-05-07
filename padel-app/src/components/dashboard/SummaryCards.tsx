'use client'

import { useState, useEffect } from 'react'
import { format } from 'date-fns'

interface Stats {
  gamesThisWeek: number
  availableSlotsToday: number
  openRegistrations: number
}

export function SummaryCards() {
  const [stats, setStats] = useState<Stats | null>(null)

  useEffect(() => {
    async function loadStats() {
      const today = format(new Date(), 'yyyy-MM-dd')
      const [gamesRes, slotsRes, tourRes] = await Promise.all([
        fetch('/api/whatsapp/games?limit=100'),
        fetch(`/api/courts/availability?date=${today}`),
        fetch('/api/tournaments?status=UPCOMING'),
      ])

      const gamesData = await gamesRes.json()
      const slotsData = await slotsRes.json()
      const tourData = await tourRes.json()

      const now = new Date()
      const weekEnd = new Date(now)
      weekEnd.setDate(weekEnd.getDate() + 7)

      const gamesThisWeek = (gamesData.games ?? []).filter((g: any) => {
        if (!g.parsedDate) return false
        const d = new Date(g.parsedDate)
        return d >= now && d <= weekEnd
      }).length

      const availableSlotsToday = (slotsData.slots ?? []).filter((s: any) => s.isAvailable).length

      const openRegistrations = (tourData.tournaments ?? []).filter(
        (t: any) => t.myStatus === 'NOT_REGISTERED' || t.myStatus === 'APPLIED'
      ).length

      setStats({ gamesThisWeek, availableSlotsToday, openRegistrations })
    }

    loadStats()
    const interval = setInterval(loadStats, 60000)
    return () => clearInterval(interval)
  }, [])

  const cards = [
    { label: 'Games This Week', value: stats?.gamesThisWeek, icon: '💬', color: 'bg-emerald-50 border-emerald-100', valueColor: 'text-emerald-700' },
    { label: 'Available Courts Today', value: stats?.availableSlotsToday, icon: '🎾', color: 'bg-blue-50 border-blue-100', valueColor: 'text-blue-700' },
    { label: 'Open Registrations', value: stats?.openRegistrations, icon: '🏆', color: 'bg-amber-50 border-amber-100', valueColor: 'text-amber-700' },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {cards.map((card) => (
        <div key={card.label} className={`rounded-xl border p-5 ${card.color}`}>
          <div className="text-2xl mb-2">{card.icon}</div>
          <div className={`text-3xl font-bold mb-1 ${card.valueColor}`}>
            {stats === null ? '—' : card.value}
          </div>
          <div className="text-sm text-slate-600">{card.label}</div>
        </div>
      ))}
    </div>
  )
}
