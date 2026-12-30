import { useEffect, useRef } from 'react'
import { FONT_OPTIONS, fontLabel } from '../lib/fonts'
import { DEFAULT_SETTINGS } from '../lib/storage'
import type { DirectionMode, FontId, FontWeight, Settings, ThemeId, UiLang } from '../lib/types'
import { t } from '../i18n'
import { IconClose } from './icons'

const THEMES: ThemeId[] = ['paper', 'sepia', 'sage', 'midnight', 'nordic', 'rose']

interface Props {
  lang: UiLang
  settings: Settings
  onChange: (patch: Partial<Settings>) => void
  onClose: () => void
  onWelcome: () => void
  onExportBackup: () => void
  onImportBackup: (file: File) => void
}

export function SettingsPanel({ lang, settings, onChange, onClose, onWelcome, onExportBackup, onImportBackup }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const backupRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
  }, [])

  const themeLabel = (id: ThemeId) => {
    const map = {
      paper: 'themePaper',
      sepia: 'themeSepia',
      sage: 'themeSage',
      midnight: 'themeMidnight',
      nordic: 'themeNordic',
      rose: 'themeRose',
    } as const
    return t(lang, map[id])
  }

  const fontButtons = (kinds: Array<'persian' | 'latin' | 'mono'>, current: FontId, key: 'editorFont' | 'previewFont' | 'codeFont') => (
    <div className="font-grid">
      {FONT_OPTIONS.filter((font) => kinds.includes(font.kind)).map((font) => (
        <button
          key={`${key}-${font.id}`}
          type="button"
          className={current === font.id ? 'active' : ''}
          onClick={() => onChange({ [key]: font.id })}
          style={{ fontFamily: font.stack }}
        >
          {fontLabel(font, lang)}
        </button>
      ))}
    </div>
  )

  const reset = () => {
    onChange({
      theme: DEFAULT_SETTINGS.theme,
      defaultDirection: DEFAULT_SETTINGS.defaultDirection,
      editorFont: DEFAULT_SETTINGS.editorFont,
      previewFont: DEFAULT_SETTINGS.previewFont,
      codeFont: DEFAULT_SETTINGS.codeFont,
      fontSize: DEFAULT_SETTINGS.fontSize,
      fontWeight: DEFAULT_SETTINGS.fontWeight,
      lineHeight: DEFAULT_SETTINGS.lineHeight,
      contentMaxWidth: DEFAULT_SETTINGS.contentMaxWidth,
      wordWrap: DEFAULT_SETTINGS.wordWrap,
      tabSize: DEFAULT_SETTINGS.tabSize,
      spellcheck: DEFAULT_SETTINGS.spellcheck,
      lineNumbers: DEFAULT_SETTINGS.lineNumbers,
      syncScroll: DEFAULT_SETTINGS.syncScroll,
    })
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div
        className="settings"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="settings-head">
          <div>
            <h2 id="settings-title">{t(lang, 'settings')}</h2>
            <p>{t(lang, 'settingsSubtitle')}</p>
          </div>
          <button ref={closeRef} type="button" className="icon-btn settings-close" aria-label={t(lang, 'close')} title={t(lang, 'close')} onClick={onClose}>
            <IconClose />
          </button>
        </header>

        <div className="settings-body">
          <section className="settings-section">
            <h3>{t(lang, 'appearance')}</h3>
            <div className="field">
              <label>{t(lang, 'language')}</label>
              <div className="seg">
                <button type="button" className={settings.uiLang === 'fa' ? 'active' : ''} onClick={() => onChange({ uiLang: 'fa' })}>فارسی</button>
                <button type="button" className={settings.uiLang === 'ar' ? 'active' : ''} onClick={() => onChange({ uiLang: 'ar' })}>العربية</button>
                <button type="button" className={settings.uiLang === 'en' ? 'active' : ''} onClick={() => onChange({ uiLang: 'en' })}>English</button>
              </div>
            </div>
            <div className="field">
              <label>{t(lang, 'theme')}</label>
              <div className="theme-grid">
                {THEMES.map((theme) => (
                  <button key={theme} type="button" className={settings.theme === theme ? 'active' : ''} onClick={() => onChange({ theme })}>
                    <span className={`theme-swatch theme-swatch-${theme}`} aria-hidden="true" />
                    <span>{themeLabel(theme)}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="settings-section">
            <h3>{t(lang, 'typography')}</h3>
            <div className="field">
              <label>{t(lang, 'editorFont')}</label>
              {fontButtons(['persian', 'latin'], settings.editorFont, 'editorFont')}
            </div>
            <div className="field">
              <label>{t(lang, 'previewFont')}</label>
              {fontButtons(['persian', 'latin'], settings.previewFont, 'previewFont')}
            </div>
            <div className="field">
              <label>{t(lang, 'codeFont')}</label>
              {fontButtons(['mono'], settings.codeFont, 'codeFont')}
            </div>
            <label className="range-field">
              <span>{t(lang, 'fontSize')}</span>
              <output>{settings.fontSize}</output>
              <input type="range" min={13} max={24} value={settings.fontSize} onChange={(event) => onChange({ fontSize: Number(event.target.value) })} />
            </label>
            <div className="field">
              <label>{t(lang, 'fontWeight')}</label>
              <div className="seg">
                {([
                  [300, 'fontWeightLight'],
                  [400, 'fontWeightRegular'],
                  [500, 'fontWeightMedium'],
                ] as Array<[FontWeight, 'fontWeightLight' | 'fontWeightRegular' | 'fontWeightMedium']>).map(([weight, key]) => (
                  <button key={weight} type="button" className={settings.fontWeight === weight ? 'active' : ''} onClick={() => onChange({ fontWeight: weight })}>
                    {t(lang, key)}
                  </button>
                ))}
              </div>
            </div>
            <label className="range-field">
              <span>{t(lang, 'lineHeight')}</span>
              <output>{settings.lineHeight.toFixed(1)}</output>
              <input type="range" min={1.3} max={2.2} step={0.1} value={settings.lineHeight} onChange={(event) => onChange({ lineHeight: Number(event.target.value) })} />
            </label>
            <label className="range-field">
              <span>{t(lang, 'maxWidth')}</span>
              <output>{settings.contentMaxWidth}</output>
              <input type="range" min={560} max={1100} step={20} value={settings.contentMaxWidth} onChange={(event) => onChange({ contentMaxWidth: Number(event.target.value) })} />
            </label>
          </section>

          <section className="settings-section">
            <h3>{t(lang, 'editorBehavior')}</h3>
            <div className="field">
              <label>{t(lang, 'defaultDirection')}</label>
              <div className="seg">
                {(['auto', 'rtl', 'ltr'] as DirectionMode[]).map((mode) => (
                  <button key={mode} type="button" className={settings.defaultDirection === mode ? 'active' : ''} onClick={() => onChange({ defaultDirection: mode })}>
                    {t(lang, mode)}
                  </button>
                ))}
              </div>
              <small>{t(lang, 'aboutDir')}</small>
            </div>
            <label className="step-field">
              <span>{t(lang, 'tabSize')}</span>
              <input type="number" min={2} max={8} value={settings.tabSize} onChange={(event) => onChange({ tabSize: Number(event.target.value) || DEFAULT_SETTINGS.tabSize })} />
            </label>
            <label className="switch">
              <span>{t(lang, 'wordWrap')}</span>
              <input type="checkbox" checked={settings.wordWrap} onChange={(event) => onChange({ wordWrap: event.target.checked })} />
            </label>
            <label className="switch">
              <span>{t(lang, 'spellcheck')}</span>
              <input type="checkbox" checked={settings.spellcheck} onChange={(event) => onChange({ spellcheck: event.target.checked })} />
            </label>
            <label className="switch">
              <span>{t(lang, 'lineNumbers')}</span>
              <input type="checkbox" checked={settings.lineNumbers} onChange={(event) => onChange({ lineNumbers: event.target.checked })} />
            </label>
            <label className="switch">
              <span>{t(lang, 'syncScroll')}</span>
              <input type="checkbox" checked={settings.syncScroll} onChange={(event) => onChange({ syncScroll: event.target.checked })} />
            </label>
            <button type="button" className="text-btn settings-welcome" onClick={onWelcome}>{t(lang, 'welcomeGuide')}</button>
          </section>

          <section className="settings-section">
            <h3>{t(lang, 'dataBackup')}</h3>
            <div className="settings-backup">
              <button type="button" className="text-btn" onClick={onExportBackup}>{t(lang, 'exportBackup')}</button>
              <button type="button" className="text-btn" onClick={() => backupRef.current?.click()}>{t(lang, 'importBackup')}</button>
            </div>
            <input
              ref={backupRef}
              className="hidden-file"
              type="file"
              accept="application/json,.json"
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (file) onImportBackup(file)
                event.target.value = ''
              }}
            />
          </section>

          <p className="settings-about">
            <span>
              {t(lang, 'createdBy')}{' '}
              <a href="https://amirsalehi.ir" target="_blank" rel="noopener noreferrer">{t(lang, 'creatorName')}</a>
            </span>
            <span aria-hidden="true">·</span>
            <a href="https://github.com/amiryxe/markdan" target="_blank" rel="noopener noreferrer">GitHub</a>
          </p>
        </div>

        <footer className="settings-footer">
          <button type="button" className="btn-secondary" onClick={reset}>{t(lang, 'resetDefaults')}</button>
          <button type="button" className="btn-primary" onClick={onClose}>{t(lang, 'done')}</button>
        </footer>
      </div>
    </div>
  )
}
