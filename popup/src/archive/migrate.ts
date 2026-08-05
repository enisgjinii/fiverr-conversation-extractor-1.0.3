import type { ArchiveConversation, ArchiveMessage } from './types'
import { detectLegacyData, loadArchive, markLegacyMigrated, saveArchive, upsertConversation } from './storage'
import { newId, sanitizePlainText, sanitizeUsername } from './sanitize'

function messagesFromLegacyConversation(data: unknown): ArchiveMessage[] {
  if (!data || typeof data !== 'object') return []
  const o = data as Record<string, unknown>
  const list = Array.isArray(o.messages) ? o.messages : []
  const out: ArchiveMessage[] = []
  list.forEach((m, i) => {
    if (!m || typeof m !== 'object') return
    const msg = m as Record<string, unknown>
    const text = sanitizePlainText(msg.text ?? msg.body ?? '')
    if (!text.trim()) return
    out.push({
      id: newId(`leg${i}`),
      sender: sanitizeUsername(msg.sender ?? 'unknown'),
      text,
      timestamp: typeof msg.timestamp === 'string' ? sanitizePlainText(msg.timestamp, 80) : undefined,
    })
  })
  return out
}

/** Copy legacy scraped local data into the new archive. Never contacts Fiverr. */
export async function migrateLegacyIntoArchive(): Promise<{ imported: number }> {
  const snap = await detectLegacyData()
  if (!snap.hasLegacy) {
    await markLegacyMigrated()
    return { imported: 0 }
  }

  const raw = await chrome.storage.local.get([
    'conversationData',
    'contactConversations',
    'currentUsername',
    'jsonContent',
  ])

  let imported = 0

  if (raw.conversationData) {
    const messages = messagesFromLegacyConversation(raw.conversationData)
    const contact = sanitizeUsername(
      (raw.conversationData as { username?: string }).username ??
        raw.currentUsername ??
        'legacy'
    )
    if (messages.length) {
      const conv: ArchiveConversation = {
        id: newId('legacy'),
        contactUsername: contact,
        importedAt: new Date().toISOString(),
        source: 'legacy',
        messages,
      }
      await upsertConversation(conv)
      imported += 1
    }
  }

  if (raw.contactConversations && typeof raw.contactConversations === 'object') {
    for (const [username, data] of Object.entries(raw.contactConversations as Record<string, unknown>)) {
      const messages = messagesFromLegacyConversation(data)
      if (!messages.length) continue
      await upsertConversation({
        id: newId('legacy'),
        contactUsername: sanitizeUsername(username),
        importedAt: new Date().toISOString(),
        source: 'legacy',
        messages,
      })
      imported += 1
    }
  }

  // Drop duplicate scrape blobs after migration (keep prefs until user clears)
  await chrome.storage.local.remove([
    'conversationData',
    'markdownContent',
    'jsonContent',
    'allContacts',
    'ordersData',
    'earningsData',
    'reviewsData',
    'notificationsData',
    'contactConversations',
  ])
  await markLegacyMigrated()

  // Touch archive updatedAt
  const archive = await loadArchive()
  await saveArchive(archive)

  return { imported }
}

export async function discardLegacyData(): Promise<void> {
  await chrome.storage.local.remove([
    'conversationData',
    'markdownContent',
    'jsonContent',
    'allContacts',
    'ordersData',
    'earningsData',
    'reviewsData',
    'notificationsData',
    'contactConversations',
    'lastContactsFetch',
    'lastOrdersFetch',
    'lastEarningsFetch',
    'lastReviewsFetch',
    'lastNotificationsFetch',
    'currentUsername',
  ])
  await markLegacyMigrated()
}
