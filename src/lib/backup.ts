import { createId } from './storage'
import type { DirectionMode, DocumentRecord } from './types'

export interface MarkdanBackup {
  app: 'markdan'
  version: 1
  exportedAt: string
  documents: DocumentRecord[]
}

function isDirection(value: unknown): value is DirectionMode {
  return value === 'auto' || value === 'rtl' || value === 'ltr'
}

function asDocument(value: unknown): DocumentRecord | null {
  if (!value || typeof value !== 'object') return null
  const record = value as Partial<DocumentRecord>
  if (typeof record.content !== 'string') return null
  const now = Date.now()
  return {
    id: typeof record.id === 'string' && record.id.trim() ? record.id : createId(),
    title: typeof record.title === 'string' && record.title.trim() ? record.title : 'Untitled',
    content: record.content,
    createdAt: typeof record.createdAt === 'number' ? record.createdAt : now,
    updatedAt: typeof record.updatedAt === 'number' ? record.updatedAt : now,
    direction: isDirection(record.direction) ? record.direction : 'auto',
  }
}

export function backupFilename(date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `markdan-backup-${year}-${month}-${day}.json`
}

export function buildBackup(documents: DocumentRecord[]): string {
  const payload: MarkdanBackup = {
    app: 'markdan',
    version: 1,
    exportedAt: new Date().toISOString(),
    documents,
  }
  return `${JSON.stringify(payload, null, 2)}\n`
}

export function parseBackup(raw: string): DocumentRecord[] | null {
  try {
    const parsed = JSON.parse(raw) as Partial<MarkdanBackup>
    if (!parsed || typeof parsed !== 'object' || parsed.app !== 'markdan' || parsed.version !== 1 || !Array.isArray(parsed.documents)) {
      return null
    }
    const documents = parsed.documents.map(asDocument).filter((doc): doc is DocumentRecord => doc !== null)
    if (parsed.documents.length > 0 && documents.length === 0) return null
    return documents
  } catch {
    return null
  }
}

function sameDocument(a: DocumentRecord, b: DocumentRecord): boolean {
  return a.title === b.title && a.content === b.content && a.direction === b.direction
}

export function mergeBackup(existing: DocumentRecord[], incoming: DocumentRecord[]): { documents: DocumentRecord[]; imported: number } {
  const next = [...existing]
  const ids = new Set(existing.map((doc) => doc.id))
  let imported = 0

  for (const doc of incoming) {
    if (next.some((item) => sameDocument(item, doc))) continue
    const copy = ids.has(doc.id) ? { ...doc, id: createId() } : { ...doc }
    ids.add(copy.id)
    next.unshift(copy)
    imported += 1
  }

  return { documents: next, imported }
}
