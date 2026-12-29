import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { stressScope } from '../../knowledge/candidates/03h'

const review = process.env.ADHD_REVIEW_KNOWLEDGE === '1'

async function open(page: Page, path: string) {
  expect((await page.goto(path))?.status()).toBe(200)
  await expect(page.locator('.app-shell')).toHaveAttribute('data-hydrated', 'true')
}

async function checkPage(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.filter(issue => ['critical', 'serious'].includes(issue.impact ?? ''))
    .map(issue => [issue.id, issue.nodes.map(n => n.target)])).toEqual([])
}

for (const locale of ['fa', 'en'] as const) {
  const scope = stressScope[locale]!
  const base = `/${locale}`
  const evidence = `${base}/evidence/EVID_STRESS_CONTEXT`

  test(`${locale} keeps the stress qualification separate from reviewed sources`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 })
    await open(page, evidence)
    await expect(page.locator('.citation-source')).toHaveCount(2)
    await expect(page.locator('#source-SRC_SHIELDS_STRESS_META_2016')).toBeVisible()
    const limitations = page.locator('.evidence-detail__limitations')
    if (!review) {
      await expect(limitations).not.toContainText(scope.status)
      await expect(page.locator(`a[href="${scope.references.boundary.href}"]`)).toHaveCount(0)
      await open(page, `${base}/behaviours/BEH4?pathway=PATH_BEH4_STRESS`)
      await expect(page.locator('.behaviour-pathway')).not.toContainText(scope.status)
      return
    }
    await expect(limitations).toContainText(scope.status)
    await expect(limitations).toContainText(scope.finding)
    await expect(limitations).toContainText(scope.boundary)
    await expect(limitations.locator('a').first()).toHaveAttribute('href', '#source-SRC_SHIELDS_STRESS_META_2016')
    await expect(limitations.locator('a').first()).toHaveText('Shields et al. (2016)')
    await expect(limitations.locator('a').last()).toHaveText('Schweizer et al. (2019)')
    await expect(limitations.locator('a').last()).toHaveAttribute('href', scope.references.boundary.href)
    for (const link of await limitations.locator('a').all()) await expect(link).toHaveCSS('text-decoration-line', 'underline')
    await checkPage(page)
  })

  test.describe('review candidate', () => {
    test.skip(!review, 'Requires ADHD_REVIEW_KNOWLEDGE=1')
    for (const width of [360, 1440]) {
      test(`${locale} scopes both directions and both pathways at ${width}px`, async ({ page }, info) => {
        test.setTimeout(90_000)
        await page.setViewportSize({ width, height: 900 })
        await page.emulateMedia({ reducedMotion: 'reduce' })
        const mobile = width === 360
        const errors: string[] = []
        page.on('pageerror', err => errors.push(err.message))
        const relation = page.locator(mobile ? '.mobile-focused-path__relationship' : '.system-semantic-relationship')
        await open(page, `${base}/map/CTX2`)
        await expect(relation.filter({ hasText: scope.support })).toHaveCount(1)
        const target = relation.filter({ hasText: 'REG2' })
        await expect(target).toContainText(scope.support)
        await target.focus()
        await target.press('Enter')
        await expect(page).toHaveURL(`${base}/map/REG2`)
        const reverse = relation.filter({ hasText: 'CTX2' })
        await expect(reverse).toContainText(scope.support)
        await reverse.scrollIntoViewIfNeeded()
        await page.screenshot({ path: info.outputPath('map.png') })
        await checkPage(page)

        for (const [index, behaviour] of ['BEH4', 'BEH5'].entries()) {
          const pathId = `PATH_${behaviour}_STRESS`
          const mappingId = `CM_CTX2_${behaviour}_REG2`
          const route = `${base}/behaviours/${behaviour}?pathway=${pathId}`
          await open(page, route)
          await expect(page.locator('#selected-pathway-heading')).toHaveText(scope.explanations[pathId]!)
          await expect(page.locator('.behaviour-pathway__caution')).toContainText(scope.caution)
          const trigger = page.locator('.behaviour-pathway__relationship button').first()
          await trigger.press('Enter')
          await expect(page.locator('#behaviour-evidence-title')).toBeFocused()
          await expect(page.locator('#behaviour-evidence-preview')).toContainText(scope.limitation)
          await expect(page.locator('.behaviour-evidence__relationship[lang="en"]')).toContainText('still transdiagnostic')
          const link = page.locator(`.behaviour-evidence a[href^="${evidence}"]`)
          await expect(link).toHaveAttribute('href', `${evidence}?from=${encodeURIComponent(route)}`)
          if (index === 0) {
            await checkPage(page)
            await link.click()
            await page.locator('.evidence-detail__return a').first().click()
            await expect(page).toHaveURL(route)
          }

          await open(page, `${base}/context/CTX2`)
          if (mobile) await page.locator('.context-mapping-picker button').nth(index + 2).click()
          const mapping = page.locator('.context-mapping').filter({ hasText: mappingId })
          await expect(mapping).toContainText(scope.role)
          await expect(mapping).toContainText(scope.explanations[mappingId]!)
          await mapping.scrollIntoViewIfNeeded()
          await page.screenshot({ path: info.outputPath(`${behaviour}.png`) })
          await mapping.locator('button').first().press('Enter')
          await expect(page.locator('#context-evidence-title')).toBeFocused()
          await expect(page.locator('.context-mapping button[aria-expanded="true"]')).toHaveCount(1)
          await expect(mapping.locator('button').first()).toHaveAttribute('aria-controls', 'context-evidence-preview')
          await expect(page.locator('#context-evidence-preview')).toContainText(scope.support)
          await expect(page.locator('.context-evidence__relationship[lang="en"]')).toContainText('still transdiagnostic')
          if (index === 1) await checkPage(page)
          await mapping.locator('button').last().click()
          await expect(page.locator('.context-evidence__relationship')).not.toContainText(scope.support)
          await expect(page.locator('#context-evidence-preview')).toContainText(`EDGE_REG2_${behaviour}_CONTRIBUTES_TO`)
        }
        expect(errors).toEqual([])
      })
    }
  })
}
