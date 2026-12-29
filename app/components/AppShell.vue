<script setup lang="ts">
import type { HomeNavigationItem } from '../../features/home/home-content'
import AppIcon from './ui/AppIcon.vue'

const props = defineProps<{
  locale: 'en' | 'fa'
  direction: 'ltr' | 'rtl'
  productName: string
  navigationLabel: string
  comingSoonLabel: string
  liveLabel: string
  skipLabel: string
  switchHref: string
  switchLabel: string
  currentPath: string
  navigation: readonly HomeNavigationItem[]
  globalDisclaimer: string
  supportNavigationLabel: string
  educationalBoundaryLabel: string
}>()
const hydrated = ref(false)

onMounted(() => {
  hydrated.value = true
})

function isCurrent(item: HomeNavigationItem): boolean {
  if (!item.href) return false
  if (item.id === 'home') return item.href === props.currentPath
  return props.currentPath === item.href || props.currentPath.startsWith(`${item.href}/`)
}
</script>

<template>
  <div class="app-shell" :dir="direction" :data-locale="locale" :data-hydrated="hydrated">
    <a class="app-shell__skip-link" href="#main-content">{{ skipLabel }}</a>

    <header class="app-shell__header">
      <NuxtLink class="app-shell__brand" :to="`/${locale}`" :prefetch="false">
        <svg class="app-shell__mark" viewBox="0 0 36 36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6">
          <ellipse cx="18" cy="18" rx="8" ry="17" transform="rotate(42 18 18)" />
          <ellipse cx="18" cy="18" rx="8" ry="17" transform="rotate(-42 18 18)" />
          <circle cx="18" cy="18" r="2" fill="currentColor" />
        </svg>
        <span><BidiIsolation direction="ltr">ADHD</BidiIsolation> {{ productName }}</span>
      </NuxtLink>

      <div class="app-shell__utilities">
        <nav class="app-shell__nav" :aria-label="navigationLabel">
          <ul>
            <li v-for="item in navigation" :key="item.id">
              <NuxtLink
                v-if="item.available && item.href"
                class="app-shell__nav-link"
                :class="{ 'app-shell__nav-link--current': isCurrent(item), 'app-shell__nav-link--supporting': item.id === 'methodology' || item.id === 'about' }"
                :to="item.href"
                :prefetch="false"
                :aria-current="isCurrent(item) ? 'page' : undefined"
              >
                {{ item.label }}
                <span v-if="item.id === 'behaviours' || item.id === 'context' || item.id === 'presentations' || item.id === 'evidence'" class="app-shell__status app-shell__status--live">{{ liveLabel }}</span>
              </NuxtLink>
              <span v-else class="app-shell__nav-link app-shell__nav-link--disabled" aria-disabled="true">
                {{ item.label }}
                <span class="app-shell__status">{{ comingSoonLabel }}</span>
              </span>
            </li>
          </ul>
        </nav>

        <NuxtLink
          class="app-shell__locale-link"
          :to="switchHref"
          :prefetch="false"
          :hreflang="locale === 'en' ? 'fa' : 'en'"
        >
          <AppIcon name="globe" />
          {{ switchLabel }}
        </NuxtLink>
      </div>
    </header>

    <div id="main-content" class="app-shell__main" tabindex="-1">
      <slot />
    </div>

    <footer class="app-shell__footer">
      <div>
        <p class="app-shell__footer-label">{{ educationalBoundaryLabel }}</p>
        <p>{{ globalDisclaimer }}</p>
      </div>
      <nav :aria-label="supportNavigationLabel">
        <NuxtLink :to="`/${locale}/methodology`" :prefetch="false">{{ navigation.find((item) => item.id === 'methodology')?.label }}</NuxtLink>
        <NuxtLink :to="`/${locale}/about`" :prefetch="false">{{ navigation.find((item) => item.id === 'about')?.label }}</NuxtLink>
        <NuxtLink :to="`/${locale}/evidence`" :prefetch="false">{{ navigation.find((item) => item.id === 'evidence')?.label }}</NuxtLink>
      </nav>
    </footer>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
}

.app-shell__skip-link {
  position: fixed;
  z-index: 50;
  inset-block-start: var(--app-space-3);
  inset-inline-start: var(--app-space-3);
  padding: var(--app-space-2) var(--app-space-4);
  border-radius: var(--app-radius-sm);
  background: var(--app-text);
  color: white;
  transform: translateY(-180%);
}

.app-shell__skip-link:focus {
  transform: translateY(0);
}

.app-shell__header {
  display: flex;
  width: min(90rem, calc(100% - 2rem));
  align-items: center;
  justify-content: space-between;
  gap: var(--app-space-5);
  margin-inline: auto;
  padding-block: var(--app-space-4);
}

.app-shell__brand {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: var(--app-space-3);
  color: var(--app-text);
  font-weight: 820;
  text-decoration: none;
}

.app-shell__mark {
  display: grid;
  width: 2.65rem;
  aspect-ratio: 1;
  place-items: center;
  padding: 7px;
  border: 1px solid #c9e2dd;
  border-radius: .85rem;
  background: #e7f3ef;
  color: var(--app-accent-strong);
  font-family: var(--app-font-mono);
}

.app-shell__utilities,
.app-shell__nav ul {
  display: flex;
  align-items: center;
  gap: var(--app-space-2);
}

.app-shell__nav ul {
  flex-wrap: wrap;
  justify-content: flex-end;
  margin: 0;
  padding: 0;
  list-style: none;
}

.app-shell__nav-link,
.app-shell__locale-link {
  display: inline-flex;
  min-height: 2.75rem;
  align-items: center;
  gap: var(--app-space-2);
  padding: 0.45rem 0.7rem;
  border-radius: var(--app-radius-sm);
  color: var(--app-text-secondary);
  font-size: 0.88rem;
  font-weight: 720;
  text-decoration: none;
}

.app-shell__nav-link:hover,
.app-shell__nav-link--current {
  background: var(--app-accent-soft);
  color: var(--app-accent-strong);
}

.app-shell__nav-link--supporting {
  font-weight: 650;
}

.app-shell__nav-link--disabled {
  color: var(--app-text-muted);
  cursor: not-allowed;
}

.app-shell__status {
  padding: 0.05rem 0.35rem;
  border: 1px solid var(--app-border);
  border-radius: 999px;
  font-size: 0.62rem;
  font-weight: 800;
  white-space: nowrap;
}

.app-shell__status--live {
  border-color: var(--app-accent);
  background: var(--app-accent-soft);
  color: var(--app-accent-strong);
}

.app-shell__locale-link {
  flex: 0 0 auto;
  border: 1px solid var(--app-border-strong);
  color: var(--app-accent-strong);
}

.app-shell__main {
  width: min(90rem, calc(100% - 2rem));
  margin-inline: auto;
  padding-block: var(--app-space-4) var(--app-space-7);
}

.app-shell__footer {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  width: min(90rem, calc(100% - 2rem));
  gap: var(--app-space-5);
  margin-inline: auto;
  padding-block: var(--app-space-6);
  border-block-start: 1px solid var(--app-border);
  color: var(--app-text-secondary);
}

.app-shell__footer p { max-width: 65ch; margin: 0; }
.app-shell__footer-label { color: var(--app-text); font-size: .78rem; font-weight: 800; }
.app-shell__footer nav { display: flex; flex-wrap: wrap; align-content: flex-start; justify-content: flex-end; gap: var(--app-space-3); }
.app-shell__footer a { font-weight: 720; }

@media (max-width: 52rem) {
  .app-shell__footer { grid-template-columns: 1fr; }
  .app-shell__footer nav { justify-content: flex-start; }
}

.app-shell__header { border-bottom: 1px solid var(--app-border); }
.app-shell__status--live { display: none; }
.app-shell__locale-link { border-radius: 2rem; }
.app-shell__nav-link { border-radius: 2rem; padding-inline: .62rem; }
@media (max-width: 74rem) {
  .app-shell__header {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: .5rem;
    padding-block: .6rem;
  }
  .app-shell__utilities { display: contents; }
  .app-shell__nav { grid-column: 1 / -1; min-width: 0; }
  .app-shell__nav ul { justify-content: flex-start; gap: .15rem .25rem; }
  .app-shell__nav-link { min-height: 2.5rem; padding: .35rem .5rem; }
  .app-shell__locale-link { grid-column: 2; grid-row: 1; }
  .app-shell__brand { gap: .4rem; font-size: .94rem; }
}
/* Keep the Persian navigation in two rows while Shabnam replaces the fallback. */
@media (max-width: 32rem) {
  .app-shell[dir="rtl"] .app-shell__nav ul {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  .app-shell[dir="rtl"] .app-shell__nav-link {
    display: flex;
    justify-content: center;
    min-height: 4rem;
    padding-inline: .15rem;
    text-align: center;
    overflow-wrap: anywhere;
  }
}
.app-shell__nav-link--current { box-shadow: inset 0 -2px 0 var(--app-accent); }
.app-shell__locale-link:hover { background: var(--app-accent-soft); }
</style>
