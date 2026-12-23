// Takes the picture of the Comp Builder's results used in the README.
// Usage: node .github/screenshot.mjs <output.jpg>
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'chrome' })
const page = await browser.newPage({ viewport: { width: 1080, height: 900 }, deviceScaleFactor: 1.5, reducedMotion: 'reduce' })
const errors = []
page.on('pageerror', e => errors.push(e.message))

// The search is random. A fixed seed gives the same boards each time, so the picture only changes when the tool does.
await page.addInitScript(() => {
  let s = 19
  Math.random = () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
})
await page.goto(new URL('../index.html', import.meta.url).href)
await page.click('#go')
await page.waitForFunction(() => document.querySelectorAll('#results button').length >= 12, null, { timeout: 30000 })
await page.evaluate(async () => {
  await document.fonts.ready
  await Promise.all([...document.querySelectorAll('#results img')].map(i => i.decode().catch(() => {})))
})
await page.mouse.move(0, 0)
await page.waitForTimeout(500)

// From the "Comps" heading to the last board, with a little space around it.
const clip = await page.evaluate(() => {
  const a = document.querySelector('.res-head').getBoundingClientRect(), b = document.querySelector('#results').getBoundingClientRect(), gap = 20
  return { x: Math.max(0, a.left - gap), y: a.top + scrollY - gap, width: Math.min(innerWidth, a.width + 2 * gap), height: b.bottom - a.top + 2 * gap }
})
await page.screenshot({ path: process.argv[2], type: 'jpeg', quality: 88, fullPage: true, clip })
await browser.close()
if (errors.length) { console.error('Page errors:', errors); process.exit(1) }
console.log('Saved', process.argv[2], `${Math.round(clip.width)}x${Math.round(clip.height)}`)
