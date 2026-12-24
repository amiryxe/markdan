import type { UiLang } from '../lib/types'
import { ar } from './ar'
import { en, type MessageKey } from './en'
import { fa } from './fa'

const dictionaries = { en, fa, ar }

export function t(lang: UiLang, key: MessageKey): string {
  return dictionaries[lang][key]
}

export type { MessageKey }
