// Re-export Prisma enums for use in the app
export type {
  GameStatus,
  RsvpStatus,
  VenueSource,
  TournamentSource,
  TournamentStatus,
} from '@/generated/prisma/client'

// Explicit UI-layer interfaces (avoids Prisma v7 generic type resolution issues)

export interface Game {
  id: string
  groupId: string
  messageId: string
  rawMessage: string
  parsedDate: Date | string | null
  parsedVenue: string | null
  parsedCourt: string | null
  parsedMaxPlayers: number | null
  confirmedPlayers: number
  status: string
  createdAt: Date | string
}

export interface GameRsvp {
  id: string
  gameId: string
  userId: string
  response: 'YES' | 'NO' | 'MAYBE'
  replySent: boolean
  replyText: string | null
  createdAt: Date | string
  updatedAt: Date | string
}

export interface WhatsAppGroup {
  id: string
  name: string
  isTracked: boolean
  createdAt: Date | string
  updatedAt: Date | string
}

export interface Venue {
  id: string
  name: string
  source: 'PLAYTOMIC' | 'POP_PADEL' | 'PRIME_PADEL'
  externalId: string | null
  address: string | null
  createdAt: Date | string
}

export interface CourtSlot {
  id: string
  venueId: string
  courtName: string
  startTime: Date | string
  endTime: Date | string
  priceAmount: number | null
  currency: string
  isAvailable: boolean
  bookingUrl: string | null
  scrapedAt: Date | string
}

export interface Tournament {
  id: string
  source: 'APPT' | 'FIP' | 'MANUAL'
  externalId: string | null
  name: string
  location: string | null
  country: string | null
  startDate: Date | string
  endDate: Date | string
  category: string | null
  registrationDeadline: Date | string | null
  registrationUrl: string | null
  status: 'UPCOMING' | 'ONGOING' | 'COMPLETED' | 'CANCELLED'
  myStatus: 'NOT_REGISTERED' | 'APPLIED' | 'REGISTERED' | 'WITHDRAWN'
  scrapedAt: Date | string
  updatedAt: Date | string
}

export type MyTournamentStatus = 'NOT_REGISTERED' | 'APPLIED' | 'REGISTERED' | 'WITHDRAWN'

export interface GameWithRsvp extends Game {
  group: { name: string }
  rsvps: GameRsvp[]
}

export interface SlotWithVenue extends CourtSlot {
  venue: Venue
}
