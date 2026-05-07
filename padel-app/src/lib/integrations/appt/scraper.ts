import { chromium, type Browser, type Page } from 'playwright'
import { parseISO, isValid } from 'date-fns'

export interface ScrapedTournament {
  externalId: string
  name: string
  location: string
  country: string
  startDate: Date
  endDate: Date
  category?: string
  registrationDeadline?: Date
  registrationUrl?: string
}

let browser: Browser | null = null

async function getBrowser(): Promise<Browser> {
  if (!browser || !browser.isConnected()) {
    browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    })
  }
  return browser
}

export async function scrapeApptTournaments(): Promise<ScrapedTournament[]> {
  const tournaments: ScrapedTournament[] = []
  let page: Page | null = null

  try {
    const b = await getBrowser()
    page = await b.newPage()

    await page.goto('https://asiapacificpadeltour.com/tournaments', {
      waitUntil: 'networkidle',
      timeout: 30000,
    })

    // Try to extract tournament cards — adjust selectors based on live site
    const cards = await page.locator('.tournament-card, .event-card, article').all()

    for (let i = 0; i < cards.length; i++) {
      const card = cards[i]
      const text = (await card.textContent()) ?? ''
      const href = await card.locator('a').first().getAttribute('href').catch(() => null)

      // Basic text extraction — refine with actual selectors after inspecting live site
      const nameEl = card.locator('h2, h3, .tournament-name, .event-title').first()
      const name = (await nameEl.textContent().catch(() => null))?.trim()
      if (!name) continue

      const dateText = (await card.locator('.date, .tournament-date, time').first().textContent().catch(() => '')) ?? ''
      const locationText = (await card.locator('.location, .venue, .city').first().textContent().catch(() => '')) ?? ''

      // Attempt to parse dates from text
      const dateMatch = text.match(/(\d{1,2})\s*[-–]\s*(\d{1,2})\s+(\w+)\s+(\d{4})/)
      if (!dateMatch) continue

      const year = parseInt(dateMatch[4])
      const month = dateMatch[3]
      const startDay = parseInt(dateMatch[1])
      const endDay = parseInt(dateMatch[2])

      const startDate = new Date(`${startDay} ${month} ${year}`)
      const endDate = new Date(`${endDay} ${month} ${year}`)

      if (!isValid(startDate)) continue

      tournaments.push({
        externalId: href ?? `appt-${i}`,
        name,
        location: locationText.trim() || 'Asia Pacific',
        country: 'SG',
        startDate,
        endDate: isValid(endDate) ? endDate : startDate,
        registrationUrl: href
          ? href.startsWith('http')
            ? href
            : `https://asiapacificpadeltour.com${href}`
          : undefined,
      })
    }
  } catch (err) {
    console.error('[APPT] Scrape failed:', err)
  } finally {
    await page?.close()
  }

  return tournaments
}

process.on('exit', () => {
  browser?.close().catch(() => {})
})
