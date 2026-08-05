import {
  EMPTY_ARCHIVE,
  STORAGE_KEYS,
  type LocalArchive,
  type PrivacySettings,
  type UserConsent,
  DEFAULT_PRIVACY_SETTINGS,
  type ArchiveConversation,
} from './types'

function chromeStorageAvailable(): boolean {
  return typeof chrome !== 'undefined' && !!chrome.storage?.local
}

export async function loadArchive(): Promise<LocalArchive> {
  if (!chromeStorageAvailable()) return { ...EMPTY_ARCHIVE, conversations: [] }
  const result = await chrome.storage.local.get(STORAGE_KEYS.archive)
  const raw = result[STORAGE_KEYS.archive] as LocalArchive | undefined
  if (!raw || raw.version !== 1 || !Array.isArray(raw.conversations)) {
    return { ...EMPTY_ARCHIVE, conversations: [], updatedAt: new Date().toISOString() }
  }
  return raw
}

export async function saveArchive(archive: LocalArchive): Promise<void> {
  const next: LocalArchive = {
    version: 1,
    conversations: archive.conversations,
    updatedAt: new Date().toISOString(),
  }
  await chrome.storage.local.set({ [STORAGE_KEYS.archive]: next })
}

export async function upsertConversation(conversation: ArchiveConversation): Promise<LocalArchive> {
  const archive = await loadArchive()
  const idx = archive.conversations.findIndex((c) => c.id === conversation.id)
  if (idx >= 0) archive.conversations[idx] = conversation
  else archive.conversations.unshift(conversation)
  await saveArchive(archive)
  return archive
}

export async function deleteConversation(id: string): Promise<LocalArchive> {
  const archive = await loadArchive()
  archive.conversations = archive.conversations.filter((c) => c.id !== id)
  await saveArchive(archive)
  return archive
}

export async function loadConsent(): Promise<UserConsent | null> {
  if (!chromeStorageAvailable()) return null
  const result = await chrome.storage.local.get(STORAGE_KEYS.consent)
  return (result[STORAGE_KEYS.consent] as UserConsent | undefined) ?? null
}

export async function saveConsent(consent: UserConsent): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEYS.consent]: consent })
}

export async function loadPrivacySettings(): Promise<PrivacySettings> {
  if (!chromeStorageAvailable()) return { ...DEFAULT_PRIVACY_SETTINGS }
  const result = await chrome.storage.local.get(STORAGE_KEYS.settings)
  return {
    ...DEFAULT_PRIVACY_SETTINGS,
    ...(result[STORAGE_KEYS.settings] as Partial<PrivacySettings> | undefined),
  }
}

export async function savePrivacySettings(settings: PrivacySettings): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEYS.settings]: settings })
}

/** Keys that may contain user content — used by Privacy & Data wipe. */
export const ALL_USER_DATA_KEYS = [
  STORAGE_KEYS.archive,
  STORAGE_KEYS.consent,
  STORAGE_KEYS.settings,
  STORAGE_KEYS.legacyMigrated,
  // Legacy scrape / UI keys (migrated or deleted)
  'allContacts',
  'conversationData',
  'markdownContent',
  'jsonContent',
  'ordersData',
  'earningsData',
  'reviewsData',
  'notificationsData',
  'lastContactsFetch',
  'lastOrdersFetch',
  'lastEarningsFetch',
  'lastReviewsFetch',
  'lastNotificationsFetch',
  'currentUsername',
  'favorites',
  'pinnedContacts',
  'blockedContacts',
  'contactLabels',
  'bookmarkedMessages',
  'contactConversations',
  'users',
  'currentUser',
  'darkMode',
  'fiverrGrowthSprintStore',
  'lastContactCount',
  'currentConversationUsername',
  'lastExtractedTime',
] as const

export async function deleteAllLocalData(): Promise<void> {
  if (!chromeStorageAvailable()) return
  await chrome.storage.local.remove([...ALL_USER_DATA_KEYS])
}

export async function deleteArchiveOnly(): Promise<void> {
  await chrome.storage.local.remove([STORAGE_KEYS.archive])
}

export async function applyRetention(settings: PrivacySettings): Promise<LocalArchive> {
  const archive = await loadArchive()
  if (settings.retention === 'never') return archive
  const days = Number(settings.retention)
  if (!Number.isFinite(days) || days <= 0) return archive
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000
  const next = {
    ...archive,
    conversations: archive.conversations.filter((c) => {
      const t = Date.parse(c.importedAt)
      return Number.isNaN(t) || t >= cutoff
    }),
  }
  if (next.conversations.length !== archive.conversations.length) {
    await saveArchive(next)
  }
  return next
}

export interface LegacySnapshot {
  hasLegacy: boolean
  conversationCount: number
  contactCount: number
}

export async function detectLegacyData(): Promise<LegacySnapshot> {
  if (!chromeStorageAvailable()) return { hasLegacy: false, conversationCount: 0, contactCount: 0 }
  const r = await chrome.storage.local.get([
    STORAGE_KEYS.legacyMigrated,
    'conversationData',
    'allContacts',
    'contactConversations',
    'jsonContent',
  ])
  if (r[STORAGE_KEYS.legacyMigrated]) {
    return { hasLegacy: false, conversationCount: 0, contactCount: 0 }
  }
  const contacts = Array.isArray(r.allContacts) ? r.allContacts.length : 0
  const hasConv = !!r.conversationData || !!r.jsonContent
  const cached = r.contactConversations && typeof r.contactConversations === 'object'
    ? Object.keys(r.contactConversations as object).length
    : 0
  return {
    hasLegacy: hasConv || contacts > 0 || cached > 0,
    conversationCount: (hasConv ? 1 : 0) + cached,
    contactCount: contacts,
  }
}

export async function markLegacyMigrated(): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEYS.legacyMigrated]: true })
}
