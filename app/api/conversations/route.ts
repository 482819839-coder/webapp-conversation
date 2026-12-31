import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { client, getInfo, setSession } from '@/app/api/utils/common'
import { displayQuery } from '@/utils/chat-memory'

export async function GET(request: NextRequest) {
  const { sessionId, user } = getInfo(request)
  try {
    const { data }: any = await client.getConversations(user)
    if (request.nextUrl.searchParams.get('previews') === '1' && Array.isArray(data?.data)) {
      const items = data.data.slice(0, 20)
      for (let i = 0; i < items.length; i += 4) {
        await Promise.all(items.slice(i, i + 4).map(async (item: any) => {
          try {
            const messages = await client.getConversationMessages(user, item.id, null, 1)
            const last = messages.data?.data?.[0]
            item.preview = typeof last?.answer === 'string' && last.answer.trim()
              ? last.answer.slice(0, 500)
              : typeof last?.query === 'string' ? displayQuery(last.query).slice(0, 500) : ''
            item.preview_at = last?.created_at || item.updated_at || item.created_at
          }
          catch { /* Keep the conversation available if its preview cannot be loaded. */ }
        }))
      }
    }
    return NextResponse.json(data, {
      headers: { ...setSession(sessionId), 'Cache-Control': 'no-store' },
    })
  }
  catch (error: any) {
    return NextResponse.json({
      data: [],
      error: error.message,
    })
  }
}
