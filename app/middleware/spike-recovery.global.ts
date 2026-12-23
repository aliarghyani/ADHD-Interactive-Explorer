export default defineNuxtRouteMiddleware((to) => {
  if (to.matched.length) return

  // Old Spike links can arrive via the static 404 document or client navigation.
  const locale = to.path.match(/^\/(en|fa)\/spike\/map(?:\/|$)/)?.[1]
  if (locale) return navigateTo(`/${locale}/map`, { replace: true })
})
