import 'server-only'

import type { Locale } from '.'

export const getLocaleOnServer = async (): Promise<Locale> => 'ja'
