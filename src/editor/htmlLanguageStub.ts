import { Language, LanguageSupport, defineLanguageFacet } from '@codemirror/language'
import { NodeType, Parser, Tree, type Input, type PartialParse, type TreeFragment } from '@lezer/common'

const nodeType = NodeType.define({ id: 1, name: 'Document', top: true })

class EmptyHtmlParser extends Parser {
  createParse(input: Input, _fragments: readonly TreeFragment[], ranges: readonly { from: number; to: number }[]): PartialParse {
    const from = ranges[0]?.from ?? 0
    const to = ranges[ranges.length - 1]?.to ?? input.length
    let stoppedAt: number | null = null
    return {
      parsedPos: to,
      stoppedAt,
      stopAt(pos: number) {
        stoppedAt = pos
      },
      advance() {
        const end = stoppedAt == null ? to : Math.min(to, stoppedAt)
        return new Tree(nodeType, [], [], Math.max(0, end - from))
      },
    }
  }
}

const language = new Language(defineLanguageFacet(), new EmptyHtmlParser(), [], 'html')

export function html(): LanguageSupport {
  return new LanguageSupport(language)
}

export function htmlCompletionSource(): null {
  return null
}
