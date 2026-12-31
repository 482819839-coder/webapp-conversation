import type { Viewport } from 'next'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
}
import { getLocaleOnServer } from '@/i18n/server'
import MobileZoomControl from '@/app/components/mobile-zoom-control'

import './styles/globals.css'
import './styles/markdown.scss'

const LocaleLayout = async ({
  children,
}: {
  children: React.ReactNode
}) => {
  const locale = await getLocaleOnServer()
  return (
    <html lang={locale ?? 'en'} className="h-full overflow-hidden overscroll-none">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="芊芊" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="theme-color" content="#ffffff" />
      </head>
      <body className="h-full overflow-hidden overscroll-none">
  <MobileZoomControl />
  <div
    aria-hidden="true"
    style={{
      position: 'fixed',
      inset: 0,
      width: '100%',
      height: '100lvh',
      backgroundImage: "url('/51F9AC97-B625-4994-84FE-82E1FFB25074.png')",
      backgroundSize: 'cover',
      backgroundPosition: 'center top',
      backgroundRepeat: 'no-repeat',
      pointerEvents: 'none',
      zIndex: 0,
    }}
  />
  <div className="relative z-10 h-full overflow-hidden">
          <div className="h-full w-full min-w-0">
            {children}
          </div>
        </div>
      </body>
    </html>
  )
}

export default LocaleLayout
