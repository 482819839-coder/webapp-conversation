import type { NextRequest } from 'next/server'
import { client, getInfo, setSession } from '@/app/api/utils/common'
import { getMemory, memoryDb } from '@/app/api/utils/memory-db'
import { withMemory } from '@/utils/chat-memory'

export async function POST(request: NextRequest) {
  const body = await request.json()
  const {
    inputs,
    query,
    files,
    conversation_id: conversationId,
    response_mode: responseMode,
  } = body
  const { sessionId, user } = getInfo(request)
  let memory = ''
  if (!conversationId) {
    try {
      const saved = await getMemory(await memoryDb(), user)
      if (saved.enabled && (saved.notes.trim() || saved.turns.length)) {
        memory = JSON.stringify({
          notes: saved.notes,
          turns: saved.turns.slice(-8).map(turn => ({ user: turn.user.slice(0, 300), assistant: turn.assistant.slice(0, 300) })),
        })
      }
    }
    catch { /* Keep chat available while the memory database is unavailable. */ }
  }
  const prompt = !conversationId && memory && typeof query === 'string' ? withMemory(query, memory) : query
  const res = await client.createChatMessage(inputs, prompt, user, responseMode, conversationId, files)
  return new Response(res.data as any, { headers: request.cookies.get('session_id') ? undefined : setSession(sessionId) })
}
