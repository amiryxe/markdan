import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import { highlightPreview, renderMarkdown, toggleTaskAtLine } from '../lib/markdown'
import { disposeMermaidControls, renderMermaidDiagrams } from '../lib/mermaid'
import type { DirectionMode, OutlineItem, ThemeId } from '../lib/types'

export interface PreviewHandle {
  scrollToRatio: (ratio: number) => void
}

interface Props {
  markdown: string
  direction: DirectionMode
  theme: ThemeId
  copyLabel: string
  emptyLabel: string
  onOutline: (items: OutlineItem[]) => void
  onToggleTask: (next: string) => void
  onScroll?: (ratio: number) => void
}

export const Preview = forwardRef<PreviewHandle, Props>(function Preview(
  { markdown, direction, theme, copyLabel, emptyLabel, onOutline, onToggleTask, onScroll },
  ref,
) {
  const scroller = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const onScrollRef = useRef(onScroll)

  useEffect(() => {
    onScrollRef.current = onScroll
  }, [onScroll])

  useImperativeHandle(ref, () => ({
    scrollToRatio: (ratio: number) => {
      const el = scroller.current
      if (!el) return
      const max = el.scrollHeight - el.clientHeight
      el.scrollTop = max <= 0 ? 0 : max * Math.min(1, Math.max(0, ratio))
    },
  }))

  useEffect(() => {
    const node = body.current
    if (!node) return
    disposeMermaidControls(node)
    if (!markdown.trim()) {
      node.innerHTML = ''
      onOutline([])
      return
    }
    const rendered = renderMarkdown(markdown, direction)
    node.innerHTML = rendered.html
    onOutline(rendered.outline)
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
  }, [markdown, direction, theme, copyLabel, onOutline])

  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const handleScroll = () => {
      const max = el.scrollHeight - el.clientHeight
      onScrollRef.current?.(max <= 0 ? 0 : el.scrollTop / max)
    }
    el.addEventListener('scroll', handleScroll, { passive: true })
    return () => el.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const node = body.current
    if (!node) return
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement
      if (target.matches('input.task-checkbox')) {
        event.preventDefault()
        const line = Number(target.getAttribute('data-source-line') || '0')
        if (line > 0) onToggleTask(toggleTaskAtLine(markdown, line))
      }
      const copy = target.closest('[data-copy-code]') as HTMLButtonElement | null
      if (copy) {
        const code = copy.closest('.code-block')?.querySelector('code')?.textContent ?? ''
        void navigator.clipboard.writeText(code)
      }
    }
    node.addEventListener('click', onClick)
    return () => node.removeEventListener('click', onClick)
  }, [markdown, onToggleTask])

  return (
    <div className="preview-scroll" ref={scroller}>
      <div className="preview-inner">
        {!markdown.trim() ? <p className="muted">{emptyLabel}</p> : null}
        <div className="markdown-body" ref={body} />
      </div>
    </div>
  )
})
