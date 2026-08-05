#!/usr/bin/env node
/**
 * Fails if prohibited scraping / network patterns reappear in production sources or dist/.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

const FORBIDDEN = [
  { re: /\/inbox\/contacts/i, label: 'inbox contacts API path' },
  { re: /financial-dashboard/i, label: 'financial-dashboard API' },
  { re: /credentials\s*:\s*['"]include['"]/i, label: 'credentials:include' },
  { re: /FETCH_ALL_DATA/, label: 'FETCH_ALL_DATA' },
  { re: /FETCH_ALL_CONTACTS/, label: 'FETCH_ALL_CONTACTS' },
  { re: /FETCH_EARNINGS/, label: 'FETCH_EARNINGS' },
  { re: /FETCH_ORDERS/, label: 'FETCH_ORDERS' },
  { re: /FETCH_NOTIFICATIONS/, label: 'FETCH_NOTIFICATIONS' },
  { re: /EXTRACT_CONVERSATION/, label: 'EXTRACT_CONVERSATION' },
  { re: /chrome\.cookies/i, label: 'chrome.cookies' },
  { re: /host_permissions/i, label: 'host_permissions in manifest (check context)' },
]

const SCAN_DIRS = [
  path.join(root, 'dist'),
  path.join(root, 'background.js'),
  path.join(root, 'manifest.json'),
  path.join(root, 'popup', 'src', 'archive'),
  path.join(root, 'popup', 'src', 'LocalWorkspace.tsx'),
  path.join(root, 'popup', 'src', 'sidepanel.tsx'),
  path.join(root, 'popup', 'src', 'dashboard.tsx'),
]

function walk(p, out = []) {
  if (!fs.existsSync(p)) return out
  const st = fs.statSync(p)
  if (st.isFile()) {
    if (/\.(js|json|html|ts|tsx|mjs|css)$/.test(p)) out.push(p)
    return out
  }
  for (const name of fs.readdirSync(p)) {
    if (name === 'node_modules' || name === 'sprint') continue
    walk(path.join(p, name), out)
  }
  return out
}

const files = SCAN_DIRS.flatMap((d) => walk(d))
let failures = []

for (const file of files) {
  const text = fs.readFileSync(file, 'utf8')
  // host_permissions only forbidden in packaged manifest
  for (const rule of FORBIDDEN) {
    if (rule.label.includes('host_permissions') && !file.endsWith('manifest.json') && !file.includes(`${path.sep}dist${path.sep}`)) {
      continue
    }
    if (rule.label.includes('host_permissions') && file.endsWith('manifest.json')) {
      try {
        const m = JSON.parse(text)
        if (m.host_permissions?.length) {
          failures.push(`${file}: host_permissions present`)
        }
      } catch {
        /* ignore */
      }
      continue
    }
    if (rule.re.test(text)) {
      failures.push(`${file}: ${rule.label}`)
    }
  }
}

// Hard requirements
if (fs.existsSync(path.join(root, 'dist', 'content.js'))) {
  failures.push('dist/content.js must not exist')
}
if (fs.existsSync(path.join(root, 'content.js'))) {
  failures.push('root content.js must not exist')
}

const distManifest = path.join(root, 'dist', 'manifest.json')
if (fs.existsSync(distManifest)) {
  const m = JSON.parse(fs.readFileSync(distManifest, 'utf8'))
  const allowed = new Set(['storage', 'downloads', 'sidePanel'])
  for (const p of m.permissions || []) {
    if (!allowed.has(p)) failures.push(`dist/manifest permission not allowed: ${p}`)
  }
  if (m.content_scripts?.length) failures.push('dist/manifest has content_scripts')
  if (m.version !== '2.1.0') failures.push(`dist/manifest version expected 2.1.0 got ${m.version}`)
}

if (failures.length) {
  console.error('SAFETY AUDIT FAILED:')
  for (const f of failures) console.error(' -', f)
  process.exit(1)
}

console.log(`Safety audit passed (${files.length} files scanned).`)
