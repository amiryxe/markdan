import type { OutlineItem, UiLang } from '../lib/types'
import { t } from '../i18n'

interface Props {
  lang: UiLang
  items: OutlineItem[]
  onJump: (item: OutlineItem) => void
}

export function Outline({ lang, items, onJump }: Props) {
  return (
    <aside className="outline">
      <div className="pane-head">
        <span>{t(lang, 'outline')}</span>
      </div>
      <div className="outline-list">
        {items.length === 0 ? <p className="muted">{t(lang, 'noHeadings')}</p> : null}
        {items.map((item) => (
          <button key={item.id} type="button" className={`lvl-${item.level}`} onClick={() => onJump(item)}>
            {item.text}
          </button>
        ))}
      </div>
    </aside>
  )
}
