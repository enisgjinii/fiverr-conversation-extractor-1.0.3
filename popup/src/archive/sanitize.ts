/** Sanitize untrusted imported content for safe local storage and display. */

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g

export function stripControlChars(input: string): string {
  return input.replace(CONTROL_CHARS, '')
}

/** Plain text only — never treat as HTML. */
export function sanitizePlainText(input: unknown, maxLen = 100_000): string {
  if (typeof input !== 'string') return ''
  const cleaned = stripControlChars(input).normalize('NFC')
  return cleaned.length > maxLen ? cleaned.slice(0, maxLen) : cleaned
}

export function sanitizeUsername(input: unknown, maxLen = 80): string {
  const text = sanitizePlainText(input, maxLen).trim()
  return text.replace(/[<>]/g, '') || 'unknown'
}

/**
 * Safe download basename. Blocks path traversal and reserved characters.
 * Does not trust MIME types.
 */
export function sanitizeFilename(input: unknown, fallback = 'file'): string {
  let name = sanitizePlainText(input, 180).trim()
  name = name.replace(/\\/g, '/')
  name = name.split('/').pop() || fallback
  name = name.replace(/\0/g, '')
  name = name.replace(/[<>:"|?*\u0000-\u001F]/g, '_')
  name = name.replace(/^\.+/, '')
  name = name.trim() || fallback
  if (name === '.' || name === '..') name = fallback
  return name.slice(0, 120)
}

export function redactText(
  text: string,
  opts: { emails?: boolean; phones?: boolean; urls?: boolean; amounts?: boolean }
): string {
  let out = text
  if (opts.emails) {
    out = out.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[redacted-email]')
  }
  if (opts.phones) {
    out = out.replace(/(?:\+?\d[\d\s().-]{7,}\d)/g, '[redacted-phone]')
  }
  if (opts.urls) {
    out = out.replace(/https?:\/\/[^\s)]+/gi, '[redacted-url]')
  }
  if (opts.amounts) {
    out = out.replace(/(?:\$|€|£)\s?\d[\d,]*(?:\.\d+)?|\d[\d,]*(?:\.\d+)?\s?(?:USD|EUR|GBP)/gi, '[redacted-amount]')
  }
  return out
}

export function newId(prefix = 'id'): string {
  return `${prefix}_${crypto.randomUUID()}`
}
