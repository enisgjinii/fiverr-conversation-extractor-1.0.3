# Fiverr Conversation Extractor

Privacy-first local workspace for capturing the currently visible Fiverr conversation or organizing data that **you explicitly import**.

Independent tool. **Not affiliated with or endorsed by Fiverr International Ltd.**

## What it does

- Import conversations via paste or JSON / Markdown / text files
- Capture only message text currently rendered in the active Fiverr inbox tab
- Browse a local archive on your device
- Export Markdown or JSON (optional on-device redaction)
- Privacy & Data controls (retention, selective delete, wipe all)

## What it does **not** do

- Crawl, paginate, or bulk-scrape your Fiverr inbox
- Call Fiverr APIs or reuse your authenticated session for hidden requests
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
| `activeTab` | Temporary access after you invoke the extension |
| `scripting` | Read visible DOM text after you click Capture |

No `host_permissions` for fiverr.com. No persistent content scripts. The capture script runs only after an explicit click, reads visible DOM, and makes no network requests.

## Install (developer)

```bash
./build.sh
```

Then Chrome → `chrome://extensions` → Load unpacked → select `dist/`.

Store package: `store/fiverr-conversation-extractor-2.2.0.zip`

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

**2.2.0** — local import plus explicit, visible-page-only Fiverr conversation capture.

## License

MIT

---

## Author & maintainer

**Enis Gjini** — Full-Stack Engineer & founder of [ANEN Builds](https://anenbuilds.com)  
Kosovo · Available worldwide

I build software for products that don't fit into templates — real-time 3D configurators, custom commerce platforms, business software and AI-powered tools — from the first interface to the infrastructure behind it.

**Fiverr Conversation Extractor** is part of my project portfolio. See [AUTHOR.md](AUTHOR.md) for my full profile.

[GitHub](https://github.com/enisgjinii) · [Portfolio](https://enis-gjini.framer.website/) · [ANEN Builds](https://anenbuilds.com) · [LinkedIn](https://linkedin.com/in/enisgjinii) · [hello@enis.dev](mailto:hello@enis.dev)
