import { RangeSetBuilder, type Extension } from '@codemirror/state'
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

export function bidiExtension(mode: DirectionMode): Extension {
  return ViewPlugin.fromClass(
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
  )
}
