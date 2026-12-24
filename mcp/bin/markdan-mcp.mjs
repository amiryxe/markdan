#!/usr/bin/env node
import { deflateRawSync } from 'node:zlib'
import { stdin, stdout } from 'node:process'

const SERVER_NAME = 'markdan'
const SERVER_VERSION = '1.0.0'
const DEFAULT_BASE = 'https://amiryxe.github.io/markdan/'
const SAFARI_SAFE_LENGTH = 80000
const CHROME_SAFE_LENGTH = 2000000

const TOOL = {
  name: 'create_markdan_link',
  description:
    'Compress Markdown into a client-side Markdan share URL. The document stays in the URL hash (#z=) and is never uploaded to a server.',
  inputSchema: {
    type: 'object',
    properties: {
      markdown: { type: 'string', description: 'Markdown document to open in Markdan.' },
      title: { type: 'string', description: 'Optional document title.' },
      dir: { type: 'string', enum: ['auto', 'rtl', 'ltr'], description: 'Optional document direction.' },
      baseUrl: { type: 'string', description: 'Markdan app URL. Defaults to https://amiryxe.github.io/markdan/.' },
    },
    required: ['markdown'],
  },
}

const PROMPT = {
  name: 'open_in_markdan',
  description: 'Turn the latest response or requested Markdown into a clickable Markdan link.',
  arguments: [
    {
      name: 'content',
      description: 'Markdown to open. If omitted, use the latest Markdown response.',
      required: false,
    },
  ],
}

let buffer = Buffer.alloc(0)

stdin.on('data', (chunk) => {
  buffer = Buffer.concat([buffer, chunk])
  drain()
})

stdin.on('end', () => {
  drain(true)
})

function drain(flush = false) {
  while (true) {
    const headerEnd = buffer.indexOf('\r\n\r\n')
    if (headerEnd !== -1 && /^content-length:/i.test(buffer.subarray(0, headerEnd).toString('utf8'))) {
      const header = buffer.subarray(0, headerEnd).toString('utf8')
      const match = header.match(/content-length:\s*(\d+)/i)
      if (!match) break
      const length = Number(match[1])
      const start = headerEnd + 4
      if (buffer.length < start + length) break
      const body = buffer.subarray(start, start + length).toString('utf8')
      buffer = buffer.subarray(start + length)
      handleMessage(body)
      continue
    }

    const newline = buffer.indexOf('\n')
    if (newline === -1) {
      if (flush && buffer.length > 0) {
        handleMessage(buffer.toString('utf8'))
        buffer = Buffer.alloc(0)
      }
      break
    }
    const line = buffer.subarray(0, newline).toString('utf8').trim()
    buffer = buffer.subarray(newline + 1)
    if (line) handleMessage(line)
  }
}

function handleMessage(raw) {
  let message
  try {
    message = JSON.parse(raw)
  } catch {
    return
  }
  if (!message || typeof message !== 'object') return
  if (message.method && message.id === undefined) return
  if (!message.method) return

  try {
    const result = dispatch(message.method, message.params ?? {})
    if (result !== undefined) send({ jsonrpc: '2.0', id: message.id, result })
  } catch (error) {
    send({
      jsonrpc: '2.0',
      id: message.id,
      error: { code: -32000, message: error instanceof Error ? error.message : 'Markdan MCP error' },
    })
  }
}

function dispatch(method, params) {
  if (method === 'initialize') {
    return {
      protocolVersion: typeof params.protocolVersion === 'string' ? params.protocolVersion : '2024-11-05',
      capabilities: { tools: {}, prompts: {} },
      serverInfo: { name: SERVER_NAME, version: SERVER_VERSION },
    }
  }
  if (method === 'ping') return {}
  if (method === 'tools/list') return { tools: [TOOL] }
  if (method === 'prompts/list') return { prompts: [PROMPT] }
  if (method === 'tools/call') return callTool(params)
  if (method === 'prompts/get') return getPrompt(params)
  const error = new Error(`Unknown method: ${method}`)
  error.code = -32601
  throw error
}

function callTool(params) {
  if (params.name !== TOOL.name) {
    return { isError: true, content: [{ type: 'text', text: `Unknown tool: ${params.name}` }] }
  }
  const args = params.arguments ?? {}
  if (typeof args.markdown !== 'string' || args.markdown.length === 0) {
    return { isError: true, content: [{ type: 'text', text: 'markdown is required' }] }
  }
  const link = createMarkdanLink(args)
  return {
    content: [
      {
        type: 'text',
        text: [
          link.url,
          '',
          `originalBytes: ${link.originalBytes}`,
          `compressedBytes: ${link.compressedBytes}`,
          `urlLength: ${link.urlLength}`,
          `chromeOk: ${link.chromeOk}`,
          `safariOk: ${link.safariOk}`,
        ].join('\n'),
      },
    ],
  }
}

function getPrompt(params) {
  if (params.name !== PROMPT.name) throw new Error(`Unknown prompt: ${params.name}`)
  const content = typeof params.arguments?.content === 'string' ? params.arguments.content : ''
  const instruction = [
    'Create a clickable Markdan link for the user.',
    'Call the create_markdan_link tool with the Markdown below, or with the latest Markdown response if none is provided.',
    'Return the URL from the tool result as a Markdown link such as [Open in Markdan](URL).',
    'Do not upload the document anywhere. Markdan reads it from the URL hash.',
    content ? `\nMarkdown:\n${content}` : '',
  ].join('\n')
  return {
    description: PROMPT.description,
    messages: [{ role: 'user', content: { type: 'text', text: instruction } }],
  }
}

function createMarkdanLink(args) {
  const markdown = args.markdown
  const original = Buffer.from(markdown, 'utf8')
  const compressed = deflateRawSync(original)
  const packed = compressed.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
  const base = normalizeBase(typeof args.baseUrl === 'string' && args.baseUrl.trim() ? args.baseUrl : DEFAULT_BASE)
  const hash = new URLSearchParams()
  hash.set('z', packed)
  if (typeof args.title === 'string' && args.title.trim()) hash.set('t', args.title.trim())
  if (args.dir === 'rtl' || args.dir === 'ltr' || args.dir === 'auto') {
    if (args.dir !== 'auto') hash.set('dir', args.dir)
  }
  const url = `${base}#${hash.toString()}`
  return {
    url,
    originalBytes: original.length,
    compressedBytes: compressed.length,
    urlLength: url.length,
    chromeOk: url.length <= CHROME_SAFE_LENGTH,
    safariOk: url.length <= SAFARI_SAFE_LENGTH,
  }
}

function normalizeBase(value) {
  return value.endsWith('/') ? value : `${value}/`
}

function send(message) {
  stdout.write(`${JSON.stringify(message)}\n`)
}
