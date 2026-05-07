import cron from 'node-cron'
import { syncCourtAvailability } from './court-sync'
import { syncTournaments } from './tournament-sync'

let initialized = false

export function initScheduler(): void {
  if (initialized) return
  initialized = true

  // Sync court availability every 10 minutes
  cron.schedule('*/10 * * * *', async () => {
    console.log('[Scheduler] Running court sync...')
    await syncCourtAvailability().catch(console.error)
  })

  // Sync tournaments once daily at 6am
  cron.schedule('0 6 * * *', async () => {
    console.log('[Scheduler] Running tournament sync...')
    await syncTournaments().catch(console.error)
  })

  // Run both immediately on startup (non-blocking)
  syncCourtAvailability().catch(console.error)
  syncTournaments().catch(console.error)

  console.log('[Scheduler] Initialized — court sync every 10min, tournament sync daily at 6am')
}
