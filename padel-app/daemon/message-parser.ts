import * as chrono from 'chrono-node'

export interface ParsedGame {
  isGame: boolean
  date?: Date
  venue?: string
  maxPlayers?: number
}

const GAME_KEYWORDS = /\b(padel|game|play|court|booking|anyone|slots?|join|looking for|spots?)\b/i
const PLAYERS_PATTERN = /\b(\d)\s*(?:players?|pax|spots?|slots?|more)\b/i
const VENUE_KEYWORDS = ['prime padel', 'pop padel', 'playtomic', 'padel haus', 'smash padel', 'the padel club']

export function parseGameFromMessage(text: string): ParsedGame {
  const lower = text.toLowerCase()

  if (!GAME_KEYWORDS.test(lower)) {
    return { isGame: false }
  }

  const venue = VENUE_KEYWORDS.find((v) => lower.includes(v))

  const playersMatch = text.match(PLAYERS_PATTERN)
  const maxPlayers = playersMatch ? parseInt(playersMatch[1]) : undefined

  let date: Date | undefined
  try {
    const parsed = chrono.parse(text, new Date(), { forwardDate: true })
    if (parsed.length > 0) {
      date = parsed[0].date()
    }
  } catch {
    // chrono failed — leave date undefined
  }

  return {
    isGame: true,
    date,
    venue,
    maxPlayers,
  }
}
