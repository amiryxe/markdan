// Interactive viewer controls for rendered Mermaid diagrams: zoom, pan,
// diagram/code toggle, SVG download, and a fullscreen overlay.
// Zero dependencies; everything is plain DOM + CSS.

const MIN_SCALE = 0.5
const MAX_SCALE = 3
const STEP = 0.25
const DRAG_THRESHOLD = 4

type Lang = 'fa' | 'ar' | 'en'

const LABELS: Record<Lang, Record<string, string>> = {
  en: {
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    reset: 'Reset zoom',
    showCode: 'Show code',
    showDiagram: 'Show diagram',
    download: 'Download SVG',
    fullscreen: 'Fullscreen',
    close: 'Close',
    toolbar: 'Diagram controls',
  },
  fa: {
    zoomIn: 'بزرگ‌نمایی',
    zoomOut: 'کوچک‌نمایی',
    reset: 'بازنشانی بزرگ‌نمایی',
    showCode: 'نمایش کد',
    showDiagram: 'نمایش نمودار',
    download: 'دریافت SVG',
    fullscreen: 'تمام‌صفحه',
    close: 'بستن',
    toolbar: 'ابزارهای نمودار',
  },
  ar: {
    zoomIn: 'تكبير',
    zoomOut: 'تصغير',
    reset: 'إعادة ضبط التكبير',
    showCode: 'عرض الشيفرة',
    showDiagram: 'عرض المخطط',
    download: 'تنزيل SVG',
    fullscreen: 'ملء الشاشة',
    close: 'إغلاق',
    toolbar: 'أدوات المخطط',
  },
}

function uiLang(): Lang {
  const lang = document.documentElement.lang
  return lang === 'fa' || lang === 'ar' ? lang : 'en'
}

function label(key: string): string {
  return LABELS[uiLang()][key] ?? LABELS.en[key] ?? key
}

// Lucide icon geometry for the non-React Mermaid toolbar.
const ICONS: Record<string, string> = {
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  code: '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>',
  diagram: '<rect width="8" height="8" x="3" y="3" rx="2"/><path d="M7 11v4a2 2 0 0 0 2 2h4"/><rect width="8" height="8" x="13" y="13" rx="2"/>',
  download: '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',
  expand: '<path d="M15 3h6v6"/><path d="m21 3-7 7"/><path d="m3 21 7-7"/><path d="M9 21H3v-6"/>',
  close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
}

function icon(name: string): string {
  return '<svg class="mermaid-icon" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] ?? '') + '</svg>'
}

function applyLabel(element: HTMLElement): void {
  const key = element.dataset.mermaidLabel
  if (!key) return
  const text = label(key)
  element.setAttribute('title', text)
  element.setAttribute('aria-label', text)
}

function makeButton(action: string, labelKey: string, iconName: string | null, text?: string): HTMLButtonElement {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = iconName ? 'mermaid-btn' : 'mermaid-btn mermaid-btn-text'
  button.dataset.mermaidAction = action
  button.dataset.mermaidLabel = labelKey
  if (iconName) button.innerHTML = icon(iconName)
  else button.textContent = text ?? ''
  applyLabel(button)
  return button
}

function clampScale(value: number): number {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.round(value * 100) / 100))
}

interface ViewOptions {
  viewport: HTMLElement
  target: HTMLElement | SVGElement
  percent: HTMLButtonElement | null
  zoomIn: HTMLButtonElement | null
  zoomOut: HTMLButtonElement | null
  alwaysPan: boolean
  signal: AbortSignal
  onDrag?: () => void
}

// Shared zoom/pan behaviour for the inline stage and the fullscreen overlay.
function createView(options: ViewOptions) {
  const { viewport, target, signal } = options
  const state = { scale: 1, tx: 0, ty: 0 }
  let wheelAccum = 0

  const canPan = () => options.alwaysPan || state.scale > 1

  const apply = () => {
    target.style.transform = 'translate(' + state.tx + 'px, ' + state.ty + 'px) scale(' + state.scale + ')'
    if (options.percent) options.percent.textContent = Math.round(state.scale * 100) + '%'
    if (options.zoomIn) options.zoomIn.disabled = state.scale >= MAX_SCALE
    if (options.zoomOut) options.zoomOut.disabled = state.scale <= MIN_SCALE
    viewport.classList.toggle('is-pannable', canPan())
  }

  // Zoom keeping the point (cx, cy), relative to the viewport centre, fixed.
  const setScale = (next: number, cx = 0, cy = 0) => {
    const scale = clampScale(next)
    if (scale === state.scale) return
    const ratio = scale / state.scale
    state.tx = cx - (cx - state.tx) * ratio
    state.ty = cy - (cy - state.ty) * ratio
    state.scale = scale
    if (scale === 1 && !options.alwaysPan) {
      state.tx = 0
      state.ty = 0
    }
    apply()
  }

  const reset = () => {
    state.scale = 1
    state.tx = 0
    state.ty = 0
    apply()
  }

  viewport.addEventListener('wheel', (event) => {
    // Only Ctrl/Cmd + wheel zooms; plain wheel keeps scrolling the page.
    if (!event.ctrlKey && !event.metaKey) return
    if (viewport.querySelector(':scope > .mermaid-stage[hidden]')) return
    event.preventDefault()
    wheelAccum += event.deltaY
    if (Math.abs(wheelAccum) < 12) return
    const direction = wheelAccum < 0 ? 1 : -1
    wheelAccum = 0
    const rect = viewport.getBoundingClientRect()
    setScale(
      state.scale + direction * STEP,
      event.clientX - rect.left - rect.width / 2,
      event.clientY - rect.top - rect.height / 2,
    )
  }, { passive: false, signal })

  let pointerId: number | null = null
  let startX = 0
  let startY = 0
  let originX = 0
  let originY = 0
  let moved = false

  viewport.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || !canPan()) return
    if ((event.target as HTMLElement).closest('a')) return
    pointerId = event.pointerId
    startX = event.clientX
    startY = event.clientY
    originX = state.tx
    originY = state.ty
    moved = false
    try {
      viewport.setPointerCapture(event.pointerId)
    } catch {
      /* capture is best-effort */
    }
  }, { signal })

  viewport.addEventListener('pointermove', (event) => {
    if (pointerId !== event.pointerId) return
    const dx = event.clientX - startX
    const dy = event.clientY - startY
    if (!moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return
    if (!moved) {
      moved = true
      viewport.classList.add('is-panning')
    }
    event.preventDefault()
    state.tx = originX + dx
    state.ty = originY + dy
    apply()
  }, { signal })

  const endPan = (event: PointerEvent) => {
    if (pointerId !== event.pointerId) return
    pointerId = null
    viewport.classList.remove('is-panning')
    if (viewport.hasPointerCapture(event.pointerId)) viewport.releasePointerCapture(event.pointerId)
    if (moved) options.onDrag?.()
  }
  viewport.addEventListener('pointerup', endPan, { signal })
  viewport.addEventListener('pointercancel', endPan, { signal })
  viewport.addEventListener('dragstart', (event) => event.preventDefault(), { signal })

  apply()

  return {
    zoomIn: () => setScale(state.scale + STEP),
    zoomOut: () => setScale(state.scale - STEP),
    reset,
  }
}

interface BlockController {
  abort: AbortController
}

const controllers = new WeakMap<HTMLElement, BlockController>()

let fullscreen: {
  overlay: HTMLElement
  abort: AbortController
  owner: HTMLElement
  restoreFocus: HTMLElement | null
} | null = null

export function closeMermaidFullscreen(): void {
  if (!fullscreen) return
  const current = fullscreen
  fullscreen = null
  current.abort.abort()
  current.overlay.remove()
  document.documentElement.classList.remove('mermaid-fullscreen-open')
  if (current.restoreFocus?.isConnected) current.restoreFocus.focus({ preventScroll: true })
}

function blockSvg(block: HTMLElement): SVGSVGElement | null {
  return block.querySelector<SVGSVGElement>('.mermaid-stage > svg')
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '$&')
}

function serializeSvg(svg: SVGSVGElement): string {
  const clone = svg.cloneNode(true) as SVGSVGElement
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink')
  clone.style.removeProperty('transform')
  clone.style.removeProperty('transform-origin')
  // Give the standalone file explicit pixel dimensions from its viewBox.
  const viewBox = clone.getAttribute('viewBox')?.trim().split(/[\s,]+/).map(Number)
  if (viewBox && viewBox.length === 4 && viewBox[2] > 0 && viewBox[3] > 0) {
    clone.setAttribute('width', String(Math.ceil(viewBox[2])))
    clone.setAttribute('height', String(Math.ceil(viewBox[3])))
    clone.style.removeProperty('max-width')
  }
  if (!clone.getAttribute('style')) clone.removeAttribute('style')
  const markup = new XMLSerializer().serializeToString(clone)
  return '<?xml version="1.0" encoding="UTF-8"?>\n' + markup + '\n'
}

export function downloadMermaidSvg(svg: SVGSVGElement, filename = 'diagram.svg'): void {
  const blob = new Blob([serializeSvg(svg)], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.rel = 'noopener'
  anchor.style.display = 'none'
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function openFullscreen(block: HTMLElement): void {
  const svg = blockSvg(block)
  if (!svg) return
  closeMermaidFullscreen()

  const abort = new AbortController()
  const { signal } = abort
  const overlay = document.createElement('div')
  overlay.className = 'mermaid-fullscreen'
  overlay.setAttribute('dir', 'ltr')

  const dialog = document.createElement('div')
  dialog.className = 'mermaid-fullscreen-dialog'
  dialog.setAttribute('role', 'dialog')
  dialog.setAttribute('aria-modal', 'true')
  dialog.setAttribute('aria-label', label('fullscreen'))

  const bar = document.createElement('div')
  bar.className = 'mermaid-fullscreen-bar'
  const title = document.createElement('span')
  title.className = 'mermaid-fullscreen-title'
  title.textContent = 'mermaid'
  const actions = document.createElement('div')
  actions.className = 'mermaid-actions'
  actions.setAttribute('role', 'toolbar')
  actions.dataset.mermaidLabel = 'toolbar'
  applyLabel(actions)

  const zoomOut = makeButton('zoom-out', 'zoomOut', 'minus')
  const percent = makeButton('reset', 'reset', null, '100%')
  percent.classList.add('mermaid-zoom-level')
  const zoomIn = makeButton('zoom-in', 'zoomIn', 'plus')
  const download = makeButton('download', 'download', 'download')
  const close = makeButton('close', 'close', 'close')
  const zoom = document.createElement('div')
  zoom.className = 'mermaid-zoom-group'
  zoom.append(zoomOut, percent, zoomIn)
  actions.append(zoom, download, close)
  bar.append(title, actions)

  const viewport = document.createElement('div')
  viewport.className = 'mermaid-fullscreen-stage'
  // Keep the inline style: Mermaid stores its theme colours in CSS variables there.
  const clone = svg.cloneNode(true) as SVGSVGElement
  const oldId = clone.getAttribute('id')
  if (oldId) {
    const holder = document.createElement('template')
    holder.innerHTML = clone.outerHTML.replace(new RegExp(escapeRegExp(oldId), 'g'), oldId + '-fullscreen')
    const replaced = holder.content.firstElementChild
    if (replaced) viewport.append(replaced)
    else viewport.append(clone)
  } else {
    viewport.append(clone)
  }
  const shown = viewport.querySelector<SVGSVGElement>(':scope > svg') ?? clone

  dialog.append(bar, viewport)
  overlay.append(dialog)

  const view = createView({ viewport, target: shown, percent, zoomIn, zoomOut, alwaysPan: true, signal })

  overlay.addEventListener('click', (event) => {
    const target = event.target as HTMLElement
    if (target === overlay) {
      closeMermaidFullscreen()
      return
    }
    const button = target.closest<HTMLElement>('[data-mermaid-action]')
    if (!button) return
    switch (button.dataset.mermaidAction) {
      case 'zoom-in': view.zoomIn(); break
      case 'zoom-out': view.zoomOut(); break
      case 'reset': view.reset(); break
      case 'download': downloadMermaidSvg(shown); break
      case 'close': closeMermaidFullscreen(); break
    }
  }, { signal })

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      closeMermaidFullscreen()
      return
    }
    if (event.key === 'Tab') {
      // Keep keyboard focus inside the dialog.
      const focusable = [...dialog.querySelectorAll<HTMLElement>('button:not(:disabled)')]
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
  }, { signal, capture: true })

  const restoreFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
  document.body.append(overlay)
  document.documentElement.classList.add('mermaid-fullscreen-open')
  fullscreen = { overlay, abort, owner: block, restoreFocus }
  close.focus({ preventScroll: true })
}

function setCodeView(block: HTMLElement, showCode: boolean): void {
  const stage = block.querySelector<HTMLElement>('.mermaid-stage')
  const source = block.querySelector<HTMLElement>('.mermaid-source')
  if (stage) stage.hidden = showCode
  if (source) source.hidden = !showCode
  block.classList.toggle('is-code-view', showCode)
  const toggle = block.querySelector<HTMLElement>('[data-mermaid-action="toggle-code"]')
  if (toggle) {
    toggle.dataset.mermaidLabel = showCode ? 'showDiagram' : 'showCode'
    toggle.innerHTML = icon(showCode ? 'diagram' : 'code')
    toggle.setAttribute('aria-pressed', showCode ? 'true' : 'false')
    applyLabel(toggle)
  }
}

function markDragged(block: HTMLElement): void {
  // The click that follows pointerup must not start Live inline editing.
  block.dataset.mermaidDragged = '1'
  window.setTimeout(() => {
    delete block.dataset.mermaidDragged
  }, 0)
}

function buildToolbar(block: HTMLElement): void {
  const bar = block.querySelector<HTMLElement>(':scope > .code-toolbar')
  if (!bar) return
  bar.classList.add('mermaid-toolbar')
  bar.querySelector('.mermaid-actions')?.remove()
  const copy = bar.querySelector<HTMLElement>('.code-copy')

  const actions = document.createElement('div')
  actions.className = 'mermaid-actions'
  actions.setAttribute('role', 'toolbar')
  actions.dataset.mermaidLabel = 'toolbar'
  applyLabel(actions)

  const zoom = document.createElement('div')
  zoom.className = 'mermaid-zoom-group'
  const zoomOut = makeButton('zoom-out', 'zoomOut', 'minus')
  const percent = makeButton('reset', 'reset', null, '100%')
  percent.classList.add('mermaid-zoom-level')
  const zoomIn = makeButton('zoom-in', 'zoomIn', 'plus')
  zoom.append(zoomOut, percent, zoomIn)

  const toggle = makeButton('toggle-code', 'showCode', 'code')
  toggle.setAttribute('aria-pressed', 'false')
  const download = makeButton('download', 'download', 'download')
  const expand = makeButton('fullscreen', 'fullscreen', 'expand')

  actions.append(zoom, toggle, download, expand)
  if (copy) actions.append(copy)
  bar.append(actions)
}

function wrapStage(block: HTMLElement): HTMLElement | null {
  const diagram = block.querySelector<HTMLElement>(':scope > .mermaid-diagram')
  if (!diagram) return null
  let stage = diagram.querySelector<HTMLElement>(':scope > .mermaid-stage')
  const loose = diagram.querySelector<SVGSVGElement>(':scope > svg')
  if (!stage) {
    stage = document.createElement('div')
    stage.className = 'mermaid-stage'
    if (loose) loose.replaceWith(stage)
    else diagram.prepend(stage)
  }
  if (loose && loose.parentElement !== stage) stage.append(loose)
  return stage
}

function teardownMermaidControls(block: HTMLElement): void {
  const controller = controllers.get(block)
  if (controller) {
    controller.abort.abort()
    controllers.delete(block)
  }
  if (fullscreen?.owner === block) closeMermaidFullscreen()
}

export function setupMermaidControls(block: HTMLElement): void {
  teardownMermaidControls(block)
  if (!block.classList.contains('is-rendered')) {
    // Error / loading fallback: plain source, no viewer controls.
    block.querySelector('.mermaid-actions')?.remove()
    block.classList.remove('has-controls', 'is-code-view')
    return
  }
  const diagram = block.querySelector<HTMLElement>(':scope > .mermaid-diagram')
  const stage = wrapStage(block)
  const svg = stage?.querySelector<SVGSVGElement>(':scope > svg')
  if (!diagram || !stage || !svg) return

  buildToolbar(block)
  block.classList.add('has-controls')
  setCodeView(block, false)

  const abort = new AbortController()
  const view = createView({
    viewport: diagram,
    target: stage,
    percent: block.querySelector<HTMLButtonElement>('[data-mermaid-action="reset"]'),
    zoomIn: block.querySelector<HTMLButtonElement>('[data-mermaid-action="zoom-in"]'),
    zoomOut: block.querySelector<HTMLButtonElement>('[data-mermaid-action="zoom-out"]'),
    alwaysPan: false,
    signal: abort.signal,
    onDrag: () => markDragged(block),
  })
  controllers.set(block, { abort })

  block.querySelector<HTMLElement>('.mermaid-toolbar')?.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLElement>('[data-mermaid-action]')
    if (!button) return
    event.preventDefault()
    switch (button.dataset.mermaidAction) {
      case 'zoom-in': view.zoomIn(); break
      case 'zoom-out': view.zoomOut(); break
      case 'reset': view.reset(); break
      case 'toggle-code': setCodeView(block, !block.classList.contains('is-code-view')); break
      case 'download': {
        const current = blockSvg(block)
        if (current) downloadMermaidSvg(current)
        break
      }
      case 'fullscreen': openFullscreen(block); break
    }
  }, { signal: abort.signal })
}

// Called before a container's content is replaced, and on unmount, so the
// fullscreen overlay and its window listeners never outlive their diagram.
export function disposeMermaidControls(container: HTMLElement): void {
  container.querySelectorAll<HTMLElement>('.mermaid-block').forEach(teardownMermaidControls)
  if (fullscreen && (!fullscreen.owner.isConnected || container.contains(fullscreen.owner))) closeMermaidFullscreen()
}

// Live mode: should this click inside a mermaid block be ignored for inline editing?
export function isMermaidControlInteraction(target: HTMLElement): boolean {
  if (target.closest('.mermaid-toolbar, .mermaid-fullscreen')) return true
  const block = target.closest<HTMLElement>('.mermaid-block')
  return Boolean(block && block.dataset.mermaidDragged === '1' && target.closest('.mermaid-diagram'))
}
