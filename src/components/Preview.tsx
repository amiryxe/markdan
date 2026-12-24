import { useEffect, useRef } from 'react'
import { highlightPreview, renderMarkdown, toggleTaskAtLine } from '../lib/markdown'
import type { DirectionMode, OutlineItem } from '../lib/types'

interface Props {
  markdown: string
  direction: DirectionMode
  copyLabel: string
  emptyLabel: string
  onOutline: (items: OutlineItem[]) => void
  onToggleTask: (next: string) => void
  scrollRatio?: number | null
}

export function Preview({ markdown, direction, copyLabel, emptyLabel, onOutline, onToggleTask, scrollRatio }: Props) {
  const scroller = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = body.current
    if (!node) return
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
  }, [markdown, direction, copyLabel, onOutline])

  useEffect(() => {
    if (scrollRatio == null || !scroller.current) return
    const el = scroller.current
    const max = el.scrollHeight - el.clientHeight
    el.scrollTop = max * scrollRatio
  }, [scrollRatio])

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
}
