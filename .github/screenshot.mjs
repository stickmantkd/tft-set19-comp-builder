// Takes the README picture: the Comp Builder's filters, with an example set, and the first boards they produce.
// Usage: node .github/screenshot.mjs <output.jpg>
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'chrome', args: ['--disable-gpu', '--num-raster-threads=1'] })
const page = await browser.newPage({ viewport: { width: 1800, height: 1300 }, reducedMotion: 'reduce' })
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

// The example: a Hyperpop and a Bodyguard emblem, plus one spare Spatula.
for (const name of ['Hyperpop', 'Bodyguard']) await page.click(`.eb[data-tip^="${name} Emblem"]`)
await page.getByRole('button', { name: 'Add a Spatula' }).click()
await page.click('#go')
await page.waitForFunction(() => document.querySelectorAll('#results button').length >= 12, null, { timeout: 30000 })
await page.evaluate(() => document.fonts.ready.then(() => {}))
await page.waitForFunction(() => [...document.querySelectorAll('.rail img, #results img')].every(i => i.complete))
await page.mouse.move(0, 0)
await page.addStyleTag({ content: '*, *::before, *::after { animation: none !important; transition: none !important }' })
await page.evaluate(() => { document.activeElement?.blur(); scrollTo({ top: 0, behavior: 'instant' }) })
await page.waitForTimeout(500)

// From the top of the page to just below the third board.
const clip = await page.evaluate(() => {
  const copy = [...document.querySelectorAll('#results button')].filter(b => b.textContent.trim() === 'Copy text')
  let row = copy[2]
  while (row.parentElement.querySelectorAll('button').length < 4) row = row.parentElement
  return { x: 0, y: 0, width: document.documentElement.clientWidth, height: Math.round(row.getBoundingClientRect().bottom + scrollY + 5) }
})
await page.screenshot({ path: process.argv[2], type: 'jpeg', quality: 88, fullPage: true, clip })
await browser.close()
if (errors.length) { console.error('Page errors:', errors); process.exit(1) }
console.log('Saved', process.argv[2], `${Math.round(clip.width)}x${Math.round(clip.height)}`)
