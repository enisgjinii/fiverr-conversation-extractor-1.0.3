# Chrome Web Store — Listing Copy (v2.2.0)

| Asset | Path |
|-------|------|
| Extension ZIP | `store/fiverr-conversation-extractor-2.2.0.zip` |
| Store icon | `store/icon-128.png` |
| Privacy policy URL | https://enisgjinii.github.io/fiverr-conversation-extractor-privacy/ |
| Disclosure answers | [CHROME_WEB_STORE_DISCLOSURE.md](CHROME_WEB_STORE_DISCLOSURE.md) |

## Screenshots

Do **not** upload screenshots showing Fetch All, Live Mode, or Sync All.

Ready:
1. `store/screenshots/screenshot-1-sidepanel.png` — consent / first run
2. `store/screenshots/screenshot-2-import.png` — visible capture + file/paste import
3. `store/screenshots/screenshot-3-local-archive.png` — local archive

Optional additions: Export redaction and Privacy & Data settings.

Recapture:

```bash
./build.sh
npm run capture:screenshots
```

## Summary (≤132 chars)

```
Privacy-first local archive for imported or currently visible Fiverr conversations. No API crawling, background sync, or messaging.
```

## Detailed description

```
Fiverr Conversation Extractor is a privacy-first local workspace for freelancers.

WHAT IT DOES
• Capture only message text currently visible in one active Fiverr inbox conversation
• Import conversations you already have (paste or JSON/Markdown/text files)
• Organize a local archive on your device
• Export Markdown or JSON with optional on-device redaction
• Manage retention and delete local data anytime

WHAT IT DOES NOT DO
• Bulk-scrape or crawl your Fiverr inbox
• Fetch hidden or unloaded messages, paginate conversations, or call Fiverr APIs
• Run Live Mode or background sync
• Fetch earnings/orders/notifications from Fiverr APIs
• Send messages or perform account actions
• Upload your data to our servers

HOW TO USE
1. Install the extension and accept the first-run disclosure
2. Open one Fiverr inbox conversation and the side panel
3. Capture currently visible text, or import pasted text/a file you select
4. Browse your local archive and export when needed

PRIVACY
All imported data stays in Chrome local storage on your device unless you explicitly export it.
Privacy policy: https://enisgjinii.github.io/fiverr-conversation-extractor-privacy/

Independent tool. Not affiliated with or endorsed by Fiverr International Ltd.
```

## Category / Language

Productivity · English
