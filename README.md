# Fiverr Conversation Extractor

Privacy-first **local workspace** for organizing and exporting Fiverr-related conversation data that **you explicitly import**.

Independent tool. **Not affiliated with or endorsed by Fiverr International Ltd.**

## What it does

- Import conversations via paste or JSON / Markdown / text files
- Browse a local archive on your device
- Export Markdown or JSON (optional on-device redaction)
- Privacy & Data controls (retention, selective delete, wipe all)

## What it does **not** do

- Scrape or crawl your Fiverr inbox
- “Fetch all” contacts / conversations / earnings
- Live Mode or background synchronization
- Automated messaging or account write actions
- Remote analytics / telemetry backend
- Read cookies or store Fiverr authentication tokens

## Permissions (Manifest V3)

| Permission | Why |
|------------|-----|
| `storage` | Local archive + consent + settings |
| `downloads` | User-initiated exports |
| `sidePanel` | Main UI |

No `host_permissions` for fiverr.com. No content scripts.

## Install (developer)

```bash
./build.sh
```

Then Chrome → `chrome://extensions` → Load unpacked → select `dist/`.

Store package: `store/fiverr-conversation-extractor-2.1.0.zip`

## Privacy

- Affirmative first-run consent
- Import disclosure before processing personal communications
- Data stays in `chrome.storage.local` unless you export it

Public privacy policy: https://enisgjinii.github.io/fiverr-conversation-extractor-privacy/

## Safety docs

- [SECURITY.md](SECURITY.md)
- [docs/PLATFORM_SAFETY.md](docs/PLATFORM_SAFETY.md)
- [docs/CHROME_WEB_STORE_DISCLOSURE.md](docs/CHROME_WEB_STORE_DISCLOSURE.md)
- [docs/RELEASE_CHECKLIST.md](docs/RELEASE_CHECKLIST.md)

## Version

**2.1.0** — local-import architecture (major safety redesign).

## License

MIT
