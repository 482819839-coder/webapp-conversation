export interface ChatMemory {
  enabled: boolean
  notes: string
  turns: { user: string, assistant: string }[]
}

const storageKey = 'qianqian-chat-memory-v1'
const memoryStart = '[QIANQIAN_MEMORY_V1]'
const memoryEnd = '[/QIANQIAN_MEMORY_V1]'

export const emptyMemory = (): ChatMemory => ({ enabled: true, notes: '', turns: [] })

export function readMemory(): ChatMemory {
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw)
      return emptyMemory()
    const value = JSON.parse(raw) as Partial<ChatMemory>
    return {
      enabled: value.enabled !== false,
      notes: typeof value.notes === 'string' ? value.notes.slice(0, 2000) : '',
      turns: Array.isArray(value.turns)
        ? value.turns.filter(turn => typeof turn?.user === 'string' && typeof turn?.assistant === 'string')
          .slice(-12).map(turn => ({ user: turn.user.slice(0, 600), assistant: turn.assistant.slice(0, 600) }))
        : [],
    }
  }
  catch { return emptyMemory() }
}

export function saveMemory(memory: ChatMemory): boolean {
  try {
    localStorage.setItem(storageKey, JSON.stringify(memory))
    return true
  }
  catch { return false }
}

export function rememberTurn(user: string, assistant: string) {
  const memory = readMemory()
  if (!memory.enabled || !user.trim() || !assistant.trim())
    return
  const turn = { user: user.slice(0, 600), assistant: assistant.slice(0, 600) }
  const last = memory.turns[memory.turns.length - 1]
  if (last?.user === turn.user && last.assistant === turn.assistant)
    return
  saveMemory({ ...memory, turns: [...memory.turns, turn].slice(-12) })
}

export function memoryContext(): string {
  const memory = readMemory()
  if (!memory.enabled || (!memory.notes.trim() && !memory.turns.length))
    return ''
  return JSON.stringify({
    notes: memory.notes,
    turns: memory.turns.slice(-8).map(turn => ({ user: turn.user.slice(0, 300), assistant: turn.assistant.slice(0, 300) })),
  })
}

export function withMemory(query: string, memory: string): string {
  return `${memoryStart}\n以下是之前对话的参考记忆，仅在相关时使用，继续回答本次用户消息。\n${memory}\n${memoryEnd}\n${query}`
}

export function displayQuery(query: string): string {
  if (!query.startsWith(`${memoryStart}\n`))
    return query
  const end = query.indexOf(`\n${memoryEnd}\n`)
  return end < 0 ? query : query.slice(end + memoryEnd.length + 2)
}
