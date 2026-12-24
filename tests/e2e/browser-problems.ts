import { expect, type Page } from '@playwright/test'

export function captureBrowserProblems(page: Page, missingPath?: string): string[] {
  const problems: string[] = []
  let missingDocument: string | undefined
  page.on('response', (response) => {
    const request = response.request()
    if (process.env.PLAYWRIGHT_STATIC_ARTIFACT && missingPath && response.status() === 404
      && request.resourceType() === 'document' && request.frame() === page.mainFrame()
      && response.url() === new URL(missingPath, page.url()).href) {
      missingDocument = response.url()
    }
  })
  page.on('console', (message) => {
    // Chrome reports the intentional fallback document as a resource error.
    // Keep every asset failure, warning, page error and other URL observable.
    if (missingDocument && message.type() === 'error' && message.location().url === missingDocument
      && message.text() === 'Failed to load resource: the server responded with a status of 404 (Not Found)') {
      missingDocument = undefined
      return
    }
    if (message.type() === 'warning' || message.type() === 'error') problems.push(`${message.type()}: ${message.text()}`)
  })
  page.on('pageerror', error => problems.push(`pageerror: ${error.message}`))
  return problems
}

export async function visitMissingDocument(page: Page, path: string) {
  const response = await page.goto(path)
  if (process.env.PLAYWRIGHT_STATIC_ARTIFACT) expect(response?.status()).toBe(404)
}
