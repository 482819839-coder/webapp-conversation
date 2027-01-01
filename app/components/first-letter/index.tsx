
'use client'

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react'

const STORAGE_KEY = 'chenchen:first-letter:v2'
const MOBILE_QUERY = '(max-width: 640px)'

let completedInMemory = false

const LetterContext = createContext<{
  mobile: boolean
  replay: () => void
}>({
  mobile: false,
  replay: () => {},
})

export const useFirstLetter = () => useContext(LetterContext)

function readCompleted() {
  try {
    return completedInMemory || localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return completedInMemory
  }
}

function markCompleted() {
  completedInMemory = true
  try {
    localStorage.setItem(STORAGE_KEY, '1')
  } catch {
    // 当前会话仍然可以正常使用
  }
}

export default function FirstLetter({
  children,
}: {
  children: React.ReactNode
}) {
  const [mobile, setMobile] = useState(false)
  const [show, setShow] = useState(false)
  const [chatMounted, setChatMounted] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const media = window.matchMedia(MOBILE_QUERY)

    const sync = () => {
      setReady(true)
      setMobile(media.matches)

      const needsLetter = media.matches && !readCompleted()

      setShow(needsLetter)

      if (!needsLetter) {
        setChatMounted(true)
      }
    }

    sync()
    media.addEventListener('change', sync)

    return () => media.removeEventListener('change', sync)
  }, [])

  const replay = useCallback(() => {
    setShow(true)
  }, [])

  const enterChat = useCallback(() => {
    markCompleted()
    setChatMounted(true)
    setShow(false)
  }, [])

  return (
    <LetterContext.Provider value={{ mobile, replay }}>
      {!ready && (
        <div className="fixed inset-0 z-[9999] bg-white" />
      )}

      {chatMounted && (
        <div
          className="h-full"
          inert={show}
          aria-hidden={show || undefined}
        >
          {children}
        </div>
      )}

      {show && (
        <div className="fixed inset-0 z-[9999] bg-black">
          <iframe
            title="芊芊的初次相遇"
            src="/first-meeting/index.html"
            sandbox="allow-scripts"
            className="absolute inset-0 h-full w-full border-0"
          />

          <button
            type="button"
            onClick={enterChat}
            className="absolute right-4 top-4 z-10 rounded-full border border-white/50 bg-black/35 px-4 py-2 text-sm text-white backdrop-blur-md"
          >
            进入聊天 →
          </button>
        </div>
      )}
    </LetterContext.Provider>
  )
}
