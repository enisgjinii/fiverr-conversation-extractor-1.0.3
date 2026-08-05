# Chrome Web Store Disclosure Guide (v2.1.0)

Use with the Privacy practices tab. Answers must match the **local-import** build.

## Single purpose

```
Locally organize and export Fiverr-related conversation data that the user explicitly imports (paste or file). No Fiverr inbox scraping or background sync.
```

## Remote code?

Select: **No, I am not using remote code.**

## Permission justifications

### storage
```
Stores the user’s locally imported conversation archive, consent record, and privacy settings in chrome.storage.local on this device only.
```

### downloads
```
Saves Markdown/JSON exports the user explicitly requests to their Downloads folder. No automatic downloads.
```

### sidePanel
```
Provides the primary local-archive UI beside the browser window.
```

## Host permissions

**None.** Do not declare `https://www.fiverr.com/*`.

## Data types (check if handled)

| Category | Disclose? | Notes |
|----------|-----------|-------|
| Personally identifiable information | **Yes** | Usernames / emails may appear in imported text |
| Health information | No | |
| Financial and payment information | **Yes (if user imports it)** | Optional; only if present in imported content; local only |
| Authentication information | **No** | Extension does not collect Fiverr passwords/tokens |
| Personal communications | **Yes** | Imported conversation content |
| Location | No | |
| Web history | No | |
| User activity (keystrokes, etc.) | No | |
| Website content | **Yes (limited)** | Only content the user pastes/imports—not live page scraping |

## Certifications

Check all three: no sale/transfer beyond approved cases; no unrelated use; no creditworthiness use.

## Privacy policy URL

```
https://enisgjinii.github.io/fiverr-conversation-extractor-privacy/
```

## Store listing copy (short)

**Summary**
```
Privacy-first local archive for Fiverr-related conversations you import yourself. Organize and export on-device—no inbox scraping.
```

**Avoid in listing/screenshots**
- Fetch All, Live Mode, Sync All, automatic extraction, earnings API fetch
