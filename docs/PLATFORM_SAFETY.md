# Platform Safety

Technical review notes for maintainers. **Not legal advice.**

## Architecture (mandatory)

```
USER-PROVIDED DATA
        ↓
LOCAL IMPORT / PARSER (+ sanitize)
        ↓
chrome.storage.local
        ↓
LOCAL DASHBOARD
        ↓
LOCAL EXPORT (optional redaction)
```

There is **no** Fiverr session crawler path.

An additional narrowly scoped path is allowed:

```
EXPLICIT USER CLICK + CONFIRMATION
        ↓
TEMPORARY activeTab ACCESS
        ↓
READ CURRENTLY VISIBLE INBOX DOM TEXT
        ↓
SANITIZE + LOCAL ARCHIVE
```

This path must never fetch, scroll, paginate, navigate, poll, click page controls, or submit anything.

## Forbidden features (do not reintroduce)

| Feature | Why forbidden |
|---------|----------------|
| `FETCH_ALL_CONTACTS` / inbox pagination | Bulk authenticated retrieval |
| `FETCH_ALL_DATA` | Systematic account harvest |
| Live Mode / `setInterval` Fiverr polling | Background monitoring |
| Auto-inject content scripts on Fiverr load | Non-consensual collection trigger |
| `credentials: 'include'` to Fiverr | Session piggybacking |
| Financial-dashboard API pagination | Sensitive systematic fetch |
| Notification scraping | Duplicate monitoring |
| Automated messaging / form submit | Write actions |
| Stealth / anti-detection / CAPTCHA bypass | Policy evasion |
| `chrome.cookies` / token storage | Credential risk |
| Remote analytics with user content | Exfiltration |

## Required product behavior

- Every processing of personal communications requires an explicit user gesture + disclosure dialog.
- Visible-page capture may read only message rows already rendered in the active inbox conversation.
- Opening Fiverr, the extension, or the dashboard must **not** start extraction.
- Prefer removing a feature over throttling an unsafe one.
- Single purpose: *Locally organize and export Fiverr-related data that the user explicitly provides.*

## Guardrails

- `scripts/safety-audit.mjs` fails the build/CI check if prohibited patterns reappear in `dist/` or core sources.
- Manifest must not declare `host_permissions` for fiverr.com unless a future design is re-reviewed end-to-end (default: never).

## Official policy sources to re-check before release

- Chrome Web Store Developer Program Policies
- Chrome Web Store User Data Privacy policies
- Current Fiverr Terms of Service / Community Standards

Re-read the official documents—do not rely on blog summaries.
