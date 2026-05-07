import webpush from 'web-push'
import { db } from '@/lib/db'

function configureWebPush() {
  const publicKey = process.env.VAPID_PUBLIC_KEY
  const privateKey = process.env.VAPID_PRIVATE_KEY
  const email = process.env.VAPID_EMAIL ?? 'mailto:admin@padelhq.local'

  if (publicKey && privateKey) {
    webpush.setVapidDetails(email, publicKey, privateKey)
  }
}

configureWebPush()

export async function sendPushNotification(
  title: string,
  body: string,
  type: string
): Promise<void> {
  const subscriptions = await db.pushSubscription.findMany()
  if (!subscriptions.length) return

  const payload = JSON.stringify({ title, body, type })
  let success = true

  const results = await Promise.allSettled(
    subscriptions.map((sub: { endpoint: string; p256dh: string; auth: string }) =>
      webpush.sendNotification(
        { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
        payload
      )
    )
  )

  for (const result of results) {
    if (result.status === 'rejected') {
      success = false
      console.error('[Push] Failed to send notification:', result.reason)
    }
  }

  await db.notificationLog.create({
    data: { type, title, body, success },
  })
}
