import { useState } from 'react'
import { t } from '../i18n'
import { mcpConfigJson, mcpInstructions, smartPrompt } from '../lib/aiPrompts'
import { copyText } from '../lib/export'
import type { UiLang } from '../lib/types'

interface Props {
  lang: UiLang
  onClose: () => void
  onCopied: (message: string) => void
}

export function AiMcpModal({ lang, onClose, onCopied }: Props) {
  const [tab, setTab] = useState<'prompt' | 'mcp'>('prompt')
  const prompt = smartPrompt(lang)
  const config = mcpConfigJson()

  const copy = async (value: string, message: string) => {
    await copyText(value)
    onCopied(message)
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal ai-modal" onClick={(event) => event.stopPropagation()}>
        <h2>{t(lang, 'aiMcp')}</h2>
        <div className="seg" role="tablist" aria-label={t(lang, 'aiMcp')}>
          <button type="button" className={tab === 'prompt' ? 'active' : ''} onClick={() => setTab('prompt')}>
            {t(lang, 'smartPrompt')}
          </button>
          <button type="button" className={tab === 'mcp' ? 'active' : ''} onClick={() => setTab('mcp')}>
            {t(lang, 'mcpServer')}
          </button>
        </div>

        {tab === 'prompt' ? (
          <div className="ai-pane">
            <p className="muted">{t(lang, 'smartPromptHint')}</p>
            <pre className="copy-block">{prompt}</pre>
            <button type="button" className="text-btn" onClick={() => void copy(prompt, t(lang, 'promptCopied'))}>
              {t(lang, 'copyPrompt')}
            </button>
          </div>
        ) : (
          <div className="ai-pane">
            <p className="muted">{mcpInstructions(lang)}</p>
            <pre className="copy-block">{config}</pre>
            <button type="button" className="text-btn" onClick={() => void copy(config, t(lang, 'configCopied'))}>
              {t(lang, 'copyConfig')}
            </button>
          </div>
        )}

        <div className="header-actions">
          <button type="button" className="text-btn" onClick={onClose}>{t(lang, 'close')}</button>
        </div>
      </div>
    </div>
  )
}
