import axios, { AxiosInstance } from 'axios'
import type { PlaytomicToken, PlaytomicTenant, PlaytomicSlot } from './types'

const BASE_URL = 'https://api.playtomic.io'

export class PlaytomicClient {
  private client: AxiosInstance
  private token: string | null = null
  private tokenExpiry: Date | null = null

  constructor(
    private email: string,
    private password: string
  ) {
    this.client = axios.create({
      baseURL: BASE_URL,
      timeout: 15000,
    })
  }

  private async authenticate(): Promise<void> {
    if (this.token && this.tokenExpiry && new Date() < this.tokenExpiry) return

    const res = await this.client.post<PlaytomicToken>('/oauth/token', {
      grant_type: 'password',
      username: this.email,
      password: this.password,
      client_id: 'playtomic',
    })

    this.token = res.data.access_token
    this.tokenExpiry = new Date(Date.now() + res.data.expires_in * 1000 - 60000)
    this.client.defaults.headers.common['Authorization'] = `Bearer ${this.token}`
  }

  async getTenants(params?: {
    lat?: number
    lon?: number
    radiusM?: number
  }): Promise<PlaytomicTenant[]> {
    await this.authenticate()
    const query: Record<string, string | number> = {
      sport_id: 'PADEL',
      size: 20,
    }
    if (params?.lat && params?.lon) {
      query['coordinate'] = `${params.lat},${params.lon}`
      query['radius'] = params.radiusM ?? 10000
    }
    const res = await this.client.get<PlaytomicTenant[]>('/v1/tenants', { params: query })
    return res.data
  }

  async getAvailability(tenantId: string, date: string): Promise<PlaytomicSlot[]> {
    await this.authenticate()
    const res = await this.client.get<PlaytomicSlot[]>('/v1/availability', {
      params: {
        tenant_id: tenantId,
        sport_id: 'PADEL',
        local_start_min: `${date}T00:00:00`,
        local_start_max: `${date}T23:59:59`,
      },
    })
    return res.data
  }
}

let _client: PlaytomicClient | null = null

export function getPlaytomicClient(): PlaytomicClient {
  if (!_client) {
    const email = process.env.PLAYTOMIC_EMAIL
    const password = process.env.PLAYTOMIC_PASSWORD
    if (!email || !password) {
      throw new Error('PLAYTOMIC_EMAIL and PLAYTOMIC_PASSWORD must be set in .env.local')
    }
    _client = new PlaytomicClient(email, password)
  }
  return _client
}
