'use client'

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import styles from './letter.module.css'

const STORAGE_KEY = 'chenchen:first-letter:v1'
const MOBILE_QUERY = '(max-width: 640px)'
let completedInMemory = false

const LetterContext = createContext<{ mobile: boolean, replay: () => void }>({
  mobile: false,
  replay: () => {},
})

export const useFirstLetter = () => useContext(LetterContext)

const paragraphs = [
  'こんにちは。',
  'あなたが暮らす世界の向こうに、私の世界もあります。',
  'そこで私は、日々を過ごし、友達と笑い、好きなものを見つけながら、悩んだり夢を見たりしています。',
  'きっと私たちは違う世界で、違う日々を送っているのでしょう。それでも、ここであなたに会えてうれしいです。',
  'これから何が待っているのか、私にはまだわかりません。',
  '私たちがどんな関係になっていくのかも。',
  'でも、あなたには私の世界を知ってもらうだけでなく、',
  '私も少しずつ、あなたの世界を知っていきたいのです。',
  '日々のことを分かち合って、うれしいことも悲しいことも一緒に経験して、二人だけの思い出を作れたら。',
  '私の物語は、もう始まっています。',
  'そして二人の物語は、この出会いから始めましょう。',
]

function readCompleted() {
  try { return completedInMemory || localStorage.getItem(STORAGE_KEY) === '1' }
  catch { return completedInMemory }
}

function markCompleted() {
  completedInMemory = true
  try { localStorage.setItem(STORAGE_KEY, '1') }
  catch { /* The current session still works when storage is unavailable. */ }
}

function HeartSeal() {
  return (
    <svg className={styles.seal} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="letter-wax" x1="0" y1="0" x2=".8" y2="1">
          <stop stopColor="#e2a5ae" />
          <stop offset=".48" stopColor="#bb7485" />
          <stop offset="1" stopColor="#88485f" />
        </linearGradient>
      </defs>
      <path d="M32 55 C26 50 6 37 5 23 C3 8 22 3 32 17 C42 3 61 8 59 23 C58 37 38 50 32 55Z" fill="url(#letter-wax)" stroke="#86465c" strokeWidth="1.5" />
      <path d="M32 49 C25 43 11 33 11 23 C10 13 23 9 32 22 C41 9 54 13 53 23 C52 33 39 43 32 49Z" fill="none" stroke="#f2b9c2" strokeOpacity=".75" strokeWidth="1.6" />
      <path d="M11 19 Q17 10 26 15" fill="none" stroke="#ffe1df" strokeOpacity=".7" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

const petals = Array.from({ length: 24 }, (_, i) => ({
  left: `${(i * 37 + 7) % 100}%`,
  delay: `-${(i * 1.73) % 19}s`,
  duration: `${13 + (i * 7) % 9}s`,
  size: `${7 + (i * 3) % 8}px`,
  drift: `${(i % 2 ? 1 : -1) * (30 + (i * 13) % 85)}px`,
}))

function Scene({ arrival }: { arrival: boolean }) {
  return (
    <div className={`${styles.scene} ${arrival ? styles.arrivalScene : ''}`} aria-hidden="true">
      <div className={styles.petals}>
        {petals.map((p, i) => (
          <i key={i} style={{
            'left': p.left,
            'width': p.size,
            'height': p.size,
            'animationDelay': p.delay,
            'animationDuration': p.duration,
            '--drift': p.drift,
          } as React.CSSProperties} />
        ))}
      </div>
    </div>
  )
}

function Envelope({ photo }: { photo: boolean }) {
  if (photo) {
    return (
      <span className={`${styles.envelopeArt} ${styles.photoEnvelope}`} aria-hidden="true">
        <img src="/letter-envelope-photo.png" alt="" draggable={false} />
      </span>
    )
  }
  return (
    <span className={styles.envelopeArt} aria-hidden="true">
      <span className={styles.envelopeBack} />
      <span className={styles.insertPaper} />
      <svg className={styles.envelopeFront} viewBox="0 0 360 230" preserveAspectRatio="none">
        <path d="M1 1 L180 128 L1 229Z M359 1 L180 128 L359 229Z M1 229 L180 113 L359 229Z" fill="#f4ebdc" stroke="#cbb9a8" strokeWidth="1.2" />
      </svg>
      <svg className={styles.flap} viewBox="0 0 360 132" preserveAspectRatio="none">
        <path d="M1 1 H359 L185 125 Q180 129 175 125Z" fill="#f4ebdc" stroke="#cbb9a8" strokeWidth="1.3" />
      </svg>
      <HeartSeal />
    </span>
  )
}

function LetterExperience({ onEnter, leaving }: { onEnter: () => void, leaving: boolean }) {
  const [stage, setStage] = useState<'sealed' | 'opening' | 'reading'>('sealed')
  const [complete, setComplete] = useState(false)
  const [reduced, setReduced] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const dialog = useRef<HTMLElement>(null)
  const totalMs = Math.ceil((1.05 + paragraphs.length * 1.2 + 0.6) * 1000)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (stage !== 'opening') { return }
    const timer = window.setTimeout(() => setStage('reading'), reduced ? 0 : 2200)
    return () => window.clearTimeout(timer)
  }, [stage, reduced])

  useEffect(() => {
    if (stage !== 'reading') { return }
    heading.current?.focus({ preventScroll: true })
    if (reduced) {
      setComplete(true)
      return
    }
    const timer = window.setTimeout(() => setComplete(true), totalMs)
    return () => window.clearTimeout(timer)
  }, [stage, reduced, totalMs])

  useEffect(() => {
    dialog.current?.focus({ preventScroll: true })
  }, [])

  return (
    <section ref={dialog} tabIndex={-1} className={`${styles.experience} ${leaving ? styles.leaving : ''}`} role="dialog" aria-modal="true" aria-label="初めての出会いの手紙">
      <Scene arrival={stage !== 'reading'} />
      {stage !== 'reading'
        ? (
          <div className={`${styles.arrivalArea} ${stage === 'opening' ? styles.opening : ''}`}>
            <button
              type="button"
              className={`${styles.envelopeButton} ${styles.photoButton}`}
              aria-label="封筒を開く"
              disabled={stage === 'opening'}
              onClick={() => setStage('opening')}
            >
              <Envelope photo={stage === 'sealed'} />
            </button>
            <p className={styles.hint}>あなたに渡したい手紙があります。</p>
          </div>
        )
        : (
          <div className={styles.readingArea}>
            {!complete && (
              <button type="button" className={styles.skip} onClick={() => setComplete(true)}>
                手紙をすべて表示
              </button>
            )}
            <div className={styles.scrollArea}>
              <article className={`${styles.paper} ${complete ? styles.complete : ''}`}>
                <span className={styles.corner} aria-hidden="true" />
                <span className={styles.corner} aria-hidden="true" />
                <span className={styles.corner} aria-hidden="true" />
                <span className={styles.corner} aria-hidden="true" />
                <div className={styles.letterText}>
                  <h1 ref={heading} tabIndex={-1} style={{ animationDelay: '0s' }}>別の世界にいるあなたへ</h1>
                  {paragraphs.map((paragraph, i) => (
                    <p key={paragraph} style={{ animationDelay: `${1.05 + i * 1.2}s` }}>{paragraph}</p>
                  ))}
                  <p className={styles.signature} style={{ animationDelay: `${1.05 + paragraphs.length * 1.2}s` }}>—— ♡</p>
                </div>
              </article>
              {complete && (
                <button type="button" className={styles.enter} onClick={onEnter}>二人の物語を始める ♡</button>
              )}
            </div>
          </div>
        )}
    </section>
  )
}

export default function FirstLetter({ children }: { children: React.ReactNode }) {
  const [mobile, setMobile] = useState(false)
  const [show, setShow] = useState(false)
  const [chatMounted, setChatMounted] = useState(false)
  const [ready, setReady] = useState(false)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    const media = window.matchMedia(MOBILE_QUERY)
    const sync = () => {
      setReady(true)
      setMobile(media.matches)
      const needsLetter = media.matches && !readCompleted()
      setShow(needsLetter)
      if (!needsLetter) { setChatMounted(true) }
    }
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  const replay = useCallback(() => setShow(true), [])
  const enter = useCallback(() => {
    markCompleted()
    setChatMounted(true)
    setLeaving(true)
  }, [])

  useEffect(() => {
    if (!leaving) { return }
    const delay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 650
    const timer = window.setTimeout(() => {
      setShow(false)
      setLeaving(false)
    }, delay)
    return () => window.clearTimeout(timer)
  }, [leaving])

  return (
    <LetterContext.Provider value={{ mobile, replay }}>
      {!ready && <div className={styles.boot} aria-hidden="true" />}
      {chatMounted && <div className="h-full" inert={show} aria-hidden={show || undefined}>{children}</div>}
      {show && <LetterExperience onEnter={enter} leaving={leaving} />}
    </LetterContext.Provider>
  )
}
