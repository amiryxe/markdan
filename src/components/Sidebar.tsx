import type { DocumentRecord, UiLang } from '../lib/types'
import { localeFor } from '../lib/lang'
import { t } from '../i18n'
import { IconDuplicate, IconPencil, IconPlus, IconTrash } from './icons'

interface Props {
  lang: UiLang
  docs: DocumentRecord[]
  activeId: string
  query: string
  collapsed?: boolean
  onQuery: (value: string) => void
  onSelect: (id: string) => void
  onCreate: () => void
  onRename: (id: string) => void
  onDuplicate: (id: string) => void
  onDelete: (id: string) => void
}

export function Sidebar({ lang, docs, activeId, query, collapsed = false, onQuery, onSelect, onCreate, onRename, onDuplicate, onDelete }: Props) {
  const filtered = docs.filter((doc) => doc.title.toLowerCase().includes(query.trim().toLowerCase()) || doc.content.toLowerCase().includes(query.trim().toLowerCase()))

  return (
    <aside id="markdan-sidebar" className={`sidebar${collapsed ? ' collapsed' : ''}`} aria-hidden={collapsed} inert={collapsed || undefined}>
      <div className="pane-head">
        <span>{t(lang, 'documents')}</span>
        <button type="button" className="text-btn inline-icon-btn" onClick={onCreate}>
          <IconPlus />
          {t(lang, 'newDoc')}
        </button>
      </div>
      <div className="search">
        <input value={query} onChange={(event) => onQuery(event.target.value)} placeholder={t(lang, 'searchDocs')} />
      </div>
      <div className="doc-list">
        {filtered.length === 0 ? <p className="muted">{t(lang, 'noDocs')}</p> : null}
        {filtered.map((doc) => (
          <div key={doc.id} className={`doc-item ${doc.id === activeId ? 'active' : ''}`}>
            <div>
              <button type="button" className="title" onClick={() => onSelect(doc.id)}>
                {doc.title}
              </button>
              <div>
                <small>{new Date(doc.updatedAt).toLocaleString(localeFor(lang))}</small>
              </div>
            </div>
            <div className="doc-actions">
              <button type="button" className="icon-btn" title={t(lang, 'rename')} aria-label={t(lang, 'rename')} onClick={() => onRename(doc.id)}>
                <IconPencil />
              </button>
              <button type="button" className="icon-btn" title={t(lang, 'duplicate')} aria-label={t(lang, 'duplicate')} onClick={() => onDuplicate(doc.id)}>
                <IconDuplicate />
              </button>
              <button type="button" className="icon-btn danger-btn" title={t(lang, 'delete')} aria-label={t(lang, 'delete')} onClick={() => onDelete(doc.id)}>
                <IconTrash />
              </button>
            </div>
          </div>
        ))}
      </div>
    </aside>
  )
}
