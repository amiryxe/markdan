import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import { appendMarkdownBlock, highlightPreview, isLiveEditorAlignedRtl, renderLiveBlocks, replaceMarkdownBlock, toggleTaskAtLine } from '../lib/markdown'
import { detectDocumentDirection, resolveBlockDirection } from '../lib/bidi'
import { disposeMermaidControls, isMermaidControlInteraction, renderMermaidDiagrams } from '../lib/mermaid'
import type { DirectionMode, OutlineItem, ThemeId } from '../lib/types'

interface Props {
  markdown: string
  direction: DirectionMode
  theme: ThemeId
  copyLabel: string
  emptyLabel: string
  hintLabel: string
  doneLabel: string
  onOutline: (items: OutlineItem[]) => void
  onChange: (next: string) => void
}

type EditState =
  | { kind: 'block'; startLine: number; endLine: number; draft: string }
  | { kind: 'append'; draft: string }

export function LivePreview({ markdown, direction, theme, copyLabel, emptyLabel, hintLabel, doneLabel, onOutline, onChange }: Props) {
  const scroller = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const area = useRef<HTMLTextAreaElement>(null)
  const editTimer = useRef<number | null>(null)
  const [editing, setEditing] = useState<EditState | null>(null)
  const rendered = useMemo(() => renderLiveBlocks(markdown, direction), [markdown, direction])

  useEffect(() => {
    onOutline(rendered.outline)
  }, [onOutline, rendered.outline])

  useEffect(() => () => {
    if (editTimer.current != null) window.clearTimeout(editTimer.current)
  }, [])

  useEffect(() => {
    const node = body.current
    if (!node) return
    disposeMermaidControls(node)
    node.querySelectorAll<HTMLButtonElement>('[data-copy-code]').forEach((button) => {
      button.textContent = copyLabel
    })
    void highlightPreview(node)
    const controller = new AbortController()
    void renderMermaidDiagrams(node, { signal: controller.signal })
    return () => {
      controller.abort()
      disposeMermaidControls(node)
    }
  }, [copyLabel, rendered, editing, theme])

  useEffect(() => {
    if (!editing) return
    const field = area.current
    if (!field) return
    field.focus()
    field.style.height = 'auto'
    field.style.height = `${Math.max(field.scrollHeight, 44)}px`
  }, [editing])

  const commit = (next: EditState | null = editing) => {
    if (!next) return
    if (next.kind === 'append') onChange(appendMarkdownBlock(markdown, next.draft))
    else if (next.draft !== markdown.split('\n').slice(next.startLine - 1, next.endLine).join('\n')) {
      onChange(replaceMarkdownBlock(markdown, next.startLine, next.endLine, next.draft))
    }
    setEditing(null)
  }

  useEffect(() => {
    if (!editing) return
    const onPointer = (event: PointerEvent) => {
      const target = event.target as HTMLElement
      if (target.closest('.live-editor')) return
      commit()
    }
    window.addEventListener('pointerdown', onPointer)
    return () => window.removeEventListener('pointerdown', onPointer)
  })

  const resize = (field: HTMLTextAreaElement) => {
    field.style.height = 'auto'
    field.style.height = `${Math.max(field.scrollHeight, 44)}px`
  }

  const editor = (state: EditState) => (
    <div className="live-editor">
      <textarea
        ref={area}
        dir={resolveBlockDirection(direction, state.draft, direction === 'auto' ? detectDocumentDirection(markdown) : direction)}
        data-align={isLiveEditorAlignedRtl(rendered.blocks, direction, state.draft, state.kind === 'block' ? state.startLine : null) ? 'rtl' : undefined}
        value={state.draft}
        onChange={(event) => {
          setEditing({ ...state, draft: event.target.value })
          resize(event.target)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape' || ((event.metaKey || event.ctrlKey) && event.key === 'Enter')) {
            event.preventDefault()
            event.stopPropagation()
            commit({ ...state, draft: event.currentTarget.value })
          }
        }}
      />
      <div className="live-editor-bar">
        <span>{hintLabel}</span>
        <button type="button" className="text-btn" onClick={() => commit(state)}>{doneLabel}</button>
      </div>
    </div>
  )

  const cancelPendingEdit = () => {
    if (editTimer.current != null) {
      window.clearTimeout(editTimer.current)
      editTimer.current = null
    }
  }

  const onBlockClick = (event: MouseEvent<HTMLElement>, startLine: number, endLine: number, source: string) => {
    const target = event.target as HTMLElement
    if (target.closest('a, input.task-checkbox, [data-copy-code]')) return
    // Toolbar clicks and drag-to-pan inside a diagram must not open the inline editor.
    if (isMermaidControlInteraction(target)) return
    const selection = window.getSelection()
    if (selection && !selection.isCollapsed) return
    if (event.detail > 1) {
      cancelPendingEdit()
      return
    }
    cancelPendingEdit()
    editTimer.current = window.setTimeout(() => {
      editTimer.current = null
      const current = window.getSelection()
      if (current && !current.isCollapsed) return
      if (editing) commit()
      setEditing({ kind: 'block', startLine, endLine, draft: source })
    }, 280)
  }

  const onBlockDoubleClick = () => {
    cancelPendingEdit()
  }

  const onBodyClick = (event: MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement
    if (target.matches('input.task-checkbox')) {
      event.preventDefault()
      const line = Number(target.getAttribute('data-source-line') || '0')
      if (line > 0) onChange(toggleTaskAtLine(markdown, line))
    }
    const copy = target.closest('[data-copy-code]') as HTMLButtonElement | null
    if (copy) {
      const code = copy.closest('.code-block')?.querySelector('code')?.textContent ?? ''
      void navigator.clipboard.writeText(code)
    }
  }

  return (
    <div
      className="preview-scroll live-scroll"
      ref={scroller}
      onClick={(event) => {
        if (event.target !== event.currentTarget && !(event.target as HTMLElement).classList.contains('live-append')) return
        if (editing) commit()
        setEditing({ kind: 'append', draft: '' })
      }}
    >
      <div className="preview-inner">
        {!markdown.trim() && !editing ? <p className="muted">{emptyLabel}</p> : null}
        <div className="markdown-body live-body" ref={body} onClick={onBodyClick}>
          {rendered.blocks.map((block) => (
            editing?.kind === 'block' && editing.startLine === block.startLine ? (
              <div key={`${block.startLine}-${block.endLine}`}>{editor(editing)}</div>
            ) : (
              <div
                key={`${block.startLine}-${block.endLine}`}
                className="live-block"
                data-start-line={block.startLine}
                data-end-line={block.endLine}
                onClick={(event) => onBlockClick(event, block.startLine, block.endLine, block.source)}
                onDoubleClick={onBlockDoubleClick}
                dangerouslySetInnerHTML={{ __html: block.html }}
              />
            )
          ))}
          {rendered.footnotes ? <div dangerouslySetInnerHTML={{ __html: rendered.footnotes }} /> : null}
        </div>
        {editing?.kind === 'append' ? editor(editing) : <button type="button" className="live-append" aria-label={emptyLabel} />}
      </div>
    </div>
  )
}
