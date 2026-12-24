import type { DocStats } from './types'

const FENCE = /```[\s\S]*?```/g

export function computeStats(markdown: string): DocStats {
  const withoutFences = markdown.replace(FENCE, ' ')
  const words = withoutFences
    .trim()
    .split(/\s+/)
    .filter((word) => word.replace(/\u200c/g, '').length > 0).length
  const chars = [...markdown].length
  const charsNoSpaces = [...markdown.replace(/\s+/g, '')].length
  const lines = markdown.length === 0 ? 1 : markdown.split('\n').length
  const readingMinutes = Math.max(1, Math.round(words / 200) || (words > 0 ? 1 : 0))

  return {
    words,
    chars,
    charsNoSpaces,
    lines,
    readingMinutes: words === 0 ? 0 : readingMinutes,
  }
}

export function titleFromContent(content: string, fallback: string): string {
  const heading = content.split('\n').find((line) => /^#{1,6}\s+\S/.test(line))
  if (heading) {
    return heading.replace(/^#{1,6}\s+/, '').replace(/[#*_`]/g, '').trim() || fallback
  }
  const first = content.split('\n').map((line) => line.trim()).find(Boolean)
  if (!first) return fallback
  return first.replace(/[#*_`]/g, '').slice(0, 48) || fallback
}

export function slugify(text: string, index: number): string {
  const slug = text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
  return slug || `heading-${index}`
}
