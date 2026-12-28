import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { expectedRoutes } from '../../scripts/release/routes.mjs'

const cases = [
  ['/en', 'en', null, null],
  ['/fa', 'fa', null, null],
  ['/en/map/BEH1', 'en', '[data-testid="semantic-selected-summary"] .app-canonical-id', 'BEH1'],
  ['/fa/map/BEH1', 'fa', '[data-testid="semantic-selected-summary"] .app-canonical-id', 'BEH1'],
  ['/en/behaviours/BEH1', 'en', '.behaviour-detail__identity .app-canonical-id', 'BEH1'],
  ['/fa/context/CTX2', 'fa', '.context-detail__identity .app-canonical-id', 'CTX2'],
  ['/en/presentations/PRESENTATION_COMBINED', 'en', '.presentation-detail__identity .app-canonical-id', 'PRESENTATION_COMBINED'],
  ['/fa/evidence/EVID_GOAL_MANAGEMENT', 'fa', '.evidence-detail__identity .app-canonical-id', 'EVID_GOAL_MANAGEMENT'],
  ['/en/methodology', 'en', null, null],
  ['/fa/about', 'fa', null, null],
] as const

for (const [route, locale, selector, id] of cases) {
  test(`fresh static navigation ${route}`, async ({ page }) => {
    const errors: string[] = []
    const failedAssets: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('response', response => {
      if (response.url().includes('/_nuxt/') && !response.ok()) failedAssets.push(`${response.status()} ${response.url()}`)
    })
    const response = await page.goto(route)
    expect(response?.status()).toBe(200)
    await expect(page.locator('.app-shell')).toHaveAttribute('data-hydrated', 'true')
    await expect(page.locator('.app-shell')).toHaveAttribute('data-locale', locale)
    if (selector && id) await expect(page.locator(selector)).toHaveText(id)
    expect(errors).toEqual([])
    expect(failedAssets).toEqual([])
  })
}

test('invalid route has static fallback and functional recovery', async ({ page }) => {
  const response = await page.goto('/en/map/beh1')
  expect(response?.status()).toBe(404)
  await expect(page.locator('.app-shell')).toHaveAttribute('data-hydrated', 'true')
  await expect(page.locator('.app-shell__nav a[href="/en/map"]')).toBeVisible()
})

test('static cache policy applies to documents and asset classes', async ({ request }) => {
  const html = await request.get('/en/map/BEH1')
  expect(html.headers()['cache-control']).toBe('public, max-age=0, must-revalidate')
  const body = await html.text()
  const js = body.match(/\/_nuxt\/(?:[A-Za-z0-9_-]{8}|[^"' /]+\.[A-Za-z0-9_-]{8})\.js/)?.[0]
  const css = body.match(/\/_nuxt\/[^"' ]+\.[A-Za-z0-9_-]{8}\.css/)?.[0]
  expect(js).toBeTruthy()
  expect(css).toBeTruthy()
  expect((await request.get(js!)).headers()['cache-control']).toBe('public, max-age=31536000, immutable')
  expect((await request.get(css!)).headers()['cache-control']).toBe('public, max-age=31536000, immutable')
  expect((await request.get('/favicon.svg')).headers()['cache-control']).toBe('public, max-age=0, must-revalidate')
})

test.describe('Shorts isolation in the static release', () => {
  test.skip(!process.env.PLAYWRIGHT_STATIC_ARTIFACT || process.env.ADHD_REVIEW_SHORTS === '1', 'Requires ordinary static output')

  for (const locale of ['en', 'fa'] as const) {
    test(`${locale} keeps the bookmark and excludes both shorts`, async ({ page, request }) => {
      await page.goto(`/${locale}`)
      await expect(page.locator('.app-shell')).toHaveAttribute('data-hydrated', 'true')
      await expect(page.locator('.library button')).toHaveCount(2)
      await expect(page.locator('a[href*="/shorts/"]')).toHaveCount(0)
      const targets = ['conversation', 'social-feedback'].map(slug => `/${locale}/shorts/${slug}`)
      for (const target of targets) expect((await request.get(target)).status()).toBe(404)
      const matches = await page.evaluate((paths) => {
        const root = document.querySelector('#__nuxt') as HTMLElement & {
          __vue_app__: { config: { globalProperties: { $router: {
            resolve: (path: string) => { matched: unknown[] }
          } } } }
        }
        return paths.map(path => root.__vue_app__.config.globalProperties.$router.resolve(path).matched.length)
      }, targets)
      expect(matches).toEqual([0, 0])
    })
  }
})

test.describe('Spike isolation in the static release', () => {
  test.skip(!process.env.PLAYWRIGHT_STATIC_ARTIFACT, 'Requires the static release server')

  test('serves every canonical product route', async ({ request }) => {
    const routes = await expectedRoutes(process.cwd())
    expect(routes).toHaveLength(158)
    for (const route of routes) {
      expect((await request.head(route)).status(), route).toBe(200)
    }
  })

  for (const locale of ['en', 'fa'] as const) {
    test(`retired Spike URLs recover to the ${locale} product map on direct and client navigation`, async ({ page }) => {
      const { records } = JSON.parse(readFileSync(`knowledge/source/localization/${locale}.json`, 'utf8'))
      const disclaimer = records.find((item: { targetId: string }) => item.targetId === 'SAFETY_GLOBAL_EDUCATIONAL_DISCLAIMER').fields.text
      const spikeRoot = `/${locale}/spike/map`
      const productMap = `/${locale}/map`

      for (const suffix of ['', '/BEH1', '/NOT-A-NODE']) {
        expect((await page.goto(spikeRoot + suffix))?.status()).toBe(404)
        await expect(page).toHaveURL(productMap)
        await expect(page.locator('.app-shell')).toHaveAttribute('data-hydrated', 'true')
        await expect(page.locator('main.system-map-page')).toBeVisible()
        await expect(page.locator('html')).toHaveAttribute('lang', locale)
        await expect(page.locator('html')).toHaveAttribute('dir', locale === 'fa' ? 'rtl' : 'ltr')
        await expect(page.locator('.app-shell__footer p').last()).toHaveText(disclaimer)
        await expect(page.locator('.spike-page')).toHaveCount(0)
      }

      await page.goto(`/${locale}`)
      await expect(page.locator('.app-shell')).toHaveAttribute('data-hydrated', 'true')
      const matches = await page.evaluate(async (target) => {
        // No release navigation links to Spike. Use the mounted Vue Router to exercise SPA entry.
        const root = document.querySelector('#__nuxt') as HTMLElement & {
          __vue_app__: { config: { globalProperties: { $router: {
            resolve: (path: string) => { matched: unknown[] }
            push: (path: string) => Promise<unknown>
          } } } }
        }
        const router = root.__vue_app__.config.globalProperties.$router
        const count = router.resolve(target).matched.length
        await router.push(target)
        return count
      }, `${spikeRoot}/BEH1`)
      expect(matches).toBe(0)
      await expect(page).toHaveURL(productMap)
      await expect(page.locator('main.system-map-page')).toBeVisible()
      await expect(page.locator('.app-shell__footer p').last()).toHaveText(disclaimer)
      await expect(page.locator('.spike-page')).toHaveCount(0)
    })
  }
})
