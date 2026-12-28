import { expect, test } from '@playwright/test'

for (const locale of ['fa', 'en']) {
  test(`${locale} map labels and keyboard selection remain visible`, async ({ page }) => {
    await page.goto('/' + locale + '/map')
    const node = page.locator('.system-graph-node[tabindex="0"]').first()
    await expect(node).toBeVisible({ timeout: 15000 })
    const pixels = await node.locator('strong').evaluate(el =>
      parseFloat(getComputedStyle(el).fontSize) * new DOMMatrix(getComputedStyle(el.closest('.system-graph-stage')!).transform).a)
    expect(pixels).toBeGreaterThanOrEqual(15)
    await node.evaluate(el => el.scrollIntoView({ block: 'center' }))
    const id = await node.getAttribute('data-node-id')
    await node.press('Enter')
    await expect(page).toHaveURL('/' + locale + '/map/' + id)
    await expect(node).toBeInViewport({ ratio: 0.99 })
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
    await node.press('ArrowDown')
    await expect(page.locator('.system-graph-node:focus')).toBeInViewport({ ratio: 0.99 })
  })

  test(`${locale} mobile context direction and evidence focus`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 760 })
    await page.goto('/' + locale + '/context/CTX2')
    await expect(page.locator('.context-mapping-picker small').first()).toContainText(locale === 'fa' ? '←' : '→')
    const trigger = page.locator('.context-mapping__relationship button').first()
    await trigger.click()
    const heading = page.locator('#context-evidence-title')
    await expect(heading).toBeFocused()
    await expect(heading).toBeInViewport({ ratio: 0.99 })
  })
}

test('bookmark example switches without navigation', async ({ page }) => {
  test.skip(process.env.ADHD_REVIEW_SHORTS === '1', 'The review build replaces the bookmark example')
  await page.goto('/fa')
  await expect(page.locator('.app-shell')).toHaveAttribute('data-hydrated', 'true', { timeout: 15000 })
  await page.getByRole('button', { name: 'بدون نشانک' }).click()
  await expect(page.locator('.library button').first()).toHaveAttribute('aria-pressed', 'true')
  await expect(page).toHaveURL('/fa')
})
