'use client'

import { useState, useEffect } from 'react'

interface Group {
  id: string
  name: string
  isTracked: boolean
  _count: { games: number }
}

export function GroupManager() {
  const [groups, setGroups] = useState<Group[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    fetch('/api/whatsapp/groups')
      .then((r) => r.json())
      .then((d) => setGroups(d.groups ?? []))
      .finally(() => setLoading(false))
  }, [open])

  const toggle = async (id: string, isTracked: boolean) => {
    await fetch('/api/whatsapp/groups', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, isTracked }),
    })
    setGroups((prev) => prev.map((g) => (g.id === id ? { ...g, isTracked } : g)))
  }

  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
      >
        {open ? '▲ Hide groups' : '▼ Manage tracked groups'}
      </button>

      {open && (
        <div className="mt-3 bg-white border border-slate-200 rounded-xl p-4">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">WhatsApp Groups</h3>
          {loading ? (
            <p className="text-sm text-slate-400">Loading groups...</p>
          ) : !groups.length ? (
            <p className="text-sm text-slate-400">
              No groups discovered yet. Send a message in a WhatsApp group to add it here.
            </p>
          ) : (
            <div className="space-y-2">
              {groups.map((group) => (
                <label key={group.id} className="flex items-center justify-between gap-3 cursor-pointer">
                  <div>
                    <p className="text-sm font-medium text-slate-700">{group.name}</p>
                    <p className="text-xs text-slate-400">{group._count.games} games detected</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={group.isTracked}
                    onChange={(e) => toggle(group.id, e.target.checked)}
                    className="w-4 h-4 accent-emerald-600"
                  />
                </label>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
