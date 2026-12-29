import { expect, test, type Page } from '@playwright/test'

async function waitForHydration(page: Page): Promise<void> {
  await expect(page.locator('.app-shell')).toHaveAttribute('data-hydrated', 'true', { timeout: 15_000 })
}

async function expectControlsResolve(page: Page): Promise<void> {
  const dangling = await page.locator('[aria-controls]').evaluateAll(elements => elements.flatMap((element) =>
    (element.getAttribute('aria-controls') ?? '').split(/\s+/).filter(Boolean)
      .filter(id => !document.getElementById(id)),
  ))
  expect(dangling).toEqual([])
}

test.describe('WP-13 accessibility and RTL hardening', () => {
  test('keeps Persian mobile navigation stable when local fonts arrive late', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    let releaseFonts!: () => void
    const pending = new Promise<void>(resolve => { releaseFonts = resolve })
    await page.route('**/*.woff2', async route => {
      await pending
      await route.continue()
    })
    const nav = page.locator('.app-shell__nav')
    const top = () => page.locator('#main-content').evaluate(el => el.getBoundingClientRect().top)
    let before: number
    try {
      await page.goto('/fa/evidence/EVID_STRESS_CONTEXT', { waitUntil: 'domcontentloaded' })
      await expect(nav.getByRole('link')).toHaveCount(8)
      before = await top()
    } finally {
      releaseFonts()
    }
    await page.evaluate(() => document.fonts.ready)
    await waitForHydration(page)
    expect(Math.abs(await top() - before)).toBeLessThan(1)
    for (const width of [320, 360, 390, 430]) {
      await page.setViewportSize({ width, height: 844 })
      expect(await nav.getByRole('link').evaluateAll(links =>
        links.every(link => link.scrollWidth <= link.clientWidth && link.clientHeight >= 44),
      )).toBe(true)
    }
  })

  test('uses meaningful language names and preserves canonical route identity', async ({ page }) => {
    await page.goto('/en/map/BEH1')
    await waitForHydration(page)

    const switcher = page.getByRole('link', { name: 'فارسی', exact: true })
    await expect(switcher).toHaveAttribute('href', '/fa/map/BEH1')
    await switcher.click()

    await expect(page).toHaveURL(/\/fa\/map\/BEH1$/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'fa')
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    await expect(page.getByRole('link', { name: 'English', exact: true })).toHaveAttribute('href', '/en/map/BEH1')
  })

  test('implements roving radio keys and evidence-panel focus restoration in Behaviour', async ({ page }) => {
    await page.goto('/en/behaviours/BEH1')
    await waitForHydration(page)
    await expectControlsResolve(page)

    const radios = page.getByRole('radio')
    await expect(radios).toHaveCount(4)
    await expect(page.locator('[role="radio"][tabindex="0"]')).toHaveCount(1)
    await radios.first().focus()
    await page.keyboard.press('ArrowRight')
    await expect(radios.nth(1)).toBeFocused()
    await expect(radios.nth(1)).toHaveAttribute('aria-checked', 'true')

    const trigger = page.getByRole('button', { name: 'View relationship evidence' }).first()
    await trigger.click()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(trigger).toHaveAttribute('aria-controls', 'behaviour-evidence-preview')
    await expect(page.locator('#behaviour-evidence-title')).toBeFocused()
    await expectControlsResolve(page)
    await page.getByRole('button', { name: 'Close evidence preview' }).click()
    await expect(trigger).toBeFocused()
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expectControlsResolve(page)
  })

  test('implements roving radio keys and evidence-panel focus restoration in Context', async ({ page }) => {
    await page.goto('/en/context/CTX4')
    await waitForHydration(page)
    await expectControlsResolve(page)

    const stateGroup = page.locator('.context-state__options')
    const radios = stateGroup.getByRole('radio')
    await expect(stateGroup.locator('[role="radio"][tabindex="0"]')).toHaveCount(1)
    await radios.nth(1).focus()
    await page.keyboard.press('ArrowLeft')
    await expect(radios.first()).toBeFocused()
    await expect(radios.first()).toHaveAttribute('aria-checked', 'true')

    const feedback = page.locator('.context-feedback__loop > button')
    await feedback.click()
    await expect(feedback).toHaveAttribute('aria-expanded', 'true')
    const controlledId = await feedback.getAttribute('aria-controls')
    expect(controlledId).toBeTruthy()
    await expect(page.locator(`#${controlledId}`)).toBeVisible()
    await expectControlsResolve(page)

    const trigger = page.locator('.context-feedback__evidence')
    await trigger.click()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(page.locator('#context-evidence-title')).toBeFocused()
    await expectControlsResolve(page)
    await page.getByRole('button', { name: 'Close evidence preview' }).click()
    await expect(trigger).toBeFocused()
    await expectControlsResolve(page)
  })

  test('labels the Persian desktop map and keeps presentation disclosure references valid', async ({ page }) => {
    await page.goto('/fa/map/BEH1')
    await waitForHydration(page)
    await expect(page.locator('.system-desktop-experience')).toHaveAttribute('aria-label', 'شبکه توضیحی')
    await expect(page.locator('.system-safety-stack')).toHaveAttribute('aria-label', 'اطلاعات ایمنی آموزشی')

    await page.goto('/fa/presentations/PRESENTATION_INATTENTIVE')
    await waitForHydration(page)
    await expectControlsResolve(page)
    const sources = page.locator('.presentation-evidence button[aria-expanded]')
    await sources.click()
    await expect(sources).toHaveAttribute('aria-controls', 'presentation-source-preview')
    await expectControlsResolve(page)
    await sources.click()
    await expectControlsResolve(page)
  })

  test('keeps Persian citations structurally readable and narrow text reflow contained', async ({ page }) => {
    for (const width of [640, 320]) {
      await page.setViewportSize({ width, height: 900 })
      for (const path of [
        '/fa',
        '/fa/behaviours/BEH1',
        '/fa/context/CTX2',
        '/fa/evidence/EVID_GOAL_MANAGEMENT',
        '/fa/methodology',
      ]) {
        await page.goto(path)
        await waitForHydration(page)
        await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
        expect(await page.evaluate(() => document.body.scrollWidth - document.body.clientWidth), `${width}px ${path}`).toBeLessThanOrEqual(1)
      }
    }

    await expect(page.locator('bdi[dir="ltr"]')).not.toHaveCount(0)
    await page.goto('/fa/evidence/EVID_GOAL_MANAGEMENT')
    await expect(page.locator('.citation-source [dir="ltr"]')).not.toHaveCount(0)
    await expect(page.getByText('10.1016/j.biopsych.2005.02.006', { exact: true })).toBeVisible()
  })

  test('keeps narrow Behaviour and Context evidence controls pointer-operable', async ({ page }) => {
    await page.setViewportSize({ width: 380, height: 820 })
    await page.goto('/en/behaviours/BEH1')
    await waitForHydration(page)

    const behaviourTrigger = page.getByRole('button', { name: 'View relationship evidence' }).first()
    await behaviourTrigger.click()
    await expect(page.locator('#behaviour-evidence-title')).toBeFocused()
    await expect(page.locator('#behaviour-evidence-title')).toBeInViewport({ ratio: 0.99 })
    await page.getByRole('button', { name: 'Close evidence preview' }).click()
    await expect(behaviourTrigger).toBeFocused()

    await page.goto('/en/context/CTX2')
    await waitForHydration(page)
    const contextTrigger = page.locator('.context-mapping__relationship button').first()
    await contextTrigger.click()
    await expect(page.locator('#context-evidence-title')).toBeFocused()
  })

  test('keeps the mobile focused path operable, directional, and touch sized in RTL', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/fa/map/CTX2')
    await waitForHydration(page)

    await expect(page.getByTestId('mobile-focused-path')).toBeVisible()
    await expect(page.getByTestId('system-visual-graph')).toBeHidden()
    await expect(page.locator('.mobile-focused-path__direction').first()).toContainText('CTX2 → REG1')
    const targets = await page.locator('.mobile-focused-path a, .mobile-focused-path summary').evaluateAll(elements =>
      elements.map((element) => {
        const rect = element.getBoundingClientRect()
        return { label: element.textContent?.trim(), size: Math.min(rect.width, rect.height) }
      }).filter(target => target.size > 0),
    )
    expect(targets.filter(target => target.size < 43.5), JSON.stringify(targets)).toEqual([])
  })

  test('preserves semantics under reduced motion and exposes controlled invalid recovery', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/en/map/BEH1')
    await waitForHydration(page)
    await expect(page.locator('#system-semantic-heading')).toHaveText('Starting')
    const duration = await page.locator('[data-node-id="BEH1"]').evaluate(element => getComputedStyle(element).transitionDuration)
    expect(duration.split(',').every(value => value.trim() === '0s')).toBe(true)

    await page.goto('/fa/evidence/NOT-AN-EVIDENCE-ID')
    await waitForHydration(page)
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('link', { name: /رکوردهای شواهد/ })).toBeVisible()
  })
})
