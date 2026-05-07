import { chromium, type Browser, type Page } from 'playwright'
import { isValid } from 'date-fns'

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

export async function scrapeFipTournaments(): Promise<ScrapedTournament[]> {
  const tournaments: ScrapedTournament[] = []
  let page: Page | null = null

  try {
    const b = await getBrowser()
    page = await b.newPage()

    // FIP site - try English version
    await page.goto('https://www.padelfip.com/events/', {
      waitUntil: 'networkidle',
      timeout: 30000,
    })

    const cards = await page.locator('.event, .tournament, article, .tribe-event').all()

    for (let i = 0; i < cards.length; i++) {
      const card = cards[i]
      const text = (await card.textContent()) ?? ''

      const nameEl = card.locator('h2, h3, h4, .event-title').first()
      const name = (await nameEl.textContent().catch(() => null))?.trim()
      if (!name) continue

      const href = await card.locator('a').first().getAttribute('href').catch(() => null)
      const dateText = (await card.locator('time, .date, .event-date').first().textContent().catch(() => '')) ?? ''
      const locationText = (await card.locator('.location, .venue').first().textContent().catch(() => '')) ?? ''

      // Try to extract date from datetime attribute first
      const timeEl = card.locator('time').first()
      const datetimeAttr = await timeEl.getAttribute('datetime').catch(() => null)

      let startDate: Date | null = null
      let endDate: Date | null = null

      if (datetimeAttr) {
        startDate = new Date(datetimeAttr)
        endDate = new Date(datetimeAttr)
        endDate.setDate(endDate.getDate() + 2)
      } else {
        const dateMatch = text.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/)
        if (dateMatch) {
          startDate = new Date(`${dateMatch[3]}-${dateMatch[2]}-${dateMatch[1]}`)
          endDate = new Date(startDate)
          endDate.setDate(endDate.getDate() + 2)
        }
      }

      if (!startDate || !isValid(startDate)) continue
      if (!endDate) endDate = startDate

      // Filter to Asia-Pacific region when possible
      const isAsiaPacific =
        text.toLowerCase().includes('singapore') ||
        text.toLowerCase().includes('asia') ||
        text.toLowerCase().includes('malaysia') ||
        text.toLowerCase().includes('australia') ||
        text.toLowerCase().includes('japan')

      tournaments.push({
        externalId: href ?? `fip-${i}`,
        name,
        location: locationText.trim() || 'TBC',
        country: isAsiaPacific ? 'SG' : 'INT',
        startDate: startDate as Date,
        endDate: endDate as Date,
        registrationUrl: href
          ? href.startsWith('http')
            ? href
            : `https://www.padelfip.com${href}`
          : undefined,
      })
    }
  } catch (err) {
    console.error('[FIP] Scrape failed:', err)
  } finally {
    await page?.close()
  }

  return tournaments
}

process.on('exit', () => {
  browser?.close().catch(() => {})
})
