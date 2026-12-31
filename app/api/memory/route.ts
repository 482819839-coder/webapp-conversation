import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { v4 as uuid } from 'uuid'
import { getInfo, setSession } from '@/app/api/utils/common'
import { addMemoryTurn, getMemory, memoryDb } from '@/app/api/utils/memory-db'
import { scheduleMemoryExtraction } from '@/app/api/utils/structured-memory'

export const dynamic = 'force-dynamic'

function respond(data: object, sessionId: string) {
  return NextResponse.json(data, { headers: { ...setSession(sessionId), 'Cache-Control': 'no-store' } })
}

function unavailable() {
  return NextResponse.json({ error: 'Memory database unavailable' }, { status: 503 })
}

export async function GET(request: NextRequest) {
  const { sessionId, user } = getInfo(request)
  try {
    return respond(await getMemory(await memoryDb(), user), sessionId)
  }
  catch { return unavailable() }
}

export async function PUT(request: NextRequest) {
  const { sessionId, user } = getInfo(request)
  const body = await request.json().catch(() => null)
  if (!body || typeof body.enabled !== 'boolean' || typeof body.notes !== 'string')
    return NextResponse.json({ error: 'Invalid memory settings' }, { status: 400 })
  try {
    const db = await memoryDb()
    const statements = [db.prepare('INSERT INTO memory_settings (owner, enabled, notes) VALUES (?, ?, ?) ON CONFLICT(owner) DO UPDATE SET enabled = excluded.enabled, notes = excluded.notes')
      .bind(user, body.enabled ? 1 : 0, body.notes.slice(0, 2000))]
    if (body.clearTurns === true) {
      statements.push(db.prepare('DELETE FROM memory_turns WHERE owner = ?').bind(user))
      statements.push(db.prepare('DELETE FROM memory_facts WHERE owner = ?').bind(user))
      statements.push(db.prepare('DELETE FROM memory_extraction WHERE owner = ?').bind(user))
    }
    await db.batch(statements)
    return respond(await getMemory(db, user), sessionId)
  }
  catch { return unavailable() }
}

export async function POST(request: NextRequest) {
  const { sessionId, user } = getInfo(request)
  const body = await request.json().catch(() => null)
  try {
    const db = await memoryDb()
    if (body?.action === 'import' && typeof body.memory?.notes === 'string' && Array.isArray(body.memory?.turns)) {
      const memory = body.memory
      const turns = memory.turns.filter((turn: any) => typeof turn?.user === 'string' && typeof turn?.assistant === 'string').slice(-12)
      const statements = turns.map((turn: { user: string, assistant: string }, index: number) => db.prepare(
        'INSERT INTO memory_turns (id, owner, user_text, assistant_text, created_at) SELECT ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM memory_settings WHERE owner = ?)',
      ).bind(uuid(), user, turn.user.slice(0, 600), turn.assistant.slice(0, 600), Date.now() + index, user))
      statements.push(db.prepare('INSERT OR IGNORE INTO memory_settings (owner, enabled, notes) VALUES (?, ?, ?)')
        .bind(user, memory.enabled === false ? 0 : 1, memory.notes.slice(0, 2000)))
      await db.batch(statements)
    }
    else if (typeof body?.user === 'string' && typeof body?.assistant === 'string' && body.user.trim() && body.assistant.trim()) {
      await addMemoryTurn(db, user, uuid(), body.user, body.assistant)
      await scheduleMemoryExtraction(db, user)
    }
    else {
      return NextResponse.json({ error: 'Invalid memory' }, { status: 400 })
    }
    return respond({ ok: true }, sessionId)
  }
  catch { return unavailable() }
}
