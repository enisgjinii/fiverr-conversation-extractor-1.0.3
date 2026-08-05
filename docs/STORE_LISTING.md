# Chrome Web Store — Listing Copy (v2.1.0 local-import)

| Asset | Path |
|-------|------|
| Extension ZIP | `store/fiverr-conversation-extractor-2.1.0.zip` |
| Store icon | `store/icon-128.png` |
| Privacy policy URL | https://enisgjinii.github.io/fiverr-conversation-extractor-privacy/ |
| Disclosure answers | [CHROME_WEB_STORE_DISCLOSURE.md](CHROME_WEB_STORE_DISCLOSURE.md) |

## Screenshots to recreate (old ones are obsolete)

Do **not** upload screenshots showing Fetch All, Live Mode, or Sync All.

Needed:
1. Consent / first-run disclosure
2. Import conversation (paste + file)
3. Local archive viewer
4. Export with redaction options
5. Privacy & Data settings

Recapture after loading `dist/` in Chrome:

```bash
./build.sh
# Load dist/ unpacked, then capture UI at 1280x800
```

## Summary (≤132 chars)

```
Privacy-first local archive for Fiverr-related conversations you import yourself. Organize and export on-device—no inbox scraping.
```

## Detailed description

```
Fiverr Conversation Extractor is a privacy-first local workspace for freelancers.

WHAT IT DOES
• Import conversations you already have (paste or JSON/Markdown/text files)
• Organize a local archive on your device
• Export Markdown or JSON with optional on-device redaction
• Manage retention and delete local data anytime

WHAT IT DOES NOT DO
• Scrape or crawl your Fiverr inbox
• Run Live Mode or background sync
• Fetch earnings/orders/notifications from Fiverr APIs
• Send messages or perform account actions
• Upload your data to our servers

HOW TO USE
1. Install the extension and accept the first-run disclosure
2. Open the side panel
3. Import pasted text or a file you select
4. Browse your local archive and export when needed

PRIVACY
All imported data stays in Chrome local storage on your device unless you explicitly export it.
Privacy policy: https://enisgjinii.github.io/fiverr-conversation-extractor-privacy/

Independent tool. Not affiliated with or endorsed by Fiverr International Ltd.
```

## Category / Language

Productivity · English
