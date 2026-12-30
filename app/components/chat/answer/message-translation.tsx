'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

const preferenceKey = 'chat-auto-translate-ja-zh'
const preferenceEvent = 'chat-translation-preference'

export default function MessageTranslation({ content, isResponding }: {
  content: string
  isResponding?: boolean
}) {
  const [auto, setAuto] = useState(false)
  const [translation, setTranslation] = useState('')
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const requestRef = useRef<AbortController | null>(null)
  const wasStreaming = useRef(!!isResponding)

  useEffect(() => {
    const sync = () => {
      try {
        setAuto(localStorage.getItem(preferenceKey) === '1')
      }
      catch { /* Storage may be unavailable. */ }
    }
    sync()
    window.addEventListener('storage', sync)
    window.addEventListener(preferenceEvent, sync)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener(preferenceEvent, sync)
    }
  }, [])

  const translate = useCallback(async () => {
    requestRef.current?.abort()
    const controller = new AbortController()
    requestRef.current = controller
    setLoading(true)
    setError(false)
    try {
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: content }),
        signal: controller.signal,
      })
      if (!response.ok)
        throw new Error('Translation failed')
      const data = await response.json() as { translation?: string }
      if (!data.translation)
        throw new Error('Translation failed')
      if (!controller.signal.aborted) {
        setTranslation(data.translation)
        setShow(true)
      }
    }
    catch {
      if (!controller.signal.aborted)
        setError(true)
    }
    finally {
      if (!controller.signal.aborted)
        setLoading(false)
    }
  }, [content])

  useEffect(() => {
    setTranslation('')
    setShow(false)
    setLoading(false)
    setError(false)
    if (isResponding)
      wasStreaming.current = true
    // Automatically translate newly completed Japanese replies only.
    if (auto && wasStreaming.current && !isResponding && /[\u3040-\u30ff]/.test(content))
      void translate()
    return () => requestRef.current?.abort()
  }, [auto, content, isResponding, translate])

  const changeAuto = (checked: boolean) => {
    setAuto(checked)
    try {
      localStorage.setItem(preferenceKey, checked ? '1' : '0')
      window.dispatchEvent(new Event(preferenceEvent))
    }
    catch { /* The setting lasts for this session. */ }
  }

  if (isResponding || !content.trim())
    return null

  return (
    <div className="ml-2 mt-2 text-sm text-gray-900">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="rounded bg-white px-3 py-1"
          disabled={loading}
          onClick={() => {
            if (show)
              setShow(false)
            else if (translation)
              setShow(true)
            else
              void translate()
          }}
        >
          {loading ? '翻譯中…' : show ? '收起中文' : '翻譯成中文'}
        </button>
        <label className="flex items-center gap-1 rounded bg-white px-2 py-1">
          <input type="checkbox" checked={auto} onChange={e => changeAuto(e.target.checked)} />
          之後自動翻譯
        </label>
      </div>
      {error && <p role="alert" className="mt-2 bg-white p-2">翻譯失敗，請稍後重試。</p>}
      {show && <div className="mt-2 whitespace-pre-wrap break-words rounded-xl bg-gray-100 px-4 py-3">{translation}</div>}
    </div>
  )
}
