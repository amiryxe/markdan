import type { UiLang } from '../lib/types'
import { t } from '../i18n'

interface Props {
  lang: UiLang
  query: string
  replacement: string
  matchCase: boolean
  status: string
  onQuery: (value: string) => void
  onReplacement: (value: string) => void
  onMatchCase: (value: boolean) => void
  onNext: () => void
  onPrev: () => void
  onReplace: () => void
  onReplaceAll: () => void
  onClose: () => void
}

export function FindBar(props: Props) {
  const { lang } = props
  return (
    <div className="findbar">
      <input
        autoFocus
        value={props.query}
        placeholder={t(lang, 'findPlaceholder')}
        onChange={(event) => props.onQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') props.onNext()
          if (event.key === 'Escape') props.onClose()
        }}
      />
      <input
        value={props.replacement}
        placeholder={t(lang, 'replacePlaceholder')}
        onChange={(event) => props.onReplacement(event.target.value)}
      />
      <label className="check">
        <input type="checkbox" checked={props.matchCase} onChange={(event) => props.onMatchCase(event.target.checked)} />
        {t(lang, 'matchCase')}
      </label>
      <button type="button" className="text-btn" onClick={props.onPrev}>{t(lang, 'prev')}</button>
      <button type="button" className="text-btn" onClick={props.onNext}>{t(lang, 'next')}</button>
      <button type="button" className="text-btn" onClick={props.onReplace}>{t(lang, 'replaceOne')}</button>
      <button type="button" className="text-btn" onClick={props.onReplaceAll}>{t(lang, 'replaceAll')}</button>
      <span>{props.status}</span>
      <button type="button" className="text-btn" onClick={props.onClose}>{t(lang, 'close')}</button>
    </div>
  )
}
