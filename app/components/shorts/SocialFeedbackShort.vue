<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import type { Locale } from '../../../domain'
import { adhdStudy, feedbackCopy, generalStudies } from '../../../features/shorts/social-feedback'
import privatePhoto from '../../assets/shorts/social-private.webp'
import presentationPhoto from '../../assets/shorts/social-presentation.webp'
import AppIcon from '../ui/AppIcon.vue'
import AppPageHeader from '../ui/AppPageHeader.vue'
import AppPanel from '../ui/AppPanel.vue'
import SafetyNotice from '../ui/SafetyNotice.vue'
import ShortScene from './ShortScene.vue'

const props = defineProps<{ locale: Locale }>()
const copy = computed(() => feedbackCopy[props.locale])
const photos = { private: privatePhoto, presentation: presentationPhoto }
type Setting = keyof typeof photos
const active = ref<Setting>('private')
const compared = ref(false)
const controls = ref<HTMLElement>()

function choose(setting: Setting) {
  active.value = setting
  if (setting === 'presentation') compared.value = true
}

async function replay() {
  active.value = 'private'
  compared.value = false
  await nextTick()
  controls.value?.querySelector('button')?.focus()
}
</script>

<template>
  <main class="social-feedback">
    <AppPageHeader :kicker="copy.title" :title="copy.question" />
    <div ref="controls" role="group" :aria-label="copy.choose" class="situations">
      <button
        v-for="(_, setting) in photos"
        :key="setting"
        type="button"
        :aria-pressed="active === setting"
        aria-controls="feedback-scene"
        @click="choose(setting)"
      >
        <AppIcon v-if="active === setting" name="check" />
        {{ copy[setting].label }}
      </button>
    </div>
    <ShortScene
      id="feedback-scene"
      :image="photos[active]"
      :alt="copy[active].alt"
      :context="copy[active].context"
      :caption="copy.quote"
    />
    <p class="draft">{{ copy.draft }}</p>
    <AppPanel v-if="compared" labelledby="feedback-why">
      <h2 id="feedback-why">{{ copy.why }}</h2>
      <p>{{ copy.reflection }}</p>
      <p>{{ copy.comparison }}</p>
      <details>
        <summary>{{ copy.science }}</summary>
        <dl>
          <div v-for="[label, text] in copy.lenses" :key="label">
            <dt>{{ label }}</dt>
            <dd>{{ text }}</dd>
          </div>
        </dl>
      </details>
      <details>
        <summary>{{ copy.brain }}</summary>
        <p>{{ copy.amygdala }}</p>
        <p>{{ copy.evaluation }}</p>
      </details>
      <details>
        <summary>{{ copy.sources }}</summary>
        <h3>{{ copy.general }}</h3>
        <p>{{ copy.scope }}</p>
        <a v-for="study in generalStudies" :key="study.url" :href="study.url">
          <bdi lang="en" dir="ltr">{{ study.claim }}</bdi> · {{ study[locale] }}
        </a>
        <h3>{{ copy.specific }}</h3>
        <p>{{ copy.group }}</p>
        <a :href="adhdStudy.url">
          <bdi lang="en" dir="ltr">{{ adhdStudy.claim }}</bdi> · {{ adhdStudy[locale] }}
        </a>
      </details>
      <SafetyNotice :text="copy.limits" />
      <div class="actions">
        <NuxtLink class="explore" :to="`/${locale}/map/REG2`" :prefetch="false">
          {{ copy.map }}
          <AppIcon :name="locale === 'fa' ? 'arrow-left' : 'arrow-right'" />
        </NuxtLink>
        <button type="button" @click="replay">
          <AppIcon name="rotate" />
          {{ copy.reset }}
        </button>
      </div>
    </AppPanel>
  </main>
</template>

<style scoped>
.social-feedback {
  max-width: 50rem;
  margin: auto;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
}
.social-feedback :deep(.app-page-header__title) { font-size: clamp(1.5rem, 3vw, 2.35rem); }
.situations {
  display: grid;
  grid-template-columns: 1fr 1fr;
  padding: .3rem;
  border-radius: var(--app-radius-lg);
  border: 1px solid var(--app-border);
  background: white;
  gap: .45rem;
}
button, .explore, summary { min-height: 2.9rem; cursor: pointer; font-weight: 700; color: var(--app-accent-strong); }
button, .explore {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: .45rem;
  border-radius: var(--app-radius-md);
  padding: .6rem .8rem;
  line-height: 1.4;
}
button:hover { background: var(--app-accent-soft); }
button[aria-pressed="true"], .explore { background: var(--app-accent-strong); color: white; }
.explore:hover { background: var(--app-accent); }
.draft { margin-top: -.5rem; color: var(--app-text-secondary); font-size: .875rem; }
h2, p { margin-bottom: .65rem; }
details { border-block-start: 1px solid var(--app-border); }
details[open], details:last-of-type { margin-bottom: 1rem; }
summary { padding: .75rem 0; }
dl { display: grid; gap: .8rem; }
dt { color: var(--app-navy); font-weight: 750; }
details h3 { margin-block: .5rem .4rem; }
details a + h3 { margin-top: 1.25rem; }
details a {
  display: block;
  min-height: 2.75rem;
  padding-block: .6rem;
  color: var(--app-accent-strong);
  text-decoration: underline;
  text-underline-offset: .2em;
}
.actions { display: flex; flex-wrap: wrap; gap: .6rem; margin-top: 1rem; }
@media (max-width: 32rem) {
  .situations button { font-size: .93rem; padding-inline: .35rem; gap: .2rem; }
  .actions > * { flex: 1 1 100%; }
}
</style>
