import { useState } from 'react'
import type { UiLang } from '../lib/types'
import { t } from '../i18n'

interface Props {
  lang: UiLang
  rtl: boolean
  onInsert: (options: { rows: number; cols: number; header: boolean; align: 'start' | 'center' | 'end' }) => void
  onClose: () => void
}

export function TableDialog({ lang, rtl, onInsert, onClose }: Props) {
  const [rows, setRows] = useState(3)
  const [cols, setCols] = useState(3)
  const [header, setHeader] = useState(true)
  const [align, setAlign] = useState<'start' | 'center' | 'end'>('start')

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(event) => event.stopPropagation()} dir={lang === 'fa' ? 'rtl' : 'ltr'}>
        <h2>{t(lang, 'table')}</h2>
        <div className="field">
          <label>{t(lang, 'tableRows')}</label>
          <input type="number" min={1} max={20} value={rows} onChange={(event) => setRows(Number(event.target.value))} />
        </div>
        <div className="field">
          <label>{t(lang, 'tableCols')}</label>
          <input type="number" min={1} max={8} value={cols} onChange={(event) => setCols(Number(event.target.value))} />
        </div>
        <label className="check">
          <input type="checkbox" checked={header} onChange={(event) => setHeader(event.target.checked)} />
          {t(lang, 'tableHeader')}
        </label>
        <div className="field">
          <label>{t(lang, 'tableAlign')}</label>
          <select value={align} onChange={(event) => setAlign(event.target.value as 'start' | 'center' | 'end')}>
            <option value="start">{t(lang, 'alignStart')}</option>
            <option value="center">{t(lang, 'alignCenter')}</option>
            <option value="end">{t(lang, 'alignEnd')}</option>
          </select>
        </div>
        <p className="muted">{rtl ? (lang === 'fa' ? 'جدول با جهت راست‌به‌چپ ساخته می‌شود.' : 'The table will be inserted for an RTL document.') : null}</p>
        <div className="header-actions">
          <button type="button" className="text-btn" onClick={onClose}>{t(lang, 'cancel')}</button>
          <button type="button" className="text-btn" onClick={() => onInsert({ rows, cols, header, align })}>{t(lang, 'insert')}</button>
        </div>
      </div>
    </div>
  )
}
