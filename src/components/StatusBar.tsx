import type { DirectionMode, DocStats, UiLang } from '../lib/types'
import { localeFor } from '../lib/lang'
import { t } from '../i18n'
import { IconGithub } from './icons'

const CREATOR: Record<UiLang, string> = {
  fa: 'امیر صالحی',
  ar: 'أمير صالحي',
  en: 'Amir Salehi',
}

interface Props {
  lang: UiLang
  stats: DocStats
  line: number
  col: number
  direction: DirectionMode
  saveState: 'saved' | 'saving' | 'error'
}

export function StatusBar({ lang, stats, line, col, direction, saveState }: Props) {
  const locale = localeFor(lang)
  const n = (value: number) => value.toLocaleString(locale)
  const saveLabel = saveState === 'saving' ? t(lang, 'saving') : saveState === 'error' ? t(lang, 'saveFailed') : t(lang, 'saved')

  return (
    <footer className="status">
      <div className="status-group">
        <span>{n(stats.words)} {t(lang, 'words')}</span>
        <span>{n(stats.chars)} {t(lang, 'chars')}</span>
        <span>{n(stats.readingMinutes)} {t(lang, 'reading')}</span>
      </div>
      <div className="status-group">
        <span>{t(lang, 'line')} {n(line)} · {t(lang, 'col')} {n(col)}</span>
        <span>{t(lang, direction)}</span>
        <span>{saveLabel}</span>
      </div>
      <div className="status-group status-credit">
        <a href="https://amirsalehi.ir" target="_blank" rel="noopener noreferrer">{CREATOR[lang]}</a>
        <a href="https://github.com/amiryxe/markdan" target="_blank" rel="noopener noreferrer">
          <IconGithub />
          GitHub
        </a>
      </div>
    </footer>
  )
}
