import type { UiLang } from './types'

export function isUiLang(value: string | null): value is UiLang {
  return value === 'fa' || value === 'ar' || value === 'en'
}

export function isRtlUi(lang: UiLang): boolean {
  return lang === 'fa' || lang === 'ar'
}

export function localeFor(lang: UiLang): string {
  if (lang === 'fa') return 'fa-IR'
  if (lang === 'ar') return 'ar'
  return 'en-US'
}

export function welcomeTitle(lang: UiLang): string {
  if (lang === 'fa') return 'به مارکدان خوش آمدید'
  if (lang === 'ar') return 'مرحبًا بك في ماركدان'
  return 'Welcome to Markdan'
}

export function detectBrowserLang(): UiLang {
  const language = navigator.language.toLowerCase()
  if (language.startsWith('fa')) return 'fa'
  if (language.startsWith('ar')) return 'ar'
  return 'en'
}
