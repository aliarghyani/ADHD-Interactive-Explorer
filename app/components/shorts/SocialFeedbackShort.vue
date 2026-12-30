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
import VisualStoryPlayer from './VisualStoryPlayer.vue'

const props = defineProps<{ locale: Locale }>()
const copy = computed(() => feedbackCopy[props.locale])
const settings = ['private', 'presentation'] as const
const photos = { private: privatePhoto, presentation: presentationPhoto }
const paths = computed(() => [{
  steps: settings.map(setting => ({
    ...copy.value[setting],
    src: photos[setting],
    line: copy.value.quote,
  })),
}] as const)
const compared = ref(false)
const controls = ref<HTMLElement>()

function onChange(index: number) {
  if (index === 1) compared.value = true
}

async function replay(show: (index: number) => Promise<boolean>) {
  if (!await show(0)) return
  compared.value = false
  await nextTick()
  controls.value?.querySelector('button')?.focus()
}
</script>

<template>
  <main class="social-feedback">
    <AppPageHeader :kicker="copy.title" :title="copy.question" />
    <VisualStoryPlayer
      scene-id="feedback-scene" :locale="locale" :paths="paths" :controls="copy"
      @change="onChange"
    >
      <template #controls="{ index, show }">
        <div ref="controls" role="group" :aria-label="copy.choose" class="situations">
          <button
            v-for="(setting, i) in settings"
            :key="setting"
            type="button"
            :aria-pressed="index === i"
            aria-controls="feedback-scene"
            @click="show(i)"
          >
            <AppIcon v-if="index === i" name="check" />
            {{ copy[setting].label }}
          </button>
        </div>
      </template>
      <template #ending="{ show }">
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
            <button type="button" @click="replay(show)">
              <AppIcon name="rotate" />
              {{ copy.reset }}
            </button>
          </div>
        </AppPanel>
      </template>
    </VisualStoryPlayer>
  </main>
</template>

<style scoped src="./short-layout.css"></style>
<style scoped>
.situations {
  display: grid;
  grid-template-columns: 1fr 1fr;
  padding: .3rem;
  border-radius: var(--app-radius-lg);
  border: 1px solid var(--app-border);
  background: white;
  gap: .45rem;
}
.draft { color: var(--app-text-secondary); font-size: .875rem; }
h2, p { margin-bottom: .65rem; }
details { border-block-start: 1px solid var(--app-border); }
details[open], details:last-of-type { margin-bottom: 1rem; }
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
.actions { margin-top: 1rem; }
@media (max-width: 32rem) {
  .situations button { font-size: .93rem; padding-inline: .35rem; gap: .2rem; }
  .actions > * { flex: 1 1 100%; }
}
</style>
