#!/bin/bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
VERSION="2.0.0"
cd "$ROOT"

echo "Building Fiverr Conversation Extractor v${VERSION}..."
cd popup

echo "Building sidepanel..."
npm run build

echo "Building dashboard..."
BUILD_TARGET=dashboard npm run build

cd "$ROOT"
rm -rf dist
mkdir -p dist/icons store/screenshots

cp background.js content.js dist/
cp popup/dist/sidepanel.js dist/
cp popup/dist/dashboard.js dist/
cp popup/dist/style.css dist/sidepanel.css
cp popup/dist/style.css dist/dashboard.css

cp images/icons/icon16.png images/icons/icon48.png images/icons/icon128.png dist/icons/
cp images/icons/icon128.png store/icon-128.png

cat > dist/manifest.json << 'EOF'
{
  "manifest_version": 3,
  "name": "Fiverr Conversation Extractor",
  "version": "2.0.0",
  "description": "Extract conversations, orders, and earnings from Fiverr — local backup & dashboard.",
  "permissions": ["activeTab", "storage", "scripting", "downloads", "tabs", "sidePanel"],
  "host_permissions": ["https://www.fiverr.com/*"],
  "icons": {
    "16": "icons/icon16.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png"
  },
  "side_panel": { "default_path": "sidepanel.html" },
  "background": { "service_worker": "background.js" },
  "content_scripts": [{ "matches": ["https://www.fiverr.com/*"], "js": ["content.js"] }],
  "action": {
    "default_title": "Open Fiverr Extractor",
    "default_icon": {
      "16": "icons/icon16.png",
      "48": "icons/icon48.png",
      "128": "icons/icon128.png"
    }
  },
  "web_accessible_resources": [{
    "resources": ["dashboard.html", "dashboard.js", "dashboard.css"],
    "matches": ["https://www.fiverr.com/*"]
  }]
}
EOF

cat > dist/sidepanel.html << 'EOF'
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Fiverr Extractor</title>
    <link rel="stylesheet" href="sidepanel.css">
  </head>
  <body>
    <div id="root"></div>
    <script src="sidepanel.js"></script>
  </body>
</html>
EOF

cat > dist/dashboard.html << 'EOF'
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Fiverr Dashboard</title>
    <link rel="stylesheet" href="dashboard.css">
  </head>
  <body>
    <div id="root"></div>
    <script src="dashboard.js"></script>
  </body>
</html>
EOF

ZIP_NAME="fiverr-conversation-extractor-${VERSION}.zip"
rm -f "store/${ZIP_NAME}"
(
  cd dist
  zip -r -q "../store/${ZIP_NAME}" . -x "*.DS_Store" -x "**/.DS_Store"
)

echo ""
echo "Done!"
echo "  Unpackaged: dist/  (load in chrome://extensions/)"
echo "  Store ZIP:  store/${ZIP_NAME}"
echo "  Store icon: store/icon-128.png"
echo "  Screenshots: store/screenshots/"
