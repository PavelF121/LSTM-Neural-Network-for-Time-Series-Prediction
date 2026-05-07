'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/whatsapp': 'WhatsApp Games',
  '/courts': 'Court Booking',
  '/tournaments': 'Tournaments',
}

export function Header() {
  const pathname = usePathname()
  const [waConnected, setWaConnected] = useState<boolean | null>(null)
  const title = pageTitles[pathname] ?? 'Padel HQ'

  useEffect(() => {
    async function checkStatus() {
      try {
        const res = await fetch('/api/whatsapp/status')
        const data = await res.json()
        setWaConnected(data.connected)
      } catch {
        setWaConnected(false)
      }
    }
    checkStatus()
    const interval = setInterval(checkStatus, 30000)
    return () => clearInterval(interval)
  }, [])

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6">
      <h2 className="text-xl font-semibold text-slate-800">{title}</h2>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-sm">
          <span
            className="w-2 h-2 rounded-full"
            style={{
              backgroundColor:
                waConnected === null ? '#94a3b8' : waConnected ? '#10b981' : '#ef4444',
            }}
          />
          <span className="text-slate-500">
            {waConnected === null ? 'Checking...' : waConnected ? 'WhatsApp Connected' : 'WhatsApp Offline'}
          </span>
        </div>
      </div>
    </header>
  )
}
