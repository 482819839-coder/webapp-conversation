'use client'

import type { ReactNode } from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const preferenceKey = 'chat-auto-translate-ja-zh'
const preferenceEvent = 'chat-translation-preference'

export default function MessageTranslation({ content, isResponding, children }: {
  content: string
  isResponding?: boolean
  children: ReactNode
}) {
  const [auto, setAuto] = useState(false)
  const [translation, setTranslation] = useState('')
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [menu, setMenu] = useState<{ x: number, y: number } | null>(null)
  const requestRef = useRef<AbortController | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const start = useRef({ x: 0, y: 0 })
  const pressed = useRef(false)
  const touching = useRef(false)
  const openedAt = useRef(0)
  const wasStreaming = useRef(!!isResponding)
  const lastAuto = useRef('')

  const cancelPress = useCallback(() => {
    if (timer.current !== null)
      clearTimeout(timer.current)
    timer.current = null
  }, [])

  useEffect(() => {
    const sync = () => {
      try { setAuto(localStorage.getItem(preferenceKey) === '1') }
      catch { /* Storage unavailable. */ }
    }
    sync()
    window.addEventListener('storage', sync)
    window.addEventListener(preferenceEvent, sync)
    window.addEventListener('scroll', cancelPress, true)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener(preferenceEvent, sync)
      window.removeEventListener('scroll', cancelPress, true)
      cancelPress()
      requestRef.current?.abort()
    }
  }, [cancelPress])

  const translate = useCallback(async () => {
    requestRef.current?.abort()
    const controller = new AbortController()
    requestRef.current = controller
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: content }),
        signal: controller.signal,
      })
      if (response.status === 503) {
        if (!controller.signal.aborted)
          setError('翻譯服務尚未設定，請聯絡管理員。')
        return
      }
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
        setError('翻譯失敗，請長按重試。')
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
    setError('')
    setMenu(null)
    return () => requestRef.current?.abort()
  }, [content])

  useEffect(() => {
    if (isResponding)
      wasStreaming.current = true
    if (auto && wasStreaming.current && !isResponding
      && /[\u3040-\u30ff]/.test(content) && lastAuto.current !== content) {
      lastAuto.current = content
      void translate()
    }
  }, [auto, content, isResponding, translate])

  const openMenu = (x: number, y: number) => {
    cancelPress()
    window.getSelection()?.removeAllRanges()
    openedAt.current = performance.now()
    setMenu({
      x: Math.max(8, Math.min(x, window.innerWidth - 204)),
      y: Math.max(8, Math.min(y, window.innerHeight - 150)),
    })
  }

  const beginPress = (x: number, y: number, target: EventTarget | null, touch = false) => {
    if (isResponding || !content.trim()
      || (target instanceof Element && target.closest('a,button,input,textarea,select')))
      return
    cancelPress()
    pressed.current = false
    start.current = { x, y }
    timer.current = setTimeout(() => {
      pressed.current = true
      if (!touch)
        openMenu(x, y)
    }, 550)
  }

  const movePress = (x: number, y: number) => {
    if (Math.hypot(x - start.current.x, y - start.current.y) > 10)
      cancelPress()
  }

  const changeAuto = () => {
    const next = !auto
    setAuto(next)
    try {
      localStorage.setItem(preferenceKey, next ? '1' : '0')
      window.dispatchEvent(new Event(preferenceEvent))
    }
    catch { /* Session preference only. */ }
    setMenu(null)
  }

  const chooseTranslate = () => {
    setMenu(null)
    if (show)
      setShow(false)
    else if (translation)
      setShow(true)
    else
      void translate()
  }

  const enabled = !!content.trim() && !isResponding
  return (
    <>
      <div
        style={enabled ? { WebkitTouchCallout: 'none', WebkitUserSelect: 'none', userSelect: 'none' } : undefined}
        onTouchStart={(e) => {
          if (e.touches.length === 1) {
            const touch = e.touches[0]
            touching.current = true
            beginPress(touch.clientX, touch.clientY, e.target, true)
          }
        }}
        onTouchMove={(e) => {
          if (e.touches.length === 1)
            movePress(e.touches[0].clientX, e.touches[0].clientY)
          else
            cancelPress()
        }}
        onTouchEnd={() => {
          touching.current = false
          cancelPress()
          if (pressed.current) {
            const { x, y } = start.current
            setTimeout(() => openMenu(x, y), 60)
          }
        }}
        onTouchCancel={() => {
          touching.current = false
          pressed.current = false
          cancelPress()
        }}
        onPointerDown={(e) => {
          if (e.pointerType === 'mouse' && e.button === 0)
            beginPress(e.clientX, e.clientY, e.target)
        }}
        onPointerMove={(e) => {
          if (e.pointerType === 'mouse')
            movePress(e.clientX, e.clientY)
        }}
        onPointerUp={cancelPress}
        onPointerCancel={cancelPress}
        onPointerLeave={cancelPress}
        onClickCapture={(e) => {
          if (pressed.current) {
            pressed.current = false
            e.preventDefault()
            e.stopPropagation()
          }
        }}
        onContextMenu={(e) => {
          if (enabled && !(e.target as Element).closest('a,button,input,textarea,select')) {
            e.preventDefault()
            if (!touching.current && !pressed.current) {
              pressed.current = true
              openMenu(e.clientX || start.current.x, e.clientY || start.current.y)
            }
          }
        }}
      >
        {children}
      </div>
      {loading && <p className="ml-2 mt-1 text-sm">翻譯中…</p>}
      {error && <p role="alert" className="ml-2 mt-1 bg-white text-sm">{error}</p>}
      {show && <div className="ml-2 mt-2 whitespace-pre-wrap break-words rounded-xl bg-gray-100 px-4 py-3 text-sm">{translation}</div>}
      {menu && createPortal(
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 2147483647, WebkitTouchCallout: 'none', WebkitUserSelect: 'none', userSelect: 'none' }}
          onClick={(e) => {
            if (e.target === e.currentTarget && performance.now() - openedAt.current > 350)
              setMenu(null)
          }}
          onMouseDown={e => e.preventDefault()}
          onContextMenu={e => e.preventDefault()}
        >
          <div
            role="dialog"
            aria-label="訊息選單"
            style={{ position: 'absolute', left: menu.x, top: menu.y, width: 196 }}
            className="rounded-xl bg-white p-1 text-sm text-gray-900 shadow-lg"
            onClick={e => e.stopPropagation()}
          >
            <button type="button" className="block w-full rounded-lg px-3 py-3 text-left hover:bg-gray-100" onClick={chooseTranslate}>
              {show ? '收起中文' : '翻譯成中文'}
            </button>
            <button type="button" className="block w-full rounded-lg px-3 py-3 text-left hover:bg-gray-100" onClick={changeAuto}>
              {auto ? '關閉之後自動翻譯' : '之後自動翻譯'}
            </button>
            <button type="button" className="block w-full rounded-lg px-3 py-2 text-left hover:bg-gray-100" onClick={() => setMenu(null)}>
              取消
            </button>
          </div>
        </div>,
        document.body,
      )}
    </>
  )
}
