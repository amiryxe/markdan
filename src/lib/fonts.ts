import type { FontId, UiLang } from './types'

export interface FontOption {
  id: FontId
  family: string
  stack: string
  kind: 'persian' | 'latin' | 'mono'
  labelFa: string
  labelAr: string
  labelEn: string
}

export function fontLabel(font: FontOption, lang: UiLang): string {
  if (lang === 'fa') return font.labelFa
  if (lang === 'ar') return font.labelAr
  return font.labelEn
}

const VAZIR = `'Vazirmatn Variable', 'Vazirmatn', sans-serif`

export const FONT_OPTIONS: FontOption[] = [
  { id: 'vazirmatn', family: 'Vazirmatn Variable', stack: VAZIR, kind: 'persian', labelFa: 'وزیرمتن', labelAr: 'وزيرمتن', labelEn: 'Vazirmatn' },
  { id: 'estedad', family: 'Estedad', stack: `'Estedad', ${VAZIR}`, kind: 'persian', labelFa: 'استعداد', labelAr: 'استعداد', labelEn: 'Estedad' },
  { id: 'sahel', family: 'Sahel', stack: `'Sahel', ${VAZIR}`, kind: 'persian', labelFa: 'ساحل', labelAr: 'ساحل', labelEn: 'Sahel' },
  { id: 'shabnam', family: 'Shabnam', stack: `'Shabnam', ${VAZIR}`, kind: 'persian', labelFa: 'شبنم', labelAr: 'شبنم', labelEn: 'Shabnam' },
  { id: 'samim', family: 'Samim', stack: `'Samim', ${VAZIR}`, kind: 'persian', labelFa: 'صمیم', labelAr: 'صميم', labelEn: 'Samim' },
  { id: 'ibm-plex', family: 'IBM Plex Sans Arabic', stack: `'IBM Plex Sans Arabic', ${VAZIR}`, kind: 'persian', labelFa: 'آی‌بی‌ام پلکس عربی', labelAr: 'آي بي إم بلكس العربية', labelEn: 'IBM Plex Sans Arabic' },
  { id: 'parastoo', family: 'Parastoo', stack: `'Parastoo', ${VAZIR}`, kind: 'persian', labelFa: 'پرستو', labelAr: 'باراستو', labelEn: 'Parastoo' },
  { id: 'system', family: 'System UI', stack: `system-ui, 'Segoe UI', ${VAZIR}`, kind: 'latin', labelFa: 'سیستم', labelAr: 'واجهة النظام', labelEn: 'System UI' },
  { id: 'inter', family: 'Inter', stack: `Inter, 'Segoe UI', ${VAZIR}`, kind: 'latin', labelFa: 'اینتر / سنس', labelAr: 'إنتر', labelEn: 'Inter / clean sans' },
  { id: 'georgia', family: 'Georgia', stack: `Georgia, 'Times New Roman', ${VAZIR}`, kind: 'latin', labelFa: 'جورجیا / سریف', labelAr: 'جورجيا', labelEn: 'Georgia / serif' },
  { id: 'vazir-code', family: 'Vazir Code', stack: `'Vazir Code', ui-monospace, 'Cascadia Code', monospace`, kind: 'mono', labelFa: 'وزیر کد', labelAr: 'وزير كود', labelEn: 'Vazir Code' },
  { id: 'jetbrains', family: 'JetBrains Mono', stack: `'JetBrains Mono', 'Vazir Code', ui-monospace, monospace`, kind: 'mono', labelFa: 'جت‌برینز مونو', labelAr: 'جت برينز مونو', labelEn: 'JetBrains Mono' },
  { id: 'mono', family: 'System mono', stack: `ui-monospace, 'Cascadia Code', 'Vazir Code', monospace`, kind: 'mono', labelFa: 'مونو سیستم', labelAr: 'أحادي النظام', labelEn: 'System mono' },
]

const loaders: Partial<Record<FontId, () => Promise<unknown>>> = {
  estedad: () => import('next-persian-fonts/css/estedad.css'),
  sahel: () => import('next-persian-fonts/css/sahel.css'),
  shabnam: () => import('next-persian-fonts/css/shabnam.css'),
  samim: () => import('next-persian-fonts/css/samim.css'),
  'ibm-plex': () => import('next-persian-fonts/css/ibm-plex-sans-arabic.css'),
  parastoo: () => import('next-persian-fonts/css/parastoo.css'),
  'vazir-code': () => import('next-persian-fonts/css/vazir-code.css'),
}

const loaded = new Set<FontId>(['vazirmatn', 'system', 'inter', 'georgia', 'jetbrains', 'mono'])

export function fontById(id: FontId): FontOption {
  return FONT_OPTIONS.find((font) => font.id === id) ?? FONT_OPTIONS[0]
}

export async function ensureFont(id: FontId): Promise<void> {
  if (loaded.has(id)) return
  const load = loaders[id]
  if (!load) {
    loaded.add(id)
    return
  }
  await load()
  loaded.add(id)
}

export async function ensureFonts(ids: FontId[]): Promise<void> {
  await Promise.all(ids.map((id) => ensureFont(id)))
}

export function applyTypography(options: {
  editorFont: FontId
  previewFont: FontId
  codeFont: FontId
  fontSize: number
  fontWeight: number
  lineHeight: number
  contentMaxWidth: number
}): void {
  const root = document.documentElement
  root.style.setProperty('--editor-font', fontById(options.editorFont).stack)
  root.style.setProperty('--preview-font', fontById(options.previewFont).stack)
  root.style.setProperty('--code-font', fontById(options.codeFont).stack)
  root.style.setProperty('--editor-size', `${options.fontSize}px`)
  root.style.setProperty('--editor-font-weight', String(options.fontWeight))
  root.style.setProperty('--editor-leading', String(options.lineHeight))
  root.style.setProperty('--content-width', `${options.contentMaxWidth}px`)
}
