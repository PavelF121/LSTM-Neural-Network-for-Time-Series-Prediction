import { db } from '@/lib/db'
import type { NextRequest } from 'next/server'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { myStatus } = body as {
      myStatus: 'NOT_REGISTERED' | 'APPLIED' | 'REGISTERED' | 'WITHDRAWN'
    }

    if (!['NOT_REGISTERED', 'APPLIED', 'REGISTERED', 'WITHDRAWN'].includes(myStatus)) {
      return Response.json({ error: 'Invalid status' }, { status: 400 })
    }

    const tournament = await db.tournament.update({
      where: { id },
      data: { myStatus },
    })

    return Response.json({ tournament })
  } catch (error) {
    console.error('[API] PATCH /tournaments/[id]', error)
    return Response.json({ error: 'Failed to update tournament' }, { status: 500 })
  }
}
