import { EditorSelection, Prec, RangeSetBuilder, type Extension } from '@codemirror/state'
import { Decoration, type DecorationSet, EditorView, ViewPlugin, type ViewUpdate } from '@codemirror/view'
import { computeCodeLineFlags, directionForLine } from '../lib/bidi'
import type { DirectionMode } from '../lib/types'

const lineDeco = {
  auto: Decoration.line({ attributes: { dir: 'auto' } }),
  rtl: Decoration.line({ attributes: { dir: 'rtl' } }),
  ltr: Decoration.line({ attributes: { dir: 'ltr' } }),
}

const inlineCodeMark = Decoration.mark({ class: 'cm-inline-code' })

function buildDecorations(view: EditorView, mode: DirectionMode): DecorationSet {
  const builder = new RangeSetBuilder<Decoration>()
  const source = view.state.doc.toString()
  const codeLines = computeCodeLineFlags(source)

  for (let i = 1; i <= view.state.doc.lines; i += 1) {
    const line = view.state.doc.line(i)
    const dir = directionForLine(mode, codeLines[i - 1] ?? false)
    builder.add(line.from, line.from, lineDeco[dir])

    if (codeLines[i - 1]) continue
    const text = line.text
    const re = /`[^`\n]+`/g
    let match: RegExpExecArray | null
    while ((match = re.exec(text))) {
      const from = line.from + match.index
      const to = from + match[0].length
      builder.add(from, to, inlineCodeMark)
    }
  }

  return builder.finish()
}

function caretFromPoint(x: number, y: number): { node: Node; offset: number } | null {
  const doc = document as Document & {
    caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null
  }
  const position = doc.caretPositionFromPoint?.(x, y)
  if (position) return { node: position.offsetNode, offset: position.offset }
  const range = document.caretRangeFromPoint?.(x, y)
  if (!range) return null
  return { node: range.startContainer, offset: range.startOffset }
}

function posFromPoint(view: EditorView, x: number, y: number): number | null {
  const caret = caretFromPoint(x, y)
  if (!caret || !view.contentDOM.contains(caret.node)) return null
  try {
    return view.posAtDOM(caret.node, caret.offset)
  } catch {
    return null
  }
}

function syncSelectionFromDom(view: EditorView, userEvent: string): boolean {
  const selection = window.getSelection()
  if (!selection || selection.rangeCount === 0 || !selection.anchorNode || !selection.focusNode) return false
  if (!view.contentDOM.contains(selection.anchorNode) || !view.contentDOM.contains(selection.focusNode)) return false
  try {
    const anchor = view.posAtDOM(selection.anchorNode, selection.anchorOffset)
    const head = view.posAtDOM(selection.focusNode, selection.focusOffset)
    view.dispatch({
      selection: EditorSelection.single(anchor, head),
      scrollIntoView: true,
      userEvent,
    })
    return true
  } catch {
    return false
  }
}

function inlineCodeAt(x: number, y: number): boolean {
  const node = document.elementFromPoint(x, y)
  return Boolean(node instanceof Element && node.closest('.cm-inline-code'))
}

const bidiSelection = Prec.highest(
  EditorView.domEventHandlers({
    keydown(event, view) {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return false
      if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return false
      const selection = window.getSelection()
      if (!selection) return false
      view.focus()
      event.preventDefault()
      selection.modify(event.shiftKey ? 'extend' : 'move', event.key === 'ArrowLeft' ? 'left' : 'right', 'character')
      syncSelectionFromDom(view, 'select')
      return true
    },
    mousedown(event, view) {
      if (event.button !== 0 || event.detail > 1) return false
      if (!inlineCodeAt(event.clientX, event.clientY)) return false
      const pos = posFromPoint(view, event.clientX, event.clientY)
      if (pos == null) return false
      view.focus()
      view.dispatch({ selection: { anchor: pos }, userEvent: 'select.pointer' })
      const move = (moveEvent: MouseEvent) => {
        const head = posFromPoint(view, moveEvent.clientX, moveEvent.clientY)
        if (head == null) return
        view.dispatch({ selection: { anchor: pos, head }, userEvent: 'select.pointer' })
      }
      const up = () => {
        window.removeEventListener('mousemove', move)
        window.removeEventListener('mouseup', up)
      }
      window.addEventListener('mousemove', move)
      window.addEventListener('mouseup', up)
      event.preventDefault()
      return true
    },
    mousemove(event, view) {
      if (event.buttons !== 1 || !inlineCodeAt(event.clientX, event.clientY)) return false
      const head = posFromPoint(view, event.clientX, event.clientY)
      if (head == null) return false
      const anchor = view.state.selection.main.anchor
      view.dispatch({ selection: { anchor, head }, userEvent: 'select.pointer' })
      return true
    },
  }),
)

export function bidiExtension(mode: DirectionMode): Extension {
  return [bidiSelection, ViewPlugin.fromClass(
    class {
      decorations: DecorationSet
      mode: DirectionMode

      constructor(view: EditorView) {
        this.mode = mode
        this.decorations = buildDecorations(view, mode)
      }

      update(update: ViewUpdate) {
        if (update.docChanged || update.viewportChanged) {
          this.decorations = buildDecorations(update.view, this.mode)
        }
      }
    },
    { decorations: (plugin) => plugin.decorations },
  )]
}
