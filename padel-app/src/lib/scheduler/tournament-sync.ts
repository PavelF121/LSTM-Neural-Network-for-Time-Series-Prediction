import { db } from '@/lib/db'
import { scrapeApptTournaments } from '@/lib/integrations/appt/scraper'
import { scrapeFipTournaments } from '@/lib/integrations/fip/scraper'
import { sendPushNotification } from '@/lib/notifications/push'
import { addDays } from 'date-fns'

async function syncAppt() {
  try {
    const tournaments = await scrapeApptTournaments()

    for (const t of tournaments) {
      await db.tournament.upsert({
        where: { source_externalId: { source: 'APPT', externalId: t.externalId } },
        update: {
          name: t.name,
          location: t.location,
          country: t.country,
          startDate: t.startDate,
          endDate: t.endDate,
          category: t.category,
          registrationDeadline: t.registrationDeadline,
          registrationUrl: t.registrationUrl,
          scrapedAt: new Date(),
        },
        create: {
          source: 'APPT',
          externalId: t.externalId,
          name: t.name,
          location: t.location,
          country: t.country,
          startDate: t.startDate,
          endDate: t.endDate,
          category: t.category,
          registrationDeadline: t.registrationDeadline,
          registrationUrl: t.registrationUrl,
        },
      })
    }

    console.log(`[TournamentSync] APPT: ${tournaments.length} tournaments synced`)
  } catch (err) {
    console.error('[TournamentSync] APPT failed:', err)
  }
}

async function syncFip() {
  try {
    const tournaments = await scrapeFipTournaments()

    for (const t of tournaments) {
      await db.tournament.upsert({
        where: { source_externalId: { source: 'FIP', externalId: t.externalId } },
        update: {
          name: t.name,
          location: t.location,
          country: t.country,
          startDate: t.startDate,
          endDate: t.endDate,
          category: t.category,
          registrationDeadline: t.registrationDeadline,
          registrationUrl: t.registrationUrl,
          scrapedAt: new Date(),
        },
        create: {
          source: 'FIP',
          externalId: t.externalId,
          name: t.name,
          location: t.location,
          country: t.country,
          startDate: t.startDate,
          endDate: t.endDate,
          category: t.category,
          registrationDeadline: t.registrationDeadline,
          registrationUrl: t.registrationUrl,
        },
      })
    }

    console.log(`[TournamentSync] FIP: ${tournaments.length} tournaments synced`)
  } catch (err) {
    console.error('[TournamentSync] FIP failed:', err)
  }
}

async function sendDeadlineReminders() {
  try {
    const soon = addDays(new Date(), 3)
    const upcoming = await db.tournament.findMany({
      where: {
        myStatus: 'NOT_REGISTERED',
        status: 'UPCOMING',
        registrationDeadline: { gte: new Date(), lte: soon },
      },
    })

    for (const t of upcoming) {
      await sendPushNotification(
        '⏰ Registration Deadline Approaching',
        `${t.name} registration closes in 3 days!`,
        'DEADLINE_REMINDER'
      )
    }
  } catch (err) {
    console.error('[TournamentSync] Deadline reminders failed:', err)
  }
}

export async function syncTournaments() {
  await syncAppt()
  await syncFip()
  await sendDeadlineReminders()
  console.log('[TournamentSync] Complete')
}
