import { chromium, type Browser, type Page } from 'playwright'
import { format } from 'date-fns'

export interface ScrapedSlot {
  courtName: string
  startTime: Date
  endTime: Date
  priceAmount?: number
  bookingUrl?: string
  isAvailable: boolean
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

export async function scrapePrimePadelSlots(date: Date): Promise<ScrapedSlot[]> {
  const slots: ScrapedSlot[] = []
  let page: Page | null = null

  try {
    const b = await getBrowser()
    page = await b.newPage()
    await page.setExtraHTTPHeaders({ 'Accept-Language': 'en-US,en;q=0.9' })

    const dateStr = format(date, 'yyyy-MM-dd')
    await page.goto('https://primepadel.bookandgo.app', {
      waitUntil: 'networkidle',
      timeout: 30000,
    })

    // Try to navigate to date — selectors depend on the live Bookandgo DOM
    // This is a best-effort scraper; inspect the live site to refine selectors
    const dateBtn = page.locator(`[data-date="${dateStr}"], [data-value="${dateStr}"]`).first()
    if (await dateBtn.count() > 0) {
      await dateBtn.click()
      await page.waitForTimeout(2000)
    }

    // Extract time slots — adjust class selectors based on live inspection
    const slotEls = await page.locator('.slot, .time-slot, .booking-slot').all()

    for (const el of slotEls) {
      const text = (await el.textContent()) ?? ''
      const isBooked = (await el.getAttribute('class'))?.includes('booked') ?? false
      const href = await el.getAttribute('href').catch(() => null)

      const timeMatch = text.match(/(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/)
      const priceMatch = text.match(/\$?(\d+(?:\.\d{2})?)/)

      if (timeMatch) {
        const [startHr, startMin] = timeMatch[1].split(':').map(Number)
        const [endHr, endMin] = timeMatch[2].split(':').map(Number)

        const startTime = new Date(date)
        startTime.setHours(startHr, startMin, 0, 0)
        const endTime = new Date(date)
        endTime.setHours(endHr, endMin, 0, 0)

        slots.push({
          courtName: 'Prime Padel Court',
          startTime,
          endTime,
          priceAmount: priceMatch ? parseFloat(priceMatch[1]) : undefined,
          bookingUrl: href ?? 'https://primepadel.bookandgo.app',
          isAvailable: !isBooked,
        })
      }
    }
  } catch (err) {
    console.error('[Prime Padel] Scrape failed:', err)
  } finally {
    await page?.close()
  }

  return slots
}

process.on('exit', () => {
  browser?.close().catch(() => {})
})
