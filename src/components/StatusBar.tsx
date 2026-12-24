import type { DirectionMode, DocStats, UiLang } from '../lib/types'
import { t } from '../i18n'

interface Props {
  lang: UiLang
  stats: DocStats
  line: number
  col: number
  direction: DirectionMode
  saveState: 'saved' | 'saving' | 'error'
}

export function StatusBar({ lang, stats, line, col, direction, saveState }: Props) {
  const locale = lang === 'fa' ? 'fa-IR' : 'en-US'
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
    </footer>
  )
}
