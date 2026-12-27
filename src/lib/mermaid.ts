// Lazy Mermaid renderer. The `mermaid` package is only imported when a rendered
// document actually contains a `.mermaid-block`, so other documents load 0 bytes of it.

import { setupMermaidControls } from './mermaidViewer'

type MermaidApi = (typeof import('mermaid'))['default']

const DARK_THEMES = new Set(['midnight', 'nordic', 'rose'])
const CACHE_LIMIT = 48
const svgCache = new Map<string, string>()

let mermaidPromise: Promise<MermaidApi> | null = null
let renderCounter = 0
// Mermaid keeps global config, so renders are serialized to avoid theme races
// between the preview, live preview, and print root.
let queue: Promise<unknown> = Promise.resolve()

function loadMermaid(): Promise<MermaidApi> {
  if (!mermaidPromise) {
    mermaidPromise = import('mermaid').then((mod) => mod.default).catch((error: unknown) => {
      mermaidPromise = null
      throw error
    })
  }
  return mermaidPromise
}

function readTheme() {
  const theme = document.documentElement.dataset.theme || 'paper'
  const styles = getComputedStyle(document.documentElement)
  const v = (name: string, fallback: string) => styles.getPropertyValue(name).trim() || fallback
  const darkMode = DARK_THEMES.has(theme)
  const bg = v('--bg', darkMode ? '#10141c' : '#f6f4ef')
  const elevated = v('--bg-elev', bg)
  const mutedBg = v('--bg-muted', elevated)
  const text = v('--text', darkMode ? '#e8edf5' : '#1d1b16')
  const muted = v('--muted', text)
  const border = v('--border', muted)
  const accent = v('--accent', border)
  const fontFamily = v('--preview-font', 'Vazirmatn, sans-serif')
  return { theme, darkMode, bg, elevated, mutedBg, text, muted, border, accent, fontFamily }
}

type ThemeInfo = ReturnType<typeof readTheme>

function cacheKey(source: string, info: ThemeInfo): string {
  return [info.theme, info.fontFamily, info.bg, info.accent, source].join('\u0000')
}

function cacheGet(key: string): string | undefined {
  const value = svgCache.get(key)
  if (value !== undefined) {
    svgCache.delete(key)
    svgCache.set(key, value)
  }
  return value
}

function cacheSet(key: string, svg: string): void {
  svgCache.delete(key)
  svgCache.set(key, svg)
  while (svgCache.size > CACHE_LIMIT) {
    const oldest = svgCache.keys().next().value
    if (oldest === undefined) break
    svgCache.delete(oldest)
  }
}

function initialize(mermaid: MermaidApi, info: ThemeInfo): void {
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    suppressErrorRendering: true,
    theme: 'base',
    fontFamily: info.fontFamily,
    themeVariables: {
      darkMode: info.darkMode,
      fontFamily: info.fontFamily,
      background: info.bg,
      mainBkg: info.elevated,
      primaryColor: info.elevated,
      primaryTextColor: info.text,
      primaryBorderColor: info.accent,
      secondaryColor: info.mutedBg,
      secondaryTextColor: info.text,
      secondaryBorderColor: info.border,
      tertiaryColor: info.mutedBg,
      tertiaryTextColor: info.text,
      tertiaryBorderColor: info.border,
      lineColor: info.muted,
      textColor: info.text,
      clusterBkg: info.mutedBg,
      clusterBorder: info.border,
      titleColor: info.text,
      edgeLabelBackground: info.bg,
      nodeBorder: info.accent,
    },
  })
}

function cleanupTempNodes(id: string): void {
  for (const candidate of [id, `d${id}`, `i${id}`]) {
    const node = document.getElementById(candidate)
    if (node && !node.closest('.mermaid-block')) node.remove()
  }
}

function readSource(block: HTMLElement): string {
  const stored = block.dataset.mermaidSource
  if (stored !== undefined) return stored
  const source = block.querySelector('.mermaid-source code')?.textContent ?? ''
  block.dataset.mermaidSource = source
  return source
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// Cached SVGs carry the render id; give every injection fresh ids so the same
// diagram shown in the preview and the print root never shares ids.
function uniquifySvg(svg: string, nextId: string): string {
  const match = svg.match(/<svg[^>]*\sid="([^"]+)"/)
  const oldId = match?.[1]
  if (!oldId || oldId === nextId) return svg
  return svg.replace(new RegExp(escapeRegExp(oldId), 'g'), nextId)
}

function showDiagram(block: HTMLElement, svg: string): void {
  const diagram = block.querySelector<HTMLElement>('.mermaid-diagram')
  if (!diagram) return
  const source = diagram.querySelector<HTMLElement>('.mermaid-source')
  diagram.querySelectorAll(':scope > svg, :scope > .mermaid-stage').forEach((node) => node.remove())
  const holder = document.createElement('template')
  holder.innerHTML = svg
  diagram.append(holder.content)
  if (source) source.hidden = true
  block.classList.add('is-rendered')
  block.classList.remove('has-error')
  block.querySelector('.mermaid-error')?.remove()
  setupMermaidControls(block)
}

function showSource(block: HTMLElement, error: boolean): void {
  const diagram = block.querySelector<HTMLElement>('.mermaid-diagram')
  diagram?.querySelectorAll(':scope > svg, :scope > .mermaid-stage').forEach((node) => node.remove())
  const source = block.querySelector<HTMLElement>('.mermaid-source')
  if (source) source.hidden = false
  block.classList.remove('is-rendered', 'is-code-view')
  block.classList.toggle('has-error', error)
  setupMermaidControls(block)
  let note = block.querySelector<HTMLElement>('.mermaid-error')
  if (!error) {
    note?.remove()
    return
  }
  if (!note) {
    note = document.createElement('div')
    note.className = 'mermaid-error'
    note.setAttribute('role', 'note')
    block.append(note)
  }
  note.textContent = document.documentElement.lang === 'fa'
    ? 'نمودار Mermaid قابل رسم نیست؛ کد نمایش داده شده است.'
    : 'Mermaid diagram could not be rendered; showing source.'
}

async function renderAll(container: HTMLElement, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) return
  const blocks = [...container.querySelectorAll<HTMLElement>('.mermaid-block')]
  if (blocks.length === 0) return

  const info = readTheme()
  const items = blocks.map((block) => ({ block, source: readSource(block) }))

  // Serve cached diagrams synchronously when possible (no flicker while typing).
  const pending: typeof items = []
  for (const item of items) {
    if (!item.source.trim()) {
      showSource(item.block, false)
      continue
    }
    const cached = cacheGet(cacheKey(item.source, info))
    if (cached !== undefined) {
      renderCounter += 1
      showDiagram(item.block, uniquifySvg(cached, `markdan-mermaid-${renderCounter}`))
    } else {
      pending.push(item)
    }
  }
  if (pending.length === 0) return

  let mermaid: MermaidApi
  try {
    mermaid = await loadMermaid()
  } catch {
    return
  }
  if (signal?.aborted) return

  initialize(mermaid, info)

  for (const item of pending) {
    if (signal?.aborted) return
    if (!item.block.isConnected) continue
    renderCounter += 1
    const id = `markdan-mermaid-${renderCounter}`
    try {
      const { svg } = await mermaid.render(id, item.source)
      cleanupTempNodes(id)
      if (!svg.includes('<svg')) throw new Error('no svg')
      cacheSet(cacheKey(item.source, info), svg)
      if (signal?.aborted) return
      if (item.block.isConnected) showDiagram(item.block, svg)
    } catch {
      cleanupTempNodes(id)
      if (signal?.aborted) return
      if (item.block.isConnected) showSource(item.block, true)
    }
  }
}

export function renderMermaidDiagrams(container: HTMLElement, options?: { signal?: AbortSignal }): Promise<void> {
  if (container.querySelector('.mermaid-block') == null) return Promise.resolve()
  const signal = options?.signal
  const run = queue.then(() => renderAll(container, signal)).catch(() => undefined)
  queue = run
  return run
}

export { disposeMermaidControls, isMermaidControlInteraction } from './mermaidViewer'
