import 'server-only'

import { cookies, headers } from 'next/headers'
import Negotiator from 'negotiator'
import { match } from '@formatjs/intl-localematcher'
import type { Locale } from '.'
import { i18n } from '.'

export const getLocaleOnServer = async (): Promise<Locale> => {
  // @ts-expect-error locales are readonly
  const locales: string[] = i18n.locales

  let languages: string[] | undefined

  const localeCookie = (await cookies()).get('locale')
  languages = localeCookie?.value ? [localeCookie.value] : []

  if (!languages.length) {
    const negotiatorHeaders: Record<string, string> = {}
    const headersList = await headers()
    headersList.forEach((value, key) => (negotiatorHeaders[key] = value))

    languages = new Negotiator({ headers: negotiatorHeaders })
      .languages()
      .filter((language) => language !== '*' && language.trim() !== '')
  }

  const matchedLocale = match(
    languages.length ? languages : ['en'],
    locales,
    i18n.defaultLocale
  ) as Locale

  return matchedLocale
}
