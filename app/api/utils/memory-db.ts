import { getCloudflareContext } from '@opennextjs/cloudflare'
import type { ChatMemory, MemoryFact } from '@/utils/chat-memory'

interface Statement {
  bind: (...values: (string | number)[]) => Statement
  first: <T>() => Promise<T | null>
  all: <T>() => Promise<{ results: T[] }>
  run: () => Promise<unknown>
}

export interface MemoryDatabase {
  prepare: (sql: string) => Statement
  batch: (statements: Statement[]) => Promise<unknown[]>
}

let schemaReady: Promise<unknown> | undefined

export async function memoryDb(): Promise<MemoryDatabase> {
  const { env } = await getCloudflareContext({ async: true })
  const db = (env as unknown as { QIANQIAN_MEMORY_DB?: MemoryDatabase }).QIANQIAN_MEMORY_DB
  if (!db)
    throw new Error('Memory database is not bound')
  if (!schemaReady) {
    schemaReady = db.batch([
      db.prepare('CREATE TABLE IF NOT EXISTS memory_settings (owner TEXT PRIMARY KEY, enabled INTEGER NOT NULL DEFAULT 1, notes TEXT NOT NULL DEFAULT \'\')'),
      db.prepare('CREATE TABLE IF NOT EXISTS memory_turns (id TEXT PRIMARY KEY, owner TEXT NOT NULL, user_text TEXT NOT NULL, assistant_text TEXT NOT NULL, created_at INTEGER NOT NULL)'),
      db.prepare('CREATE INDEX IF NOT EXISTS memory_turns_owner_time ON memory_turns (owner, created_at DESC)'),
      db.prepare('CREATE TABLE IF NOT EXISTS memory_facts (id TEXT PRIMARY KEY, owner TEXT NOT NULL, layer TEXT NOT NULL, content TEXT NOT NULL, evidence TEXT NOT NULL, updated_at INTEGER NOT NULL, UNIQUE(owner, layer, content))'),
      db.prepare('CREATE INDEX IF NOT EXISTS memory_facts_owner_time ON memory_facts (owner, updated_at DESC)'),
      db.prepare('CREATE TABLE IF NOT EXISTS memory_extraction (owner TEXT PRIMARY KEY, last_at INTEGER NOT NULL DEFAULT 0, busy_until INTEGER NOT NULL DEFAULT 0, lease TEXT NOT NULL DEFAULT \'\')'),
    ]).catch((error) => { schemaReady = undefined; throw error })
  }
  await schemaReady
  return db
}

export async function getMemory(db: MemoryDatabase, owner: string): Promise<ChatMemory & { exists: boolean }> {
  const settings = await db.prepare('SELECT enabled, notes FROM memory_settings WHERE owner = ?')
    .bind(owner).first<{ enabled: number, notes: string }>()
  const turns = await db.prepare('SELECT user_text AS user, assistant_text AS assistant FROM memory_turns WHERE owner = ? ORDER BY created_at DESC, id DESC LIMIT 12')
    .bind(owner).all<{ user: string, assistant: string }>()
  const facts = await db.prepare('SELECT layer, content, evidence, updated_at FROM memory_facts WHERE owner = ? ORDER BY updated_at DESC LIMIT 180')
    .bind(owner).all<MemoryFact>()
  return { exists: !!settings, enabled: settings ? !!settings.enabled : true, notes: settings?.notes || '', turns: turns.results.reverse(), facts: facts.results }
}

export async function addMemoryTurn(db: MemoryDatabase, owner: string, id: string, user: string, assistant: string) {
  await db.batch([
    db.prepare('INSERT OR IGNORE INTO memory_settings (owner) VALUES (?)').bind(owner),
    db.prepare('INSERT OR IGNORE INTO memory_turns (id, owner, user_text, assistant_text, created_at) SELECT ?, ?, ?, ?, ? FROM memory_settings WHERE owner = ? AND enabled = 1')
      .bind(id, owner, user.slice(0, 600), assistant.slice(0, 600), Date.now(), owner),
    db.prepare('DELETE FROM memory_turns WHERE owner = ? AND id NOT IN (SELECT id FROM memory_turns WHERE owner = ? ORDER BY created_at DESC, id DESC LIMIT 12)').bind(owner, owner),
  ])
}
