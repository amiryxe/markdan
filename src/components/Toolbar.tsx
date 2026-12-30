import type { DirectionMode, UiLang, ViewMode } from '../lib/types'
import { t } from '../i18n'
import {
  IconBold,
  IconCodeBlock,
  IconFind,
  IconHeading,
  IconImage,
  IconInlineCode,
  IconItalic,
  IconLink,
  IconList,
  IconNumbered,
  IconQuote,
  IconRedo,
  IconStrike,
  IconTable,
  IconTask,
  IconUndo,
} from './icons'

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
      <button type="button" className="tool-btn" title={t(lang, 'undo')} onClick={props.onUndo}><IconUndo /></button>
      <button type="button" className="tool-btn" title={t(lang, 'redo')} onClick={props.onRedo}><IconRedo /></button>
      <span className="tool-sep" />
      <button type="button" className="tool-btn" title={t(lang, 'bold')} aria-label={t(lang, 'bold')} onClick={props.onBold}><IconBold /></button>
      <button type="button" className="tool-btn" title={t(lang, 'italic')} aria-label={t(lang, 'italic')} onClick={props.onItalic}><IconItalic /></button>
      <button type="button" className="tool-btn" title={t(lang, 'strike')} aria-label={t(lang, 'strike')} onClick={props.onStrike}><IconStrike /></button>
      <button type="button" className="tool-btn" title={t(lang, 'heading')} aria-label={t(lang, 'heading')} onClick={props.onHeading}><IconHeading /></button>
      <span className="tool-sep" />
      <button type="button" className="tool-btn" title={t(lang, 'link')} onClick={props.onLink}><IconLink /></button>
      <button type="button" className="tool-btn" title={t(lang, 'image')} onClick={props.onImage}><IconImage /></button>
      <button type="button" className="tool-btn" title={t(lang, 'inlineCode')} aria-label={t(lang, 'inlineCode')} onClick={props.onInlineCode}><IconInlineCode /></button>
      <button type="button" className="tool-btn" title={t(lang, 'codeBlock')} aria-label={t(lang, 'codeBlock')} onClick={props.onCodeBlock}><IconCodeBlock /></button>
      <button type="button" className="tool-btn" title={t(lang, 'quote')} onClick={props.onQuote}><IconQuote /></button>
      <span className="tool-sep" />
      <button type="button" className="tool-btn" title={t(lang, 'ul')} onClick={props.onUl}><IconList /></button>
      <button type="button" className="tool-btn" title={t(lang, 'ol')} onClick={props.onOl}><IconNumbered /></button>
      <button type="button" className="tool-btn" title={t(lang, 'task')} onClick={props.onTask}><IconTask /></button>
      <button type="button" className="tool-btn" title={t(lang, 'table')} onClick={props.onTable}><IconTable /></button>
      <button type="button" className="tool-btn zwnj" title={`${t(lang, 'zwnj')} (${t(lang, 'shortcutZwnj')})`} onClick={props.onZwnj}>
        {t(lang, 'zwnjShort')}
      </button>
      <span className="tool-sep" />
      <div className="seg" role="group" aria-label={t(lang, 'direction')}>
        {(['auto', 'rtl', 'ltr'] as DirectionMode[]).map((mode) => (
          <button key={mode} type="button" className={props.direction === mode ? 'active' : ''} onClick={() => props.onDirection(mode)}>
            {t(lang, `${mode}Short`)}
          </button>
        ))}
      </div>
      <span className="tool-sep" />
      <div className="seg" role="group" aria-label={t(lang, 'split')}>
        {(['split', 'editor', 'preview', 'live'] as ViewMode[]).map((mode) => (
          <button key={mode} type="button" className={props.viewMode === mode ? 'active' : ''} onClick={() => props.onViewMode(mode)}>
            {t(lang, `${mode}Short`)}
          </button>
        ))}
      </div>
      <button type="button" className="tool-btn" title={t(lang, 'find')} onClick={props.onFind}><IconFind /></button>
    </div>
  )
}
