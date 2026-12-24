import type { EditorView } from '@codemirror/view'

function wrapSelection(view: EditorView, before: string, after = before, placeholder = ''): void {
  const { from, to } = view.state.selection.main
  const selected = view.state.sliceDoc(from, to) || placeholder
  view.dispatch({
    changes: { from, to, insert: `${before}${selected}${after}` },
    selection: { anchor: from + before.length, head: from + before.length + selected.length },
  })
  view.focus()
}

function lineRange(view: EditorView): { from: number; to: number; text: string } {
  const { from, to } = view.state.selection.main
  const start = view.state.doc.lineAt(from)
  const end = view.state.doc.lineAt(to)
  return { from: start.from, to: end.to, text: view.state.sliceDoc(start.from, end.to) }
}

function prefixLines(view: EditorView, prefix: string | ((index: number) => string)): void {
  const range = lineRange(view)
  const lines = range.text.split('\n')
  const next = lines
    .map((line, index) => {
      const mark = typeof prefix === 'function' ? prefix(index) : prefix
      return line.startsWith(mark) ? line : `${mark}${line}`
    })
    .join('\n')
  view.dispatch({
    changes: { from: range.from, to: range.to, insert: next },
    selection: { anchor: range.from, head: range.from + next.length },
  })
  view.focus()
}

export function formatBold(view: EditorView): void {
  wrapSelection(view, '**', '**', 'bold')
}

export function formatItalic(view: EditorView): void {
  wrapSelection(view, '*', '*', 'italic')
}

export function formatStrike(view: EditorView): void {
  wrapSelection(view, '~~', '~~', 'strike')
}

export function formatInlineCode(view: EditorView): void {
  wrapSelection(view, '`', '`', 'code')
}

export function formatHeading(view: EditorView, level = 2): void {
  const range = lineRange(view)
  const hashes = '#'.repeat(level)
  const next = range.text
    .split('\n')
    .map((line) => `${hashes} ${line.replace(/^#{1,6}\s+/, '')}`)
    .join('\n')
  view.dispatch({ changes: { from: range.from, to: range.to, insert: next } })
  view.focus()
}

export function formatQuote(view: EditorView): void {
  prefixLines(view, '> ')
}

export function formatUl(view: EditorView): void {
  prefixLines(view, '- ')
}

export function formatOl(view: EditorView): void {
  prefixLines(view, (index) => `${index + 1}. `)
}

export function formatTask(view: EditorView): void {
  prefixLines(view, '- [ ] ')
}

export function formatCodeBlock(view: EditorView): void {
  const { from, to } = view.state.selection.main
  const selected = view.state.sliceDoc(from, to) || 'code'
  const insert = `\`\`\`\n${selected}\n\`\`\``
  view.dispatch({
    changes: { from, to, insert },
    selection: { anchor: from + 4, head: from + 4 + selected.length },
  })
  view.focus()
}

export function formatLink(view: EditorView, url: string): void {
  const { from, to } = view.state.selection.main
  const selected = view.state.sliceDoc(from, to) || 'link'
  const insert = `[${selected}](${url})`
  view.dispatch({ changes: { from, to, insert } })
  view.focus()
}

export function formatImage(view: EditorView, url: string): void {
  const { from, to } = view.state.selection.main
  const selected = view.state.sliceDoc(from, to) || 'image'
  view.dispatch({ changes: { from, to, insert: `![${selected}](${url})` } })
  view.focus()
}

export function insertZwnj(view: EditorView): void {
  const { from, to } = view.state.selection.main
  view.dispatch({
    changes: { from, to, insert: '\u200c' },
    selection: { anchor: from + 1 },
  })
  view.focus()
}

export function insertText(view: EditorView, text: string): void {
  const { from, to } = view.state.selection.main
  view.dispatch({
    changes: { from, to, insert: text },
    selection: { anchor: from + text.length },
  })
  view.focus()
}

export function buildTable(options: {
  rows: number
  cols: number
  header: boolean
  align: 'start' | 'center' | 'end'
  rtl: boolean
}): string {
  const cols = Math.max(1, Math.min(8, options.cols))
  const rows = Math.max(1, Math.min(20, options.rows))
  const alignMark = options.align === 'center' ? ':---:' : options.align === 'end' ? '---:' : ':---'
  const headerCells = Array.from({ length: cols }, (_, i) => (options.rtl ? `ستون ${i + 1}` : `Column ${i + 1}`))
  const divider = Array.from({ length: cols }, () => alignMark)
  const body = Array.from({ length: options.header ? rows : rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => (options.rtl ? `خانه ${r + 1}-${c + 1}` : `Cell ${r + 1}-${c + 1}`)),
  )
  const lines = [
    `| ${headerCells.join(' | ')} |`,
    `| ${divider.join(' | ')} |`,
    ...body.map((row) => `| ${row.join(' | ')} |`),
  ]
  if (!options.header) {
    lines[0] = `| ${Array.from({ length: cols }, () => ' ').join(' | ')} |`
  }
  return `\n${lines.join('\n')}\n`
}

export function cursorLineCol(view: EditorView): { line: number; col: number } {
  const pos = view.state.selection.main.head
  const line = view.state.doc.lineAt(pos)
  return { line: line.number, col: pos - line.from + 1 }
}
