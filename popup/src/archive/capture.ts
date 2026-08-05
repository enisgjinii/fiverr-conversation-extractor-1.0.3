import type { ArchiveConversation, ArchiveMessage } from './types'
import { newId, sanitizePlainText, sanitizeUsername } from './sanitize'

interface VisibleMessageCapture {
  sender: string
  text: string
  timestamp?: string
}

interface VisibleConversationCapture {
  ok: boolean
  error?: string
  contactUsername?: string
  messages?: VisibleMessageCapture[]
}

/**
 * Runs in the active tab's isolated world. It reads only DOM nodes that are
 * already rendered and visible. It does not fetch, scroll, click, navigate,
 * paginate, or modify the page.
 */
function captureVisibleFiverrConversation(): VisibleConversationCapture {
  if (location.hostname !== 'www.fiverr.com' || !location.pathname.startsWith('/inbox')) {
    return {
      ok: false,
      error: 'Open a Fiverr inbox conversation in the active tab first.',
    }
  }

  const isVisible = (element: Element): boolean => {
    const htmlElement = element as HTMLElement
    const style = getComputedStyle(htmlElement)
    return (
      style.display !== 'none' &&
      style.visibility !== 'hidden' &&
      style.opacity !== '0' &&
      htmlElement.getClientRects().length > 0
    )
  }

  const selectors = [
    '[data-message-id]',
    '[data-testid="message"]',
    '[data-testid*="message-item"]',
    '[data-testid*="conversation-message"]',
    'li[class*="message"]',
    '[class*="message-row"]',
    '[class*="messageRow"]',
    '[class*="message-item"]',
    '[class*="messageItem"]',
  ]

  let messageElements: Element[] = []
  for (const selector of selectors) {
    const candidates = Array.from(document.querySelectorAll(selector)).filter(isVisible)
    const leafCandidates = candidates.filter(
      (candidate) => !candidates.some((other) => other !== candidate && candidate.contains(other))
    )
    const meaningful = leafCandidates.filter((candidate) => {
      const text = (candidate as HTMLElement).innerText?.trim() ?? ''
      return text.length > 0 && text.length <= 100_000
    })
    if (meaningful.length > messageElements.length) messageElements = meaningful
  }

  if (!messageElements.length) {
    return {
      ok: false,
      error:
        'No visible message rows were found. Open a conversation and ensure messages are visible.',
    }
  }

  const messages: VisibleMessageCapture[] = []
  const seen = new Set<string>()

  for (const element of messageElements.slice(0, 500)) {
    const htmlElement = element as HTMLElement
    const fullText = htmlElement.innerText?.trim() ?? ''
    if (!fullText) continue

    const senderElement = element.querySelector(
      '[data-testid*="sender"], [data-testid*="username"], [class*="sender"], [class*="username"], [class*="author"]'
    ) as HTMLElement | null
    const timeElement = element.querySelector('time, [datetime], [data-testid*="time"], [class*="time"]')
    const timestamp =
      timeElement?.getAttribute('datetime') ||
      timeElement?.getAttribute('title') ||
      (timeElement as HTMLElement | null)?.innerText?.trim() ||
      undefined

    const className =
      typeof htmlElement.className === 'string' ? htmlElement.className.toLowerCase() : ''
    const directionHint =
      className.includes('outgoing') || className.includes('sent') || className.includes('seller')
        ? 'you'
        : className.includes('incoming') || className.includes('received')
          ? 'client'
          : ''
    const sender =
      htmlElement.dataset.senderName ||
      htmlElement.dataset.sender ||
      senderElement?.innerText?.trim() ||
      directionHint ||
      'unknown'

    let body = fullText
    const senderText = senderElement?.innerText?.trim()
    const timeText = (timeElement as HTMLElement | null)?.innerText?.trim()
    if (senderText && body.startsWith(senderText)) body = body.slice(senderText.length).trim()
    if (timeText && body.endsWith(timeText)) body = body.slice(0, -timeText.length).trim()
    if (!body) body = fullText

    const signature = `${sender}\n${timestamp ?? ''}\n${body}`
    if (seen.has(signature)) continue
    seen.add(signature)
    messages.push({ sender, text: body, timestamp })
  }

  if (!messages.length) {
    return { ok: false, error: 'Visible message rows did not contain readable text.' }
  }

  const pathParts = location.pathname.split('/').filter(Boolean)
  const inboxIndex = pathParts.indexOf('inbox')
  const pathContact = inboxIndex >= 0 ? pathParts[inboxIndex + 1] : undefined
  const heading = document.querySelector(
    '[data-testid*="conversation-header"] h1, [data-testid*="conversation-header"] h2, header h1, header h2'
  ) as HTMLElement | null

  return {
    ok: true,
    contactUsername: pathContact || heading?.innerText?.trim() || 'visible-fiverr-conversation',
    messages,
  }
}

export async function captureCurrentVisibleFiverrConversation(): Promise<ArchiveConversation> {
  if (typeof chrome === 'undefined' || !chrome.tabs?.query || !chrome.scripting?.executeScript) {
    throw new Error('Visible-page capture is available only inside the installed extension.')
  }

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  if (!tab?.id) throw new Error('No active tab is available.')

  const results = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: captureVisibleFiverrConversation,
  })
  const result = results[0]?.result as VisibleConversationCapture | undefined
  if (!result?.ok || !result.messages?.length) {
    throw new Error(result?.error || 'Could not read the visible conversation.')
  }

  const messages: ArchiveMessage[] = result.messages.map((message) => ({
    id: newId('visible'),
    sender: sanitizeUsername(message.sender),
    text: sanitizePlainText(message.text),
    timestamp: message.timestamp
      ? sanitizePlainText(message.timestamp, 100)
      : undefined,
  }))

  return {
    id: newId('conv'),
    contactUsername: sanitizeUsername(result.contactUsername),
    importedAt: new Date().toISOString(),
    source: 'visible-fiverr',
    messages,
  }
}
