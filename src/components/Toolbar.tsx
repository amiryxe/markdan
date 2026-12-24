import type { DirectionMode, UiLang, ViewMode } from '../lib/types'
import { t } from '../i18n'

interface Props {
  lang: UiLang
  direction: DirectionMode
  viewMode: ViewMode
  onBold: () => void
  onItalic: () => void
  onStrike: () => void
  onHeading: () => void
  onLink: () => void
  onImage: () => void
  onInlineCode: () => void
  onCodeBlock: () => void
  onQuote: () => void
  onUl: () => void
  onOl: () => void
  onTask: () => void
  onTable: () => void
  onZwnj: () => void
  onUndo: () => void
  onRedo: () => void
  onFind: () => void
  onDirection: (mode: DirectionMode) => void
  onViewMode: (mode: ViewMode) => void
}

export function Toolbar(props: Props) {
  const { lang } = props
  return (
    <div className="toolbar" role="toolbar">
      <button type="button" className="tool-btn" title={t(lang, 'undo')} onClick={props.onUndo}>↶</button>
      <button type="button" className="tool-btn" title={t(lang, 'redo')} onClick={props.onRedo}>↷</button>
      <span className="tool-sep" />
      <button type="button" className="tool-btn" title={t(lang, 'bold')} onClick={props.onBold}>B</button>
      <button type="button" className="tool-btn" title={t(lang, 'italic')} onClick={props.onItalic}><i>I</i></button>
      <button type="button" className="tool-btn" title={t(lang, 'strike')} onClick={props.onStrike}><s>S</s></button>
      <button type="button" className="tool-btn" title={t(lang, 'heading')} onClick={props.onHeading}>H</button>
      <span className="tool-sep" />
      <button type="button" className="tool-btn" title={t(lang, 'link')} onClick={props.onLink}>🔗</button>
      <button type="button" className="tool-btn" title={t(lang, 'image')} onClick={props.onImage}>🖼</button>
      <button type="button" className="tool-btn" title={t(lang, 'inlineCode')} onClick={props.onInlineCode}>{'</>'}</button>
      <button type="button" className="tool-btn" title={t(lang, 'codeBlock')} onClick={props.onCodeBlock}>{'{}'}</button>
      <button type="button" className="tool-btn" title={t(lang, 'quote')} onClick={props.onQuote}>❝</button>
      <span className="tool-sep" />
      <button type="button" className="tool-btn" title={t(lang, 'ul')} onClick={props.onUl}>•</button>
      <button type="button" className="tool-btn" title={t(lang, 'ol')} onClick={props.onOl}>1.</button>
      <button type="button" className="tool-btn" title={t(lang, 'task')} onClick={props.onTask}>☑</button>
      <button type="button" className="tool-btn" title={t(lang, 'table')} onClick={props.onTable}>▦</button>
      <button type="button" className="tool-btn" title={`${t(lang, 'zwnj')} (${t(lang, 'shortcutZwnj')})`} onClick={props.onZwnj}>
        {lang === 'fa' ? 'نیم‌فاصله' : 'ZWNJ'}
      </button>
      <span className="tool-sep" />
      <div className="seg" aria-label={t(lang, 'direction')}>
        {(['auto', 'rtl', 'ltr'] as DirectionMode[]).map((mode) => (
          <button key={mode} type="button" className={props.direction === mode ? 'active' : ''} onClick={() => props.onDirection(mode)}>
            {t(lang, mode)}
          </button>
        ))}
      </div>
      <span className="tool-sep" />
      <div className="seg">
        {(['split', 'editor', 'preview'] as ViewMode[]).map((mode) => (
          <button key={mode} type="button" className={props.viewMode === mode ? 'active' : ''} onClick={() => props.onViewMode(mode)}>
            {t(lang, mode)}
          </button>
        ))}
      </div>
      <button type="button" className="tool-btn" title={t(lang, 'find')} onClick={props.onFind}>⌕</button>
    </div>
  )
}
