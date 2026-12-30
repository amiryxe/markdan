import { ChevronDown, ChevronUp, Replace, ReplaceAll, Search, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { UiLang } from '../lib/types'
import { t } from '../i18n'

interface Props {
  lang: UiLang
  query: string
  replacement: string
  matchCase: boolean
  current: number
  total: number
  focusRequest: number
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
  const { lang, total, focusRequest } = props
  const searchRef = useRef<HTMLInputElement>(null)
  const replaceRef = useRef<HTMLInputElement>(null)
  const disabled = total === 0

  useEffect(() => {
    searchRef.current?.focus()
    searchRef.current?.select()
  }, [focusRequest])

  const run = (action: () => void, fallback?: HTMLInputElement | null) => {
    const focused = document.activeElement
    action()
    window.requestAnimationFrame(() => {
      if (focused instanceof HTMLButtonElement && focused.disabled && document.activeElement === document.body) {
        ;(fallback ?? searchRef.current)?.focus({ preventScroll: true })
      }
    })
  }

  const prevTitle = `${t(lang, 'prev')} (Shift+Enter)`
  const nextTitle = `${t(lang, 'next')} (Enter)`
  const closeTitle = `${t(lang, 'close')} (Esc)`

  return (
    <div
      className="findbar"
      role="search"
      aria-label={t(lang, 'findPlaceholder')}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) return
        if (event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          props.onClose()
        }
      }}
    >
      <div className="find-search-group">
        <div className="find-field find-input-wrap">
          <Search className="find-search-icon" size={15} strokeWidth={1.65} aria-hidden="true" />
          <input
            ref={searchRef}
            type="text"
            autoFocus
            value={props.query}
            dir={props.query ? 'auto' : undefined}
            placeholder={t(lang, 'findPlaceholder')}
            aria-label={t(lang, 'findPlaceholder')}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => props.onQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
              event.preventDefault()
              if (!disabled) run(event.shiftKey ? props.onPrev : props.onNext)
            }}
          />
          {props.query ? (
            <>
              <span
                className="find-count"
                dir="ltr"
                role="status"
                aria-live="polite"
                title={total === 0 ? t(lang, 'noMatches') : undefined}
              >
                {total > 0 ? `${props.current} / ${total}` : '0'}
              </span>
              <button
                type="button"
                className="find-btn find-clear"
                title={t(lang, 'clearSearch')}
                aria-label={t(lang, 'clearSearch')}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  props.onQuery('')
                  searchRef.current?.focus()
                }}
              >
                <X size={13} strokeWidth={1.65} aria-hidden="true" />
              </button>
            </>
          ) : null}
        </div>
        <button
          type="button"
          className={`find-btn find-case${props.matchCase ? ' active' : ''}`}
          aria-pressed={props.matchCase}
          title={t(lang, 'matchCase')}
          aria-label={t(lang, 'matchCase')}
          onClick={() => props.onMatchCase(!props.matchCase)}
        >
          <span dir="ltr" aria-hidden="true">Aa</span>
        </button>
        <div className="find-nav">
          <button
            type="button"
            className="find-btn find-icon-btn"
            title={prevTitle}
            aria-label={prevTitle}
            disabled={disabled}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => run(props.onPrev)}
          >
            <ChevronUp size={16} strokeWidth={1.65} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="find-btn find-icon-btn"
            title={nextTitle}
            aria-label={nextTitle}
            disabled={disabled}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => run(props.onNext)}
          >
            <ChevronDown size={16} strokeWidth={1.65} aria-hidden="true" />
          </button>
        </div>
      </div>

      <span className="find-sep" aria-hidden="true" />

      <div className="find-replace-group">
        <div className="find-field find-replace-wrap">
          <input
            ref={replaceRef}
            type="text"
            value={props.replacement}
            dir={props.replacement ? 'auto' : undefined}
            placeholder={t(lang, 'replacePlaceholder')}
            aria-label={t(lang, 'replacePlaceholder')}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => props.onReplacement(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
              event.preventDefault()
              if (!disabled) run(props.onReplace, replaceRef.current)
            }}
          />
        </div>
        <button
          type="button"
          className="find-btn find-action"
          disabled={disabled}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => run(props.onReplace, replaceRef.current)}
        >
          <Replace size={14} strokeWidth={1.65} aria-hidden="true" />
          <span>{t(lang, 'replaceOne')}</span>
        </button>
        <button
          type="button"
          className="find-btn find-action"
          disabled={disabled}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => run(props.onReplaceAll, replaceRef.current)}
        >
          <ReplaceAll size={14} strokeWidth={1.65} aria-hidden="true" />
          <span>{t(lang, 'replaceAll')}</span>
        </button>
      </div>

      <button
        type="button"
        className="find-btn find-close"
        title={closeTitle}
        aria-label={closeTitle}
        onClick={props.onClose}
      >
        <X size={16} strokeWidth={1.65} aria-hidden="true" />
      </button>
    </div>
  )
}
