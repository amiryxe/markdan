import { FONT_OPTIONS, fontLabel } from '../lib/fonts'
import type { DirectionMode, FontId, Settings, ThemeId, UiLang } from '../lib/types'
import { t } from '../i18n'

const THEMES: ThemeId[] = ['paper', 'sepia', 'sage', 'midnight', 'nordic', 'rose']

interface Props {
  lang: UiLang
  settings: Settings
  onChange: (patch: Partial<Settings>) => void
  onClose: () => void
  onWelcome: () => void
}

export function SettingsPanel({ lang, settings, onChange, onClose, onWelcome }: Props) {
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

  return (
    <div className="overlay" onClick={onClose}>
      <div className="settings" onClick={(event) => event.stopPropagation()}>
        <h2>{t(lang, 'settings')}</h2>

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
                {themeLabel(theme)}
              </button>
            ))}
          </div>
        </div>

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

        <div className="field">
          <label>{t(lang, 'fontSize')}: {settings.fontSize}</label>
          <input type="range" min={13} max={24} value={settings.fontSize} onChange={(event) => onChange({ fontSize: Number(event.target.value) })} />
        </div>
        <div className="field">
          <label>{t(lang, 'lineHeight')}: {settings.lineHeight.toFixed(1)}</label>
          <input type="range" min={1.3} max={2.2} step={0.1} value={settings.lineHeight} onChange={(event) => onChange({ lineHeight: Number(event.target.value) })} />
        </div>
        <div className="field">
          <label>{t(lang, 'maxWidth')}: {settings.contentMaxWidth}</label>
          <input type="range" min={560} max={1100} step={20} value={settings.contentMaxWidth} onChange={(event) => onChange({ contentMaxWidth: Number(event.target.value) })} />
        </div>
        <div className="field">
          <label>{t(lang, 'tabSize')}</label>
          <input type="number" min={2} max={8} value={settings.tabSize} onChange={(event) => onChange({ tabSize: Number(event.target.value) })} />
        </div>

        <label className="check">
          <input type="checkbox" checked={settings.wordWrap} onChange={(event) => onChange({ wordWrap: event.target.checked })} />
          {t(lang, 'wordWrap')}
        </label>
        <label className="check">
          <input type="checkbox" checked={settings.spellcheck} onChange={(event) => onChange({ spellcheck: event.target.checked })} />
          {t(lang, 'spellcheck')}
        </label>
        <label className="check">
          <input type="checkbox" checked={settings.syncScroll} onChange={(event) => onChange({ syncScroll: event.target.checked })} />
          {t(lang, 'syncScroll')}
        </label>

        <button type="button" className="text-btn" onClick={onWelcome}>{t(lang, 'welcomeGuide')}</button>
        <div className="header-actions">
          <button type="button" className="text-btn" onClick={onClose}>{t(lang, 'close')}</button>
        </div>
      </div>
    </div>
  )
}
