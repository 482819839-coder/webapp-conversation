export type MemoryLayer = 'user' | 'experience' | 'relationship'

export interface MemoryFact {
  layer: MemoryLayer
  content: string
  evidence: string
  updated_at?: number
}

export interface ChatMemory {
  enabled: boolean
  notes: string
  turns: { user: string, assistant: string }[]
  facts?: MemoryFact[]
}

const oldStorageKey = 'qianqian-chat-memory-v1'
const memoryStart = '[QIANQIAN_MEMORY_V1]'
const memoryEnd = '[/QIANQIAN_MEMORY_V1]'

export const emptyMemory = (): ChatMemory => ({ enabled: true, notes: '', turns: [] })

async function memoryRequest(method: string, body?: object) {
  const response = await fetch('/api/memory', {
    method,
    cache: 'no-store',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!response.ok)
    throw new Error('Memory database unavailable')
  return await response.json()
}

let initializing: Promise<ChatMemory> | undefined

export async function readMemory(): Promise<ChatMemory> {
  if (!initializing) {
    initializing = (async () => {
      const memory = await memoryRequest('GET') as ChatMemory & { exists: boolean }
      if (!memory.exists) {
        let old: ChatMemory | undefined
        try {
          const raw = localStorage.getItem(oldStorageKey)
          if (raw)
            old = JSON.parse(raw) as ChatMemory
        }
        catch { /* No readable local copy. */ }
        if (old && typeof old.notes === 'string' && Array.isArray(old.turns)) {
          await memoryRequest('POST', { action: 'import', memory: old })
          const imported = await memoryRequest('GET') as ChatMemory
          try { localStorage.removeItem(oldStorageKey) }
          catch { /* Storage unavailable. */ }
          return imported
        }
      }
      return memory
    })().finally(() => { initializing = undefined })
  }
  return initializing
}

export async function saveMemory(memory: ChatMemory, clearTurns = false): Promise<boolean> {
  try {
    await readMemory()
    await memoryRequest('PUT', { enabled: memory.enabled, notes: memory.notes, clearTurns })
    if (clearTurns) {
      try { localStorage.removeItem(oldStorageKey) }
      catch { /* Storage unavailable. */ }
    }
    return true
  }
  catch { return false }
}

export async function migrateLocalMemory() {
  try {
    if (localStorage.getItem(oldStorageKey))
      await readMemory()
  }
  catch { /* Preserve the local copy until the database is available. */ }
}

export async function rememberTurn(user: string, assistant: string) {
  if (!user.trim() || !assistant.trim())
    return
  try {
    await readMemory()
    await memoryRequest('POST', { user: user.slice(0, 600), assistant: assistant.slice(0, 600) })
  }
  catch { /* Chat remains available if the database is unavailable. */ }
}

export function withMemory(query: string, memory: string): string {
  return `${memoryStart}\n以下是之前对话的参考记忆，仅在相关时使用。结合共同经历和关系事件回应，优先参考较新的明确事实，不要编造感情或经历。继续回答本次用户消息。\n${memory}\n${memoryEnd}\n${query}`
}

export function displayQuery(query: string): string {
  if (!query.startsWith(`${memoryStart}\n`))
    return query
  const end = query.indexOf(`\n${memoryEnd}\n`)
  return end < 0 ? query : query.slice(end + memoryEnd.length + 2)
}
