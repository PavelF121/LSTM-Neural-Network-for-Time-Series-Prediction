import { db } from '@/lib/db'
import type { NextRequest } from 'next/server'

export async function GET() {
  try {
    const groups = await db.whatsAppGroup.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { games: true } } },
    })
    return Response.json({ groups })
  } catch (error) {
    console.error('[API] GET /whatsapp/groups', error)
    return Response.json({ error: 'Failed to fetch groups' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, isTracked } = body as { id: string; isTracked: boolean }

    if (!id || typeof isTracked !== 'boolean') {
      return Response.json({ error: 'Invalid request' }, { status: 400 })
    }

    const group = await db.whatsAppGroup.update({
      where: { id },
      data: { isTracked },
    })
    return Response.json({ group })
  } catch (error) {
    console.error('[API] PATCH /whatsapp/groups', error)
    return Response.json({ error: 'Failed to update group' }, { status: 500 })
  }
}
