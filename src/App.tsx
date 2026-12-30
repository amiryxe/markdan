import { redo, undo } from '@codemirror/commands'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Bot,
  ClipboardType,
  Code2,
  Copy,
  Download,
  FileCode,
  FileDown,
  FolderOpen,
  BookOpen,
  Printer,
  Save,
  Share2,
  Sparkles,
} from 'lucide-react'
import welcomeAr from './content/welcome.ar.md?raw'
import welcomeEn from './content/welcome.en.md?raw'
import welcomeFa from './content/welcome.fa.md?raw'
import { AiMcpModal } from './components/AiMcpModal'
import { FindBar } from './components/FindBar'
import { IconChevron, IconFileMenu, IconOutline, IconPencil, IconSettings, IconSidebar } from './components/icons'
import { LanguageMenu } from './components/LanguageMenu'
import { Logo } from './components/Logo'
import { Outline } from './components/Outline'
import { LivePreview } from './components/LivePreview'
import { Preview, type PreviewHandle } from './components/Preview'
import { SettingsPanel } from './components/SettingsPanel'
import { Sidebar } from './components/Sidebar'
import { StatusBar } from './components/StatusBar'
import { TableDialog } from './components/TableDialog'
import { Toolbar } from './components/Toolbar'
import { CodeEditor, type CodeEditorHandle } from './editor/CodeEditor'
import { t } from './i18n'
import { applyTypography, ensureFonts } from './lib/fonts'
import {
  buildTable,
  formatBold,
  formatCodeBlock,
  formatHeading,
  formatImage,
  formatInlineCode,
  formatItalic,
  formatLink,
  formatOl,
  formatQuote,
  formatStrike,
  formatTask,
  formatUl,
  insertText,
  insertZwnj,
} from './lib/format'
import { backupFilename, buildBackup, mergeBackup, parseBackup } from './lib/backup'
import { buildStandaloneHtml, copyRichText, copyText, downloadText, safeFilename } from './lib/export'
import { canOpenFilePicker, canSaveFilePicker, isMarkdownFilename, pickLocalMarkdown, pickSaveHandle, writeLocalFile, type LocalFileHandle } from './lib/files'
import { polishPersian } from './lib/persianPolish'
import { isRtlUi, welcomeTitle } from './lib/lang'
import { buildCompressedShareUrl, clearShareHash, decodeShareHash, isShareHash, titleFromShare } from './lib/share'
import { renderMarkdown } from './lib/markdown'
import { disposeMermaidControls, renderMermaidDiagrams } from './lib/mermaid'
import { computeStats, titleFromContent } from './lib/stats'
import {
  applyChrome,
  createDocument,
  loadActiveId,
  loadDocuments,
  loadSettings,
  saveActiveId,
  saveDocuments,
  saveSettings,
} from './lib/storage'
import type { DirectionMode, DocumentRecord, OutlineItem, Settings, UiLang } from './lib/types'
import markdownCss from './styles/markdown.css?raw'

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

function welcomeFor(lang: UiLang): string {
  if (lang === 'fa') return welcomeFa
  if (lang === 'ar') return welcomeAr
  return welcomeEn
}

function findMatches(source: string, query: string, matchCase: boolean): number[] {
  if (!query) return []
  const hay = matchCase ? source : source.toLowerCase()
  const needle = matchCase ? query : query.toLowerCase()
  const hits: number[] = []
  let from = 0
  while (from <= hay.length) {
    const index = hay.indexOf(needle, from)
    if (index < 0) break
    hits.push(index)
    from = index + Math.max(needle.length, 1)
  }
  return hits
}

export default function App() {
  const [settings, setSettings] = useState<Settings>(() => {
    const loaded = loadSettings()
    if (typeof window !== 'undefined' && window.innerWidth < 980) {
      return { ...loaded, sidebarOpen: false, outlineOpen: false }
    }
    return loaded
  })
  const [docs, setDocs] = useState<DocumentRecord[]>(() => {
    const existing = loadDocuments()
    if (existing.length > 0) return existing
    const lang = loadSettings().uiLang
    return [createDocument({ title: welcomeTitle(lang), content: welcomeFor(lang), direction: 'auto' })]
  })
  const [activeId, setActiveId] = useState(() => loadActiveId() ?? '')
  const [query, setQuery] = useState('')
  const [outline, setOutline] = useState<OutlineItem[]>([])
  const [cursor, setCursor] = useState({ line: 1, col: 1 })
  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'error'>('saved')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [aiOpen, setAiOpen] = useState(false)
  const [tableOpen, setTableOpen] = useState(false)
  const [findOpen, setFindOpen] = useState(false)
  const [findFocusRequest, setFindFocusRequest] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [findQuery, setFindQuery] = useState('')
  const [replaceWith, setReplaceWith] = useState('')
  const [matchCase, setMatchCase] = useState(false)
  const [matchIndex, setMatchIndex] = useState(0)
  const [toast, setToast] = useState('')
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(null)
  const [titleDraft, setTitleDraft] = useState('')
  const [titleEditing, setTitleEditing] = useState(false)
  const titleSnapshot = useRef('')
  const [dragging, setDragging] = useState(false)
  const [dropActive, setDropActive] = useState(false)
  const fileMenuRef = useRef<HTMLDivElement>(null)
  const fileMenuTriggerRef = useRef<HTMLButtonElement>(null)
  const editorRef = useRef<CodeEditorHandle>(null)
  const previewRef = useRef<PreviewHandle>(null)
  const printRef = useRef<HTMLDivElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const importFileRef = useRef<(file: File, handle?: LocalFileHandle | null) => Promise<void>>(async () => {})
  const saveCurrentRef = useRef<() => Promise<void>>(async () => {})
  const fileHandles = useRef(new Map<string, LocalFileHandle>())
  const syncLock = useRef<{ source: 'editor' | 'preview'; until: number } | null>(null)
  const syncFrame = useRef(0)
  const syncEnabled = useRef(false)
  const saveTimer = useRef<number | null>(null)
  const lang = settings.uiLang

  const resolvedActiveId = docs.some((doc) => doc.id === activeId) ? activeId : (docs[0]?.id ?? '')
  const active = docs.find((doc) => doc.id === resolvedActiveId) ?? docs[0]
  const stats = useMemo(() => computeStats(active?.content ?? ''), [active?.content])
  const matches = useMemo(() => findMatches(active?.content ?? '', findQuery, matchCase), [active?.content, findQuery, matchCase])
  const currentMatch = matches.length ? Math.min(Math.max(matchIndex, 0), matches.length - 1) : 0

  const toastTimer = useRef<number | null>(null)
  const showToast = (message: string, ms = 1800) => {
    setToast(message)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(''), ms)
  }

  const updateSettings = (patch: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...patch }))
  }

  const persistDocs = useCallback((next: DocumentRecord[]) => {
    setSaveState('saving')
    const ok = saveDocuments(next)
    setSaveState(ok ? 'saved' : 'error')
  }, [])

  useEffect(() => {
    const media = window.matchMedia('(max-width: 979px)')
    const collapseForNarrow = () => {
      if (!media.matches) return
      setSettings((prev) => (prev.sidebarOpen || prev.outlineOpen ? { ...prev, sidebarOpen: false, outlineOpen: false } : prev))
    }
    media.addEventListener('change', collapseForNarrow)
    return () => media.removeEventListener('change', collapseForNarrow)
  }, [])

  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches || ('standalone' in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone))
    if (standalone) return
    const onPrompt = (event: Event) => {
      event.preventDefault()
      setInstallEvent(event as InstallPromptEvent)
    }
    const onInstalled = () => {
      setInstallEvent(null)
      showToast(t(settings.uiLang, 'appInstalled'))
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [settings.uiLang])

  useEffect(() => {
    applyChrome(settings.uiLang, settings.theme)
    applyTypography(settings)
    saveSettings(settings)
    document.title = t(settings.uiLang, 'appName')
  }, [settings])

  useEffect(() => {
    void ensureFonts([settings.editorFont, settings.previewFont, settings.codeFont, 'vazirmatn'])
  }, [settings.editorFont, settings.previewFont, settings.codeFont])

  useEffect(() => {
    if (active) saveActiveId(active.id)
  }, [active])

  useEffect(() => {
    const node = printRef.current
    if (!node || !active) return
    disposeMermaidControls(node)
    node.setAttribute('dir', active.direction === 'auto' ? 'auto' : active.direction)
    node.innerHTML = active.content.trim() ? renderMarkdown(active.content, active.direction).html : ''
    const controller = new AbortController()
    void renderMermaidDiagrams(node, { signal: controller.signal })
    return () => {
      controller.abort()
      disposeMermaidControls(node)
    }
  }, [active, settings.theme])

  useEffect(() => {
    const importFromHash = () => {
      const hash = window.location.hash
      if (!isShareHash(hash)) return
      clearShareHash()
      void decodeShareHash(hash)
        .then((payload) => {
          const doc = createDocument({
            title: titleFromShare(payload.markdown, payload.title, t(lang, 'sharedDoc')),
            content: payload.markdown,
            direction: payload.dir,
          })
          setDocs((prev) => [doc, ...prev])
          setActiveId(doc.id)
          showToast(t(lang, 'shareImported'))
        })
        .catch(() => {
          showToast(t(lang, 'shareInvalid'), 2800)
        })
    }
    importFromHash()
    window.addEventListener('hashchange', importFromHash)
    return () => window.removeEventListener('hashchange', importFromHash)
  }, [lang])

  useEffect(() => {
    if (saveTimer.current) window.clearTimeout(saveTimer.current)
    saveTimer.current = window.setTimeout(() => persistDocs(docs), 250)
    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current)
    }
  }, [docs, persistDocs])

  const patchActive = (patch: Partial<DocumentRecord>) => {
    if (!active) return
    setDocs((prev) => prev.map((doc) => (doc.id === active.id ? { ...doc, ...patch, updatedAt: Date.now() } : doc)))
  }

  const setContent = (content: string) => {
    if (!active) return
    patchActive({
      content,
      title: active.title === t(lang, 'untitled') || !active.title.trim() ? titleFromContent(content, active.title) : active.title,
    })
  }

  const replaceContent = (content: string) => {
    patchActive({ content })
    editorRef.current?.setContent(content)
  }

  const createNew = () => {
    const doc = createDocument({
      title: t(lang, 'untitled'),
      content: '',
      direction: settings.defaultDirection,
    })
    setDocs((prev) => [doc, ...prev])
    setActiveId(doc.id)
  }

  const openWelcome = () => {
    const doc = createDocument({
      title: welcomeTitle(lang),
      content: welcomeFor(lang),
      direction: 'auto',
    })
    setDocs((prev) => [doc, ...prev])
    setActiveId(doc.id)
    showToast(t(lang, 'sampleLoaded'))
  }

  const importFile = async (file: File, handle?: LocalFileHandle | null) => {
    if (!isMarkdownFilename(file.name)) return
    const text = await file.text()
    const doc = createDocument({
      title: file.name.replace(/\.(md|markdown|txt)$/i, '') || t(lang, 'untitled'),
      content: text,
      direction: settings.defaultDirection,
    })
    if (handle) fileHandles.current.set(doc.id, handle)
    setDocs((prev) => [doc, ...prev])
    setActiveId(doc.id)
    showToast(t(lang, 'imported'))
  }

  const openLocalFile = async () => {
    if (canOpenFilePicker()) {
      try {
        const picked = await pickLocalMarkdown()
        if (picked) await importFile(picked.file, picked.handle)
        return
      } catch {
        /* fall through to the file input */
      }
    }
    fileRef.current?.click()
  }

  const saveCurrent = async () => {
    if (!active) return
    persistDocs(docs)
    try {
      const linked = fileHandles.current.get(active.id)
      if (linked && (await writeLocalFile(linked, active.content))) {
        showToast(t(lang, 'savedToFile'))
        return
      }
      if (canSaveFilePicker()) {
        try {
          const handle = await pickSaveHandle(safeFilename(active.title, 'md'))
          if (!handle) return
          if (await writeLocalFile(handle, active.content)) {
            fileHandles.current.set(active.id, handle)
            showToast(t(lang, 'savedToFile'))
          }
          return
        } catch {
          /* Fall back to a Markdown download when the save picker is unavailable. */
        }
      }
      downloadText(safeFilename(active.title, 'md'), active.content, 'text/markdown')
      showToast(t(lang, 'exported'))
    } catch {
      showToast(t(lang, 'saveFailed'), 2800)
    }
  }

  useEffect(() => {
    importFileRef.current = importFile
    saveCurrentRef.current = saveCurrent
    syncEnabled.current = settings.syncScroll && settings.viewMode === 'split'
  })

  const withView = (fn: (view: NonNullable<ReturnType<CodeEditorHandle['view']>>) => void) => {
    const view = editorRef.current?.view()
    if (view) fn(view)
  }

  const jumpOutline = (item: OutlineItem) => {
    const heading = document.getElementById(item.id)
    heading?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    withView((view) => {
      const line = view.state.doc.line(Math.min(item.line, view.state.doc.lines))
      view.dispatch({ selection: { anchor: line.from }, scrollIntoView: true })
    })
  }

  const openFind = () => {
    setFindOpen(true)
    setFindFocusRequest((value) => value + 1)
  }

  const selectMatch = (index: number) => {
    if (matches.length === 0) return
    const next = (index + matches.length) % matches.length
    setMatchIndex(next)
    const from = matches[next] ?? 0
    withView((view) => {
      view.dispatch({ selection: { anchor: from, head: from + findQuery.length }, scrollIntoView: true })
    })
  }

  const replaceCurrent = () => {
    if (!active || matches.length === 0) return
    const from = matches[currentMatch] ?? matches[0] ?? 0
    const next = active.content.slice(0, from) + replaceWith + active.content.slice(from + findQuery.length)
    replaceContent(next)
    const remaining = findMatches(next, findQuery, matchCase)
    const following = remaining.findIndex((position) => position >= from + replaceWith.length)
    const nextIndex = following >= 0 ? following : 0
    setMatchIndex(nextIndex)
    const position = remaining[nextIndex]
    if (position !== undefined) {
      withView((view) => {
        view.dispatch({ selection: { anchor: position, head: position + findQuery.length }, scrollIntoView: true })
      })
    }
  }

  const replaceAll = () => {
    if (!active || !findQuery) return
    const next = matchCase
      ? active.content.split(findQuery).join(replaceWith)
      : active.content.replace(new RegExp(findQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), replaceWith)
    replaceContent(next)
  }

  useEffect(() => {
    if (!menuOpen) return
    const onPointer = (event: PointerEvent) => {
      if (!(event.target instanceof Node) || !fileMenuRef.current?.contains(event.target)) setMenuOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        setMenuOpen(false)
        fileMenuTriggerRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointer)
    window.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('keydown', onKey, true)
    }
  }, [menuOpen])

  useEffect(() => {
    if (!menuOpen) return
    fileMenuRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus({ preventScroll: true })
  }, [menuOpen])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const meta = event.ctrlKey || event.metaKey
      if (meta && event.key.toLowerCase() === 's') {
        event.preventDefault()
        void saveCurrentRef.current()
      }
      if (meta && event.key.toLowerCase() === 'f') {
        event.preventDefault()
        setFindOpen(true)
        setFindFocusRequest((value) => value + 1)
      }
      const editorReady = Boolean(editorRef.current?.view())
      const target = event.target as HTMLElement | null
      const typingOutsideEditor = Boolean(target?.closest('input, textarea, select'))
      if (editorReady && !typingOutsideEditor && meta && event.key.toLowerCase() === 'b') {
        event.preventDefault()
        withView(formatBold)
      }
      if (editorReady && !typingOutsideEditor && meta && event.key.toLowerCase() === 'i') {
        event.preventDefault()
        withView(formatItalic)
      }
      if (editorReady && !typingOutsideEditor && meta && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        const url = window.prompt(t(lang, 'linkPrompt'), 'https://')
        if (url) withView((view) => formatLink(view, url))
      }
      if (editorReady && !typingOutsideEditor && meta && event.shiftKey && event.key.toLowerCase() === 'j') {
        event.preventDefault()
        withView(insertZwnj)
      }
      if (event.key === 'Escape') {
        setSettingsOpen(false)
        setAiOpen(false)
        setTableOpen(false)
        setFindOpen(false)
        setMenuOpen(false)
        if (settings.zenMode) updateSettings({ zenMode: false })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [docs, lang, persistDocs, settings.zenMode])

  useEffect(() => {
    let depth = 0
    const hasFiles = (event: DragEvent) => Boolean(event.dataTransfer?.types.includes('Files'))
    const onEnter = (event: DragEvent) => {
      if (!hasFiles(event)) return
      event.preventDefault()
      depth += 1
      setDropActive(true)
    }
    const onDrag = (event: DragEvent) => {
      if (!hasFiles(event)) return
      event.preventDefault()
      setDropActive(true)
    }
    const onLeave = (event: DragEvent) => {
      if (!hasFiles(event)) return
      depth = Math.max(0, depth - 1)
      if (depth === 0) setDropActive(false)
    }
    const onDrop = (event: DragEvent) => {
      event.preventDefault()
      depth = 0
      setDropActive(false)
      const file = [...(event.dataTransfer?.files ?? [])].find((item) => isMarkdownFilename(item.name))
      if (file) void importFileRef.current(file)
    }
    window.addEventListener('dragenter', onEnter)
    window.addEventListener('dragover', onDrag)
    window.addEventListener('dragleave', onLeave)
    window.addEventListener('drop', onDrop)
    return () => {
      window.removeEventListener('dragenter', onEnter)
      window.removeEventListener('dragover', onDrag)
      window.removeEventListener('dragleave', onLeave)
      window.removeEventListener('drop', onDrop)
    }
  }, [])

  useEffect(() => {
    if (!dragging) return
    const move = (event: PointerEvent) => {
      const shell = document.querySelector('.editor-shell.split') as HTMLElement | null
      if (!shell) return
      const rect = shell.getBoundingClientRect()
      const ratio = isRtlUi(settings.uiLang) ? (rect.right - event.clientX) / rect.width : (event.clientX - rect.left) / rect.width
      updateSettings({ splitRatio: Math.min(0.75, Math.max(0.25, ratio)) })
    }
    const up = () => setDragging(false)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
  }, [dragging, settings.uiLang])

  if (!active) return null

  const showEditor = settings.viewMode === 'split' || settings.viewMode === 'editor'
  const showPreview = settings.viewMode === 'split' || settings.viewMode === 'preview'
  const showLive = settings.viewMode === 'live'
  const split = settings.viewMode === 'split'

  const syncFrom = (source: 'editor' | 'preview', ratio: number) => {
    if (!syncEnabled.current) return
    const now = performance.now()
    const lock = syncLock.current
    if (lock && lock.source !== source && now < lock.until) return
    syncLock.current = { source, until: now + 140 }
    if (syncFrame.current) cancelAnimationFrame(syncFrame.current)
    syncFrame.current = requestAnimationFrame(() => {
      if (source === 'editor') previewRef.current?.scrollToRatio(ratio)
      else editorRef.current?.scrollToRatio(ratio)
      syncLock.current = { source, until: performance.now() + 90 }
    })
  }

  const polishActive = () => {
    const next = polishPersian(active.content)
    if (next === active.content) {
      showToast(t(lang, 'alreadyClean'))
      return
    }
    if (!editorRef.current?.replaceDocument(next)) replaceContent(next)
    editorRef.current?.focus()
    showToast(t(lang, 'polished'))
  }

  const exportBackup = () => {
    downloadText(backupFilename(), buildBackup(docs), 'application/json')
    showToast(t(lang, 'exported'))
  }

  const importBackup = async (file: File) => {
    const parsed = parseBackup(await file.text())
    if (!parsed) {
      showToast(t(lang, 'backupInvalid'), 2800)
      return
    }
    const merged = mergeBackup(docs, parsed)
    setDocs(merged.documents)
    if (merged.imported > 0 && merged.documents[0]) setActiveId(merged.documents[0].id)
    showToast(`${merged.imported} ${t(lang, 'backupImported')}`)
  }

  const shareCurrent = async () => {
    try {
      const result = await buildCompressedShareUrl(active.content, { title: active.title, dir: active.direction })
      await copyText(result.url)
      showToast(`${t(lang, 'shareCopied')} · ${t(lang, 'shareSize')}: ${result.length}. ${t(lang, 'shareCompat')}`, 4200)
    } catch {
      showToast(t(lang, 'shareFailed'), 2800)
    }
  }

  const exportHtml = () => {
    const html = buildStandaloneHtml({
      title: active.title,
      bodyHtml: renderMarkdown(active.content, active.direction).html,
      settings,
      direction: active.direction,
      markdownCss,
    })
    downloadText(safeFilename(active.title, 'html'), html, 'text/html')
    showToast(t(lang, 'exported'))
  }

  return (
    <div className={`app ${settings.zenMode ? 'zen' : ''}`}>
      {settings.zenMode ? (
        <div className="zen-bar">
          <div className="brand"><Logo size={22} /><strong>{t(lang, 'appName')}</strong></div>
          <button type="button" className="text-btn" onClick={() => updateSettings({ zenMode: false })}>{t(lang, 'exitZen')}</button>
        </div>
      ) : (
        <header className="header">
          <button
            type="button"
            className={`icon-btn sidebar-toggle${settings.sidebarOpen ? ' active' : ''}`}
            title={t(lang, 'toggleSidebar')}
            aria-label={t(lang, 'toggleSidebar')}
            aria-expanded={settings.sidebarOpen}
            aria-controls="markdan-sidebar"
            onClick={() => updateSettings({ sidebarOpen: !settings.sidebarOpen, outlineOpen: window.innerWidth < 980 ? false : settings.outlineOpen })}
          >
            <IconSidebar />
          </button>
          <div className="brand">
            <Logo />
            <div>
              <strong>{t(lang, 'appName')}</strong>
              <div><span>{t(lang, 'tagline')}</span></div>
            </div>
          </div>
          <label className="doc-title-wrap" title={t(lang, 'clickToRename')}>
            <input
              className="doc-title"
              value={titleEditing ? titleDraft : active.title}
              aria-label={t(lang, 'rename')}
              title={t(lang, 'clickToRename')}
              onFocus={(event) => {
                setTitleEditing(true)
                titleSnapshot.current = active.title
                setTitleDraft(active.title)
                event.currentTarget.select()
              }}
              onChange={(event) => {
                setTitleDraft(event.target.value)
                patchActive({ title: event.target.value })
              }}
              onBlur={() => {
                setTitleEditing(false)
                if (!titleDraft.trim()) patchActive({ title: titleSnapshot.current || t(lang, 'untitled') })
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  event.currentTarget.blur()
                } else if (event.key === 'Escape') {
                  event.preventDefault()
                  event.stopPropagation()
                  setTitleDraft(titleSnapshot.current)
                  patchActive({ title: titleSnapshot.current })
                  setTitleEditing(false)
                  event.currentTarget.blur()
                }
              }}
            />
            <span className="doc-title-edit" aria-hidden="true"><IconPencil /></span>
          </label>
          <div className="header-actions">
            <LanguageMenu lang={lang} onChange={(uiLang) => updateSettings({ uiLang })} />
            <button
              type="button"
              className={`icon-btn outline-toggle${settings.outlineOpen ? ' active' : ''}`}
              title={t(lang, 'toggleOutline')}
              aria-label={t(lang, 'toggleOutline')}
              aria-expanded={settings.outlineOpen}
              onClick={() => updateSettings({ outlineOpen: !settings.outlineOpen, sidebarOpen: window.innerWidth < 980 ? false : settings.sidebarOpen })}
            >
              <IconOutline />
            </button>
            <button type="button" className="text-btn zen-toggle" onClick={() => updateSettings({ zenMode: true })}>{t(lang, 'zen')}</button>
            <button type="button" className="text-btn share-toggle" onClick={() => void shareCurrent()}>{t(lang, 'shareLink')}</button>
            <button type="button" className="text-btn ai-toggle" onClick={() => setAiOpen(true)}>{t(lang, 'aiMcp')}</button>
            <div
              className="file-menu-wrap"
              ref={fileMenuRef}
              onBlur={(event) => {
                if (menuOpen && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node)) setMenuOpen(false)
              }}
            >
              <button
                ref={fileMenuTriggerRef}
                type="button"
                className="file-menu-trigger"
                id="file-menu-trigger"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-controls={menuOpen ? 'file-menu' : undefined}
                title={t(lang, 'fileMenu')}
                onClick={() => setMenuOpen((open) => !open)}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                    event.preventDefault()
                    if (!menuOpen) setMenuOpen(true)
                  }
                }}
              >
                <IconFileMenu />
                <span>{t(lang, 'fileMenu')}</span>
                <IconChevron className="file-menu-chevron" />
              </button>
              {menuOpen ? (
                <div
                  className="menu"
                  id="file-menu"
                  role="menu"
                  aria-labelledby="file-menu-trigger"
                  onKeyDown={(event) => {
                    const items = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)')]
                    const index = items.indexOf(document.activeElement as HTMLButtonElement)
                    let next = -1
                    if (event.key === 'ArrowDown') next = (index + 1) % items.length
                    else if (event.key === 'ArrowUp') next = (index - 1 + items.length) % items.length
                    else if (event.key === 'Home') next = 0
                    else if (event.key === 'End') next = items.length - 1
                    else if (event.key === 'Tab') {
                      fileMenuTriggerRef.current?.focus()
                      setMenuOpen(false)
                      return
                    } else return
                    event.preventDefault()
                    items[next]?.focus()
                  }}
                >
                  <button type="button" role="menuitem" tabIndex={-1} className="menu-item" onClick={() => { setMenuOpen(false); fileMenuTriggerRef.current?.focus(); void openLocalFile() }}>
                    <FolderOpen className="menu-icon" size={16} strokeWidth={1.65} aria-hidden="true" />
                    <span className="menu-label">{t(lang, 'import')}</span>
                  </button>
                  <button type="button" role="menuitem" tabIndex={-1} className="menu-item" onClick={() => { setMenuOpen(false); fileMenuTriggerRef.current?.focus(); void saveCurrent() }}>
                    <Save className="menu-icon" size={16} strokeWidth={1.65} aria-hidden="true" />
                    <span className="menu-label">{t(lang, 'save')}</span>
                    <kbd className="menu-kbd" dir="ltr">{/Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent) ? '⌘S' : 'Ctrl+S'}</kbd>
                  </button>
                  <div className="menu-sep" role="separator" />
                  <button type="button" role="menuitem" tabIndex={-1} className="menu-item" onClick={() => { setMenuOpen(false); fileMenuTriggerRef.current?.focus(); downloadText(safeFilename(active.title, 'md'), active.content, 'text/markdown') }}>
                    <FileDown className="menu-icon" size={16} strokeWidth={1.65} aria-hidden="true" />
                    <span className="menu-label">{t(lang, 'exportMd')}</span>
                  </button>
                  <button type="button" role="menuitem" tabIndex={-1} className="menu-item" onClick={() => { setMenuOpen(false); fileMenuTriggerRef.current?.focus(); exportHtml() }}>
                    <FileCode className="menu-icon" size={16} strokeWidth={1.65} aria-hidden="true" />
                    <span className="menu-label">{t(lang, 'exportHtml')}</span>
                  </button>
                  <button type="button" role="menuitem" tabIndex={-1} className="menu-item" onClick={() => { setMenuOpen(false); fileMenuTriggerRef.current?.focus(); window.print() }}>
                    <Printer className="menu-icon" size={16} strokeWidth={1.65} aria-hidden="true" />
                    <span className="menu-label">{t(lang, 'print')}</span>
                    <kbd className="menu-kbd" dir="ltr">{/Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent) ? '⌘P' : 'Ctrl+P'}</kbd>
                  </button>
                  <div className="menu-sep" role="separator" />
                  <button type="button" role="menuitem" tabIndex={-1} className="menu-item" onClick={() => { setMenuOpen(false); fileMenuTriggerRef.current?.focus(); void copyText(active.content); showToast(t(lang, 'copied')) }}>
                    <Copy className="menu-icon" size={16} strokeWidth={1.65} aria-hidden="true" />
                    <span className="menu-label">{t(lang, 'copyMd')}</span>
                  </button>
                  <button type="button" role="menuitem" tabIndex={-1} className="menu-item" onClick={() => { setMenuOpen(false); fileMenuTriggerRef.current?.focus(); void copyRichText(active.content, active.direction).then(() => showToast(t(lang, 'copied'))) }}>
                    <ClipboardType className="menu-icon" size={16} strokeWidth={1.65} aria-hidden="true" />
                    <span className="menu-label">{t(lang, 'copyRich')}</span>
                  </button>
                  <button type="button" role="menuitem" tabIndex={-1} className="menu-item" onClick={() => { setMenuOpen(false); fileMenuTriggerRef.current?.focus(); void copyText(document.querySelector('.preview-scroll .markdown-body')?.innerHTML ?? printRef.current?.innerHTML ?? ''); showToast(t(lang, 'copied')) }}>
                    <Code2 className="menu-icon" size={16} strokeWidth={1.65} aria-hidden="true" />
                    <span className="menu-label">{t(lang, 'copyHtml')}</span>
                  </button>
                  <div className="menu-sep" role="separator" />
                  <button type="button" role="menuitem" tabIndex={-1} className="menu-item" onClick={() => { setMenuOpen(false); fileMenuTriggerRef.current?.focus(); polishActive() }}>
                    <Sparkles className="menu-icon" size={16} strokeWidth={1.65} aria-hidden="true" />
                    <span className="menu-label">{t(lang, 'polishPersian')}</span>
                  </button>
                  <button type="button" role="menuitem" tabIndex={-1} className="menu-item" onClick={() => { setMenuOpen(false); fileMenuTriggerRef.current?.focus(); void shareCurrent() }}>
                    <Share2 className="menu-icon" size={16} strokeWidth={1.65} aria-hidden="true" />
                    <span className="menu-label">{t(lang, 'shareLink')}</span>
                  </button>
                  <button type="button" role="menuitem" tabIndex={-1} className="menu-item" onClick={() => { setMenuOpen(false); fileMenuTriggerRef.current?.focus(); setAiOpen(true) }}>
                    <Bot className="menu-icon" size={16} strokeWidth={1.65} aria-hidden="true" />
                    <span className="menu-label">{t(lang, 'aiMcp')}</span>
                  </button>
                  {installEvent ? (
                    <button type="button" role="menuitem" tabIndex={-1} className="menu-item" onClick={() => {
                          const promptEvent = installEvent
                          setMenuOpen(false)
                          fileMenuTriggerRef.current?.focus()
                          void promptEvent.prompt().then(() => promptEvent.userChoice).then((choice) => {
                            if (choice.outcome === 'accepted') setInstallEvent(null)
                          })
                        }}>
                      <Download className="menu-icon" size={16} strokeWidth={1.65} aria-hidden="true" />
                      <span className="menu-label">{t(lang, 'installApp')}</span>
                    </button>
                  ) : null}
                  <button type="button" role="menuitem" tabIndex={-1} className="menu-item" onClick={() => { setMenuOpen(false); fileMenuTriggerRef.current?.focus(); openWelcome() }}>
                    <BookOpen className="menu-icon" size={16} strokeWidth={1.65} aria-hidden="true" />
                    <span className="menu-label">{t(lang, 'welcomeGuide')}</span>
                  </button>
                </div>
              ) : null}
            </div>
            <button type="button" className="icon-btn settings-toggle" title={t(lang, 'settings')} aria-label={t(lang, 'settings')} onClick={() => setSettingsOpen(true)}><IconSettings /></button>
          </div>
        </header>
      )}

      {!settings.zenMode ? (
        <Toolbar
          lang={lang}
          direction={active.direction}
          viewMode={settings.viewMode}
          onBold={() => withView(formatBold)}
          onItalic={() => withView(formatItalic)}
          onStrike={() => withView(formatStrike)}
          onHeading={() => withView((view) => formatHeading(view, 2))}
          onLink={() => {
            const url = window.prompt(t(lang, 'linkPrompt'), 'https://')
            if (url) withView((view) => formatLink(view, url))
          }}
          onImage={() => {
            const url = window.prompt(t(lang, 'imagePrompt'), 'https://')
            if (url) withView((view) => formatImage(view, url))
          }}
          onInlineCode={() => withView(formatInlineCode)}
          onCodeBlock={() => withView(formatCodeBlock)}
          onQuote={() => withView(formatQuote)}
          onUl={() => withView(formatUl)}
          onOl={() => withView(formatOl)}
          onTask={() => withView(formatTask)}
          onTable={() => setTableOpen(true)}
          onZwnj={() => withView(insertZwnj)}
          onUndo={() => withView((view) => undo(view))}
          onRedo={() => withView((view) => redo(view))}
          onFind={openFind}
          onDirection={(direction: DirectionMode) => patchActive({ direction })}
          onViewMode={(viewMode) => updateSettings({ viewMode })}
        />
      ) : null}

      {findOpen ? (
        <FindBar
          lang={lang}
          query={findQuery}
          replacement={replaceWith}
          matchCase={matchCase}
          current={matches.length ? currentMatch + 1 : 0}
          total={matches.length}
          focusRequest={findFocusRequest}
          onQuery={(value) => {
            setFindQuery(value)
            setMatchIndex(0)
          }}
          onReplacement={setReplaceWith}
          onMatchCase={(value) => {
            setMatchCase(value)
            setMatchIndex(0)
          }}
          onNext={() => selectMatch(currentMatch + 1)}
          onPrev={() => selectMatch(currentMatch - 1)}
          onReplace={replaceCurrent}
          onReplaceAll={replaceAll}
          onClose={() => {
            setFindOpen(false)
            editorRef.current?.focus()
          }}
        />
      ) : null}

      <div className={`workspace${!settings.sidebarOpen ? ' sidebar-collapsed' : ''}${!settings.outlineOpen ? ' outline-collapsed' : ''}`}>
        {!settings.zenMode ? (
          <Sidebar
            lang={lang}
            docs={docs}
            activeId={active.id}
            query={query}
            collapsed={!settings.sidebarOpen}
            onQuery={setQuery}
            onSelect={(id) => {
              setActiveId(id)
            }}
            onCreate={createNew}
            onRename={(id) => {
              const doc = docs.find((item) => item.id === id)
              const next = window.prompt(t(lang, 'rename'), doc?.title ?? '')
              if (next) setDocs((prev) => prev.map((item) => (item.id === id ? { ...item, title: next } : item)))
            }}
            onDuplicate={(id) => {
              const doc = docs.find((item) => item.id === id)
              if (!doc) return
              const copy = createDocument({ title: `${doc.title} +`, content: doc.content, direction: doc.direction })
              setDocs((prev) => [copy, ...prev])
              setActiveId(copy.id)
            }}
            onDelete={(id) => {
              if (!window.confirm(t(lang, 'deleteConfirm'))) return
              fileHandles.current.delete(id)
              setDocs((prev) => {
                const next = prev.filter((item) => item.id !== id)
                return next.length > 0 ? next : [createDocument({ title: t(lang, 'untitled'), content: '', direction: settings.defaultDirection })]
              })
            }}
          />
        ) : null}

        <div
          className={`editor-shell ${split ? 'split' : ''}`}
          style={split ? { ['--split-a' as string]: `${settings.splitRatio}fr`, ['--split-b' as string]: `${1 - settings.splitRatio}fr` } : undefined}
        >
          {showEditor ? (
            <section className="pane">
              {split ? <div className="pane-label">{t(lang, 'editor')}</div> : null}
              <CodeEditor
                key={active.id}
                ref={editorRef}
                value={active.content}
                direction={active.direction}
                wordWrap={settings.wordWrap}
                tabSize={settings.tabSize}
                spellcheck={settings.spellcheck}
                lineNumbers={settings.lineNumbers}
                onChange={setContent}
                onCursor={(line, col) => setCursor({ line, col })}
                onScroll={(ratio) => syncFrom('editor', ratio)}
              />
            </section>
          ) : null}
          {split ? <div className={`divider ${dragging ? 'dragging' : ''}`} onPointerDown={() => setDragging(true)} /> : null}
          {showPreview ? (
            <section className="pane">
              {split ? <div className="pane-label">{t(lang, 'preview')}</div> : null}
              <Preview
                ref={previewRef}
                markdown={active.content}
                direction={active.direction}
                theme={settings.theme}
                copyLabel={t(lang, 'copyCode')}
                emptyLabel={t(lang, 'emptyPreview')}
                onOutline={setOutline}
                onToggleTask={replaceContent}
                onScroll={(ratio) => syncFrom('preview', ratio)}
              />
            </section>
          ) : null}
          {showLive ? (
            <section className="pane">
              <LivePreview
                markdown={active.content}
                direction={active.direction}
                theme={settings.theme}
                copyLabel={t(lang, 'copyCode')}
                emptyLabel={t(lang, 'emptyPreview')}
                hintLabel={t(lang, 'liveEditHint')}
                doneLabel={t(lang, 'liveDone')}
                onOutline={setOutline}
                onChange={replaceContent}
              />
            </section>
          ) : null}
        </div>

        {!settings.zenMode ? <Outline lang={lang} items={outline} collapsed={!settings.outlineOpen} onJump={jumpOutline} /> : null}
      </div>

      <StatusBar lang={lang} stats={stats} line={cursor.line} col={cursor.col} direction={active.direction} saveState={saveState} />

      {aiOpen ? <AiMcpModal lang={lang} onClose={() => setAiOpen(false)} onCopied={(message) => showToast(message)} /> : null}

      {settingsOpen ? (
        <SettingsPanel
          lang={lang}
          settings={settings}
          onChange={updateSettings}
          onClose={() => setSettingsOpen(false)}
          onWelcome={() => { openWelcome(); setSettingsOpen(false) }}
          onExportBackup={exportBackup}
          onImportBackup={(file) => { void importBackup(file) }}
        />
      ) : null}

      {tableOpen ? (
        <TableDialog
          lang={lang}
          rtl={active.direction !== 'ltr'}
          onClose={() => setTableOpen(false)}
          onInsert={(options) => {
            withView((view) => insertText(view, buildTable({ ...options, rtl: active.direction !== 'ltr' })))
            setTableOpen(false)
          }}
        />
      ) : null}

      <input
        ref={fileRef}
        className="hidden-file"
        type="file"
        accept=".md,.markdown,.txt,text/markdown,text/plain"
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) void importFile(file)
          event.target.value = ''
        }}
      />

      <div className="print-root" aria-hidden="true">
        <div className="markdown-body" ref={printRef} />
      </div>

      {dropActive ? <div className="drop-overlay">{t(lang, 'dropHint')}</div> : null}
      {toast ? <div className="toast">{toast}</div> : null}
    </div>
  )
}
