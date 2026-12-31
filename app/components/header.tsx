'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { EllipsisHorizontalIcon, HeartIcon } from '@heroicons/react/24/outline'
import { useFirstLetter } from '@/app/components/first-letter'

export interface IHeaderProps {
  title: string
  onShowSideBar?: () => void
}

const Header: React.FC<IHeaderProps> = ({ onShowSideBar }) => {
  const [showMore, setShowMore] = useState(false)
  const [settings, setSettings] = useState(false)
  const { mobile, replay } = useFirstLetter()

  const closeMenu = useCallback(() => {
    setShowMore(false)
    setSettings(false)
  }, [])

  useEffect(() => {
    if (!showMore)
    { return }
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape')
      { closeMenu() }
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [showMore, closeMenu])

  return (
    <>
      {showMore && <button type="button" aria-label="メニューを閉じる" className="fixed inset-0 z-[59] bg-transparent" onClick={closeMenu} />}
      <header
        className="absolute inset-x-0 top-0 z-[60] flex items-center justify-between px-4"
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)', height: 'calc(3.5rem + env(safe-area-inset-top, 0px))' }}
      >
        <div className="flex min-w-0 items-center gap-2">
          <img
            src="/icon-512.png"
            alt=""
            className="h-9 w-9 shrink-0 rounded-full object-cover"
          />
          <span className="text-base font-semibold text-gray-900">チェンチェン</span>
        </div>
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="pointer-events-none flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-rose-500">
            <HeartIcon className="h-5 w-5" />
          </span>
          <button
            type="button"
            aria-label="その他"
            aria-expanded={showMore}
            onClick={() => { setShowMore(!showMore); setSettings(false) }}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-gray-800"
          >
            <EllipsisHorizontalIcon className="h-6 w-6" />
          </button>
        </div>
        {showMore && (
          <div className="absolute right-4 top-full mt-1 min-w-[140px] rounded-xl bg-white p-2 text-sm text-gray-900 shadow-lg">
            {settings
              ? <>
                <button type="button" className="block w-full rounded-lg px-3 py-2 text-left hover:bg-gray-100" onClick={() => { closeMenu(); replay() }}>
                  二人の最初の手紙を読み返す
                </button>
                <button type="button" className="block w-full rounded-lg px-3 py-2 text-left hover:bg-gray-100" onClick={() => setSettings(false)}>
                  戻る
                </button>
              </>
              : <>
                <button type="button" className="block w-full rounded-lg px-3 py-2 text-left hover:bg-gray-100" onClick={() => { closeMenu(); onShowSideBar?.() }}>
                  チャット履歴
                </button>
                {mobile && <button type="button" className="block w-full rounded-lg px-3 py-2 text-left hover:bg-gray-100" onClick={() => setSettings(true)}>設定</button>}
                <button type="button" className="block w-full rounded-lg px-3 py-2 text-left hover:bg-gray-100" onClick={closeMenu}>
                  閉じる
                </button>
              </>}
          </div>
        )}
      </header>
    </>
  )
}

export default React.memo(Header)
