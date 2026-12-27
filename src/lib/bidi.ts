import type { DirectionMode } from './types'

const RTL_CHAR =
  /[\u0590-\u05FF\u0600-\u06FF\u0700-\u074F\u0750-\u077F\u0780-\u07BF\u07C0-\u07FF\u0800-\u083F\u0840-\u085F\u08A0-\u08FF\uFB1D-\uFB4F\uFB50-\uFDFF\uFE70-\uFEFF]/
const LTR_CHAR = /[A-Za-z\u00C0-\u024F\u1E00-\u1EFF]/

export function isRtlChar(ch: string): boolean {
  return RTL_CHAR.test(ch)
}

export function isLtrChar(ch: string): boolean {
  return LTR_CHAR.test(ch)
}

export function firstStrongDirection(text: string): 'rtl' | 'ltr' | null {
  for (const ch of text) {
    if (isRtlChar(ch)) return 'rtl'
    if (isLtrChar(ch)) return 'ltr'
  }
  return null
}

export function countStrong(text: string): { rtl: number; ltr: number } {
  let rtl = 0
  let ltr = 0
  for (const ch of text) {
    if (isRtlChar(ch)) rtl += 1
    else if (isLtrChar(ch)) ltr += 1
  }
  return { rtl, ltr }
}

export function predominantDirection(text: string, fallback: 'rtl' | 'ltr' = 'ltr'): 'rtl' | 'ltr' {
  const { rtl, ltr } = countStrong(text)
  if (rtl === 0 && ltr === 0) return firstStrongDirection(text) ?? fallback
  return rtl >= ltr ? 'rtl' : 'ltr'
}

export function stripMarkdownNoise(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*]\([^)]*\)/g, ' ')
    .replace(/\[[^\]]*]\([^)]*\)/g, ' ')
    .replace(/[#>*_~\-|[\]()]/g, ' ')
}

export function detectDocumentDirection(markdown: string): 'rtl' | 'ltr' {
  return predominantDirection(stripMarkdownNoise(markdown), 'ltr')
}

export function resolveTableDirection(mode: DirectionMode, tableText: string, documentDir: 'rtl' | 'ltr'): 'rtl' | 'ltr' {
  if (mode === 'rtl') return 'rtl'
  if (mode === 'ltr') return 'ltr'
  const { rtl, ltr } = countStrong(tableText)
  if (rtl === 0) return ltr === 0 ? documentDir : 'ltr'
  if (ltr === 0 || documentDir === 'rtl' || rtl >= ltr) return 'rtl'
  return 'ltr'
}

export function resolveTableCellDirection(mode: DirectionMode, cellText: string, tableDir: 'rtl' | 'ltr'): 'rtl' | 'ltr' {
  if (mode === 'rtl') return 'rtl'
  if (mode === 'ltr') return 'ltr'
  const { rtl, ltr } = countStrong(cellText)
  if (rtl === 0 && ltr === 0) return tableDir
  if (rtl === 0) return 'ltr'
  if (ltr === 0) return 'rtl'
  if (tableDir === 'rtl') return 'rtl'
  return rtl >= ltr ? 'rtl' : 'ltr'
}

export function resolveBlockDirection(mode: DirectionMode, text: string, docDir: 'rtl' | 'ltr'): 'rtl' | 'ltr' {
  if (mode === 'rtl') return 'rtl'
  if (mode === 'ltr') return 'ltr'
  const { rtl, ltr } = countStrong(text)
  if (rtl === 0 && ltr === 0) return docDir
  if (rtl === 0) return 'ltr'
  if (ltr === 0) return 'rtl'
  if (docDir === 'rtl') return 'rtl'
  return firstStrongDirection(text) ?? (rtl >= ltr ? 'rtl' : 'ltr')
}

export function lineIsFence(line: string): { fence: string } | null {
  const match = line.match(/^\s{0,3}(`{3,}|~{3,})/)
  return match ? { fence: match[1] } : null
}

export function computeCodeLineFlags(source: string): boolean[] {
  const lines = source.split('\n')
  const flags = Array.from({ length: lines.length }, () => false)
  let open: string | null = null

  for (let i = 0; i < lines.length; i += 1) {
    const fence = lineIsFence(lines[i] ?? '')
    if (open) {
      flags[i] = true
      if (fence && fence.fence[0] === open[0] && fence.fence.length >= open.length) {
        open = null
      }
    } else if (fence) {
      flags[i] = true
      open = fence.fence
    }
  }

  return flags
}

export function directionForLine(mode: DirectionMode, inCode: boolean): 'auto' | 'rtl' | 'ltr' {
  if (inCode) return 'ltr'
  if (mode === 'auto') return 'auto'
  return mode
}
