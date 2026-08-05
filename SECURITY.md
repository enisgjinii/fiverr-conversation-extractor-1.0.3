# Security Policy

## Threat model

Fiverr Conversation Extractor is a **local-only** Chrome extension. It organizes and exports data the user explicitly imports (paste or file). It does **not** authenticate to Fiverr, scrape Fiverr, or operate a remote backend.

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
3. **Fiverr.com** — **out of scope**. The extension has no host permission and no content script.

### Non-goals / explicitly out of scope

- Reading Fiverr session cookies or tokens
- Authenticated calls to Fiverr APIs
- Bulk inbox crawling, Live Mode, or background sync
- Sending messages or performing account write actions
- Remote telemetry or crash reporting with user content

## Controls

- Minimum permissions: `storage`, `downloads`, `sidePanel`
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
