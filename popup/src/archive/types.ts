/** Local archive schema — no authenticated Fiverr API access. */

export const CONSENT_VERSION = 1
export const STORAGE_KEYS = {
  archive: 'localArchive',
  consent: 'userConsent',
  settings: 'privacySettings',
  legacyMigrated: 'legacyMigrationDone',
} as const

export interface ArchiveAttachmentMeta {
  id: string
  name: string
  sizeLabel?: string
  /** Metadata only — never auto-downloaded. No remote fetch by the extension. */
  sourceUrlHint?: string
}

export interface ArchiveMessage {
  id: string
  sender: string
  text: string
  timestamp?: string
  attachments?: ArchiveAttachmentMeta[]
}

export interface ArchiveConversation {
  id: string
  contactUsername: string
  title?: string
  importedAt: string
  source: 'paste' | 'json' | 'markdown' | 'text' | 'legacy' | 'visible-fiverr'
  messages: ArchiveMessage[]
}

export interface LocalArchive {
  version: 1
  conversations: ArchiveConversation[]
  updatedAt: string
}

export interface UserConsent {
  version: number
  acceptedAt: string
}

export type RetentionPolicy = 'never' | '7' | '30' | '90'

export interface PrivacySettings {
  retention: RetentionPolicy
  darkMode: boolean
}

export interface RedactionOptions {
  emails: boolean
  phones: boolean
  urls: boolean
  amounts: boolean
}

export const DEFAULT_PRIVACY_SETTINGS: PrivacySettings = {
  retention: 'never',
  darkMode: true,
}

export const EMPTY_ARCHIVE: LocalArchive = {
  version: 1,
  conversations: [],
  updatedAt: new Date(0).toISOString(),
}
