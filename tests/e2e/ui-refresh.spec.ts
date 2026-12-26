import { expect, test, type Locator } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

async function expectConceptVisible(node: Locator) {
  // IntersectionObserver can report 0.999999 for transformed SVG/HTML geometry.
  await expect(node).toBeInViewport({ ratio: 0.999 })
  expect(await node.evaluate(el => {
    const box = el.closest('.system-graph-viewport')!
    const outer = box.getBoundingClientRect()
    const inner = el.getBoundingClientRect()
    return inner.left >= outer.left && inner.right <= outer.left + box.clientWidth + 1
      && inner.top >= outer.top && inner.bottom <= outer.top + box.clientHeight + 1
  })).toBe(true)
}

for (const locale of ['en', 'fa'] as const) {
  test(`${locale} full screen preserves the selected concept and restores trigger focus`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.goto(`/${locale}/map/REG2`)
    const trigger = page.locator('.system-fullscreen-toggle')
    const selected = page.locator('[data-node-id="REG2"]')
    await expect(selected).toHaveAttribute('aria-pressed', 'true')
    await trigger.click()
    await expect.poll(() => page.evaluate(() => document.fullscreenElement?.className)).toBe('system-desktop-experience')
    await expect(trigger).toHaveAttribute('aria-pressed', 'true')
    await expectConceptVisible(selected)
    await page.keyboard.press('Escape')
    await expect.poll(() => page.evaluate(() => document.fullscreenElement)).toBeNull()
    await expect(trigger).toBeFocused()
    await expect(selected).toHaveAttribute('aria-pressed', 'true')
    await expect(page).toHaveURL(new RegExp(`/${locale}/map/REG2$`))

    // Rejected browser permission must leave the ordinary workspace usable.
    await page.evaluate(() => {
      document.querySelector<HTMLElement>('.system-desktop-experience')!.requestFullscreen = () => Promise.reject(new Error('Unavailable'))
    })
    await trigger.click()
    await expect(page.locator('.system-fullscreen-error')).toBeVisible()
    await expect(selected).toHaveAttribute('aria-pressed', 'true')
  })

  test(`${locale} initial viewport, layer shortcuts and background pan preserve the unselected state`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.goto(`/${locale}/map`)
    const viewport = page.getByTestId('system-visual-graph')
    await expect(viewport).toBeVisible()
    await viewport.scrollIntoViewIfNeeded()
    await expectConceptVisible(page.locator('[data-node-id="REG2"]'))
    const clinical = page.locator('.system-layer-shortcuts button').first()
    await clinical.click()
    const afterJump = await viewport.evaluate(el => el.scrollTop)
    expect(afterJump).toBeLessThan(200)
    await expect(page.locator('.system-graph-node[aria-pressed="true"]')).toHaveCount(0)
    await page.locator('.system-reset-button').click()
    await expectConceptVisible(page.locator('[data-node-id="REG2"]'))

    // Pick a rendered background point so the drag tests the public pointer flow.
    const point = await viewport.evaluate(el => {
      const box = el.getBoundingClientRect()
      for (let y = Math.max(box.top + 15, 15); y < Math.min(box.bottom - 80, window.innerHeight - 80); y += 20) {
        for (let x = box.left + 100; x < box.right - 100; x += 20) {
          const hit = document.elementFromPoint(x, y)
          if (hit && el.contains(hit) && !hit.closest('button')) return { x, y }
        }
      }
      throw new Error('No background drag point')
    })
    const before = await viewport.evaluate(el => el.scrollLeft)
    await page.mouse.move(point.x, point.y)
    await page.mouse.down()
    await page.mouse.move(point.x - 75, point.y, { steps: 8 })
    await page.mouse.up()
    await expect.poll(() => viewport.evaluate(el => el.scrollLeft)).toBeGreaterThan(before + 60)
    const graphCenter = () => viewport.evaluate(el => {
      const stage = el.querySelector('.system-graph-stage')!
      const scale = new DOMMatrix(getComputedStyle(stage).transform).a
      return { x: (el.scrollLeft + el.clientWidth / 2) / scale, y: (el.scrollTop + el.clientHeight / 2) / scale }
    })
    const pannedCenter = await graphCenter()
    await page.locator('.system-viewport-controls button').first().click()
    await expect.poll(async () => Math.abs((await graphCenter()).x - pannedCenter.x)).toBeLessThan(2)
    expect(Math.abs((await graphCenter()).y - pannedCenter.y)).toBeLessThan(2)
    await page.locator('.system-layer-shortcuts button').last().click()
    const destination = await viewport.getAttribute('data-focused-node-id')
    await page.keyboard.press('Tab')
    await expect(page.locator(`[data-node-id="${destination}"]`)).toBeFocused()
    await expectConceptVisible(page.locator(`[data-node-id="${destination}"]`))
    await expect(page.locator('.system-graph-node[aria-pressed="true"]')).toHaveCount(0)
    await expect(page).toHaveURL(new RegExp(`/${locale}/map$`))
  })

  test(`${locale} evidence menu supports keyboard, combined filters and RTL on desktop and mobile`, async ({ page }) => {
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(`/${locale}/evidence?source=SRC_CAO_SLEEP_META_2025`)
      await expect(page.locator('.app-shell')).toHaveAttribute('data-hydrated', 'true')
      const select = page.getByRole('combobox')
      await expect(page.locator('.evidence-card')).toHaveCount(1)
      await select.focus()
      await page.keyboard.press('Space')
      await expect(page.getByRole('listbox')).toHaveAttribute('dir', locale === 'fa' ? 'rtl' : 'ltr')
      await expect(page.getByRole('option').first()).toBeFocused()
      expect((await new AxeBuilder({ page }).include('.app-select-menu').analyze()).violations).toEqual([])
      await page.keyboard.press('End')
      await expect(page.getByRole('option', { name: 'Limited', exact: true })).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(select).toContainText('Limited')
      await expect(select).toBeFocused()
      await expect(page.locator('.evidence-card')).toHaveCount(0)
      await select.click()
      await expect(page.getByRole('option', { name: 'Limited', exact: true })).toBeFocused()
      await page.keyboard.press('Home')
      await expect(page.getByRole('option').first()).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(page.locator('.evidence-card')).toHaveCount(1)
      await select.click()
      await page.keyboard.press('Escape')
      await expect(page.getByRole('listbox')).toHaveCount(0)
      await expect(select).toBeFocused()
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
    }
  })
}
