export interface PlaytomicToken {
  access_token: string
  expires_in: number
  token_type: string
}

export interface PlaytomicTenant {
  tenant_id: string
  tenant_name: string
  address: {
    street: string
    city: string
    country_code: string
  }
  coordinates: {
    lat: number
    lon: number
  }
}

export interface PlaytomicSlot {
  court_id: string
  court_name: string
  sport: string
  start_time: string
  duration: number
  price: {
    amount: number
    currency: string
  }
  booking_url?: string
}

export interface PlaytomicBooking {
  booking_id: string
  court_id: string
  court_name: string
  start_time: string
  duration: number
  status: string
  price: {
    amount: number
    currency: string
  }
}
