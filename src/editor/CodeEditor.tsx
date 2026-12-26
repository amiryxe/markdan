import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { markdown } from '@codemirror/lang-markdown'
import { HighlightStyle, syntaxHighlighting, bracketMatching } from '@codemirror/language'
import { tags } from '@lezer/highlight'
import { Compartment, EditorState } from '@codemirror/state'
import { drawSelection, EditorView, highlightActiveLine, keymap, lineNumbers } from '@codemirror/view'
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import type { DirectionMode } from '../lib/types'
import { bidiExtension } from './bidiExtension'

export interface CodeEditorHandle {
  view: () => EditorView | null
  setContent: (value: string) => void
  replaceDocument: (value: string) => boolean
  scrollToRatio: (ratio: number) => void
  focus: () => void
}

interface Props {
  value: string
  direction: DirectionMode
  wordWrap: boolean
  tabSize: number
  spellcheck: boolean
  lineNumbers: boolean
  onChange: (value: string) => void
  onScroll?: (ratio: number) => void
  onCursor?: (line: number, col: number) => void
}

const markdanHighlight = HighlightStyle.define([
  { tag: tags.heading, fontWeight: '700', color: 'var(--text)' },
  { tag: tags.link, color: 'var(--accent)' },
  { tag: tags.url, color: 'var(--accent)' },
  { tag: tags.processingInstruction, color: 'var(--muted)' },
  { tag: tags.meta, color: 'var(--muted)' },
  { tag: tags.punctuation, color: 'var(--muted)' },
  { tag: tags.monospace, color: 'var(--text)' },
  { tag: tags.emphasis, fontStyle: 'italic' },
  { tag: tags.strong, fontWeight: '700' },
  { tag: tags.strikethrough, textDecoration: 'line-through' },
  { tag: tags.quote, color: 'var(--muted)' },
  { tag: tags.comment, color: 'var(--muted)' },
  { tag: tags.keyword, color: 'var(--accent)' },
  { tag: tags.string, color: 'var(--accent)' },
])

export const CodeEditor = forwardRef<CodeEditorHandle, Props>(function CodeEditor(
  { value, direction, wordWrap, tabSize, spellcheck, lineNumbers: showLineNumbers, onChange, onScroll, onCursor },
  ref,
) {
  const host = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)
  const onChangeRef = useRef(onChange)
  const onScrollRef = useRef(onScroll)
  const onCursorRef = useRef(onCursor)
  const wrapComp = useRef(new Compartment())
  const dirComp = useRef(new Compartment())
  const spellComp = useRef(new Compartment())
  const tabComp = useRef(new Compartment())
  const lineComp = useRef(new Compartment())
  const applyingExternal = useRef(false)

  useEffect(() => {
    onChangeRef.current = onChange
    onScrollRef.current = onScroll
    onCursorRef.current = onCursor
  }, [onChange, onScroll, onCursor])

  useImperativeHandle(ref, () => ({
    view: () => viewRef.current,
    setContent: (next: string) => {
      const view = viewRef.current
      if (!view) return
      const current = view.state.doc.toString()
      if (current === next) return
      applyingExternal.current = true
      view.dispatch({
        changes: { from: 0, to: current.length, insert: next },
      })
      applyingExternal.current = false
    },
    replaceDocument: (next: string) => {
      const view = viewRef.current
      if (!view) return false
      const current = view.state.doc.toString()
      if (current === next) return true
      const anchor = Math.min(view.state.selection.main.anchor, next.length)
      view.dispatch({
        changes: { from: 0, to: current.length, insert: next },
        selection: { anchor },
      })
      return true
    },
    scrollToRatio: (ratio: number) => {
      const view = viewRef.current
      if (!view) return
      const scroller = view.scrollDOM
      const max = scroller.scrollHeight - scroller.clientHeight
      scroller.scrollTop = max <= 0 ? 0 : max * Math.min(1, Math.max(0, ratio))
    },
    focus: () => viewRef.current?.focus(),
  }))

  useEffect(() => {
    if (!host.current) return

    const view = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: value,
        extensions: [
          lineComp.current.of(showLineNumbers ? lineNumbers() : []),
          highlightActiveLine(),
          drawSelection(),
          history(),
          bracketMatching(),
          markdown({ codeLanguages: [], completeHTMLTags: false }),
          EditorView.perLineTextDirection.of(true),
          syntaxHighlighting(markdanHighlight, { fallback: true }),
          keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
          wrapComp.current.of(wordWrap ? EditorView.lineWrapping : []),
          dirComp.current.of(bidiExtension(direction)),
          spellComp.current.of(EditorView.contentAttributes.of({ spellcheck: spellcheck ? 'true' : 'false' })),
          tabComp.current.of(EditorState.tabSize.of(tabSize)),
          EditorView.updateListener.of((update) => {
            if (update.docChanged && !applyingExternal.current) {
              onChangeRef.current(update.state.doc.toString())
            }
            if (update.selectionSet || update.docChanged) {
              const pos = update.state.selection.main.head
              const line = update.state.doc.lineAt(pos)
              onCursorRef.current?.(line.number, pos - line.from + 1)
            }
          }),
          EditorView.theme({
            '&': { height: '100%', backgroundColor: 'transparent', color: 'var(--text)' },
            '.cm-content': { caretColor: 'var(--accent)', color: 'var(--text)', fontWeight: 'var(--editor-font-weight)' },
            '.cm-cursor, .cm-dropCursor': { borderLeftColor: 'var(--accent)' },
            '&.cm-focused .cm-selectionBackground, .cm-selectionBackground': {
              backgroundColor: 'color-mix(in srgb, var(--accent) 28%, transparent) !important',
            },
            '.cm-activeLine': { backgroundColor: 'color-mix(in srgb, var(--accent) 8%, transparent)' },
            '.cm-activeLineGutter': { backgroundColor: 'transparent' },
            '.cm-line': { color: 'var(--text)' },
          }),
        ],
      }),
    })

    const scroller = view.scrollDOM
    const handleScroll = () => {
      const max = scroller.scrollHeight - scroller.clientHeight
      onScrollRef.current?.(max <= 0 ? 0 : scroller.scrollTop / max)
    }
    scroller.addEventListener('scroll', handleScroll)
    viewRef.current = view

    return () => {
      scroller.removeEventListener('scroll', handleScroll)
      view.destroy()
      viewRef.current = null
    }
    // Mount once; later prop changes are applied through compartments.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    view.dispatch({ effects: wrapComp.current.reconfigure(wordWrap ? EditorView.lineWrapping : []) })
  }, [wordWrap])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    view.dispatch({ effects: dirComp.current.reconfigure(bidiExtension(direction)) })
  }, [direction])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    view.dispatch({
      effects: spellComp.current.reconfigure(EditorView.contentAttributes.of({ spellcheck: spellcheck ? 'true' : 'false' })),
    })
  }, [spellcheck])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    view.dispatch({ effects: tabComp.current.reconfigure(EditorState.tabSize.of(tabSize)) })
  }, [tabSize])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    view.dispatch({ effects: lineComp.current.reconfigure(showLineNumbers ? lineNumbers() : []) })
  }, [showLineNumbers])

  return <div className="cm-host" ref={host} />
})
