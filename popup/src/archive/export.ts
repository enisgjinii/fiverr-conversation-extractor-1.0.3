import type { ArchiveConversation, RedactionOptions } from './types'
import { redactText, sanitizeFilename } from './sanitize'

function applyRedaction(text: string, opts?: RedactionOptions): string {
  if (!opts) return text
  return redactText(text, opts)
}

export function conversationToMarkdown(
  conversation: ArchiveConversation,
  redaction?: RedactionOptions
): string {
  const lines: string[] = [
    `# Conversation with ${conversation.contactUsername}`,
    '',
    `Imported: ${conversation.importedAt}`,
    `Source: ${conversation.source}`,
    '',
  ]
  for (const m of conversation.messages) {
    const sender = applyRedaction(m.sender, redaction)
    const body = applyRedaction(m.text, redaction)
    lines.push(`**${sender}**${m.timestamp ? ` · ${m.timestamp}` : ''}`)
    lines.push(body)
    if (m.attachments?.length) {
      for (const a of m.attachments) {
        lines.push(`- attachment: ${a.name}${a.sizeLabel ? ` (${a.sizeLabel})` : ''}`)
      }
    }
    lines.push('')
  }
  return lines.join('\n')
}

export function conversationToJson(
  conversation: ArchiveConversation,
  redaction?: RedactionOptions
): string {
  const payload = {
    contactUsername: conversation.contactUsername,
    importedAt: conversation.importedAt,
    source: conversation.source,
    title: conversation.title,
    messages: conversation.messages.map((m) => ({
      id: m.id,
      sender: applyRedaction(m.sender, redaction),
      text: applyRedaction(m.text, redaction),
      timestamp: m.timestamp,
      attachments: m.attachments?.map((a) => ({
        name: a.name,
        sizeLabel: a.sizeLabel,
        // Never export remote download URLs when redacting URLs
        ...(redaction?.urls ? {} : a.sourceUrlHint ? { sourceUrlHint: a.sourceUrlHint } : {}),
      })),
    })),
  }
  return JSON.stringify(payload, null, 2)
}

export async function downloadTextFile(
  content: string,
  filename: string,
  mime: string
): Promise<void> {
  const safe = sanitizeFilename(filename)
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  try {
    if (typeof chrome !== 'undefined' && chrome.downloads?.download) {
      await chrome.downloads.download({
        url,
        filename: `fiverr-local-archive/${safe}`,
        saveAs: true,
      })
    } else {
      const a = document.createElement('a')
      a.href = url
      a.download = safe
      a.click()
    }
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
  }
}
