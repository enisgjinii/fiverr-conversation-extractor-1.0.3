#!/bin/bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
VERSION="2.2.0"
cd "$ROOT"

echo "Building Fiverr Conversation Extractor v${VERSION} (local import + visible-page capture)..."
cd popup

echo "Building sidepanel..."
npm run build

echo "Building dashboard..."
BUILD_TARGET=dashboard npm run build

cd "$ROOT"
rm -rf dist
mkdir -p dist/icons store/screenshots

cp background.js dist/
# Intentionally NOT copying content.js — local-import architecture has no content script.

cp popup/dist/sidepanel.js dist/
cp popup/dist/dashboard.js dist/
cp popup/dist/style.css dist/sidepanel.css
cp popup/dist/style.css dist/dashboard.css

cp images/icons/icon16.png images/icons/icon48.png images/icons/icon128.png dist/icons/
cp images/icons/icon128.png store/icon-128.png

cat > dist/manifest.json << EOF
{
  "manifest_version": 3,
  "name": "Fiverr Conversation Extractor",
  "version": "${VERSION}",
  "description": "Locally capture visible Fiverr messages or import files, then organize and export them privately.",
  "permissions": ["storage", "downloads", "sidePanel", "activeTab", "scripting"],
  "icons": {
    "16": "icons/icon16.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png"
  },
  "side_panel": { "default_path": "sidepanel.html" },
  "background": { "service_worker": "background.js" },
  "action": {
    "default_title": "Open local archive",
    "default_icon": {
      "16": "icons/icon16.png",
      "48": "icons/icon48.png",
      "128": "icons/icon128.png"
    }
  },
  "content_security_policy": {
    "extension_pages": "script-src 'self'; object-src 'self';"
  }
}
EOF

cat > dist/sidepanel.html << 'EOF'
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Local Archive</title>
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
    <title>Local Archive Dashboard</title>
    <link rel="stylesheet" href="dashboard.css">
  </head>
  <body>
    <div id="root"></div>
    <script src="dashboard.js"></script>
  </body>
</html>
EOF

ZIP_NAME="fiverr-conversation-extractor-${VERSION}.zip"
rm -f "store/${ZIP_NAME}" "store/fiverr-conversation-extractor-2.0.0.zip" "store/fiverr-conversation-extractor-2.1.0.zip"
(
  cd dist
  zip -r -q "../store/${ZIP_NAME}" . -x "*.DS_Store" -x "**/.DS_Store"
)

echo ""
echo "Done! v${VERSION}"
echo "  Unpackaged: dist/"
echo "  Store ZIP:  store/${ZIP_NAME}"
echo "  Permissions: storage, downloads, sidePanel, activeTab, scripting"
echo "  No host_permissions / content scripts / Fiverr API or network access"
