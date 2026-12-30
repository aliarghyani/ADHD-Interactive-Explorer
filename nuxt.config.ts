import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { getHomeSafetyText } from './features/home/home-safety.server'

const canonicalNodes = JSON.parse(
  readFileSync(new URL('./knowledge/source/graph/nodes.json', import.meta.url), 'utf8'),
) as { nodes: Array<{ id: string }> }
const systemMapRoutes = ['en', 'fa'].flatMap((locale) => [
  `/${locale}/map`,
  ...canonicalNodes.nodes.map((node) => `/${locale}/map/${node.id}`),
])
const behaviourEntries = JSON.parse(
  readFileSync(new URL('./knowledge/source/behaviours/behaviours.json', import.meta.url), 'utf8'),
) as { behaviours: Array<{ behaviourId: string }> }
const behaviourRoutes = ['en', 'fa'].flatMap((locale) => [
  `/${locale}/behaviours`,
  ...behaviourEntries.behaviours.map((entry) => `/${locale}/behaviours/${entry.behaviourId}`),
])
const contextEntries = JSON.parse(
  readFileSync(new URL('./knowledge/source/context/contexts.json', import.meta.url), 'utf8'),
) as { contextIds: string[] }
const contextRoutes = ['en', 'fa'].flatMap((locale) => [
  `/${locale}/context`,
  ...contextEntries.contextIds.map((contextId) => `/${locale}/context/${contextId}`),
])
const presentationEntries = JSON.parse(
  readFileSync(new URL('./knowledge/source/presentations/presentations.json', import.meta.url), 'utf8'),
) as { presentations: Array<{ id: string, status: string }> }
const presentationRoutes = ['en', 'fa'].flatMap((locale) => [
  `/${locale}/presentations`,
  ...presentationEntries.presentations
    .filter((entry) => entry.status === 'current-formal')
    .map((entry) => `/${locale}/presentations/${entry.id}`),
])
const evidenceEntries = JSON.parse(
  readFileSync(new URL('./knowledge/source/evidence/evidence.json', import.meta.url), 'utf8'),
) as { evidence: Array<{ id: string }> }
const evidenceRoutes = ['en', 'fa'].flatMap((locale) => [
  `/${locale}/evidence`,
  ...evidenceEntries.evidence.map((entry) => `/${locale}/evidence/${entry.id}`),
])
const supportingRoutes = ['en', 'fa'].flatMap((locale) => [
  `/${locale}/methodology`,
  `/${locale}/about`,
])
const systemMapPageSource = 'pages/[locale]/map/[[nodeId]].vue'
const desktopSystemMapSource = 'components/system-map/DesktopSystemMap.client.vue'
const reviewShorts = process.env.ADHD_REVIEW_SHORTS === '1'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  // Resolve only the selected component so the release never imports draft copy or artwork.
  alias: {
    '#stress-scope': fileURLToPath(new URL(process.env.ADHD_REVIEW_KNOWLEDGE === '1'
      ? './knowledge/candidates/03h.ts'
      : './knowledge/candidates/none.ts', import.meta.url)),
    '#home-example': fileURLToPath(new URL(reviewShorts
      ? './app/components/shorts/ReviewShorts.vue'
      : './app/components/home/LibraryExample.vue', import.meta.url)),
  },
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui',
    '@nuxtjs/i18n',
    (_options, nuxt) => {
      nuxt.hook('pages:extend', (pages) => {
        function excludeUnpublishedPages(routes: typeof pages) {
          for (let index = routes.length - 1; index >= 0; index--) {
            const page = routes[index]
            const file = page?.file?.replaceAll('\\', '/') ?? ''
            const excludeSpike = file.includes('/pages/[locale]/spike/') && !(nuxt.options.dev && process.env.ADHD_ENABLE_SPIKE === '1')
            const excludeShort = file.includes('/pages/[locale]/shorts/') && !reviewShorts
            if (excludeSpike || excludeShort) routes.splice(index, 1)
            else if (page?.children) excludeUnpublishedPages(page.children)
          }
        }
        excludeUnpublishedPages(pages)
      })
    },
  ],
  // Static fallback entries have no prerendered route payload. Ship only these two sentences.
  appConfig: {
    shellDisclaimer: { en: getHomeSafetyText('en'), fa: getHomeSafetyText('fa') },
  },
  ui: {
    fonts: false,
    colorMode: false,
  },
  css: ['~/assets/main.css', '~/assets/system-map.css'],
  icon: {
    customCollections: [{ prefix: 'explorer', dir: './app/assets/icons' }],
    clientBundle: { includeCustomCollections: true },
    provider: 'none',
  },
  devtools: { enabled: false },
  app: {
    head: {
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },
  i18n: {
    defaultLocale: 'en',
    detectBrowserLanguage: false,
    langDir: 'locales',
    locales: [
      { code: 'en', name: 'English', language: 'en', dir: 'ltr', file: 'en.json' },
      { code: 'fa', name: 'فارسی', language: 'fa', dir: 'rtl', file: 'fa.json' },
    ],
    strategy: 'prefix',
  },
  nitro: {
    prerender: {
      routes: [
        '/en',
        '/fa',
        ...systemMapRoutes,
        ...behaviourRoutes,
        ...contextRoutes,
        ...presentationRoutes,
        ...evidenceRoutes,
        ...supportingRoutes,
        ...(reviewShorts ? [
          '/en/shorts/conversation', '/fa/shorts/conversation',
          '/en/shorts/social-feedback', '/fa/shorts/social-feedback',
        ] : []),
      ],
    },
  },
  routeRules: {
    '/': { redirect: '/en' },
  },
  hooks: {
    'build:manifest': (manifest) => {
      // The player requests its neighbors. Avoid prefetching the entire story
      // from the home and conversation chunks before the reader takes a step.
      for (const [source, asset] of Object.entries(manifest)) {
        if (!/^assets\/shorts\/0[1-8]-.*\.webp$/.test(source)) continue
        asset.prefetch = false
        const fingerprinted = manifest[asset.file]
        if (fingerprinted) fingerprinted.prefetch = false
      }

      const systemMapPage = manifest[systemMapPageSource]

      // The desktop graph is a real dynamic import, but an SSR resource hint would
      // download it on small screens before the client media gate can run. Removing
      // only that hint preserves the on-demand import for desktop clients.
      if (systemMapPage?.dynamicImports) {
        systemMapPage.dynamicImports = systemMapPage.dynamicImports.filter(
          source => source !== desktopSystemMapSource,
        )
      }
    },
  },
  typescript: {
    strict: true,
    typeCheck: true,
  },
})
