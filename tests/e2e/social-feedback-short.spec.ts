import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { adhdStudy, feedbackCopy, generalStudies } from '../../features/shorts/social-feedback'

test.skip(process.env.ADHD_REVIEW_SHORTS !== '1', 'Requires the dedicated review build')

test('a slow second image never pairs the first photo with the new caption', async ({ page }) => {
  const requests: string[] = []
  page.on('request', (request) => {
    if (request.url().endsWith('.webp')) requests.push(request.url())
  })
  await page.goto('/en/shorts/social-feedback')
  await expect(page.locator('.app-shell')).toHaveAttribute('data-hydrated', 'true')
  const image = page.locator('#feedback-scene img.active')
  await image.evaluate(img => (img as HTMLImageElement).decode())
  expect(requests).toHaveLength(1)
  expect(requests[0]).toContain('social-private')
  let release!: () => void
  const pending = new Promise<void>((resolve) => { release = resolve })
  await page.route('**/social-presentation*.webp', async (route) => {
    await pending
    await route.continue()
  })
  try {
    const request = page.waitForRequest('**/social-presentation*.webp')
    await page.getByRole('button', { name: feedbackCopy.en.presentation.label }).click()
    await request
    await expect(page.locator('.context')).toHaveText(feedbackCopy.en.private.context)
    await expect(image).toHaveAttribute('src', /social-private/)
    await expect(page.locator('main details')).toHaveCount(0)
  }
  finally {
    release()
  }
  await expect(image).toHaveAttribute('src', /social-presentation/)
  await expect(image).toHaveCSS('transition-duration', '0s')
  await expect(image).toHaveCSS('opacity', '1')
  await expect(page.locator('.context')).toHaveText(feedbackCopy.en.presentation.context)
  await expect(page.locator('main details')).toHaveCount(3)
  await image.evaluate(img => (img as HTMLImageElement).decode())
  await page.getByRole('button', { name: feedbackCopy.en.private.label }).click()
  await expect(image).toHaveAttribute('src', /social-private/)
  expect(requests).toHaveLength(2)
  const sizes = await page.evaluate(() => performance.getEntriesByType('resource')
    .filter(entry => entry.name.endsWith('.webp'))
    .map(entry => (entry as PerformanceResourceTiming).encodedBodySize))
  expect(sizes).toEqual([157572, 154718])
})

test('the first situation can be retried after a failed image request', async ({ page }) => {
  const firstFrame = '**/social-private*.webp'
  await page.route(firstFrame, route => route.abort())
  await page.goto('/en/shorts/social-feedback')
  await expect(page.locator('.app-shell')).toHaveAttribute('data-hydrated', 'true')
  await expect(page.locator('main [role=alert]')).toHaveText(feedbackCopy.en.failed)
  await page.unroute(firstFrame)
  await page.getByRole('button', { name: feedbackCopy.en.private.label }).click()
  const image = page.locator('#feedback-scene img.active')
  await image.evaluate(img => (img as HTMLImageElement).decode())
  await expect(image).toHaveAttribute('alt', feedbackCopy.en.private.alt)
  await expect(page.locator('main [role=alert], main details')).toHaveCount(0)
})

for (const locale of ['fa', 'en'] as const) {
  const other = locale === 'fa' ? 'en' : 'fa'
  const copy = feedbackCopy[locale]
  const route = `/${locale}/shorts/social-feedback`

  test.describe(`${locale} touch`, () => {
    test.use({ hasTouch: true, viewport: { width: 360, height: 780 } })

    test('direct load, both situations, replay and conversation controls', async ({ page }) => {
      expect((await page.goto(route))?.status()).toBe(200)
      await expect(page.locator('.app-shell')).toHaveAttribute('data-hydrated', 'true')
      await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex, nofollow')
      for (const setting of ['presentation', 'private'] as const) {
        const button = page.getByRole('button', { name: copy[setting].label })
        expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44)
        await button.tap()
        await expect(page.locator('.context')).toHaveText(copy[setting].context)
      }
      await page.getByText(copy.science, { exact: true }).tap()
      await expect(page.locator('main dl')).toBeVisible()
      await page.getByText(copy.brain, { exact: true }).tap()
      await expect(page.getByText(copy.amygdala)).toBeVisible()
      await page.locator('main .actions button').tap()
      await expect(page.locator('main details')).toHaveCount(0)
      await page.goto(`/${locale}`)
      await expect(page.locator('.app-shell')).toHaveAttribute('data-hydrated', 'true')
      await page.locator('.conversation-entry').tap()
      const primary = page.locator('main .primary')
      for (let step = 2; step <= 8; step++) {
        await primary.tap()
        await expect(page.locator('.stage img.active')).toHaveAttribute('src', new RegExp('0' + step + '-'))
      }
      await expect(page.locator('main .explore')).toBeVisible()
      await page.locator('main .compare').tap()
      await expect(page.locator('.stage img.active')).toHaveAttribute('src', /03-listener/)
      await primary.tap()
      await expect(page.locator('.dialogue')).toContainText(locale === 'fa' ? 'تهران' : 'Tehran')
    })
  })

  for (const width of [360, 390, 900, 1440]) {
    test(`${locale} social feedback at ${width}px`, async ({ page }, info) => {
      const errors: string[] = []
      page.on('pageerror', error => errors.push(error.message))
      page.on('request', request => {
        if (request.resourceType() === 'image' && /^https?:/.test(request.url())
          && new URL(request.url()).origin !== new URL(page.url()).origin) errors.push(request.url())
      })
      await page.setViewportSize({ width, height: width < 400 ? 800 : 960 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(`/${locale}`)
      await expect(page.locator('.app-shell')).toHaveAttribute('data-hydrated', 'true')
      await expect(page.locator('.feedback-entry')).toHaveAttribute('href', route)
      await page.locator('.conversation-entry').focus()
      await page.keyboard.press('Tab')
      await expect(page.locator('.feedback-entry')).toBeFocused()
      await expect(page.locator('.feedback-entry')).toHaveCSS('outline-style', 'solid')
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(route)
      const main = page.locator('main.social-feedback')
      const before = main.getByRole('button', { name: copy.private.label })
      const during = main.getByRole('button', { name: copy.presentation.label })
      const caption = main.locator('figcaption')
      const image = main.locator('img.active')
      const capture = async (name: string) => {
        await image.evaluate(img => (img as HTMLImageElement).decode())
        const ratio = await image.evaluate((img) => {
          const { width, height } = img.getBoundingClientRect()
          return width / height / (img.naturalWidth / img.naturalHeight)
        })
        expect(ratio).toBeCloseTo(1, 2)
        await page.evaluate(() => document.fonts.ready)
        await page.evaluate(() => window.scrollTo(0, 0))
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
        await page.screenshot({ path: info.outputPath(name + '.png'), fullPage: true })
      }
      await expect(main.locator('h1')).toHaveText(copy.question)
      await expect(main.locator('h2, details, a')).toHaveCount(0)
      await expect(before).toHaveAttribute('aria-pressed', 'true')
      await expect(main.locator('.progress, .primary, .compare')).toHaveCount(0)
      await expect(before).toHaveAttribute('aria-controls', 'feedback-scene')
      await expect(during).toHaveAttribute('aria-controls', 'feedback-scene')
      await expect(caption).toHaveAttribute('aria-live', 'polite')
      await expect(caption).toHaveAttribute('aria-atomic', 'true')
      await expect(image).toHaveAttribute('alt', copy.private.alt)
      await expect(caption).toContainText(copy.private.context)
      await expect(main.locator('.dialogue')).toHaveText(copy.quote)
      await expect(image).toHaveCSS('transition-duration', '0s')
      await capture('private')
      expect((await new AxeBuilder({ page }).include('main').analyze()).violations).toEqual([])
      await page.locator('#main-content').focus()
      await page.keyboard.press('Tab')
      await expect(before).toBeFocused()
      await page.keyboard.press('Tab')
      await expect(during).toBeFocused()
      await page.keyboard.press('Space')
      await expect(during).toBeFocused()
      await expect(during).toHaveCSS('outline-style', 'solid')
      await expect(during).toHaveAttribute('aria-pressed', 'true')
      await expect(before).toHaveAttribute('aria-pressed', 'false')
      await expect(caption).toContainText(copy.presentation.context)
      await expect(main.locator('.dialogue')).toHaveText(copy.quote)
      await expect(image).toHaveAttribute('alt', copy.presentation.alt)
      await expect(main.locator('img[aria-hidden=true]')).toHaveAttribute('alt', '')
      await expect(main.locator('h2')).toHaveText(copy.why)
      await expect(main.locator('details')).toHaveCount(3)
      await expect(main.locator('details[open]')).toHaveCount(0)
      await capture('presentation')
      await page.keyboard.press('Tab')
      await expect(main.getByText(copy.science, { exact: true })).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(main.locator('dl')).toBeVisible()
      await expect(main.getByText(copy.amygdala)).toBeHidden()
      await page.keyboard.press('Tab')
      await expect(main.getByText(copy.brain, { exact: true })).toBeFocused()
      await page.keyboard.press('Space')
      await expect(main.getByText(copy.amygdala)).toBeVisible()
      await expect(main.getByText(copy.evaluation)).toBeVisible()
      await page.keyboard.press('Tab')
      await expect(main.getByText(copy.sources, { exact: true })).toBeFocused()
      await page.keyboard.press('Enter')
      const sources = main.locator('details a')
      await expect(sources).toHaveCount(6)
      for (const [index, study] of [...generalStudies, adhdStudy].entries()) {
        await page.keyboard.press('Tab')
        await expect(sources.nth(index)).toBeFocused()
        await expect(sources.nth(index)).toHaveCSS('outline-style', 'solid')
        await expect(sources.nth(index)).toContainText(study[locale])
      }
      await capture('explanation')
      expect((await new AxeBuilder({ page }).include('main').analyze()).violations).toEqual([])
      await page.locator('.app-shell__locale-link').click()
      await expect(page).toHaveURL(`/${other}/shorts/social-feedback`)
      await expect(page.locator('html')).toHaveAttribute('dir', other === 'fa' ? 'rtl' : 'ltr')
      await expect(caption).toContainText(feedbackCopy[other].presentation.context)
      await expect(main.locator('dl')).toBeVisible()
      await expect(main.locator('details[open]')).toHaveCount(3)
      await expect(main.getByText(feedbackCopy[other].evaluation)).toBeVisible()
      await expect(sources.last()).toContainText(adhdStudy[other])
      await expect(main.locator('.explore')).toHaveAttribute('href', `/${other}/map/REG2`)
      await page.locator('.app-shell__locale-link').click()
      await before.click()
      await expect(image).toHaveAttribute('alt', copy.private.alt)
      await expect(caption).toContainText(copy.private.context)
      await expect(main.locator('dl')).toBeVisible()
      await expect(main.locator('details[open]')).toHaveCount(3)
      await main.locator('.actions button').click()
      await expect(before).toBeFocused()
      await expect(main.locator('details')).toHaveCount(0)
      await during.click()
      await expect(main.locator('details')).toHaveCount(3)
      await expect(main.locator('details[open]')).toHaveCount(0)
      if (width === 360 || width === 900) await before.click()
      await main.locator('.explore').click()
      await expect(page).toHaveURL(`/${locale}/map/REG2`)
      await expect(page.locator('.mobile-focused-path__current bdi, .system-selected-summary .app-canonical-id').filter({ visible: true })).toHaveText('REG2')
      await expect(page.getByRole('heading', { name: locale === 'fa' ? 'حافظهٔ کاری' : 'Working Memory', exact: true }).first()).toBeVisible()
      expect(errors).toEqual([])
    })
  }
}
