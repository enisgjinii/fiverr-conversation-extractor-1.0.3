# Chrome Web Store — Listing Copy & Checklist

Use this file while filling out the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole).

## Upload package

| Asset | Path |
|-------|------|
| Extension ZIP | `store/fiverr-conversation-extractor-2.0.0.zip` |
| Store icon (128×128) | `store/icon-128.png` |
| Screenshot 1 | `store/screenshots/screenshot-1-sidepanel.png` (1280×800) — side panel UI |
| Screenshot 2 | `store/screenshots/screenshot-2-dashboard.png` (1280×800) — full dashboard |
| Small promo tile | `store/promo-small-440x280.png` |
| Privacy policy (host this) | `docs/privacy-policy.html` |

Rebuild package anytime with:

```bash
./build.sh
```

Recapture live screenshots in Brave (loads `dist/`):

```bash
npm install
npm run capture:screenshots
```

Chrome DevTools MCP is configured in [`.cursor/mcp.json`](../.cursor/mcp.json) (Brave + extension load). Restart Cursor / enable the MCP server to control Brave from the agent.

## Store listing fields

### Name
```
Fiverr Conversation Extractor
```

### Summary (max 132 characters)
```
Extract and back up Fiverr inbox chats, orders, and earnings locally — side panel + dashboard, Markdown & JSON export.
```

### Detailed description
```
Fiverr Conversation Extractor helps freelancers back up and organize their Fiverr workspace data locally in Chrome.

WHAT IT DOES
• Extract full inbox conversations (including replies and attachment downloads)
• Fetch contacts, orders, earnings, reviews, and notifications from your Fiverr session
• Export conversations as clean Markdown and JSON
• Work from a Chrome side panel next to Fiverr, or open the full dashboard
• Keep backups organized by contact username in your Downloads folder

WHY USE IT
• Secure local backup of important client conversations
• Faster documentation for projects, disputes, and portfolio work
• No need to copy-paste chats by hand

HOW TO USE
1. Sign in to Fiverr in Chrome
2. Open your inbox (or any Fiverr page)
3. Click the extension icon to open the side panel
4. Fetch contacts or extract the open conversation
5. Download Markdown/JSON or open the dashboard for a fuller workspace view

PRIVACY
All extracted data stays on your device (Chrome local storage and Downloads). The extension does not sell your data or upload conversations to our servers. See the Privacy Policy linked on this listing.

Note: This is an independent tool and is not affiliated with or endorsed by Fiverr International Ltd.
```

### Category
Productivity (or Tools)

### Language
English

## Single purpose

```
Help freelancers extract, back up, and export their own Fiverr conversations and related account data locally in Chrome.
```

## Permission justifications

Paste these into the dashboard permission justification fields as prompted.

### activeTab
```
Used when the user opens the extension so we can identify the active Fiverr tab and start extraction for the page they are viewing.
```

### storage
```
Stores extracted conversations, contacts, orders/earnings data, and user preferences locally in Chrome so the user can review and export without re-fetching every time.
```

### scripting
```
Injects the content script on Fiverr pages to read inbox/DOM content the user explicitly requests to extract.
```

### downloads
```
Saves Markdown/JSON conversation exports and attachment files to the user’s Downloads folder when they click download.
```

### tabs
```
Finds open Fiverr tabs so extraction requests from the side panel/dashboard can be forwarded to the correct page, and opens dashboard/conversation views when requested.
```

### sidePanel
```
Provides the primary extension UI beside the browser so users can extract and manage data without leaving Fiverr.
```

### Host permission: https://www.fiverr.com/*
```
Required to run on Fiverr pages, read the user’s own inbox/orders/earnings UI content, and extract data the user chooses to back up. No other sites are accessed.
```

### Remote code
```
This extension does not use remote code. All JavaScript and CSS ship inside the extension package. There is no remotely hosted script, no eval of remote payloads, and no remote configuration that changes extension behavior. Any network requests are only to https://www.fiverr.com when the user triggers extraction on a page they already have open.
```

## Privacy practices (dashboard checklist)

Typical answers for this extension:

| Question | Suggested answer |
|----------|------------------|
| Does the extension collect user data? | Yes — from the user’s own Fiverr pages, only when they use extraction features |
| Personally identifiable information? | Yes (usernames, message content, emails if present on page) — stored locally |
| Health / financial / auth data? | Financial/order amounts may appear in earnings/orders extracts; stored locally only |
| Used for anything other than the extension’s single purpose? | No |
| Sold to third parties? | No |
| Used for creditworthiness / lending? | No |
| Transferred to third parties for purposes unrelated to the single purpose? | No |
| Remote code / remote config that changes behavior? | No |
| Privacy policy URL | Public HTTPS URL where you host `docs/privacy-policy.html` |

## Host the privacy policy (required before submit)

Chrome needs a **public HTTPS URL**. Quick options:

1. **GitHub Pages** — push `docs/privacy-policy.html` and enable Pages; URL like `https://YOUR_USER.github.io/REPO/privacy-policy.html` (or `/docs/privacy-policy.html` depending on setup).
2. **Raw via your site** — upload the file to any static host you control.

Then paste that URL into the Dashboard → Privacy tab → Privacy Policy field.

## Submit checklist

- [ ] Run `./build.sh` successfully
- [ ] Upload `store/fiverr-conversation-extractor-2.0.0.zip` (manifest at ZIP root)
- [ ] Upload store icon `store/icon-128.png`
- [ ] Upload at least one 1280×800 screenshot
- [ ] Paste name, summary, detailed description
- [ ] Paste single purpose + permission justifications
- [ ] Host privacy policy and paste the public URL
- [ ] Complete privacy practices questionnaire
- [ ] Choose visibility (Public / Unlisted / Private)
- [ ] Submit for review

## Local test before upload

1. Open `chrome://extensions/`
2. Enable Developer mode
3. Load unpacked → select the `dist/` folder
4. Open https://www.fiverr.com/inbox and confirm the side panel opens and extraction still works
