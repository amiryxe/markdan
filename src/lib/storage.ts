import { detectBrowserLang, isRtlUi, isUiLang } from './lang'
import type { DirectionMode, DocumentRecord, Settings, ThemeId, UiLang } from './types'

const DOCS_KEY = 'markdan.docs.v1'
const SETTINGS_KEY = 'markdan.settings.v1'
const ACTIVE_KEY = 'markdan.active.v1'

export const THEME_KEY = 'markdan-theme'
export const LANG_KEY = 'markdan-lang'

export const DEFAULT_SETTINGS: Settings = {
  uiLang: 'en',
  theme: 'paper',
  defaultDirection: 'auto',
  editorFont: 'vazirmatn',
  previewFont: 'vazirmatn',
  codeFont: 'vazir-code',
  fontSize: 16,
  fontWeight: 400,
  lineHeight: 1.8,
  contentMaxWidth: 820,
  wordWrap: true,
  tabSize: 2,
  spellcheck: false,
  lineNumbers: true,
  viewMode: 'split',
  splitRatio: 0.5,
  sidebarOpen: true,
  outlineOpen: false,
  syncScroll: true,
  zenMode: false,
}

export function detectUiLang(): UiLang {
  try {
    const saved = localStorage.getItem(LANG_KEY)
    if (isUiLang(saved)) return saved
  } catch {
    /* ignore */
  }
  return detectBrowserLang()
}

export function detectTheme(): ThemeId {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved === 'paper' || saved === 'sepia' || saved === 'sage' || saved === 'midnight' || saved === 'nordic' || saved === 'rose') {
      return saved
    }
  } catch {
    /* ignore */
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'midnight' : 'paper'
}

export function loadSettings(): Settings {
  const base: Settings = {
    ...DEFAULT_SETTINGS,
    uiLang: detectUiLang(),
    theme: detectTheme(),
  }
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (!raw) return base
    const parsed = JSON.parse(raw) as Partial<Settings>
    const fontWeight = parsed.fontWeight === 300 || parsed.fontWeight === 400 || parsed.fontWeight === 500 ? parsed.fontWeight : base.fontWeight
    const viewMode = parsed.viewMode === 'split' || parsed.viewMode === 'editor' || parsed.viewMode === 'preview' || parsed.viewMode === 'live' ? parsed.viewMode : base.viewMode
    return {
      ...base,
      ...parsed,
      uiLang: detectUiLang(),
      theme: detectTheme(),
      fontWeight,
      viewMode,
      lineNumbers: typeof parsed.lineNumbers === 'boolean' ? parsed.lineNumbers : base.lineNumbers,
    }
  } catch {
    return base
  }
}

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
    localStorage.setItem(THEME_KEY, settings.theme)
    localStorage.setItem(LANG_KEY, settings.uiLang)
  } catch {
    /* quota or private mode */
  }
}

export function loadDocuments(): DocumentRecord[] {
  try {
    const raw = localStorage.getItem(DOCS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as DocumentRecord[]
    if (!Array.isArray(parsed)) return []
    return parsed.filter((doc) => doc && typeof doc.id === 'string' && typeof doc.content === 'string')
  } catch {
    return []
  }
}

export function saveDocuments(docs: DocumentRecord[]): boolean {
  try {
    localStorage.setItem(DOCS_KEY, JSON.stringify(docs))
    return true
  } catch {
    return false
  }
}

export function loadActiveId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_KEY)
  } catch {
    return null
  }
}

export function saveActiveId(id: string): void {
  try {
    localStorage.setItem(ACTIVE_KEY, id)
  } catch {
    /* ignore */
  }
}

export function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `doc-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function createDocument(partial: {
  title: string
  content: string
  direction?: DirectionMode
}): DocumentRecord {
  const now = Date.now()
  return {
    id: createId(),
    title: partial.title,
    content: partial.content,
    createdAt: now,
    updatedAt: now,
    direction: partial.direction ?? 'auto',
  }
}

const THEME_COLORS: Record<ThemeId, string> = {
  paper: '#fafaf9',
  sepia: '#f3e6cf',
  sage: '#eef3ee',
  midnight: '#111318',
  nordic: '#1b242c',
  rose: '#1c1418',
}

export function applyChrome(lang: UiLang, theme: ThemeId): void {
  const root = document.documentElement
  root.lang = lang
  root.dir = isRtlUi(lang) ? 'rtl' : 'ltr'
  root.dataset.theme = theme
  root.style.colorScheme = theme === 'midnight' || theme === 'nordic' || theme === 'rose' ? 'dark' : 'light'
  const themeMeta = document.querySelector('meta[name="theme-color"]')
  themeMeta?.setAttribute('content', THEME_COLORS[theme])
}
