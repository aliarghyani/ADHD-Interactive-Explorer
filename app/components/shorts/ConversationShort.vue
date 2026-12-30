<script setup lang="ts">
import { computed } from 'vue'
import type { Locale } from '../../../domain'
import { conversationCopy, conversationPaths } from '../../../features/shorts/conversation'
import AppIcon from '../ui/AppIcon.vue'
import AppPanel from '../ui/AppPanel.vue'
import AppPageHeader from '../ui/AppPageHeader.vue'
import SafetyNotice from '../ui/SafetyNotice.vue'
import VisualStoryPlayer from './VisualStoryPlayer.vue'

const props = defineProps<{ locale: Locale }>()
const copy = computed(() => conversationCopy[props.locale])
const paths = computed(() => conversationPaths(props.locale))
</script>

<template>
  <main class="conversation">
    <AppPageHeader :kicker="copy.draft" :title="copy.heading" />
    <VisualStoryPlayer :locale="locale" :paths="paths" :controls="copy">
      <template #ending="{ pathIndex }">
        <AppPanel labelledby="conversation-why">
          <h2 id="conversation-why">{{ copy.why }}</h2>
          <p>{{ pathIndex === 0 ? copy.reason : copy.clear }}</p>
          <div class="concepts">
            <div><h3>{{ copy.memory }}</h3><p>{{ copy.memoryText }}</p></div>
            <div><h3>{{ copy.attention }}</h3><p>{{ copy.attentionText }}</p></div>
          </div>
          <details>
            <summary>{{ copy.science }}</summary>
            <p>{{ copy.explanation }}</p>
            <a href="https://www.nimh.nih.gov/research/research-funded-by-nimh/rdoc/constructs/working-memory">{{ copy.source }}</a>
          </details>
          <NuxtLink class="explore" :to="`/${locale}/map/REG2`" :prefetch="false">
            {{ copy.cta }}
            <AppIcon :name="locale === 'fa' ? 'arrow-left' : 'arrow-right'" />
          </NuxtLink>
        </AppPanel>
      </template>
    </VisualStoryPlayer>
    <SafetyNotice :text="copy.note" />
  </main>
</template>

<style scoped src="./short-layout.css"></style>
<style scoped>
h2, h3 { margin-bottom: .45rem; }
.concepts { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-block: 1rem; }
.concepts > div { background: var(--app-surface-quiet); border-radius: var(--app-radius-md); padding: 1rem; }
details { border-block-start: 1px solid var(--app-border); padding-block-start: .5rem; }
details a { display: inline-block; padding-block: .6rem; text-decoration: underline; }
.explore { margin-block-start: 1rem; }
@media (max-width: 40rem) {
  .concepts { grid-template-columns: 1fr; }
}
</style>
