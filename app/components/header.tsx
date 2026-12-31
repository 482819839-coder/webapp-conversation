'use client'

import React, { useEffect, useState } from 'react'
import { EllipsisHorizontalIcon, HeartIcon } from '@heroicons/react/24/outline'
import { HeartIcon as FilledHeartIcon } from '@heroicons/react/24/solid'
import { emptyMemory, readMemory, saveMemory } from '@/utils/chat-memory'
import type { MemoryLayer } from '@/utils/chat-memory'

export interface IHeaderProps {
  title: string
  isMobile?: boolean
  onShowSideBar?: () => void
  onCreateNewChat?: () => void
}

const relationships = ['未設定', '朋友', '親密朋友', '戀人'] as const
type Relationship = typeof relationships[number]
const memoryLayers: { key: MemoryLayer, label: string }[] = [
  { key: 'user', label: '用戶記憶' },
  { key: 'experience', label: '共同經歷' },
  { key: 'relationship', label: '關係記憶' },
]

const Header: React.FC<IHeaderProps> = ({ isMobile, onShowSideBar, onCreateNewChat }) => {
  const [panel, setPanel] = useState<'relationship' | 'more' | 'memory' | null>(null)
  const [relationship, setRelationship] = useState<Relationship>('未設定')
  const [memory, setMemory] = useState(emptyMemory)
  const [memoryError, setMemoryError] = useState(false)
  const [memoryLoading, setMemoryLoading] = useState(false)
  const [memoryLoaded, setMemoryLoaded] = useState(false)
  const [clearTurns, setClearTurns] = useState(false)

  const openMemory = async () => {
    setPanel('memory')
    setMemoryError(false)
    setMemoryLoaded(false)
    setClearTurns(false)
    setMemoryLoading(true)
    try {
      setMemory(await readMemory())
      setMemoryLoaded(true)
    }
    catch { setMemoryError(true) }
    finally { setMemoryLoading(false) }
  }

  const persistMemory = async () => {
    setMemoryLoading(true)
    setMemoryError(false)
    const saved = await saveMemory(memory, clearTurns)
    setMemoryLoading(false)
    if (saved)
      setPanel(null)
    else
      setMemoryError(true)
  }

  useEffect(() => {
    try {
      const saved = localStorage.getItem('qianqian-relationship')
      if (relationships.some(item => item === saved))
        setRelationship(saved as Relationship)
    }
    catch { /* Storage unavailable. */ }
  }, [])

  useEffect(() => {
    if (!panel)
      return
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape')
        setPanel(null)
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [panel])

  const chooseRelationship = (value: Relationship) => {
    setRelationship(value)
    try { localStorage.setItem('qianqian-relationship', value) }
    catch { /* Storage unavailable. */ }
    setPanel(null)
  }

  return (
    <>
      {panel && <button type="button" aria-label="關閉選單" className="fixed inset-0 z-[59] bg-transparent" onClick={() => setPanel(null)} />}
      <header
        className="absolute inset-x-0 top-0 z-[60] flex items-center justify-between px-4"
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)', height: 'calc(3.5rem + env(safe-area-inset-top, 0px))' }}
      >
        <div className="flex min-w-0 items-center gap-2">
          <img
            src="/51F9AC97-B625-4994-84FE-82E1FFB25074.png"
            alt=""
            className="h-9 w-9 shrink-0 rounded-full object-cover"
            style={{ objectPosition: '50% 12%' }}
          />
          <span className="text-base font-semibold text-gray-900">芊芊</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="關係"
            aria-expanded={panel === 'relationship'}
            onClick={() => setPanel(panel === 'relationship' ? null : 'relationship')}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-rose-500"
          >
            {relationship === '未設定' ? <HeartIcon className="h-5 w-5" /> : <FilledHeartIcon className="h-5 w-5" />}
          </button>
          <button
            type="button"
            aria-label="更多"
            aria-expanded={panel === 'more'}
            onClick={() => setPanel(panel === 'more' ? null : 'more')}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-gray-800"
          >
            <EllipsisHorizontalIcon className="h-6 w-6" />
          </button>
        </div>
        {panel && panel !== 'memory' && (
          <div className="absolute right-4 top-full mt-1 min-w-[160px] rounded-xl bg-white p-2 text-sm text-gray-900 shadow-lg">
            {panel === 'relationship' ? (
              <>
                <p className="px-3 py-2 font-semibold">關係</p>
                {relationships.map(value => (
                  <button
                    key={value}
                    type="button"
                    className="block w-full rounded-lg px-3 py-2 text-left hover:bg-gray-100"
                    onClick={() => chooseRelationship(value)}
                  >
                    {value}{relationship === value ? ' ✓' : ''}
                  </button>
                ))}
              </>
            ) : (
              <>
                {onCreateNewChat && (
                  <button type="button" className="block w-full rounded-lg px-3 py-2 text-left hover:bg-gray-100" onClick={() => { setPanel(null); onCreateNewChat() }}>
                    新增對話
                  </button>
                )}
                {isMobile && onShowSideBar && (
                  <button type="button" className="block w-full rounded-lg px-3 py-2 text-left hover:bg-gray-100" onClick={() => { setPanel(null); onShowSideBar() }}>
                    聊天紀錄
                  </button>
                )}
                <button type="button" className="block w-full rounded-lg px-3 py-2 text-left hover:bg-gray-100" onClick={() => setPanel('relationship')}>
                  關係設定
                </button>
                <button type="button" className="block w-full rounded-lg px-3 py-2 text-left hover:bg-gray-100" onClick={() => { void openMemory() }}>
                  對話記憶
                </button>
                <button type="button" className="block w-full rounded-lg px-3 py-2 text-left hover:bg-gray-100" onClick={() => setPanel(null)}>
                  關閉
                </button>
              </>
            )}
          </div>
        )}
        {panel === 'memory' && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/30 p-4" role="dialog" aria-modal="true" aria-label="對話記憶">
            <div className="max-h-[80dvh] w-full max-w-sm overflow-y-auto rounded-2xl bg-white p-4 text-sm text-gray-900 shadow-lg">
              <h2 className="text-lg font-semibold">對話記憶</h2>
              <p className="mt-2 text-gray-600">記憶保存在 Cloudflare D1，依目前瀏覽器的會話區分。每累積 4 輪會嘗試呼叫 Dify 整理三層記憶，會消耗模型額度。清空不會刪除 Dify 已有的聊天紀錄。</p>
              {memoryLoading && <p className="mt-2">載入中…</p>}
              {memoryLoaded && <>
              <label className="mt-3 flex items-center gap-2">
                <input type="checkbox" checked={memory.enabled} onChange={e => setMemory({ ...memory, enabled: e.target.checked })} />
                啟用跨對話記憶
              </label>
              <label className="mt-3 block font-medium" htmlFor="memory-notes">固定記憶</label>
              <textarea id="memory-notes" className="mt-1 min-h-20 w-full rounded-lg border border-gray-300 p-2" maxLength={2000} value={memory.notes} placeholder="例如名字、喜好或希望芊芊記住的事" onChange={e => setMemory({ ...memory, notes: e.target.value })} />
              {memoryLayers.map(layer => {
                const facts = (memory.facts || []).filter(fact => fact.layer === layer.key)
                return (
                  <section key={layer.key} className="mt-3 rounded-lg border border-gray-200 p-2">
                    <h3 className="font-medium">{layer.label}</h3>
                    {facts.length ? facts.map((fact, index) => (
                      <p key={index} className="mt-1 break-words text-gray-600">{fact.content}<span className="block text-xs">原文：{fact.evidence}</span></p>
                    )) : <p className="mt-1 text-gray-500">尚無記憶</p>}
                  </section>
                )
              })}
              <p className="mt-3 font-medium">最近記錄（最多 12 輪）</p>
              <div className="mt-1 max-h-32 overflow-y-auto text-gray-600">
                {memory.turns.length ? memory.turns.map((turn, index) => (
                  <p key={index} className="mb-2 break-words">你：{turn.user}<br />芊芊：{turn.assistant}</p>
                )) : <p>尚無記錄</p>}
              </div>
              <div className="mt-4 flex flex-wrap justify-end gap-2">
                <button type="button" className="rounded-lg px-2 py-2 text-rose-600" onClick={() => { setMemory({ ...memory, notes: '', turns: [], facts: [] }); setClearTurns(true) }}>清空記憶</button>
                <button type="button" className="rounded-lg px-2 py-2" onClick={() => setPanel(null)}>取消</button>
                <button type="button" disabled={memoryLoading} className="rounded-lg bg-gray-900 px-3 py-2 text-white" onClick={() => { void persistMemory() }}>儲存</button>
              </div>
              </>}
              {!memoryLoaded && !memoryLoading && <button type="button" className="mt-3 rounded-lg px-2 py-2" onClick={() => setPanel(null)}>關閉</button>}
              {memoryError && <p role="alert" className="mt-2 text-rose-600">無法連接或儲存記憶資料庫。</p>}
            </div>
          </div>
        )}
      </header>
    </>
  )
}

export default React.memo(Header)

