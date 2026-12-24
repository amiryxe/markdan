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
