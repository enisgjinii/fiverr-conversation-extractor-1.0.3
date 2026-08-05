# Chrome Web Store Disclosure Guide (v2.2.0)

Use with the Privacy practices tab. Answers must match the local-import + visible-page-capture build.

## Single purpose

```
Locally organize and export Fiverr-related conversation data the user explicitly imports, including an optional one-click capture of only the currently visible inbox conversation text.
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

### activeTab
```
Provides temporary access to the active tab only after the user invokes the extension. It is used solely for the user-approved “Capture visible conversation” action.
```

### scripting
```
Runs a packaged, local function after the user clicks Capture and confirms the disclosure. It reads only currently rendered message text from an active Fiverr inbox conversation. It does not fetch, scroll, paginate, navigate, monitor, or modify the page.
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
| Website content | **Yes (limited)** | User imports it or explicitly captures currently visible inbox message text |

## Certifications

Check all three: no sale/transfer beyond approved cases; no unrelated use; no creditworthiness use.

## Privacy policy URL

```
https://enisgjinii.github.io/fiverr-conversation-extractor-privacy/
```

## Store listing copy (short)

**Summary**
```
Privacy-first local archive for imported or currently visible Fiverr conversations. No API crawling, background sync, or messaging.
```

**Avoid in listing/screenshots**
- Fetch All, Live Mode, Sync All, automatic extraction, earnings API fetch
- Claims that the extension has no Fiverr page access (visible capture uses temporary `activeTab`)
