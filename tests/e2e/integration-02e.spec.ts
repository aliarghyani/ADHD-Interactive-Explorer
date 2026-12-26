import { expect, test, type Locator } from '@playwright/test'

async function expectInsideGraph(node: Locator) {
  await expect(node).toBeInViewport({ ratio: 0.99 })
  await expect.poll(() => node.evaluate((el) => {
    const box = el.closest('.system-graph-viewport')!
    const outer = box.getBoundingClientRect()
    const inner = el.getBoundingClientRect()
    return inner.left >= outer.left && inner.right <= outer.left + box.clientWidth + 1
      && inner.top >= outer.top && inner.bottom <= outer.top + box.clientHeight + 1
  })).toBe(true)
}

for (const locale of ['en', 'fa']) {
  test(`${locale} reveals a previously focused history target and retains zoom focus at both limits`, async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 900 })
    await page.goto(`/${locale}/map/BEH1`)
    const first = page.locator('[data-node-id="BEH1"]')
    const second = page.locator('[data-node-id="BEH2"]')
    const viewport = page.getByTestId('system-visual-graph')
    await viewport.evaluate(el => el.scrollIntoView({ block: 'center' }))
    await second.click()
    await expect(second).toHaveAttribute('aria-pressed', 'true')
    await page.keyboard.press('ArrowLeft')
    await expect(first).toBeFocused()
    await viewport.evaluate(el => { el.scrollLeft = el.scrollWidth })
    await expect(first).not.toBeInViewport()
    await page.goBack()
    await expect(first).toHaveAttribute('aria-pressed', 'true')
    await expect(first).toBeFocused()
    await expectInsideGraph(first)
    const category = locale === 'fa' ? 'رفتار مشاهده‌پذیر' : 'Observable behaviour'
    await expect(first).toHaveAccessibleName(new RegExp(`^[^,]+, ${category}, BEH1$`))

    const controls = page.locator('.system-viewport-controls button')
    const out = controls.first()
    const inside = controls.nth(1)
    await out.focus()
    await page.keyboard.press('Enter')
    await expect(out).toBeDisabled()
    await expect(out).toBeFocused()
    const width = await first.evaluate(el => el.getBoundingClientRect().width)
    await page.keyboard.press('Space')
    await expect(out).toBeFocused()
    expect(await first.evaluate(el => el.getBoundingClientRect().width)).toBe(width)
    await page.keyboard.press('Tab')
    await expect(inside).toBeFocused()
    for (let i = 0; i < 3; i++) await page.keyboard.press('Enter')
    await expect(inside).toBeDisabled()
    await expect(inside).toBeFocused()
    await expectInsideGraph(first)
  })

  test(`${locale} keeps selection visible on reset, resize and history`, async ({ page }) => {
    await page.goto(`/${locale}/map/BEH1`)
    const selected = page.locator('[data-node-id="BEH1"]')
    const viewport = page.getByTestId('system-visual-graph')
    await expect(viewport).toBeVisible()
    await expect(page.getByTestId('mobile-focused-path')).toBeHidden()
    await viewport.evaluate(el => el.scrollIntoView({ block: 'center' }))
    const controls = page.locator('.system-viewport-controls button')
    await controls.nth(1).click()
    await page.locator('.system-reset-button').click()
    await expectInsideGraph(selected)
    await page.setViewportSize({ width: 1280, height: 400 })
    await viewport.evaluate(el => el.scrollIntoView({ block: 'center' }))
    await expectInsideGraph(selected)
    await page.setViewportSize({ width: 768, height: 900 })
    await viewport.evaluate(el => el.scrollIntoView({ block: 'center' }))
    await expectInsideGraph(selected)

    // Click only the visible portion. Locator.click would scroll it into view.
    const other = page.locator('[data-node-id="BEH2"]')
    const point = await other.evaluate((el) => {
      const box = el.closest('.system-graph-viewport')!
      box.scrollLeft += el.getBoundingClientRect().left - box.getBoundingClientRect().left + 100
      const bounds = el.getBoundingClientRect()
      return { x: bounds.right - 35, y: bounds.top + 25 }
    })
    await page.mouse.click(point.x, point.y)
    await expect(other).toHaveAttribute('aria-pressed', 'true')
    await expectInsideGraph(other)
    await page.goBack()
    await expect(selected).toHaveAttribute('aria-pressed', 'true')
    await expectInsideGraph(selected)
    await page.goForward()
    await expect(other).toHaveAttribute('aria-pressed', 'true')
    await expectInsideGraph(other)
    await controls.first().click()
    const labels = await page.locator('.system-graph-node').evaluateAll(nodes => nodes.map(node => {
      const title = node.querySelector('strong')!
      const scale = node.getBoundingClientRect().width / (node as HTMLElement).offsetWidth
      return parseFloat(getComputedStyle(title).fontSize) * scale
    }))
    expect(labels).toHaveLength(30)
    expect(Math.min(...labels)).toBeGreaterThanOrEqual(15)
    await expect(selected).toHaveCSS('opacity', '1')
    const note = page.locator('.system-clinical-region span')
    const anchor = page.locator('[data-node-id="CA1"]')
    expect(await note.evaluate(el => el.getBoundingClientRect().bottom))
      .toBeLessThan(await anchor.evaluate(el => el.getBoundingClientRect().top))
  })

  test(`${locale} keeps mobile navigation, concept and evidence focus visible`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 })
    await page.goto(`/${locale}/evidence/EVID_GOAL_MANAGEMENT`)
    await expect(page.locator('.app-shell__nav [aria-current]')).toBeInViewport({ ratio: 1 })
    await page.goto(`/${locale}/map/CTX2`)
    await expect(page.locator('.app-shell')).toHaveAttribute('data-hydrated', 'true')
    await page.locator('.mobile-focused-path__relationship[href$="/REG1"]').first().click()
    const concept = page.locator('.mobile-focused-path__current-heading h2')
    await expect(concept).toBeFocused()
    await expect(concept).toBeInViewport({ ratio: 1 })

    await page.goto(`/${locale}/behaviours/BEH1?pathway=PATH_BEH1_STRESS`)
    await expect(page.locator('.app-shell')).toHaveAttribute('data-hydrated', 'true')
    await expect(page.getByRole('radio', { checked: true })).toContainText(locale === 'fa' ? 'استرس' : 'Stress')
    const trigger = page.locator('.behaviour-pathway__relationship button').first()
    await trigger.click()
    const title = page.locator('#behaviour-evidence-title')
    await expect(title).toBeFocused()
    await expect(title).toBeInViewport({ ratio: 0.99 })
    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')
    await expect(trigger).toBeFocused()
    await expect(trigger).toBeInViewport({ ratio: 0.99 })
  })

  test(`${locale} keeps feedback arrows between their endpoints on narrow screens`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 })
    await page.goto(`/${locale}/context/CTX2?state=demanding`)
    await page.locator('.context-mapping-picker button').nth(1).click()
    await page.locator('.context-feedback__loop > button').first().click()
    const rows = page.locator('.context-feedback__chain, .context-mapping-picker small')
    await expect(page.locator('.context-feedback__chain').first()).toBeVisible()
    for (const row of await rows.all()) {
      const centers = await row.locator(':scope > *').evaluateAll(children => children.slice(0, 3).map(child => {
        const rect = child.getBoundingClientRect()
        return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }
      }))
      const [source, arrow, target] = centers
      expect(source && arrow && target).toBeTruthy()
      expect(Math.abs(source!.y - target!.y)).toBeLessThan(1)
      const direction = locale === 'fa' ? -1 : 1
      expect((arrow!.x - source!.x) * direction).toBeGreaterThan(0)
      expect((target!.x - arrow!.x) * direction).toBeGreaterThan(0)
      await expect(row.locator('span')).toHaveText(locale === 'fa' ? '←' : '→')
    }
  })
}

test.describe('server-rendered desktop map', () => {
  test.use({ javaScriptEnabled: false })
  test('retains the selected concept when client scripts are unavailable', async ({ page }) => {
    await page.goto('/fa/map/BEH1')
    const current = page.locator('.mobile-focused-path__current')
    await expect(current).toBeVisible()
    await expect(current).toContainText('BEH1')
  })
})
