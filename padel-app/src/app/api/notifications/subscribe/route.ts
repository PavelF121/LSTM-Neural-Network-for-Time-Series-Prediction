import { db } from '@/lib/db'
import type { NextRequest } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { endpoint, keys } = body as {
      endpoint: string
      keys: { p256dh: string; auth: string }
    }

    if (!endpoint || !keys?.p256dh || !keys?.auth) {
      return Response.json({ error: 'Invalid subscription' }, { status: 400 })
    }

    const subscription = await db.pushSubscription.upsert({
      where: { endpoint },
      update: { p256dh: keys.p256dh, auth: keys.auth },
      create: { endpoint, p256dh: keys.p256dh, auth: keys.auth },
    })

    return Response.json({ subscription })
  } catch (error) {
    console.error('[API] POST /notifications/subscribe', error)
    return Response.json({ error: 'Failed to save subscription' }, { status: 500 })
  }
}
