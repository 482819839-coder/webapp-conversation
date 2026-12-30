import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const key = process.env.DEEPL_API_KEY
  if (!key)
    return NextResponse.json({ error: 'Translation unavailable' }, { status: 503 })

  let body: unknown
  try {
    body = await request.json()
  }
  catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  const text = (body as { text?: unknown } | null)?.text
  if (typeof text !== 'string' || !text.trim() || text.length > 10000)
    return NextResponse.json({ error: 'Invalid text' }, { status: 400 })

  const host = process.env.DEEPL_API_PLAN === 'pro'
    ? 'https://api.deepl.com'
    : 'https://api-free.deepl.com'

  try {
    const response = await fetch(host + '/v2/translate', {
      method: 'POST',
      headers: {
        Authorization: 'DeepL-Auth-Key ' + key,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text: [text], source_lang: 'JA', target_lang: 'ZH-HANT' }),
      signal: AbortSignal.timeout(15000),
    })
    if (!response.ok)
      return NextResponse.json({ error: 'Translation failed' }, { status: 502 })

    const data = await response.json() as { translations?: { text?: string }[] }
    const translation = data.translations?.[0]?.text
    if (!translation)
      return NextResponse.json({ error: 'Translation failed' }, { status: 502 })

    return NextResponse.json({ translation })
  }
  catch {
    return NextResponse.json({ error: 'Translation failed' }, { status: 502 })
  }
}
