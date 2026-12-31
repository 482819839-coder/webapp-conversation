'use client'

import React, { useEffect, useState } from 'react'
import { EllipsisHorizontalIcon, HeartIcon } from '@heroicons/react/24/outline'
import { HeartIcon as FilledHeartIcon } from '@heroicons/react/24/solid'

export interface IHeaderProps {
  title: string
  isMobile?: boolean
  onShowSideBar?: () => void
  onCreateNewChat?: () => void
}

const relationships = ['未設定', '朋友', '親密朋友', '戀人'] as const
type Relationship = typeof relationships[number]

const Header: React.FC<IHeaderProps> = ({ isMobile, onShowSideBar, onCreateNewChat }) => {
  const [panel, setPanel] = useState<'relationship' | 'more' | null>(null)
  const [relationship, setRelationship] = useState<Relationship>('未設定')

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
        {panel && (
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
                <button type="button" className="block w-full rounded-lg px-3 py-2 text-left hover:bg-gray-100" onClick={() => setPanel(null)}>
                  關閉
                </button>
              </>
            )}
          </div>
        )}
      </header>
    </>
  )
}

export default React.memo(Header)

