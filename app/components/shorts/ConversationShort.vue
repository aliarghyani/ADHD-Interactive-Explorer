<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import type { Locale } from '../../../domain'
import { conversationCopy } from '../../../features/shorts/conversation'
import photo from '../../assets/shorts/conversation.webp'
import AppIcon from '../ui/AppIcon.vue'
import AppPanel from '../ui/AppPanel.vue'
import AppPageHeader from '../ui/AppPageHeader.vue'
import SafetyNotice from '../ui/SafetyNotice.vue'
import ShortScene from './ShortScene.vue'

const props = defineProps<{ locale: Locale }>()
const copy = computed(() => conversationCopy[props.locale])
type Scene = 'opening' | 'call' | 'interrupted' | 'uninterrupted'
const scene = ref<Scene>('opening')
const primary = ref<HTMLButtonElement>()
const finished = computed(() => scene.value === 'interrupted' || scene.value === 'uninterrupted')
const action = computed(() => ({
  opening: copy.value.ring,
  call: copy.value.resume,
  interrupted: copy.value.restart,
  uninterrupted: copy.value.retry,
})[scene.value])

async function show(next: Scene) {
  scene.value = next
  await nextTick()
  primary.value?.focus({ preventScroll: true })
}

function advance() {
  if (scene.value === 'opening') return show('call')
  if (scene.value === 'call') return show('interrupted')
  return show('opening')
}
</script>

<template>
  <main class="conversation">
    <AppPageHeader :kicker="copy.draft" :title="copy.heading" />
    <ShortScene
      :image="photo"
      :alt="copy.alt"
      :caption="scene === 'call' ? '…' : copy[scene]"
      :interruption="scene === 'call' ? copy.call : undefined"
      :returned="scene === 'interrupted'"
    />
    <div class="actions">
      <button ref="primary" type="button" class="primary" @click="advance">{{ action }}</button>
      <button v-if="scene !== 'opening'" type="button" @click="show(scene === 'interrupted' ? 'call' : 'opening')">
        {{ copy.back }}
      </button>
      <button v-if="scene !== 'uninterrupted'" type="button" @click="show('uninterrupted')">
        {{ scene === 'interrupted' ? copy.alternate : copy.compare }}
      </button>
    </div>
    <AppPanel v-if="finished" labelledby="conversation-why">
      <h2 id="conversation-why">{{ copy.why }}</h2>
      <p>{{ scene === 'interrupted' ? copy.reason : copy.clear }}</p>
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
    <SafetyNotice :text="copy.note" />
  </main>
</template>

<style scoped>
.conversation {
  max-width: 60rem;
  margin: auto;
  display: grid;
  gap: 1rem;
  grid-template-columns: minmax(0, 1fr);
}
.conversation :deep(.app-page-header__title) { font-size: clamp(1.75rem, 4vw, 2.85rem); }
.actions { display: flex; flex-wrap: wrap; gap: .65rem; }
button, .explore, summary { min-height: 2.75rem; cursor: pointer; font-weight: 700; }
button, .explore {
  padding: .6rem 1rem;
  border-radius: var(--app-radius-md);
  border: 1px solid var(--app-border-strong);
  color: var(--app-accent-strong);
  background: white;
}
button:hover { background: var(--app-accent-soft); }
.primary, .explore { background: var(--app-accent-strong); color: white; border-color: transparent; }
.primary:hover, .explore:hover { background: var(--app-accent); }
h2, h3 { margin-bottom: .45rem; }
.concepts { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-block: 1rem; }
.concepts > div { background: var(--app-surface-quiet); border-radius: var(--app-radius-md); padding: 1rem; }
details { border-block-start: 1px solid var(--app-border); padding-block-start: .5rem; }
summary { color: var(--app-accent-strong); padding-block: .5rem; }
details a { display: inline-block; padding-block: .6rem; text-decoration: underline; }
.explore { display: inline-flex; gap: .7rem; align-items: center; margin-block-start: 1rem; }
@media (max-width: 40rem) {
  .concepts { grid-template-columns: 1fr; }
  .actions button { flex: 1 1 auto; }
}
</style>
