import type { ArchiveAttachmentMeta, ArchiveConversation, ArchiveMessage } from './types'
import { newId, sanitizeFilename, sanitizePlainText, sanitizeUsername } from './sanitize'

function messageFromUnknown(raw: unknown, index: number): ArchiveMessage | null {
  if (!raw || typeof raw !== 'object') return null
  const o = raw as Record<string, unknown>
  const text = sanitizePlainText(o.text ?? o.body ?? o.message ?? o.content ?? '')
  if (!text.trim()) return null
  const sender = sanitizeUsername(o.sender ?? o.from ?? o.author ?? o.username ?? 'unknown')
  const attachments: ArchiveAttachmentMeta[] = []
  const rawAtt = o.attachments
  if (Array.isArray(rawAtt)) {
    for (const a of rawAtt) {
      if (!a || typeof a !== 'object') continue
      const att = a as Record<string, unknown>
      const name = sanitizeFilename(att.name ?? att.filename ?? att.file_name ?? 'attachment')
      attachments.push({
        id: newId('att'),
        name,
        sizeLabel: typeof att.size === 'string' || typeof att.size === 'number'
          ? String(att.size)
          : undefined,
        // Store hint only — extension never fetches this URL automatically.
        sourceUrlHint: typeof att.download_url === 'string'
          ? sanitizePlainText(att.download_url, 2000)
          : typeof att.url === 'string'
            ? sanitizePlainText(att.url, 2000)
            : undefined,
      })
    }
  }
  return {
    id: typeof o.id === 'string' ? sanitizePlainText(o.id, 80) : newId(`msg${index}`),
    sender,
    text,
    timestamp: typeof o.timestamp === 'string'
      ? sanitizePlainText(o.timestamp, 80)
      : typeof o.date === 'string'
        ? sanitizePlainText(o.date, 80)
        : undefined,
    attachments: attachments.length ? attachments : undefined,
  }
}

function conversationFromParsed(opts: {
  contactUsername: string
  messages: ArchiveMessage[]
  source: ArchiveConversation['source']
  title?: string
}): ArchiveConversation {
  return {
    id: newId('conv'),
    contactUsername: sanitizeUsername(opts.contactUsername),
    title: opts.title ? sanitizePlainText(opts.title, 200) : undefined,
    importedAt: new Date().toISOString(),
    source: opts.source,
    messages: opts.messages,
  }
}

/** Import structured JSON (our export format or a simple messages array). */
export function parseJsonImport(rawText: string): ArchiveConversation {
  const parsed = JSON.parse(rawText) as unknown
  let contact = 'imported'
  let messagesRaw: unknown[] = []
  let title: string | undefined

  if (Array.isArray(parsed)) {
    messagesRaw = parsed
  } else if (parsed && typeof parsed === 'object') {
    const o = parsed as Record<string, unknown>
    contact = sanitizeUsername(
      o.contactUsername ?? o.username ?? o.contact ?? o.client ?? 'imported'
    )
    title = typeof o.title === 'string' ? o.title : undefined
    if (Array.isArray(o.messages)) messagesRaw = o.messages
    else if (Array.isArray(o.conversation)) messagesRaw = o.conversation
    else throw new Error('JSON must include a messages array')
  } else {
    throw new Error('Unsupported JSON shape')
  }

  const messages = messagesRaw
    .map((m, i) => messageFromUnknown(m, i))
    .filter((m): m is ArchiveMessage => !!m)

  if (!messages.length) throw new Error('No messages found in JSON')

  return conversationFromParsed({
    contactUsername: contact,
    messages,
    source: 'json',
    title,
  })
}

/**
 * Import pasted / markdown / plain text.
 * Supports lines like: **sender** · time  OR  sender: message
 */
export function parseTextImport(rawText: string, contactHint?: string): ArchiveConversation {
  const text = sanitizePlainText(rawText, 2_000_000)
  if (!text.trim()) throw new Error('Empty import')

  const lines = text.split(/\r?\n/)
  const messages: ArchiveMessage[] = []
  let current: { sender: string; timestamp?: string; body: string[] } | null = null

  const flush = () => {
    if (!current) return
    const body = current.body.join('\n').trim()
    if (body) {
      messages.push({
        id: newId('msg'),
        sender: sanitizeUsername(current.sender),
        text: sanitizePlainText(body),
        timestamp: current.timestamp,
      })
    }
    current = null
  }

  for (const line of lines) {
    const md = line.match(/^\*\*(.+?)\*\*\s*(?:·|—|-)?\s*(.*)$/)
    const colon = line.match(/^([A-Za-z0-9_.-]{2,40})\s*:\s*(.*)$/)
    if (md) {
      flush()
      current = {
        sender: md[1],
        timestamp: md[2]?.trim() || undefined,
        body: [],
      }
      continue
    }
    if (colon && !line.startsWith('http')) {
      flush()
      current = { sender: colon[1], body: [colon[2]] }
      continue
    }
    if (!current) {
      current = { sender: contactHint || 'unknown', body: [line] }
    } else {
      current.body.push(line)
    }
  }
  flush()

  if (!messages.length) {
    messages.push({
      id: newId('msg'),
      sender: sanitizeUsername(contactHint || 'unknown'),
      text: text.trim(),
    })
  }

  const looksMd = /\*\*.+\*\*/.test(text) || text.trimStart().startsWith('#')
  return conversationFromParsed({
    contactUsername: contactHint || messages[0]?.sender || 'imported',
    messages,
    source: looksMd ? 'markdown' : 'paste',
  })
}

export function parseImportFile(filename: string, content: string, contactHint?: string): ArchiveConversation {
  const lower = filename.toLowerCase()
  if (lower.endsWith('.json')) return parseJsonImport(content)
  return parseTextImport(content, contactHint)
}
