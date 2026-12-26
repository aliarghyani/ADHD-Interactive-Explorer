<script setup lang="ts">
import { safeEvidenceReturnTarget } from '../features/evidence/model'
import { createHomeContent } from '../features/home/home-content'
import { documentAttributesForLocale, switchLocaleInPath } from '../localization'

const { locale, t } = useI18n()
const appConfig = useAppConfig()
const route = useRoute()
const router = useRouter()

const documentLocale = computed<'en' | 'fa'>(() => {
  const routeLocale = Array.isArray(route.params.locale) ? route.params.locale[0] : route.params.locale
  if (routeLocale === 'en' || routeLocale === 'fa') return routeLocale
  return locale.value === 'fa' ? 'fa' : 'en'
})
const documentAttributes = computed(() => documentAttributesForLocale(documentLocale.value))
const alternateLocale = computed<'en' | 'fa'>(() => documentLocale.value === 'en' ? 'fa' : 'en')
const shellContent = computed(() => createHomeContent(t, documentLocale.value))
const switchHref = computed(() => {
  if (!/^\/(en|fa)(?=\/|\?|#|$)/.test(route.fullPath)) return `/${alternateLocale.value}`
  if (route.params.evidenceId && route.query.from !== undefined) {
    // Validate before switching so a mismatched origin cannot become valid in the next locale.
    const origin = safeEvidenceReturnTarget(route.query.from, documentLocale.value)
    return router.resolve({
      path: switchLocaleInPath(route.path, alternateLocale.value),
      query: { ...route.query, from: origin ? switchLocaleInPath(origin, alternateLocale.value) : undefined },
      hash: route.hash,
    }).fullPath
  }
  return switchLocaleInPath(route.fullPath, alternateLocale.value)
})

useHead(() => ({
  htmlAttrs: {
    lang: documentAttributes.value.lang,
    dir: documentAttributes.value.dir,
  },
}))
</script>

<template>
  <UApp :dir="documentAttributes.dir">
    <AppShell
      :locale="documentLocale"
      :direction="documentAttributes.dir"
      :product-name="shellContent.shell.productName"
      :navigation-label="shellContent.shell.navigationLabel"
      :coming-soon-label="shellContent.shell.comingSoonLabel"
      :live-label="t('home.shell.live')"
      :skip-label="shellContent.shell.skipLabel"
      :switch-href="switchHref"
      :switch-label="t('home.shell.switchLocale')"
      :current-path="route.path"
      :navigation="shellContent.navigation"
      :global-disclaimer="appConfig.shellDisclaimer[documentLocale]"
      :support-navigation-label="t('home.shell.supportNavigation')"
      :educational-boundary-label="t('home.shell.educationalBoundary')"
    >
      <NuxtPage />
    </AppShell>
  </UApp>
</template>
