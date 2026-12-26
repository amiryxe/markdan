export interface LocalFileHandle {
  name?: string
  getFile: () => Promise<File>
  createWritable: () => Promise<{
    write: (data: string) => Promise<void>
    close: () => Promise<void>
  }>
  queryPermission?: (descriptor: { mode: 'read' | 'readwrite' }) => Promise<PermissionState>
  requestPermission?: (descriptor: { mode: 'read' | 'readwrite' }) => Promise<PermissionState>
}

interface FilePickerWindow {
  showOpenFilePicker?: (options?: {
    multiple?: boolean
    types?: Array<{ description?: string; accept: Record<string, string[]> }>
  }) => Promise<LocalFileHandle[]>
  showSaveFilePicker?: (options?: {
    suggestedName?: string
    types?: Array<{ description?: string; accept: Record<string, string[]> }>
  }) => Promise<LocalFileHandle>
}

const MARKDOWN_TYPES = [
  {
    description: 'Markdown',
    accept: {
      'text/markdown': ['.md', '.markdown'],
      'text/plain': ['.txt'],
    },
  },
]

export function isMarkdownFilename(name: string): boolean {
  return /\.(md|markdown|txt)$/i.test(name)
}

export function canOpenFilePicker(): boolean {
  return typeof (window as FilePickerWindow).showOpenFilePicker === 'function'
}

export function canSaveFilePicker(): boolean {
  return typeof (window as FilePickerWindow).showSaveFilePicker === 'function'
}

function isAbort(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}

export async function pickLocalMarkdown(): Promise<{ file: File; handle: LocalFileHandle } | null> {
  const picker = (window as FilePickerWindow).showOpenFilePicker
  if (!picker) return null
  try {
    const [handle] = await picker({ multiple: false, types: MARKDOWN_TYPES })
    if (!handle) return null
    const file = await handle.getFile()
    return { file, handle }
  } catch (error) {
    if (isAbort(error)) return null
    throw error
  }
}

async function ensureWritePermission(handle: LocalFileHandle): Promise<boolean> {
  if (!handle.queryPermission || !handle.requestPermission) return true
  const current = await handle.queryPermission({ mode: 'readwrite' })
  if (current === 'granted') return true
  const next = await handle.requestPermission({ mode: 'readwrite' })
  return next === 'granted'
}

export async function writeLocalFile(handle: LocalFileHandle, content: string): Promise<boolean> {
  const allowed = await ensureWritePermission(handle)
  if (!allowed) return false
  const writable = await handle.createWritable()
  await writable.write(content)
  await writable.close()
  return true
}

export async function pickSaveHandle(suggestedName: string): Promise<LocalFileHandle | null> {
  const picker = (window as FilePickerWindow).showSaveFilePicker
  if (!picker) return null
  try {
    return await picker({ suggestedName, types: MARKDOWN_TYPES })
  } catch (error) {
    if (isAbort(error)) return null
    throw error
  }
}
