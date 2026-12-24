import { useEffect, useId, useRef, useState } from 'react'
import { t } from '../i18n'
import type { UiLang } from '../lib/types'
import { IconCheck, IconChevron, IconGlobe } from './icons'

const LANGS: Array<{ id: UiLang; label: string; short: string }> = [
  { id: 'fa', label: 'فارسی', short: 'FA' },
  { id: 'ar', label: 'العربية', short: 'AR' },
  { id: 'en', label: 'English', short: 'EN' },
]

interface Props {
  lang: UiLang
  onChange: (lang: UiLang) => void
}

export function LanguageMenu({ lang, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const menuId = useId()
  const current = LANGS.find((item) => item.id === lang) ?? LANGS[2]

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        setOpen(false)
        root.current?.querySelector<HTMLButtonElement>('.lang-trigger')?.focus()
      }
    }
    window.addEventListener('pointerdown', onPointer)
    window.addEventListener('keydown', onKey, true)
    return () => {
      window.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('keydown', onKey, true)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const active = root.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')
    active?.focus()
  }, [open])

  const move = (delta: number) => {
    const items = [...(root.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]') ?? [])]
    const index = items.findIndex((item) => item === document.activeElement)
    const next = items[(index + delta + items.length) % items.length]
    next?.focus()
  }

  return (
    <div className="lang-menu" ref={root}>
      <button
        type="button"
        className="lang-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={t(lang, 'language')}
        title={t(lang, 'language')}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            setOpen(true)
          }
        }}
      >
        <IconGlobe />
        <span>{current.short}</span>
        <IconChevron />
      </button>
      {open ? (
        <div className="lang-dropdown" id={menuId} role="menu" aria-label={t(lang, 'language')}>
          {LANGS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitemradio"
              aria-checked={item.id === lang}
              className={item.id === lang ? 'active' : ''}
              onClick={() => {
                onChange(item.id)
                setOpen(false)
              }}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown') {
                  event.preventDefault()
                  move(1)
                } else if (event.key === 'ArrowUp') {
                  event.preventDefault()
                  move(-1)
                } else if (event.key === 'Home') {
                  event.preventDefault()
                  root.current?.querySelector<HTMLButtonElement>('[role="menuitemradio"]')?.focus()
                } else if (event.key === 'End') {
                  event.preventDefault()
                  const items = root.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]')
                  items?.[items.length - 1]?.focus()
                }
              }}
            >
              <span>{item.label}</span>
              {item.id === lang ? <IconCheck /> : <span className="lang-check-slot" />}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
