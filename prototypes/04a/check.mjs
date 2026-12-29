import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { stills } from './film.mjs'

const origin = 'http://127.0.0.1:4174'
const output = new URL('../../.output/public/', import.meta.url)
const captures = new URL('./screens/', import.meta.url)

async function isolation() {
  const files = await readdir(output, { recursive: true })
  assert(files.includes('release-manifest.json'), 'Run ordinary generate and release:artifact first')
  const sources = ['film.mjs', 'player.mjs', 'style.css', 'index.html']
  const prototype = await Promise.all(sources.map(name => readFile(new URL(name, import.meta.url))))
  const artwork = await readFile(new URL('../../app/assets/shorts/conversation.webp', import.meta.url))
  for (const file of files.filter(name => /\.(html|js|css|json|webp|png|mjs)$/i.test(name))) {
    const bytes = await readFile(new URL(file.replaceAll('\\', '/'), output))
    assert(!prototype.some(source => source.equals(bytes)) && !artwork.equals(bytes), file)
    assert(!/4174\/|prototypes\/04a|golden thread|رشتهٔ طلایی|shorts\/conversation|cafe\.webp/i.test(bytes.toString()), file)
  }
  console.log('Ordinary artifact isolation passed')
}

async function checkPage(page, locale, width) {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(`${origin}/?lang=${locale}`)
  await expect(page.locator('#play')).toBeEnabled()
  await page.evaluate(() => document.fonts.ready)
  await expect(page.locator('html')).toHaveAttribute('dir', locale === 'fa' ? 'rtl' : 'ltr')
  await expect(page.locator('#action')).toBeHidden()
  await expect(page.locator('#story li')).toHaveCount(5)
  await expect(page.locator('#draft')).not.toBeEmpty()
  await expect(page.locator('#note')).not.toBeEmpty()
  await expect(page.locator('#disclaimer')).not.toBeEmpty()
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  assert.deepEqual((await new AxeBuilder({ page }).analyze()).violations, [])
  const seek = page.locator('#seek')
  const capture = async (name) => {
    if (process.argv.includes('--capture')) {
      const file = new URL(name + '.png', captures)
      await page.screenshot({ path: fileURLToPath(file), fullPage: true })
    }
  }
  for (const [index, time] of stills.entries()) {
    await seek.fill(String(time))
    if (locale === 'fa' && width === 390 && index === 1) await capture('fa-mobile')
    if (locale === 'en' && width === 1440 && index === 2) await capture('en-desktop')
    if (locale === 'en' && width === 1440 && process.argv.includes('--capture')) {
      const file = new URL(`scene-${index + 1}.png`, captures)
      await page.locator('canvas').screenshot({ path: fileURLToPath(file) })
    }
  }
  await seek.fill('16')
  await expect(page.locator('#action')).toBeVisible()
  if (locale === 'fa' && width === 390) await capture('fa-end')
  assert.deepEqual((await new AxeBuilder({ page }).analyze()).violations, [])
  assert.deepEqual(errors, [])
  console.log(locale, width, 'layout, scene seeking and axe passed')
}

async function playback(page) {
  await page.goto(origin)
  const play = page.locator('#play')
  const seek = page.locator('#seek')
  await expect(play).toBeEnabled()
  await page.keyboard.press('Tab')
  await expect(page.locator('#language')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(play).toBeFocused()
  await page.keyboard.press('Space')
  await expect.poll(async () => Number(await seek.inputValue())).toBeGreaterThan(0)
  await page.keyboard.press('Space')
  const paused = await seek.inputValue()
  await page.waitForTimeout(300)
  assert.equal(await seek.inputValue(), paused)
  await page.locator('#language').click()
  assert.equal(await seek.inputValue(), paused)
  await expect(play).toHaveText('Play')
  await play.click()
  await expect(page.locator('#action')).toBeVisible({ timeout: 20000 })
  await expect(play).toHaveText('Play')
  await page.locator('#replay').click()
  await expect(play).toHaveText('Pause')
  await expect(page.locator('#action')).toBeHidden()
  const pixels = () => page.locator('canvas').evaluate(canvas => canvas.toDataURL())
  await seek.fill('7.5')
  const still = await pixels()
  await seek.fill('7')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(async () => (await pixels()) === still).toBe(true)
  await play.click()
  await expect.poll(async () => Number(await seek.inputValue())).toBeGreaterThan(7.2)
  assert.equal(await pixels(), still)
  await expect.poll(async () => (await pixels()) !== still).toBe(true)
  await play.click()
  console.log('Keyboard, pause, language, real-time completion, replay and reduced motion passed')
}

if (process.argv.includes('--isolation')) await isolation()
else {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const context = await browser.newContext()
    const page = await context.newPage()
    for (const locale of ['fa', 'en']) {
      for (const width of [360, 390, 900, 1440]) {
        await page.setViewportSize({ width, height: 900 })
        await checkPage(page, locale, width)
      }
      await page.locator('#action').click()
      await expect(page).toHaveURL(`http://127.0.0.1:3000/${locale}/shorts/conversation`)
      await expect(page.locator('.app-shell')).toHaveAttribute('data-hydrated', 'true', { timeout: 30000 })
      const primary = page.locator('main.conversation .primary')
      await primary.click()
      await primary.click()
      await expect(page.locator('main.conversation .explore')).toHaveAttribute('href', `/${locale}/map/REG2`)
      console.log(locale, 'CTA and REG2 passed')
    }
    await playback(page)
    await page.route('**/cafe.webp', route => route.abort())
    await page.goto(origin)
    await expect(page.locator('#error')).toBeVisible()
    await expect(page.locator('#story')).toBeVisible()
    await expect(page.locator('#disclaimer')).not.toBeEmpty()
    await page.locator('#language').click()
    await expect(page.locator('#error')).toContainText('image')
    console.log('Image failure preserves accessible content and language switching')
  }
  finally {
    await browser.close()
  }
}
