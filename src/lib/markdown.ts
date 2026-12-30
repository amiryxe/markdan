import DOMPurify from 'dompurify'
import MarkdownIt from 'markdown-it'
import type { Token } from 'markdown-it'
import { detectDocumentDirection, findRtlAlignedBlocks, lineIsFence, resolveBlockDirection, resolveTableCellDirection, resolveTableDirection } from './bidi'
import type { AlignmentBlock } from './bidi'
import { slugify } from './stats'
import type { DirectionMode, OutlineItem } from './types'

const md = new MarkdownIt({
  html: false,
  linkify: true,
  breaks: false,
  typographer: false,
})

md.core.ruler.after('inline', 'markdan-tasks', (state) => {
  const tokens = state.tokens
  for (let i = 2; i < tokens.length; i += 1) {
    const inline = tokens[i]
    const para = tokens[i - 1]
    const item = tokens[i - 2]
    if (!inline || !para || !item) continue
    if (inline.type !== 'inline' || para.type !== 'paragraph_open' || item.type !== 'list_item_open') continue
    const match = inline.content.match(/^\[([ xX])\]\s+([\s\S]*)$/)
    if (!match) continue
    const checked = match[1] !== ' '
    item.attrJoin('class', 'task-item')
    inline.content = match[2] ?? ''
    if (inline.children && inline.children.length > 0) {
      const first = inline.children[0]
      if (first?.type === 'text') {
        first.content = first.content.replace(/^\[([ xX])\]\s+/, '')
      }
    }
    const checkbox = new state.Token('html_inline', '', 0)
    checkbox.content = `<input class="task-checkbox" type="checkbox" ${checked ? 'checked' : ''} data-source-line="${(item.map?.[0] ?? 0) + 1}">`
    inline.children = [checkbox, ...(inline.children ?? [])]
  }
})

md.core.ruler.push('markdan-footnotes', (state) => {
  const defs = new Map<string, string>()
  const kept: Token[] = []
  const tokens = state.tokens

  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i]
    if (token?.type === 'paragraph_open') {
      const inline = tokens[i + 1]
      const close = tokens[i + 2]
      const match = inline?.type === 'inline' ? inline.content.match(/^\[\^([^\]]+)\]:\s+([\s\S]+)$/) : null
      if (match && close?.type === 'paragraph_close') {
        defs.set(match[1] ?? '', match[2] ?? '')
        i += 2
        continue
      }
    }
    if (token) kept.push(token)
  }

  const used: string[] = []
  for (const token of kept) {
    if (token.type !== 'inline' || !token.children) continue
    const next: Token[] = []
    for (const child of token.children) {
      if (child.type !== 'text' || !child.content.includes('[^')) {
        next.push(child)
        continue
      }
      const parts = child.content.split(/\[\^([^\]]+)\]/g)
      for (let p = 0; p < parts.length; p += 1) {
        if (p % 2 === 0) {
          if (parts[p]) {
            const text = new state.Token('text', '', 0)
            text.content = parts[p] ?? ''
            next.push(text)
          }
        } else {
          const id = parts[p] ?? ''
          if (!used.includes(id)) used.push(id)
          const n = used.indexOf(id) + 1
          const html = new state.Token('html_inline', '', 0)
          html.content = `<sup class="footnote-ref" id="fnref-${escapeAttr(id)}"><a href="#fn-${escapeAttr(id)}">${n}</a></sup>`
          next.push(html)
        }
      }
    }
    token.children = next
  }

  if (used.length > 0) {
    const open = new state.Token('html_block', '', 0)
    const items = used
      .map((id, index) => {
        const body = escapeHtml(defs.get(id) ?? '')
        return `<li id="fn-${escapeAttr(id)}" dir="auto"><sup>${index + 1}</sup> ${body} <a href="#fnref-${escapeAttr(id)}" class="footnote-back">↩</a></li>`
      })
      .join('')
    open.content = `<section class="footnotes" dir="auto"><ol>${items}</ol></section>`
    kept.push(open)
  }

  state.tokens = kept
})

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function escapeAttr(value: string): string {
  return escapeHtml(value).replace(/'/g, '&#39;')
}

const SAFE_URI = /^(?:(?:https?|mailto):|[^a-z]|[a-z+.-]+(?:[^a-z+.\-:]|$))/i

md.validateLink = (url) => SAFE_URI.test(url) && !/^\s*javascript:/i.test(url)

export function extractOutline(markdown: string): OutlineItem[] {
  const items: OutlineItem[] = []
  const lines = markdown.split('\n')
  let inCode = false
  let fence = ''
  const used = new Map<string, number>()

  lines.forEach((line, index) => {
    const fenceMatch = line.match(/^\s{0,3}(`{3,}|~{3,})/)
    if (fenceMatch) {
      if (!inCode) {
        inCode = true
        fence = fenceMatch[1] ?? ''
      } else if ((fenceMatch[1] ?? '').startsWith(fence[0] ?? '`') && (fenceMatch[1] ?? '').length >= fence.length) {
        inCode = false
      }
      return
    }
    if (inCode) return
    const heading = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/)
    if (!heading) return
    const text = (heading[2] ?? '').replace(/[*_`]/g, '').trim()
    const base = slugify(text, items.length + 1)
    const count = used.get(base) ?? 0
    used.set(base, count + 1)
    items.push({
      id: count === 0 ? base : `${base}-${count + 1}`,
      level: heading[1]?.length ?? 1,
      text,
      line: index + 1,
    })
  })

  return items
}

function logicalAlign(style: string | null): 'start' | 'center' | 'end' | null {
  if (!style) return null
  if (/text-align:\s*center/i.test(style)) return 'center'
  if (/text-align:\s*right/i.test(style)) return 'end'
  if (/text-align:\s*left/i.test(style)) return 'start'
  return null
}

function physicalAlign(align: 'start' | 'center' | 'end', tableDir: 'rtl' | 'ltr'): 'left' | 'center' | 'right' {
  if (align === 'center') return 'center'
  if (tableDir === 'rtl') return align === 'end' ? 'left' : 'right'
  return align === 'end' ? 'right' : 'left'
}

interface DomAlignmentBlock extends AlignmentBlock {
  element: HTMLElement | null
  children: DomAlignmentBlock[]
}

function alignmentKind(el: HTMLElement): AlignmentBlock['kind'] {
  if (/^H[1-6]$/.test(el.tagName)) return 'heading'
  switch (el.tagName) {
    case 'P': case 'FIGCAPTION': case 'DT': case 'DD': case 'SUMMARY': return 'paragraph'
    case 'UL': case 'OL': return 'list'
    case 'LI': return 'item'
    case 'BLOCKQUOTE': return 'quote'
    case 'TABLE': return 'table'
    default: return 'other'
  }
}

const ALIGNMENT_BLOCK_TAGS = new Set([
  'P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'UL', 'OL', 'LI', 'BLOCKQUOTE',
  'PRE', 'TABLE', 'HR', 'DL', 'DT', 'DD', 'DIV', 'SECTION',
])

function visibleAlignmentText(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? ''
  if (node instanceof HTMLElement) {
    if (node.tagName === 'BR') return '\n'
    if (node.matches('pre, .code-block, .callout-label')) return ''
  }
  let text = ''
  node.childNodes.forEach((child) => { text += visibleAlignmentText(child) })
  return text
}

function alignmentChildren(parent: HTMLElement): DomAlignmentBlock[] {
  const result: DomAlignmentBlock[] = []
  for (const child of [...parent.children]) {
    if (!(child instanceof HTMLElement)) continue
    if (child.matches('pre, .code-block, .footnotes, .callout-label')) continue
    const kind = alignmentKind(child)
    if (kind === 'other') continue
    const container = kind === 'list' || kind === 'item' || kind === 'quote'
    let text = ''
    if (container) {
      child.childNodes.forEach((node) => {
        if (node instanceof HTMLElement && ALIGNMENT_BLOCK_TAGS.has(node.tagName)) return
        text += visibleAlignmentText(node)
      })
    } else if (kind === 'table') {
      text = child.textContent ?? ''
    } else {
      text = visibleAlignmentText(child)
    }
    text = text.trim()
    if (kind === 'paragraph') {
      text = text.replace(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i, '').trim()
    }
    result.push({
      element: child,
      kind,
      text,
      level: kind === 'heading' ? Number(child.tagName.slice(1)) : undefined,
      children: container ? alignmentChildren(child) : [],
    })
  }
  return result
}

function markRtlAlignment(blocks: DomAlignmentBlock[], aligned: Set<AlignmentBlock>): void {
  for (const block of blocks) {
    if (aligned.has(block) && block.element) block.element.setAttribute('data-align', 'rtl')
    markRtlAlignment(block.children, aligned)
  }
}

function applyDocumentAlignment(root: HTMLElement, mode: DirectionMode, docDir: 'rtl' | 'ltr'): void {
  if (mode !== 'auto' || docDir !== 'rtl') return
  const blocks = alignmentChildren(root)
  markRtlAlignment(blocks, findRtlAlignedBlocks(blocks, mode, docDir))
}

function enhanceDom(root: HTMLElement, mode: DirectionMode, outline: OutlineItem[]): void {
  const docDir = mode === 'auto' ? detectDocumentDirection(root.textContent ?? '') : mode
  root.setAttribute('dir', mode === 'auto' ? 'auto' : mode)
  root.dataset.docDir = docDir

  const blocks = root.querySelectorAll('p, h1, h2, h3, h4, h5, h6, li, blockquote, figcaption, dt, dd, summary')
  blocks.forEach((node) => {
    const el = node as HTMLElement
    if (el.closest('pre')) return
    if (mode === 'auto') {
      el.setAttribute('dir', resolveBlockDirection(mode, el.textContent ?? '', docDir))
    } else {
      el.setAttribute('dir', mode)
    }
  })

  root.querySelectorAll('ul, ol').forEach((list) => {
    const el = list as HTMLElement
    if (mode === 'auto') el.setAttribute('dir', resolveBlockDirection(mode, el.textContent ?? '', docDir))
    else el.setAttribute('dir', mode)
  })

  applyDocumentAlignment(root, mode, docDir)

  let headingIndex = 0
  root.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((heading) => {
    const item = outline[headingIndex]
    headingIndex += 1
    if (item) heading.id = item.id
  })

  root.querySelectorAll('table').forEach((table) => {
    const tableDir = resolveTableDirection(mode, table.textContent ?? '', docDir)
    table.setAttribute('dir', tableDir)
    table.querySelectorAll('th, td').forEach((cell) => {
      const el = cell as HTMLElement
      el.setAttribute('dir', resolveTableCellDirection(mode, el.textContent ?? '', tableDir))
      const align = logicalAlign(el.getAttribute('style')) ?? 'start'
      el.style.textAlign = physicalAlign(align, tableDir)
    })
  })

  root.querySelectorAll('pre').forEach((pre) => {
    const el = pre as HTMLElement
    el.setAttribute('dir', 'ltr')
    const code = el.querySelector('code')
    const lang = [...(code?.classList ?? [])].find((name) => name.startsWith('language-'))?.replace('language-', '') ?? ''
    const wrap = document.createElement('div')
    wrap.className = 'code-block'
    wrap.setAttribute('dir', 'ltr')
    const bar = document.createElement('div')
    bar.className = 'code-toolbar'
    const label = document.createElement('span')
    label.className = 'code-lang'
    label.textContent = lang || 'code'
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'code-copy'
    button.dataset.copyCode = '1'
    button.textContent = 'Copy'
    bar.append(label, button)
    el.replaceWith(wrap)
    if (lang.toLowerCase() === 'mermaid') {
      // Keep the source in the DOM: it is the input for mermaid.render and the
      // fallback while loading or when the diagram has a syntax error.
      wrap.classList.add('mermaid-block')
      label.textContent = 'mermaid'
      const diagram = document.createElement('div')
      diagram.className = 'mermaid-diagram'
      el.classList.add('mermaid-source')
      diagram.append(el)
      wrap.append(bar, diagram)
    } else {
      wrap.append(bar, el)
    }
    if (code) code.setAttribute('dir', 'ltr')
  })

  root.querySelectorAll('code').forEach((code) => {
    if (code.closest('pre')) return
    code.setAttribute('dir', 'ltr')
  })

  root.querySelectorAll('a').forEach((anchor) => {
    const href = anchor.getAttribute('href') ?? ''
    if (/^https?:/i.test(href)) {
      anchor.setAttribute('target', '_blank')
      anchor.setAttribute('rel', 'noopener noreferrer')
    }
  })

  root.querySelectorAll('blockquote').forEach((quote) => {
    const paragraphs = [...quote.querySelectorAll('p')]
    const marker = paragraphs.find((paragraph) => /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/i.test(paragraph.textContent ?? ''))
    if (!marker) return
    const match = (marker.textContent ?? '').match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i)
    if (!match) return
    const kind = (match[1] ?? 'NOTE').toLowerCase()
    quote.classList.add('callout', `callout-${kind}`)
    marker.innerHTML = marker.innerHTML.replace(/\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i, '')
    const label = document.createElement('div')
    label.className = 'callout-label'
    label.textContent = kind
    quote.prepend(label)
  })

  root.querySelectorAll('img').forEach((img) => {
    img.setAttribute('loading', 'lazy')
    img.setAttribute('decoding', 'async')
  })
}

export interface MarkdownBlock {
  startLine: number
  endLine: number
  source: string
}

export function splitMarkdownBlocks(markdown: string): MarkdownBlock[] {
  if (!markdown.trim()) return []
  const lines = markdown.split('\n')
  const tokens = md.parse(markdown, {})
  const blocks: MarkdownBlock[] = []
  for (const token of tokens) {
    if (token.level !== 0 || !token.map || token.nesting === -1) continue
    const start = token.map[0] ?? 0
    const end = token.map[1] ?? start + 1
    blocks.push({
      startLine: start + 1,
      endLine: Math.max(start + 1, end),
      source: lines.slice(start, end).join('\n'),
    })
  }
  return blocks
}

export function replaceMarkdownBlock(markdown: string, startLine: number, endLine: number, nextSource: string): string {
  const lines = markdown.split('\n')
  const replacement = nextSource.replace(/\n$/, '').split('\n')
  lines.splice(startLine - 1, Math.max(0, endLine - startLine + 1), ...replacement)
  return lines.join('\n')
}

export function appendMarkdownBlock(markdown: string, nextSource: string): string {
  const addition = nextSource.replace(/\s+$/, '')
  if (!addition) return markdown
  if (!markdown.trim()) return addition
  return `${markdown.replace(/\s+$/, '')}\n\n${addition}`
}

interface LiveAlignmentEntry {
  tree: DomAlignmentBlock[]
  text: string
}

const liveAlignmentCache = new WeakMap<object, LiveAlignmentEntry[]>()

function liveAlignmentEntry(html: string): LiveAlignmentEntry {
  const holder = document.createElement('div')
  holder.innerHTML = html
  return { tree: alignmentChildren(holder), text: holder.textContent ?? '' }
}

export function isLiveEditorAlignedRtl(
  blocks: Array<MarkdownBlock & { html: string }>,
  mode: DirectionMode,
  draft: string,
  startLine: number | null,
): boolean {
  if (mode !== 'auto' || !draft.trim()) return false
  if (lineIsFence(draft.split('\n')[0] ?? '')) return false
  let entries = liveAlignmentCache.get(blocks)
  if (!entries) {
    entries = blocks.map((block) => liveAlignmentEntry(block.html))
    liveAlignmentCache.set(blocks, entries)
  }

  const index = startLine === null ? blocks.length : blocks.findIndex((block) => block.startLine === startLine)
  if (index < 0) return false
  const original = blocks[index]
  const edited = original && original.source === draft && entries[index]
    ? entries[index]!
    : liveAlignmentEntry(DOMPurify.sanitize(md.render(draft)))

  const before = entries.slice(0, index)
  const after = entries.slice(startLine === null ? blocks.length : index + 1)
  const sequence = [...before, edited, ...after]
  const docDir = detectDocumentDirection(sequence.map((entry) => entry.text).join(' '))
  if (docDir !== 'rtl') return false

  const target = edited.tree[0]
  if (!target) return false
  const tree = sequence.flatMap((entry) => entry.tree)
  const aligned = findRtlAlignedBlocks(tree, mode, docDir)
  if (aligned.has(target)) return true
  return target.kind === 'list' && target.children[0] !== undefined && aligned.has(target.children[0])
}

export function renderLiveBlocks(markdown: string, mode: DirectionMode): { blocks: Array<MarkdownBlock & { html: string }>; footnotes: string; outline: OutlineItem[] } {
  const ranges = splitMarkdownBlocks(markdown)
  const rendered = renderMarkdown(markdown, mode)
  const template = document.createElement('template')
  template.innerHTML = rendered.html
  const children = [...template.content.children] as HTMLElement[]
  const footnotes = children.find((node) => node.classList.contains('footnotes'))
  const content = children.filter((node) => !node.classList.contains('footnotes'))
  const blocks = ranges.map((range, index) => ({
    ...range,
    html: content[index]?.outerHTML ?? renderMarkdown(range.source, mode).html,
  }))
  return { blocks, footnotes: footnotes?.outerHTML ?? '', outline: rendered.outline }
}

export function renderMarkdown(markdown: string, mode: DirectionMode): { html: string; outline: OutlineItem[] } {
  const outline = extractOutline(markdown)
  const raw = md.render(markdown)
  const clean = DOMPurify.sanitize(raw, {
    ADD_ATTR: ['dir', 'data-source-line', 'target', 'rel', 'checked', 'class', 'id', 'loading', 'decoding'],
    ADD_TAGS: ['input'],
  })
  const template = document.createElement('template')
  template.innerHTML = clean
  const holder = document.createElement('div')
  holder.append(template.content.cloneNode(true))
  enhanceDom(holder, mode, outline)
  return { html: holder.innerHTML, outline }
}

export function toggleTaskAtLine(markdown: string, lineNumber: number): string {
  const lines = markdown.split('\n')
  const index = lineNumber - 1
  const line = lines[index]
  if (line == null) return markdown
  if (/\[[xX]\]/.test(line)) lines[index] = line.replace(/\[[xX]\]/, '[ ]')
  else if (/\[ \]/.test(line)) lines[index] = line.replace('[ ]', '[x]')
  return lines.join('\n')
}

export async function highlightPreview(root: HTMLElement): Promise<void> {
  const blocks = [...root.querySelectorAll('pre code')]
  if (blocks.length === 0) return
  const [{ default: hljs }, javascript, typescript, python, bash, json, css, xml, markdown, sql, yaml] = await Promise.all([
    import('highlight.js/lib/core'),
    import('highlight.js/lib/languages/javascript'),
    import('highlight.js/lib/languages/typescript'),
    import('highlight.js/lib/languages/python'),
    import('highlight.js/lib/languages/bash'),
    import('highlight.js/lib/languages/json'),
    import('highlight.js/lib/languages/css'),
    import('highlight.js/lib/languages/xml'),
    import('highlight.js/lib/languages/markdown'),
    import('highlight.js/lib/languages/sql'),
    import('highlight.js/lib/languages/yaml'),
  ])

  hljs.registerLanguage('javascript', javascript.default)
  hljs.registerLanguage('js', javascript.default)
  hljs.registerLanguage('typescript', typescript.default)
  hljs.registerLanguage('ts', typescript.default)
  hljs.registerLanguage('python', python.default)
  hljs.registerLanguage('bash', bash.default)
  hljs.registerLanguage('shell', bash.default)
  hljs.registerLanguage('json', json.default)
  hljs.registerLanguage('css', css.default)
  hljs.registerLanguage('xml', xml.default)
  hljs.registerLanguage('html', xml.default)
  hljs.registerLanguage('markdown', markdown.default)
  hljs.registerLanguage('sql', sql.default)
  hljs.registerLanguage('yaml', yaml.default)

  for (const block of blocks) {
    const el = block as HTMLElement
    // Mermaid sources stay plain so the diagram renderer always reads clean text.
    if (el.classList.contains('language-mermaid') || el.classList.contains('language-Mermaid') || el.closest('.mermaid-block')) continue
    const lang = [...el.classList].find((name) => name.startsWith('language-'))?.slice(9)
    try {
      if (lang && hljs.getLanguage(lang)) {
        el.innerHTML = hljs.highlight(el.textContent ?? '', { language: lang }).value
      } else {
        el.innerHTML = hljs.highlightAuto(el.textContent ?? '').value
      }
      el.classList.add('hljs')
    } catch {
      /* keep plain text */
    }
  }
}
