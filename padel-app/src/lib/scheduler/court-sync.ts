import { db } from '@/lib/db'
import { getPlaytomicClient } from '@/lib/integrations/playtomic/client'
import { scrapePrimePadelSlots } from '@/lib/integrations/prime-padel/scraper'
import { addDays, format } from 'date-fns'

async function syncPlaytomic(date: Date) {
  const tenantIds = process.env.PLAYTOMIC_TENANT_IDS?.split(',').filter(Boolean)
  if (!tenantIds?.length) {
    console.log('[CourtSync] PLAYTOMIC_TENANT_IDS not set, skipping Playtomic sync')
    return
  }

  const client = getPlaytomicClient()
  const dateStr = format(date, 'yyyy-MM-dd')

  for (const tenantId of tenantIds) {
    try {
      const slots = await client.getAvailability(tenantId.trim(), dateStr)

      let venue = await db.venue.findFirst({
        where: { source: 'PLAYTOMIC', externalId: tenantId.trim() },
      })

      if (!venue) {
        venue = await db.venue.create({
          data: {
            name: `Playtomic Venue (${tenantId.trim()})`,
            source: 'PLAYTOMIC',
            externalId: tenantId.trim(),
          },
        })
      }

      for (const slot of slots) {
        const startTime = new Date(slot.start_time)
        const endTime = new Date(startTime.getTime() + slot.duration * 60000)

        await db.courtSlot.upsert({
          where: {
            venueId_courtName_startTime: {
              venueId: venue.id,
              courtName: slot.court_name ?? 'Padel Court',
              startTime,
            },
          },
          update: {
            endTime,
            priceAmount: slot.price?.amount,
            currency: slot.price?.currency ?? 'SGD',
            isAvailable: true,
            bookingUrl: slot.booking_url,
            scrapedAt: new Date(),
          },
          create: {
            venueId: venue.id,
            courtName: slot.court_name ?? 'Padel Court',
            startTime,
            endTime,
            priceAmount: slot.price?.amount,
            currency: slot.price?.currency ?? 'SGD',
            isAvailable: true,
            bookingUrl: slot.booking_url,
          },
        })
      }

      console.log(`[CourtSync] Playtomic ${tenantId}: ${slots.length} slots synced`)
    } catch (err) {
      console.error(`[CourtSync] Playtomic ${tenantId} failed:`, err)
    }
  }
}

async function syncPrimePadel(date: Date) {
  try {
    const slots = await scrapePrimePadelSlots(date)
    if (!slots.length) return

    let venue = await db.venue.findFirst({ where: { source: 'PRIME_PADEL' } })
    if (!venue) {
      venue = await db.venue.create({
        data: { name: 'Prime Padel', source: 'PRIME_PADEL', address: 'Singapore' },
      })
    }

    for (const slot of slots) {
      await db.courtSlot.upsert({
        where: {
          venueId_courtName_startTime: {
            venueId: venue.id,
            courtName: slot.courtName,
            startTime: slot.startTime,
          },
        },
        update: {
          endTime: slot.endTime,
          priceAmount: slot.priceAmount,
          isAvailable: slot.isAvailable,
          bookingUrl: slot.bookingUrl,
          scrapedAt: new Date(),
        },
        create: {
          venueId: venue.id,
          courtName: slot.courtName,
          startTime: slot.startTime,
          endTime: slot.endTime,
          priceAmount: slot.priceAmount,
          isAvailable: slot.isAvailable,
          bookingUrl: slot.bookingUrl,
        },
      })
    }

    console.log(`[CourtSync] Prime Padel: ${slots.length} slots synced`)
  } catch (err) {
    console.error('[CourtSync] Prime Padel failed:', err)
  }
}

export async function syncCourtAvailability() {
  const today = new Date()
  const dates = [today, addDays(today, 1), addDays(today, 2), addDays(today, 3)]

  for (const date of dates) {
    await syncPlaytomic(date)
    await syncPrimePadel(date)
  }

  console.log('[CourtSync] Complete')
}
