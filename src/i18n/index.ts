import type { UiLang } from '../lib/types'
import { en, type MessageKey } from './en'
import { fa } from './fa'

const dictionaries = { en, fa }

export function t(lang: UiLang, key: MessageKey): string {
  return dictionaries[lang][key]
}

export type { MessageKey }
