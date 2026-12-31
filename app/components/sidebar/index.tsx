import React, { useEffect, useState } from 'react'
import type { FC } from 'react'
import { ArrowLeftIcon, MagnifyingGlassIcon, PencilSquareIcon } from '@heroicons/react/24/outline'
import type { ConversationItem } from '@/types/app'
import { displayQuery } from '@/utils/chat-memory'

export interface ISidebarProps {
  copyRight: string
  currentId: string
  onCurrentIdChange: (id: string) => void
  list: ConversationItem[]
  onClose?: () => void
}

function formatTime(timestamp?: number): string {
  if (!timestamp)
    return ''
  const date = new Date(timestamp < 1e12 ? timestamp * 1000 : timestamp)
  if (Number.isNaN(date.getTime()))
    return ''
  const today = new Date()
  if (date.toDateString() === today.toDateString())
    return date.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit', hour12: false })
  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)
  if (date.toDateString() === yesterday.toDateString())
    return '昨日'
  return date.toLocaleDateString('ja-JP', date.getFullYear() === today.getFullYear()
    ? { month: 'numeric', day: 'numeric' }
    : { year: 'numeric', month: 'numeric', day: 'numeric' })
}

function previewText(text?: string): string {
  return displayQuery(text || '').replace(/```[\s\S]*?```/g, '[コード]').replace(/[*_`#]/g, '').replace(/\s+/g, ' ').trim()
}

const Sidebar: FC<ISidebarProps> = ({ currentId, onCurrentIdChange, list, onClose }) => {
  const [previews, setPreviews] = useState<Record<string, ConversationItem>>({})
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!list.length)
      return
    const controller = new AbortController()
    setLoading(true)
    fetch('/api/conversations?previews=1', { cache: 'no-store', signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then((data: { data?: ConversationItem[] } | null) => {
        if (!controller.signal.aborted && Array.isArray(data?.data))
          setPreviews(Object.fromEntries(data.data.map(item => [item.id, item])))
      })
      .catch(() => {})
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [list])

  const filtered = list.filter(item => {
    const preview = previews[item.id]?.preview || ''
    return `${item.name || ''} ${preview}`.toLowerCase().includes(search.trim().toLowerCase())
  })

  return (
    <aside className={`flex min-h-0 shrink-0 flex-col overflow-hidden bg-[#ededed] text-gray-900 ${onClose ? 'h-full w-full' : 'h-full w-[244px] border-r border-gray-200'}`}>
      <div className="flex shrink-0 items-center gap-3 px-4 pb-3 pt-3" style={{ paddingTop: onClose ? 'calc(env(safe-area-inset-top, 0px) + 12px)' : undefined }}>
        {onClose && <button type="button" aria-label="チャットに戻る" onClick={onClose}><ArrowLeftIcon className="h-5 w-5" /></button>}
        <h2 className="flex-1 text-lg font-semibold">チャット履歴</h2>
        <button type="button" aria-label="新しい会話" onClick={() => onCurrentIdChange('-1')} className="rounded-lg p-1 hover:bg-gray-300">
          <PencilSquareIcon className="h-6 w-6" />
        </button>
      </div>
      <div className="px-3 pb-3">
        <label className="flex items-center gap-2 rounded-md bg-white px-3 py-2 text-gray-500">
          <MagnifyingGlassIcon className="h-4 w-4 shrink-0" />
          <input className="min-w-0 flex-1 bg-transparent text-sm text-gray-900 outline-none" value={search} onChange={e => setSearch(e.target.value)} placeholder="チャット履歴を検索" />
        </label>
      </div>
      <nav className="min-h-0 flex-1 overflow-y-auto bg-white" aria-label="チャット履歴">
        {filtered.map((item) => {
          const preview = previews[item.id] || item
          const text = previewText(preview.preview)
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onCurrentIdChange(item.id)}
              aria-current={item.id === currentId ? 'true' : undefined}
              className={`flex w-full items-center gap-3 px-4 py-3 text-left ${item.id === currentId ? 'bg-gray-100' : 'hover:bg-gray-50'}`}
            >
              <img src="/51F9AC97-B625-4994-84FE-82E1FFB25074.png" alt="" className="h-12 w-12 shrink-0 rounded-md object-cover" style={{ objectPosition: '50% 12%' }} />
              <span className="min-w-0 flex-1 border-b border-gray-200 pb-3">
                <span className="flex items-baseline gap-2">
                  <span className="min-w-0 flex-1 truncate text-base font-medium">{item.name || '芊芊'}</span>
                  <span className="shrink-0 text-xs text-gray-500">{formatTime(preview.preview_at || item.updated_at || item.created_at)}</span>
                </span>
                <span className="mt-1 block truncate text-sm text-gray-500">{text || (loading ? '読み込み中…' : 'メッセージはありません')}</span>
              </span>
            </button>
          )
        })}
        {!filtered.length && <p className="p-6 text-center text-sm text-gray-500">{search ? '一致する履歴がありません' : 'チャット履歴はありません'}</p>}
      </nav>
      {onClose && <div className="shrink-0 bg-[#ededed]" style={{ height: 'env(safe-area-inset-bottom, 0px)' }} />}
    </aside>
  )
}

export default React.memo(Sidebar)
