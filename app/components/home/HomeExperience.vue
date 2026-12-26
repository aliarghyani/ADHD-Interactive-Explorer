<script setup lang="ts">
import LibraryExample from './LibraryExample.vue'
import type { HomeContent } from '../../../features/home/home-content'
import AppPageHeader from '../ui/AppPageHeader.vue'
import AppPanel from '../ui/AppPanel.vue'
import SafetyNotice from '../ui/SafetyNotice.vue'
import AppIcon from '../ui/AppIcon.vue'

const props = defineProps<{
  locale: 'en' | 'fa'
  content: HomeContent
  safetyText: string
  comingSoonLabel: string
  liveLabel: string
}>()

function safetyParts(): string[] {
  return props.safetyText.split(/(ADHD)/g).filter(Boolean)
}

const layerIcons = { context: 'pin', regulation: 'sliders', behaviour: 'eye', pattern: 'repeat', domain: 'compass' }
const entryIcons = { map: 'network', behaviours: 'eye', context: 'pin', presentations: 'book' }
</script>

<template>
  <div class="home-experience">
    <AppPanel as="section" class="home-hero" labelledby="home-title">
      <div class="hero-copy">
        <AppPageHeader
          heading-id="home-title"
          :kicker="content.hero.kicker"
          :title="`${content.hero.titleBefore} ADHD ${content.hero.titleAfter}`"
          :summary="content.hero.summary"
        >
          <template #title>
            {{ content.hero.titleBefore }}
            <BidiIsolation direction="ltr">ADHD</BidiIsolation>
            {{ content.hero.titleAfter }}
          </template>
        </AppPageHeader>

        <div class="hero-actions">
          <NuxtLink class="hero-action" :to="'/' + locale + '/map/REG2'" :prefetch="false">
            {{ locale === 'fa' ? 'حافظهٔ کاری روی نقشه' : 'Explore working memory' }}
            <span aria-hidden="true">{{ locale === 'fa' ? '←' : '→' }}</span>
          </NuxtLink>
          <NuxtLink class="hero-behaviours" :to="`/${locale}/behaviours`" :prefetch="false">
            {{ locale === 'fa' ? 'از یک رفتار شروع کنید' : 'Start with a behaviour' }}
          </NuxtLink>
        </div>
      </div>
      <LibraryExample :locale="locale" />
      <SafetyNotice :text="safetyText" kind="global">
        <template v-for="(part, index) in safetyParts()" :key="`${part}-${index}`">
          <BidiIsolation v-if="part === 'ADHD'" direction="ltr">ADHD</BidiIsolation>
          <template v-else>{{ part }}</template>
        </template>
      </SafetyNotice>
      <ul class="home-safety-boundaries" :aria-label="content.hero.kicker">
        <li v-for="boundary in content.hero.boundaries" :key="boundary">{{ boundary }}</li>
      </ul>
    </AppPanel>

    <section class="home-section" aria-labelledby="explore-title">
      <div class="home-section__heading">
        <p>{{ content.explore.kicker }}</p>
        <h2 id="explore-title">{{ content.explore.title }}</h2>
        <p>{{ content.explore.introduction }}</p>
      </div>

      <div class="home-entries">
        <AppPanel
          v-for="entry in content.entryPoints"
          :key="entry.id"
          as="div"
          :tone="entry.available ? 'primary' : 'quiet'"
          class="home-entry"
          :data-entry="entry.id"
          :class="{ 'home-entry--available': entry.available }"
        >
          <span class="home-card-icon"><AppIcon :name="entryIcons[entry.id]" /></span>
          <h3>{{ entry.title }}</h3>
          <p>{{ entry.description }}</p>
          <span v-if="(entry.id === 'behaviours' || entry.id === 'context' || entry.id === 'presentations') && entry.available" class="home-entry__live">{{ liveLabel }}</span>
          <NuxtLink
            v-if="entry.available && entry.href"
            class="home-entry__link"
            :to="entry.href"
            :aria-label="`${entry.title}: ${entry.eyebrow}`"
          >
            {{ entry.eyebrow }}
            <AppIcon :name="locale === 'fa' ? 'arrow-left' : 'arrow-right'" />
          </NuxtLink>
          <span v-else class="home-entry__unavailable" aria-disabled="true">
            {{ comingSoonLabel }}
          </span>
        </AppPanel>
      </div>
    </section>

    <section class="home-section" aria-labelledby="clinical-title">
      <div class="home-section__heading">
        <p>{{ content.clinical.kicker }}</p>
        <h2 id="clinical-title">{{ content.clinical.title }}</h2>
        <p>{{ content.clinical.introduction }}</p>
      </div>

      <div class="home-distinction" role="list">
        <AppPanel as="div" tone="quiet" role="listitem" class="home-distinction__card">
          <span class="home-card-icon home-card-icon--clinical"><AppIcon name="shield" /></span>
          <h3>{{ content.clinical.anchorLabel }}</h3>
          <BidiIsolation v-if="locale === 'fa'" direction="ltr" class="home-canonical-term">Clinical Anchor</BidiIsolation>
          <p>{{ content.clinical.anchorDescription }}</p>
        </AppPanel>
        <span class="home-distinction__operator" aria-hidden="true">≠</span>
        <AppPanel as="div" tone="quiet" role="listitem" class="home-distinction__card">
          <span class="home-card-icon home-card-icon--regulation"><AppIcon name="sliders" /></span>
          <h3>{{ content.clinical.regulationLabel }}</h3>
          <BidiIsolation v-if="locale === 'fa'" direction="ltr" class="home-canonical-term">Regulation</BidiIsolation>
          <p>{{ content.clinical.regulationDescription }}</p>
        </AppPanel>
        <span class="home-distinction__operator" aria-hidden="true">≠</span>
        <AppPanel as="div" tone="quiet" role="listitem" class="home-distinction__card">
          <span class="home-card-icon home-card-icon--behaviour"><AppIcon name="eye" /></span>
          <h3>{{ content.clinical.behaviourLabel }}</h3>
          <BidiIsolation v-if="locale === 'fa'" direction="ltr" class="home-canonical-term">Observable Behaviour</BidiIsolation>
          <p>{{ content.clinical.behaviourDescription }}</p>
        </AppPanel>
      </div>
      <p class="home-boundary"><span aria-hidden="true">—</span> {{ content.clinical.boundary }}</p>
    </section>

    <section class="home-section" aria-labelledby="model-title">
      <div class="home-section__heading">
        <p>{{ content.model.kicker }}</p>
        <h2 id="model-title">{{ content.model.title }}</h2>
        <p>{{ content.model.introduction }}</p>
      </div>

      <AppPanel as="div" class="home-model" tone="secondary">
        <ol class="home-model__layers">
          <li v-for="(layer, index) in content.modelLayers" :key="layer.id">
            <div class="home-model__step" :data-layer="layer.id">
              <span class="home-card-icon"><AppIcon :name="layerIcons[layer.id]" /></span>
              <div>
                <h3>{{ layer.label }}</h3>
                <BidiIsolation direction="ltr" class="home-canonical-term">{{ layer.canonical }}</BidiIsolation>
                <p>{{ layer.description }}</p>
              </div>
            </div>
            <span v-if="index < content.modelLayers.length - 1" class="home-model__connector" aria-hidden="true">↓</span>
          </li>
        </ol>
        <div class="home-model__feedback">
          <AppIcon name="repeat" />
          <div>
            <h3>{{ content.model.feedbackLabel }}</h3>
            <BidiIsolation direction="ltr" class="home-canonical-term">Feedback</BidiIsolation>
            <p>{{ content.model.feedbackDescription }}</p>
          </div>
        </div>
      </AppPanel>
      <p class="home-model__caution">{{ content.model.caution }}</p>
    </section>

    <section class="home-section" aria-labelledby="network-title">
      <div class="home-section__heading">
        <p>{{ content.network.kicker }}</p>
        <h2 id="network-title">{{ content.network.title }}</h2>
        <p>{{ content.network.introduction }}</p>
      </div>

      <div class="home-network" role="list">
        <AppPanel as="div" role="listitem" tone="quiet" class="home-network__card">
          <span class="home-card-icon"><AppIcon name="network" /></span>
          <h3>{{ content.network.behaviourTitle }}</h3>
          <p>{{ content.network.behaviourDescription }}</p>
        </AppPanel>
        <AppPanel as="div" role="listitem" tone="quiet" class="home-network__card">
          <span class="home-card-icon"><AppIcon name="layers" /></span>
          <h3>{{ content.network.regulationTitle }}</h3>
          <p>{{ content.network.regulationDescription }}</p>
        </AppPanel>
        <AppPanel as="div" role="listitem" tone="quiet" class="home-network__card">
          <span class="home-card-icon"><AppIcon name="pin" /></span>
          <h3>{{ content.network.contextTitle }}</h3>
          <p>{{ content.network.contextDescription }}</p>
        </AppPanel>
      </div>
    </section>

    <details class="home-disclosure">
      <summary>{{ content.disclosure.summary }}</summary>
      <div>
        <p>{{ content.disclosure.paragraphOne }}</p>
        <p>{{ content.disclosure.paragraphTwo }}</p>
      </div>
    </details>
  </div>
</template>

<style scoped>
.home-experience {
  display: grid;
  gap: clamp(3rem, 5vw, 4.5rem);
}


.home-hero {
  --app-text: #f9f8ff;
  --app-text-secondary: #c8c9df;
  --app-accent-strong: #75ead5;
  --app-surface-secondary: #191c32;
  --app-border: #393c59;
  color: var(--app-text);
  background: radial-gradient(ellipse at 90% 0%, #233d49 0, transparent 55%), #111426;
  overflow: hidden;
}
.home-hero :deep(.app-panel__content) {
  display: grid;
  align-items: center;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.5rem 5%;
  padding: clamp(1.25rem, 3vw, 3rem);
}
.home-hero :deep(.app-page-header__title) {
  color: #fafaff;
  font-size: clamp(2rem, 3.5vw, 3.5rem);
}
.home-hero :deep(.app-page-header__title bdi) { color: #80ebda; }
.hero-actions { display: flex; align-items: center; flex-wrap: wrap; gap: .35rem 1.25rem; margin-top: 1.3rem; }
.hero-actions a:focus-visible { outline-color: #ffbd71; }
.hero-behaviours { color: #e4e6f8; padding-block: .6rem; font-weight: 700; text-decoration: underline; }
.hero-behaviours:hover { color: var(--app-accent-strong); }
.hero-action:hover { background: #adf5e8; }
.hero-action {
  display: inline-flex;
  gap: 1rem;
  padding: .65rem 1.2rem;
  background: #76ead7;
  border-radius: 2rem;
  color: #092621;
  font-weight: 700;
}
.home-hero :deep(.app-safety-notice), .home-safety-boundaries { grid-column: 1 / -1; }
.home-hero :deep(.app-safety-notice) { background: #191c32; border-color: #676793; }
.home-hero :deep(.app-safety-notice [data-slot="description"]) { color: #e4e6f8; }
@media (max-width: 52rem) {
  .home-hero :deep(.app-panel__content) { grid-template-columns: minmax(0, 1fr); }
  .home-hero :deep(.app-page-header__title) { font-size: 1.75rem; }
}

.home-safety-boundaries {
  display: flex;
  flex-wrap: wrap;
  gap: var(--app-space-2);
  margin: calc(var(--app-space-4) * -1) 0 0;
  padding: 0;
  color: var(--app-text-secondary);
  font-size: 0.78rem;
  font-weight: 750;
  list-style: none;
}

.home-safety-boundaries li {
  padding: 0.2rem 0.55rem;
  border: 1px solid var(--app-border);
  border-radius: 999px;
  background: var(--app-surface-secondary);
}

.home-entry__live {
  width: fit-content;
  padding: 0.15rem 0.55rem;
  border: 1px solid var(--app-accent);
  border-radius: 999px;
  background: var(--app-accent-soft);
  color: var(--app-accent-strong);
  font-size: 0.72rem;
  font-weight: 800;
}

.home-section {
  display: grid;
  gap: var(--app-space-6);
}

.home-section__heading {
  max-width: 52rem;
}

.home-section__heading > p:first-child,
.home-entry__eyebrow {
  margin: 0 0 var(--app-space-2);
  color: var(--app-accent-strong);
  font-size: 0.76rem;
  font-weight: 820;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

[dir="rtl"] .home-section__heading > p:first-child,
[dir="rtl"] .home-entry__eyebrow {
  letter-spacing: 0;
}

.home-section__heading h2 {
  margin: 0;
  font-size: clamp(1.5rem, 2.4vw, 2.35rem);
  letter-spacing: -0.025em;
  line-height: 1.15;
}

[dir="rtl"] .home-section__heading h2 {
  letter-spacing: 0;
  line-height: 1.4;
}

.home-section__heading > p:last-child,
.home-distinction__card p,
.home-model p,
.home-network__card p,
.home-entry > :deep(.app-panel__content) > p,
.home-disclosure p {
  color: var(--app-text-secondary);
  line-height: 1.75;
}

.home-section__heading > p:last-child {
  margin: var(--app-space-3) 0 0;
}

.home-distinction {
  display: grid;
  grid-template-columns: 1fr auto 1fr auto 1fr;
  align-items: stretch;
  gap: var(--app-space-3);
}

.home-distinction__card :deep(.app-panel__content) {
  height: 100%;
}

.home-card-icon {
  display: inline-flex;
  width: 3rem;
  height: 3rem;
  align-items: center;
  justify-content: center;
  border: 1px solid rgb(15 118 110 / 10%);
  border-radius: 1rem;
  background: #e3f3ef;
  color: #176f65;
  font-size: 1.35rem;
}
.home-card-icon--clinical { background: #edf0f7; color: #516181; }
.home-card-icon--behaviour, [data-entry="behaviours"] .home-card-icon { background: #e8edff; color: #485ea0; }
[data-entry="context"] .home-card-icon, [data-layer="context"] .home-card-icon { background: #fbf0d7; color: #896322; }
[data-entry="presentations"] .home-card-icon, [data-layer="pattern"] .home-card-icon { background: #f0eafa; color: #7956a3; }
[data-layer="domain"] .home-card-icon { background: #fae9e3; color: #a45b40; }
.home-distinction__card { background: white; border-block-start: 3px solid #d5dce9; }
.home-distinction__card:nth-child(3) { border-block-start-color: #b7d9cc; }
.home-distinction__card:nth-child(5) { border-block-start-color: #c9d4f1; }
.home-network__card { background: white; }
.home-network__card :deep(.app-panel__content) { padding: 1.5rem; }

.home-distinction__card h3,
.home-model h3,
.home-network h3,
.home-entry h3 {
  margin: var(--app-space-2) 0 0;
  font-size: 1.15rem;
}

.home-distinction__card p,
.home-model p,
.home-network__card p,
.home-entry > :deep(.app-panel__content) > p {
  margin: var(--app-space-3) 0 0;
}

.home-distinction__operator {
  align-self: center;
  color: var(--app-accent-strong);
  font-size: 1.7rem;
  font-weight: 800;
}

.home-canonical-term {
  display: inline-block;
  margin-block-start: var(--app-space-2);
  color: var(--app-text-secondary);
  font-size: 0.75rem;
  font-weight: 750;
}

.home-boundary,
.home-model__caution {
  max-width: 60rem;
  margin: 0;
  color: var(--app-text-secondary);
  font-weight: 650;
}

.home-model :deep(.app-panel__content) {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--app-space-6);
  padding: clamp(1rem, 2vw, 1.5rem);
}

.home-model__layers {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: var(--app-space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.home-model__layers li {
  display: contents;
}

.home-model__step {
  min-width: 0;
  padding: var(--app-space-4);
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-md);
  background: var(--app-surface-primary);
}

.home-model__connector {
  display: none;
}

.home-model__feedback {
  display: flex;
  align-items: flex-start;
  gap: var(--app-space-3);
  padding: var(--app-space-5);
  border-inline-start: 0.25rem solid var(--app-accent);
  border-radius: var(--app-radius-md);
  background: var(--app-accent-soft);
}

.home-model__feedback > span {
  color: var(--app-accent-strong);
  font-size: 1.8rem;
  line-height: 1;
}

.home-network,
.home-entries {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--app-space-4);
}

.home-network__card :deep(.app-panel__content),
.home-entry :deep(.app-panel__content) {
  height: 100%;
}

.home-network__card > :deep(.app-panel__content) > span:first-child {
  color: var(--app-accent-strong);
  font-family: var(--app-font-mono);
  font-weight: 800;
}

.home-entries {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.home-entry {
  position: relative;
}

.home-entry--available {
  border-color: var(--app-border);
  box-shadow: var(--app-shadow-sm);
  transition: box-shadow var(--app-motion-standard), border-color var(--app-motion-standard), transform var(--app-motion-standard);
}

.home-entry--available:hover, .home-entry--available:focus-within { border-color: var(--app-accent); box-shadow: var(--app-shadow-md); transform: translateY(-3px); }
.home-entry :deep(.app-panel__content) { display: flex; flex-direction: column; align-items: flex-start; }
.home-entry :deep([data-slot="body"]) { height: 100%; }
.home-entry__live { margin-block-start: .75rem; }
.home-entry__link { margin-block-start: auto; padding-block-start: 1rem; width: 100%; justify-content: space-between; }
.home-entry__link,
.home-entry__unavailable {
  display: inline-flex;
  align-items: center;
  gap: var(--app-space-2);
  font-weight: 800;
}

.home-entry__link::after {
  position: absolute;
  content: "";
  inset: 0;
  border-radius: var(--app-radius-lg);
}

.home-entry__unavailable {
  padding: 0.25rem 0.55rem;
  border: 1px solid var(--app-border);
  border-radius: 999px;
  color: var(--app-text-muted);
  font-size: 0.78rem;
}

.home-disclosure {
  padding: 1.25rem 1.5rem;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-lg);
  background: white;
}

.home-disclosure summary {
  width: fit-content;
  color: var(--app-accent-strong);
  cursor: pointer;
  font-weight: 800;
}

.home-disclosure > div {
  max-width: 52rem;
  padding-block-start: var(--app-space-3);
}

@media (max-width: 70rem) {
  .home-model :deep(.app-panel__content) {
    grid-template-columns: 1fr;
  }

  .home-model__layers {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .home-model__layers li:last-child { grid-column: 1 / -1; display: block; }

  .home-entries {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 47.99rem) {
  .home-experience {
    gap: 2.75rem;
  }

  .home-hero :deep(.app-panel__content) {
    padding: var(--app-space-5);
  }

  .home-distinction,
  .home-network,
  .home-entries,
  .home-model__layers {
    grid-template-columns: 1fr;
  }

  .home-distinction__operator {
    justify-self: center;
    transform: rotate(90deg);
  }

  .home-model__layers li {
    display: grid;
    gap: var(--app-space-2);
  }

  .home-model__connector {
    display: block;
    justify-self: center;
    color: var(--app-accent-strong);
    font-size: 1.35rem;
  }
}
</style>
