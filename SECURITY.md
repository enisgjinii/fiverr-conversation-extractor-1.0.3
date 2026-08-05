# Security Policy

## Threat model

Fiverr Conversation Extractor is a local-first Chrome extension. It organizes data the user explicitly imports and can capture only the message text currently rendered in an active Fiverr inbox tab. It does **not** authenticate to Fiverr APIs, paginate conversations, crawl the inbox, or operate a remote backend.

### Assets

| Asset | Sensitivity | Handling |
|-------|-------------|----------|
| Imported conversation text | High (personal communications) | `chrome.storage.local` only; plain-text display; export only on user action |
| Contact/usernames | Medium | Sanitized strings in local archive |
| Attachment metadata | Medium | Names/sizes only; no automatic download |
| Optional financial amounts in imported text | High | Local only; optional redaction on export |

### Trust boundaries

1. **User-provided files/paste** — untrusted. Parsed and sanitized before storage/display.
2. **Chrome extension storage** — trusted local store on the user’s device.
3. **Active Fiverr inbox tab** — temporary `activeTab` access only. A user-approved `chrome.scripting.executeScript` call reads visible DOM text without network requests or page modification.

### Non-goals / explicitly out of scope

- Reading Fiverr session cookies or tokens
- Authenticated or undocumented calls to Fiverr APIs
- Bulk inbox crawling, Live Mode, or background sync
- Sending messages or performing account write actions
- Remote telemetry or crash reporting with user content

## Controls

- Minimum permissions for the retained feature set: `storage`, `downloads`, `sidePanel`, `activeTab`, `scripting`
- No `host_permissions` and no persistent content scripts
- Visible capture requires an explicit button click and confirmation
- Strict MV3 CSP: `script-src 'self'; object-src 'self'`
- No `eval` / `new Function` / remote scripts
- Messages rendered via React text nodes (`textContent` semantics), not `innerHTML`
- Filenames sanitized against path traversal
- Affirmative first-run consent before processing personal data
- Local wipe controls in Privacy & Data

## Reporting a vulnerability

Please open a private security advisory or email the repository owner via GitHub. Do not include real client conversation content in reports—use synthetic samples.

## Disclaimer

This document describes technical controls. It is **not legal advice**. Platform ToS compliance remains the publisher’s responsibility.
