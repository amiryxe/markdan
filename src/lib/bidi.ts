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

type Side = 'rtl' | 'ltr'

export interface AlignmentBlock {
  kind: 'heading' | 'paragraph' | 'list' | 'item' | 'quote' | 'table' | 'other'
  /** Visible text; for list items and lists, direct text only. */
  text: string
  level?: number
  children: AlignmentBlock[]
}

function isPureLtr(text: string): boolean {
  const { rtl, ltr } = countStrong(text)
  return rtl === 0 && ltr > 0
}

function isShortLabel(text: string): boolean {
  const value = text.trim()
  return value.length > 0 && value.split(/\s+/).length <= 4 &&
    !/[.!?…。]["'”’)\]]*$/.test(value)
}

type NeighborAlignment = Side | 'label' | null

function combineAlignment(values: NeighborAlignment[]): NeighborAlignment {
  if (values.includes('rtl')) return 'rtl'
  if (values.includes('ltr')) return 'ltr'
  if (values.includes('label')) return 'label'
  return null
}

function textAlignment(text: string): NeighborAlignment {
  const { rtl, ltr } = countStrong(text)
  if (rtl > 0) return 'rtl'
  if (ltr === 0) return null
  return isShortLabel(text) ? 'label' : 'ltr'
}

function neighborAlignment(block: AlignmentBlock): NeighborAlignment {
  if (block.kind === 'other') return null
  if (block.kind === 'list' || block.kind === 'item' || block.kind === 'quote') {
    return combineAlignment([textAlignment(block.text), ...block.children.map(neighborAlignment)])
  }
  if (block.kind === 'heading' && isPureLtr(block.text)) return 'label'
  if (block.kind === 'table' && isPureLtr(block.text)) return 'ltr'
  return textAlignment(block.text)
}

function labelContainer(block: AlignmentBlock): boolean {
  if (block.kind === 'other') return true
  if (block.kind === 'table') return false
  if (countStrong(block.text).rtl > 0) return false
  if (block.text.trim() && !isShortLabel(block.text) && block.kind !== 'heading') return false
  return block.children.every(labelContainer)
}

function firstClearNeighbor(blocks: readonly AlignmentBlock[], start: number, level?: number): Side | null {
  for (let i = start; i < blocks.length; i += 1) {
    const next = blocks[i]!
    if (next.kind === 'heading') {
      if (level !== undefined && (next.level ?? 1) <= level) return null
      if (level === undefined) return null
      if (countStrong(next.text).rtl > 0) return 'rtl'
      continue
    }
    const alignment = neighborAlignment(next)
    if (alignment === 'rtl' || alignment === 'ltr') return alignment
  }
  return null
}

/** Separate visual alignment from the text direction, preserving English punctuation and word order. */
export function shouldAlignWithRtlDoc(options: {
  mode: DirectionMode
  docDir: Side
  block: AlignmentBlock
  following?: readonly AlignmentBlock[]
  followingStart?: number
  context?: Side | null
}): boolean {
  const { mode, docDir, block, following = [], followingStart = 0, context = null } = options
  if (mode !== 'auto' || docDir !== 'rtl') return false

  if (block.kind === 'heading') {
    if (!isPureLtr(block.text)) return false
    // A heading belongs to the left when it introduces an English section.
    return firstClearNeighbor(following, followingStart, block.level ?? 1) !== 'ltr'
  }

  if (!['paragraph', 'item', 'list', 'quote'].includes(block.kind)) return false
  if (neighborAlignment(block) === null || neighborAlignment(block) === 'rtl') return false
  if (!labelContainer(block)) return false

  const surrounding = context ?? firstClearNeighbor(following, followingStart) ?? 'rtl'
  return surrounding === 'rtl'
}

/** Find every block that should visually align with a predominantly RTL document. */
export function findRtlAlignedBlocks(
  blocks: AlignmentBlock[],
  mode: DirectionMode,
  docDir: Side,
  initialContext: Side | null = null,
  result: Set<AlignmentBlock> = new Set(),
): Set<AlignmentBlock> {
  if (mode !== 'auto' || docDir !== 'rtl') return result

  const walk = (siblings: AlignmentBlock[], inherited: Side | null, directText = ''): Side | null => {
    let context = inherited
    const direct = textAlignment(directText)
    if (direct === 'rtl' || direct === 'ltr') context = direct
    else if (direct === 'label' && context === null) context = 'rtl'

    siblings.forEach((block, index) => {
      const aligned = shouldAlignWithRtlDoc({
        mode, docDir, block, following: siblings, followingStart: index + 1, context,
      })
      if (aligned) result.add(block)

      const own = neighborAlignment(block)
      let nextContext = context
      if (aligned || own === 'rtl') nextContext = 'rtl'
      else if (own === 'ltr') nextContext = 'ltr'
      else if (block.kind === 'heading') nextContext = block.text.trim() ? 'ltr' : context
      else if (own === 'label') nextContext = context ?? 'ltr'

      if (block.kind === 'list' || block.kind === 'item' || block.kind === 'quote') {
        // Mixed lists follow the order of their individual items.
        const childContext = own === 'rtl' ? (context ?? 'rtl') : nextContext
        const endContext = walk(block.children, childContext, block.text)
        context = endContext ?? nextContext
      } else {
        context = nextContext
      }
    })
    return context
  }

  walk(blocks, initialContext)
  return result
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
