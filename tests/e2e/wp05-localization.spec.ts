import { expect, test } from '@playwright/test'

test('preserves the experimental Spike deep link in opted-in development', async ({ page }) => {
  test.skip(Boolean(process.env.PLAYWRIGHT_STATIC_ARTIFACT) || process.env.ADHD_ENABLE_SPIKE !== '1', 'Requires Spike development opt-in')
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/en/spike/map/BEH1')
  await expect(page.locator('.app-shell')).toHaveAttribute('data-hydrated', 'true', { timeout: 15_000 })

  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
  await expect(page.getByTestId('server-selected-summary').locator('code')).toHaveText('BEH1')

  await page.getByRole('link', { name: 'فارسی', exact: true }).click()
  await expect(page).toHaveURL(/\/fa\/spike\/map\/BEH1$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'fa')
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await expect(page.getByTestId('server-selected-summary').locator('code')).toHaveText('BEH1')

  await page.getByRole('link', { name: 'English', exact: true }).click()
  await expect(page).toHaveURL(/\/en\/spike\/map\/BEH1$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
  expect(errors).toEqual([])
})

test('preserves canonical route identity while switching document locale', async ({ page }) => {
  const problems: string[] = []
  page.on('pageerror', error => problems.push(error.message))
  page.on('console', message => {
    if (/hydration.*mismatch/i.test(message.text())) problems.push(message.text())
  })
  await page.goto('/en/map/BEH1')
  // Cold Vite module loading on Windows can exceed 5s after load. Use the
  // Spike journey's development budget only for the initial shell mount.
  const mountOptions = process.env.PLAYWRIGHT_STATIC_ARTIFACT ? {} : { timeout: 15_000 }
  await expect(page.locator('.app-shell')).toHaveAttribute('data-hydrated', 'true', mountOptions)

  for (const [locale, direction, switchTo] of [['en', 'ltr', 'فارسی'], ['fa', 'rtl', 'English'], ['en', 'ltr', null]] as const) {
    await expect(page).toHaveURL(`/${locale}/map/BEH1`)
    await expect(page.locator('html')).toHaveAttribute('lang', locale)
    await expect(page.locator('html')).toHaveAttribute('dir', direction)
    await expect(page.getByTestId('semantic-selected-summary').locator('.app-canonical-id')).toHaveText('BEH1')
    if (switchTo) await page.getByRole('link', { name: switchTo, exact: true }).click()
  }
  expect(problems).toEqual([])
})

test('hydrates a direct Persian route without changing direction', async ({ page }) => {
  await page.goto('/fa')
  await expect(page.locator('html')).toHaveAttribute('lang', 'fa')
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await page.waitForLoadState('networkidle')
  await expect(page.locator('html')).toHaveAttribute('lang', 'fa')
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
})
