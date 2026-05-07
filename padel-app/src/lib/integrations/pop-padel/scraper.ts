// Pop Padel books exclusively via WhatsApp (+65 8024 5700) and their mobile app.
// There is no publicly accessible web booking interface to scrape.
// Pop Padel game announcements are captured via WhatsApp group monitoring instead.

export interface ScrapedSlot {
  courtName: string
  startTime: Date
  endTime: Date
  priceAmount?: number
  bookingUrl?: string
  isAvailable: boolean
}

export async function scrapePopPadelSlots(_date: Date): Promise<ScrapedSlot[]> {
  return []
}
