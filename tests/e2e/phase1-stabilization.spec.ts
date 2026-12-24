import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'

function disclaimer(locale: 'en' | 'fa'): string {
  const { records } = JSON.parse(readFileSync(`knowledge/source/localization/${locale}.json`, 'utf8'))
  const text = records.find((item: { targetId: string }) => item.targetId === 'SAFETY_GLOBAL_EDUCATIONAL_DISCLAIMER').fields.text
  expect(text.trim()).not.toBe('')
  return text
}

function captureErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (/hydrat.*mismatch/i.test(message.text())) errors.push(message.text())
  })
  return errors
}

async function expectDisclaimer(page: Page, locale: 'en' | 'fa') {
  await expect(page.locator('.app-shell')).toHaveAttribute('data-locale', locale)
  await expect(page.locator('.app-shell__footer p').last()).toHaveText(disclaimer(locale))
}

for (const locale of ['en', 'fa'] as const) {
  const other = locale === 'en' ? 'fa' : 'en'
  for (const [entry, recovery] of [
    ['/evidence/NOT-AN-EVIDENCE-ID', '/evidence'],
    ['/map/beh1', '/map'],
  ] as const) {
    test(`static shell safety after /${locale}${entry} and locale switch`, async ({ page }) => {
      const errors = captureErrors(page)
      const response = await page.goto(`/${locale}${entry}`)
      expect(response?.status()).toBe(404)
      await expect(page.locator('.app-shell')).toHaveAttribute('data-hydrated', 'true')
      const initial = await page.locator('.app-shell__footer p').last().textContent()
      for (const path of [recovery, '/methodology', '']) {
        const href = `/${locale}${path}`
        await page.locator(`.app-shell__nav a[href="${href}"]`).click()
        await expect(page).toHaveURL(href)
        await expectDisclaimer(page, locale)
      }
      expect(initial).toBe(disclaimer(locale))
      await page.locator('.app-shell__locale-link').click()
      await expectDisclaimer(page, other)
      expect(errors).toEqual([])
    })
  }

  test(`valid /${locale} entry keeps shell safety through hydration and Evidence round trips`, async ({ page }) => {
    const errors = captureErrors(page)
    const response = await page.goto(`/${locale}/map/REG3`)
    expect(response?.status()).toBe(200)
    expect(await response!.text()).toContain(disclaimer(locale))
    await expect(page.locator('.app-shell')).toHaveAttribute('data-hydrated', 'true')
    await expectDisclaimer(page, locale)
    await page.locator('.system-evidence-entry a[href*="EVID_GOAL_MANAGEMENT"]').click()
    for (const current of [locale, other, locale]) {
      await expect(page.locator(`.evidence-detail__return a[href="/${current}/map/REG3"]`)).toBeVisible()
      await expectDisclaimer(page, current)
      await page.locator('.app-shell__locale-link').click()
    }
    await page.locator(`.evidence-detail__return a[href="/${other}/map/REG3"]`).click()
    await expect(page).toHaveURL(`/${other}/map/REG3`)
    expect(errors).toEqual([])
  })
}

test('switches only the locale of the Evidence origin, preserving nested and outer parameters', async ({ page }) => {
  const errors = captureErrors(page)
  const origin = '/en/behaviours/BEH1?pathway=PATH_BEH1_STRESS#steps'
  const expected = '/fa/behaviours/BEH1?pathway=PATH_BEH1_STRESS#steps'
  await page.goto(`/en/evidence/EVID_GOAL_MANAGEMENT?from=${encodeURIComponent(origin)}&tag=en&tag=fa&keep=%2Fen%2Fmap#sources`)
  await expect(page.locator('.app-shell')).toHaveAttribute('data-hydrated', 'true')
  const switcher = page.locator('.app-shell__locale-link')
  const href = await switcher.getAttribute('href')
  expect(new URL(href!, page.url()).searchParams.get('from')).toBe(expected)
  await switcher.click()
  await expect(page.locator('.app-shell')).toHaveAttribute('data-locale', 'fa')
  const url = new URL(page.url())
  expect(url.searchParams.get('from')).toBe(expected)
  expect(url.searchParams.getAll('tag')).toEqual(['en', 'fa'])
  expect(url.searchParams.get('keep')).toBe('/en/map')
  expect(url.hash).toBe('#sources')
  await expect(page.locator('.evidence-detail__return a').first()).toHaveAttribute('href', expected)
  expect(errors).toEqual([])
})

test('switching locales never activates invalid or absent Evidence return context', async ({ page }) => {
  for (const from of ['', 'https://example.com', '//example.com', '/en/about', '/fa/map/REG3', '/en/map/../about']) {
    const query = from ? `?from=${encodeURIComponent(from)}` : ''
    await page.goto(`/en/evidence/EVID_GOAL_MANAGEMENT${query}`)
    await expect(page.locator('.app-shell')).toHaveAttribute('data-hydrated', 'true')
    await expect(page.locator('.evidence-detail__return a')).toHaveCount(1)
    await page.locator('.app-shell__locale-link').click()
    await expect(page.locator('.app-shell')).toHaveAttribute('data-locale', 'fa')
    await expect(page.locator('.evidence-detail__return a')).toHaveCount(1)
    await expect(page.locator('.evidence-detail__return a')).toHaveAttribute('href', '/fa/evidence')
  }
})
