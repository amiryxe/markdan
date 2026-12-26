const ZWNJ = '\u200c'

type Range = [number, number]

function addMatches(source: string, pattern: RegExp, ranges: Range[]): void {
  const flags = pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`
  const matcher = new RegExp(pattern.source, flags)
  let match = matcher.exec(source)
  while (match) {
    ranges.push([match.index, match.index + match[0].length])
    if (match[0].length === 0) matcher.lastIndex += 1
    match = matcher.exec(source)
  }
}

function addFences(source: string, fence: '```' | '~~~', ranges: Range[]): void {
  let from = 0
  while (from < source.length) {
    const start = source.indexOf(fence, from)
    if (start < 0) break
    const end = source.indexOf(fence, start + fence.length)
    if (end < 0) {
      ranges.push([start, source.length])
      break
    }
    ranges.push([start, end + fence.length])
    from = end + fence.length
  }
}

function protectedRanges(source: string): Range[] {
  const ranges: Range[] = []
  if (source.startsWith('---\n') || source.startsWith('---\r\n')) {
    const close = source.search(/\r?\n---(?:\r?\n|$)/)
    if (close >= 0) {
      const after = source.indexOf('\n', close + 1)
      ranges.push([0, after < 0 ? source.length : after + 1])
    }
  }
  addFences(source, '```', ranges)
  addFences(source, '~~~', ranges)
  addMatches(source, /`[^`\n]+`/g, ranges)
  addMatches(source, /!?\[[^\]]*]\([^)]*\)/g, ranges)
  addMatches(source, /https?:\/\/[^\s<>()]+/g, ranges)
  addMatches(source, /<\/?[A-Za-z][^>]*>/g, ranges)
  ranges.sort((a, b) => a[0] - b[0] || a[1] - b[1])

  const merged: Range[] = []
  for (const range of ranges) {
    const last = merged[merged.length - 1]
    if (!last || range[0] > last[1]) merged.push([range[0], range[1]])
    else last[1] = Math.max(last[1], range[1])
  }
  return merged
}

function polishChunk(text: string): string {
  let next = text.replace(/\u064a/g, '\u06cc').replace(/\u0643/g, '\u06a9')
  next = next.replace(/(^|[^\u0600-\u06FF\u200c])(ن?می)[ \t\u00a0]+(?=[\u0600-\u06FF])/g, `$1$2${ZWNJ}`)
  next = next.replace(/([\u0600-\u06FF])[ \t\u00a0]+(هایی|هایم|هایت|هایش|های|ها)(?=$|[^\u0600-\u06FF])/g, `$1${ZWNJ}$2`)
  next = next.replace(/[ \t\u00a0]+([،؛؟])/g, '$1')
  return next
}

export function polishPersian(source: string): string {
  const ranges = protectedRanges(source)
  let cursor = 0
  let output = ''
  for (const [start, end] of ranges) {
    if (start > cursor) output += polishChunk(source.slice(cursor, start))
    output += source.slice(Math.max(cursor, start), end)
    cursor = Math.max(cursor, end)
  }
  if (cursor < source.length) output += polishChunk(source.slice(cursor))
  return output
}
