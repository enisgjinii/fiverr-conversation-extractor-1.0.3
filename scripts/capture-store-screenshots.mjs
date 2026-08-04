/**
 * Capture Chrome Web Store screenshots (1280x800) via Brave + Puppeteer,
 * loading the unpacked extension from ../dist.
 *
 * Usage: node scripts/capture-store-screenshots.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import puppeteer from 'puppeteer-core'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const DIST = path.join(ROOT, 'dist')
const OUT = path.join(ROOT, 'store', 'screenshots')
const BRAVE = '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser'
const VIEWPORT = { width: 1280, height: 800 }

async function wait(ms) {
  await new Promise((r) => setTimeout(r, ms))
}

async function getExtensionId(browser) {
  // Service worker / background target exposes chrome-extension://ID/...
  for (let i = 0; i < 40; i++) {
    const targets = browser.targets()
    for (const t of targets) {
      const url = t.url()
      const m = url.match(/^chrome-extension:\/\/([a-p]{32})\//)
      if (m) return m[1]
    }
    await wait(250)
  }
  throw new Error('Could not find extension ID (is dist/ a valid MV3 extension?)')
}

async function shot(page, file) {
  const dest = path.join(OUT, file)
  await page.setViewport(VIEWPORT)
  await wait(800)
  await page.screenshot({ path: dest, type: 'png', clip: { x: 0, y: 0, width: 1280, height: 800 } })
  console.log('wrote', dest)
}

async function main() {
  if (!fs.existsSync(BRAVE)) throw new Error(`Brave not found at ${BRAVE}`)
  if (!fs.existsSync(path.join(DIST, 'manifest.json'))) {
    throw new Error('dist/manifest.json missing — run ./build.sh first')
  }
  fs.mkdirSync(OUT, { recursive: true })

  const browser = await puppeteer.launch({
    executablePath: BRAVE,
    headless: false,
    defaultViewport: VIEWPORT,
    args: [
      `--disable-extensions-except=${DIST}`,
      `--load-extension=${DIST}`,
      '--no-first-run',
      '--no-default-browser-check',
      `--window-size=${VIEWPORT.width},${VIEWPORT.height + 100}`,
    ],
  })

  try {
    const extId = await getExtensionId(browser)
    console.log('extension id:', extId)

    const side = await browser.newPage()
    await side.setViewport(VIEWPORT)
    await side.goto(`chrome-extension://${extId}/sidepanel.html`, { waitUntil: 'networkidle0', timeout: 30000 })
    await wait(1500)
    await shot(side, 'screenshot-1-sidepanel.png')

    const dash = await browser.newPage()
    await dash.setViewport(VIEWPORT)
    await dash.goto(`chrome-extension://${extId}/dashboard.html`, { waitUntil: 'networkidle0', timeout: 60000 })
    await wait(1000)
    // Bypass local auth screen + seed demo data for a store-ready UI shot
    await dash.evaluate(async () => {
      await chrome.storage.local.set({
        currentUser: { username: 'seller_demo', email: 'seller@example.com', createdAt: Date.now() },
        darkMode: true,
        currentUsername: 'client_alpha',
        allContacts: [
          { username: 'client_alpha', lastMessage: 'Looking forward to the delivery', date: '2026-08-01' },
          { username: 'design_buyer', lastMessage: 'Can we revise the logo?', date: '2026-07-28' },
          { username: 'startup_ceo', lastMessage: 'Invoice received, thanks!', date: '2026-07-20' },
        ],
        conversationData: {
          username: 'client_alpha',
          messages: [
            { sender: 'client_alpha', text: 'Hi! Can we adjust the timeline?', timestamp: '14:32' },
            { sender: 'seller_demo', text: 'Absolutely — I will update milestones today.', timestamp: '14:35' },
          ],
        },
        ordersData: [{ id: 'FO1', title: 'Landing page redesign', status: 'Active', price: '$350' }],
        earningsData: [{ amount: 350, date: '2026-08-01', label: 'August' }],
      })
    })
    await dash.reload({ waitUntil: 'networkidle0' })
    await wait(2500)
    await shot(dash, 'screenshot-2-dashboard.png')

    // Combined: side panel next to a blank branded page is less useful than extension UIs alone.
    // Keep Fiverr capture only if already signed in (skip login wall uploads).
    const fiverr = await browser.newPage()
    await fiverr.setViewport(VIEWPORT)
    try {
      await fiverr.goto('https://www.fiverr.com/inbox', { waitUntil: 'domcontentloaded', timeout: 45000 })
      await wait(2500)
      const isLoginWall = await fiverr.evaluate(() =>
        /sign in to your account/i.test(document.body?.innerText || '')
      )
      if (!isLoginWall) {
        await shot(fiverr, 'screenshot-3-fiverr-context.png')
      } else {
        console.warn('Skipping Fiverr context shot (login wall — sign in to Brave profile for a live inbox capture)')
        const stale = path.join(OUT, 'screenshot-3-fiverr-context.png')
        if (fs.existsSync(stale)) fs.unlinkSync(stale)
      }
    } catch (e) {
      console.warn('Fiverr page screenshot skipped:', e.message)
    }

    console.log('Done. Upload PNGs from store/screenshots/ to the Chrome Web Store.')
  } finally {
    await browser.close()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
