export type UiLang = 'fa' | 'ar' | 'en'
export type DirectionMode = 'auto' | 'rtl' | 'ltr'
export type ViewMode = 'split' | 'editor' | 'preview' | 'live'
export type FontWeight = 300 | 400 | 500
export type ThemeId = 'paper' | 'sepia' | 'sage' | 'midnight' | 'nordic' | 'rose'

export type FontId =
  | 'vazirmatn'
  | 'estedad'
  | 'sahel'
  | 'shabnam'
  | 'samim'
  | 'ibm-plex'
  | 'parastoo'
  | 'system'
  | 'inter'
  | 'georgia'
  | 'vazir-code'
  | 'jetbrains'
  | 'mono'

export interface DocumentRecord {
  id: string
  title: string
  content: string
  createdAt: number
  updatedAt: number
  direction: DirectionMode
}

export interface Settings {
  uiLang: UiLang
  theme: ThemeId
  defaultDirection: DirectionMode
  editorFont: FontId
  previewFont: FontId
  codeFont: FontId
  fontSize: number
  fontWeight: FontWeight
  lineHeight: number
  contentMaxWidth: number
  wordWrap: boolean
  tabSize: number
  spellcheck: boolean
  lineNumbers: boolean
  viewMode: ViewMode
  splitRatio: number
  sidebarOpen: boolean
  outlineOpen: boolean
  syncScroll: boolean
  zenMode: boolean
}

export interface OutlineItem {
  id: string
  level: number
  text: string
  line: number
}

export interface DocStats {
  words: number
  chars: number
  charsNoSpaces: number
  lines: number
  readingMinutes: number
}
