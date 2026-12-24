import type { DirectionMode } from './types'

export interface SharePayload {
  markdown: string
  title?: string
  dir: DirectionMode
}

export interface ShareLinkResult {
  url: string
  length: number
  compressed: boolean
}

const DIRECTIONS: DirectionMode[] = ['auto', 'rtl', 'ltr']

export function appShareBase(): string {
  return `${window.location.origin}${window.location.pathname}`
}

export function isShareHash(hash: string): boolean {
  const params = hashParams(hash)
  return params.has('z') || params.has('text') || params.has('md')
}

export function clearShareHash(): void {
  window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`)
}

export function titleFromShare(markdown: string, explicit: string | undefined, fallback: string): string {
  if (explicit?.trim()) return explicit.trim()
  const heading = markdown.split('\n').find((line) => /^#\s+\S/.test(line))
  if (!heading) return fallback
  return heading.replace(/^#\s+/, '').replace(/[#*_`]/g, '').trim() || fallback
}

export async function buildCompressedShareUrl(
  markdown: string,
  options: { title?: string; dir?: DirectionMode } = {},
): Promise<ShareLinkResult> {
  const params = new URLSearchParams()
  let compressed = false
  if (typeof CompressionStream === 'function') {
    params.set('z', bytesToBase64Url(await deflateRaw(markdown)))
    compressed = true
  } else {
    params.set('text', markdown)
  }
  appendMeta(params, options)
  const url = `${appShareBase()}#${params.toString()}`
  return { url, length: url.length, compressed }
}

export function buildTextShareUrl(
  markdown: string,
  options: { title?: string; dir?: DirectionMode } = {},
): ShareLinkResult {
  const params = new URLSearchParams()
  params.set('text', markdown)
  appendMeta(params, options)
  const url = `${appShareBase()}#${params.toString()}`
  return { url, length: url.length, compressed: false }
}

export async function decodeShareHash(hash: string): Promise<SharePayload> {
  const params = hashParams(hash)
  const dir = parseDir(params.get('dir'))
  const title = params.get('t')?.trim() || undefined
  const packed = params.get('z')
  if (packed) {
    if (typeof DecompressionStream !== 'function') throw new Error('deflate-raw unavailable')
    const markdown = await inflateRaw(base64UrlToBytes(packed))
    return { markdown, title, dir }
  }
  const text = params.get('text') ?? params.get('md')
  if (text == null) throw new Error('missing share payload')
  return { markdown: text, title, dir }
}

function hashParams(hash: string): URLSearchParams {
  const raw = hash.startsWith('#') ? hash.slice(1) : hash
  return new URLSearchParams(raw)
}

function parseDir(value: string | null): DirectionMode {
  return DIRECTIONS.includes(value as DirectionMode) ? (value as DirectionMode) : 'auto'
}

function appendMeta(params: URLSearchParams, options: { title?: string; dir?: DirectionMode }): void {
  if (options.title?.trim()) params.set('t', options.title.trim())
  if (options.dir && options.dir !== 'auto') params.set('dir', options.dir)
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function base64UrlToBytes(value: string): Uint8Array {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/')
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
  return bytes
}

async function deflateRaw(text: string): Promise<Uint8Array> {
  const stream = new Blob([text]).stream().pipeThrough(new CompressionStream('deflate-raw'))
  return new Uint8Array(await new Response(stream).arrayBuffer())
}

async function inflateRaw(bytes: Uint8Array): Promise<string> {
  const copy = new Uint8Array(bytes.byteLength)
  copy.set(bytes)
  const stream = new Blob([copy]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
  return new TextDecoder().decode(await new Response(stream).arrayBuffer())
}
