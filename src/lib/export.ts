import { renderMarkdown } from './markdown'
import type { DirectionMode, Settings, ThemeId } from './types'

export function downloadText(filename: string, content: string, type: string): void {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export async function copyText(content: string): Promise<void> {
  await navigator.clipboard.writeText(content)
}

function inlineRichStyles(root: HTMLElement): void {
  root.querySelectorAll('.code-copy, .code-toolbar').forEach((node) => node.remove())
  root.querySelectorAll('input.task-checkbox').forEach((node) => {
    const checked = (node as HTMLInputElement).checked
    node.replaceWith(document.createTextNode(checked ? '☑ ' : '☐ '))
  })

  root.querySelectorAll('p, h1, h2, h3, h4, h5, h6, li, ul, ol, blockquote, table').forEach((node) => {
    const el = node as HTMLElement
    if (!el.getAttribute('dir')) el.setAttribute('dir', 'auto')
  })

  root.querySelectorAll<HTMLElement>('[data-align="rtl"]').forEach((el) => {
    el.style.textAlign = 'right'
    el.style.direction = 'ltr'
  })

  root.querySelectorAll('table').forEach((node) => {
    const table = node as HTMLElement
    const dir = table.getAttribute('dir') === 'rtl' ? 'rtl' : 'ltr'
    table.setAttribute('dir', dir)
    table.style.borderCollapse = 'collapse'
    table.style.width = '100%'
    table.style.direction = dir
    table.querySelectorAll('th, td').forEach((cell) => {
      const el = cell as HTMLElement
      el.style.border = '1px solid #c8c4be'
      el.style.padding = '6px 10px'
      el.style.verticalAlign = 'top'
      el.style.textAlign = el.style.textAlign || (dir === 'rtl' ? 'right' : 'left')
    })
  })

  root.querySelectorAll('pre, code').forEach((node) => {
    const el = node as HTMLElement
    el.setAttribute('dir', 'ltr')
    el.style.direction = 'ltr'
    el.style.unicodeBidi = 'isolate'
    el.style.fontFamily = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
    el.style.textAlign = 'left'
  })

  root.querySelectorAll('pre').forEach((node) => {
    const el = node as HTMLElement
    el.style.background = '#f4f1ea'
    el.style.padding = '10px 12px'
    el.style.borderRadius = '8px'
    el.style.whiteSpace = 'pre-wrap'
  })

  root.querySelectorAll(':not(pre) > code').forEach((node) => {
    const el = node as HTMLElement
    el.style.background = '#f4f1ea'
    el.style.padding = '1px 5px'
    el.style.borderRadius = '4px'
  })

  root.querySelectorAll('.callout, blockquote').forEach((node) => {
    const el = node as HTMLElement
    el.style.borderInlineStart = '3px solid #c4b8a8'
    el.style.paddingInlineStart = '12px'
    el.style.marginInline = '0'
  })
}

export function buildRichClipboard(markdown: string, direction: DirectionMode): { html: string; plain: string } {
  const rendered = renderMarkdown(markdown, direction)
  const template = document.createElement('template')
  template.innerHTML = rendered.html
  const holder = document.createElement('div')
  holder.append(template.content.cloneNode(true))
  inlineRichStyles(holder)
  const dir = direction === 'auto' ? holder.getAttribute('dir') || 'auto' : direction
  holder.setAttribute('dir', dir)
  const fragment = holder.innerHTML
  const html = `<html><body><!--StartFragment--><div class="markdan-rich" dir="${dir}">${fragment}</div><!--EndFragment--></body></html>`
  return { html, plain: holder.textContent?.replace(/\n{3,}/g, '\n\n').trim() ?? markdown }
}

export async function copyRichText(markdown: string, direction: DirectionMode): Promise<void> {
  const payload = buildRichClipboard(markdown, direction)
  if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
    await navigator.clipboard.write([
      new ClipboardItem({
        'text/html': new Blob([payload.html], { type: 'text/html' }),
        'text/plain': new Blob([payload.plain], { type: 'text/plain' }),
      }),
    ])
    return
  }
  await navigator.clipboard.writeText(payload.plain)
}

function themeVars(theme: ThemeId): string {
  const styles = getComputedStyle(document.documentElement)
  const keys = [
    '--bg',
    '--bg-elev',
    '--text',
    '--muted',
    '--border',
    '--accent',
    '--code-bg',
    '--quote',
    '--mark',
  ]
  const pairs = keys.map((key) => `${key}: ${styles.getPropertyValue(key).trim() || 'inherit'};`)
  return `:root { ${pairs.join(' ')} color-scheme: ${theme === 'midnight' || theme === 'nordic' || theme === 'rose' ? 'dark' : 'light'}; }`
}

export function buildStandaloneHtml(options: {
  title: string
  bodyHtml: string
  settings: Settings
  direction: DirectionMode
  markdownCss: string
}): string {
  const dir = options.direction === 'auto' ? 'auto' : options.direction
  const lang = options.settings.uiLang
  return `<!doctype html>
<html lang="${lang}" dir="${dir}" data-theme="${options.settings.theme}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(options.title)}</title>
  <style>
    ${themeVars(options.settings.theme)}
    html, body { margin: 0; background: var(--bg); color: var(--text); }
    body { font-family: ${getComputedStyle(document.documentElement).getPropertyValue('--preview-font') || 'sans-serif'}; line-height: ${options.settings.lineHeight}; }
    main { max-width: ${options.settings.contentMaxWidth}px; margin: 0 auto; padding: 2.5rem 1.25rem 4rem; }
    ${options.markdownCss}
  </style>
</head>
<body>
  <main class="markdown-body" dir="${dir}">
    ${options.bodyHtml}
  </main>
</body>
</html>`
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

export function safeFilename(title: string, ext: string): string {
  const base = title.trim().replace(/[\\/:*?"<>|]+/g, '-').slice(0, 60) || 'markdan'
  return `${base}.${ext}`
}
