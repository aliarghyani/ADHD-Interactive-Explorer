<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import type { Locale } from '../../../domain'

type Step = { src: string, alt: string, line: string }
type Path = { switchLabel: string, steps: readonly Step[] }

const props = defineProps<{
  locale: Locale
  paths: readonly [Path, Path]
  controls: { next: string, back: string, restart: string, failed: string }
}>()

const pathIndex = ref(0)
const index = ref(0)
const path = computed(() => props.paths[pathIndex.value]!)
const current = computed(() => path.value.steps[index.value]!)
const last = computed(() => index.value === path.value.steps.length - 1)
const rtl = computed(() => props.locale === 'fa')
const count = computed(() => {
  const format = new Intl.NumberFormat(rtl.value ? 'fa-IR' : 'en')
  return format.format(index.value + 1) + (rtl.value ? ' از ' : ' of ') + format.format(path.value.steps.length)
})

const stage = ref<HTMLElement>()
const primary = ref<HTMLButtonElement>()
const requested = ref(new Set([current.value.src]))
const previous = ref<string>()
const failed = ref(false)
let navigation = 0
let pending: number | undefined

function preload() {
  const steps = path.value.steps
  for (const neighbor of [steps[index.value - 1], steps[index.value + 1]]) {
    if (neighbor) requested.value.add(neighbor.src)
  }
}

onMounted(preload)

async function show(position: number, branch = pathIndex.value) {
  const target = props.paths[branch]!.steps[position]
  if (!target) return
  const ticket = ++navigation
  pending = position
  failed.value = false
  requested.value.add(target.src)
  await nextTick()
  const image = Array.from(stage.value?.querySelectorAll('img') ?? []).find(img => img.getAttribute('src') === target.src)
  if (!image) return
  try {
    await image.decode()
  }
  catch {
    if (ticket === navigation) {
      pending = undefined
      failed.value = true
      requested.value.delete(target.src)
    }
    return
  }
  if (ticket !== navigation) return
  pending = undefined
  previous.value = current.value.src
  index.value = position
  pathIndex.value = branch
  preload()
  await nextTick()
  primary.value?.focus({ preventScroll: true })
}

function compare() {
  const branch = 1 - pathIndex.value
  const other = props.paths[branch]!.steps
  let shared = 0
  while (shared < index.value && path.value.steps[shared + 1]?.src === other[shared + 1]?.src) shared++
  void show(shared, branch)
}

function move(forward: boolean) {
  if (forward && last.value) return
  void show((pending ?? index.value) + (forward ? 1 : -1))
}

function onKey(event: KeyboardEvent) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  event.preventDefault()
  move((event.key === 'ArrowLeft') === rtl.value)
}

let start: { x: number, y: number, id: number } | undefined
function onStart(event: PointerEvent) {
  if (event.pointerType !== 'touch' || !event.isPrimary) return
  start = { x: event.clientX, y: event.clientY, id: event.pointerId }
  stage.value?.setPointerCapture(event.pointerId)
}

function onEnd(event: PointerEvent) {
  if (!start || start.id !== event.pointerId) return
  const dx = event.clientX - start.x
  const dy = event.clientY - start.y
  start = undefined
  if (Math.abs(dx) > Math.max(38, Math.abs(dy) * 1.5)) move((dx > 0) === rtl.value)
}
</script>

<template>
  <div class="player" :dir="rtl ? 'rtl' : 'ltr'" :lang="locale">
    <figure>
      <div
        ref="stage" class="stage"
        @pointerdown="onStart" @pointerup="onEnd" @pointercancel="start = undefined"
      >
        <img
          v-for="src in requested" :key="src" :src="src"
          :class="{ active: src === current.src, previous: src === previous }"
          :alt="src === current.src ? current.alt : ''"
          :aria-hidden="src !== current.src"
          :fetchpriority="src === current.src ? 'high' : 'low'"
        >
      </div>
      <figcaption aria-live="polite" aria-atomic="true">
        <span class="progress">
          <span class="dots" aria-hidden="true">
            <i v-for="n in path.steps.length" :key="n" :class="{ filled: n <= index + 1 }" />
          </span>
          {{ count }}
        </span>
        <span class="dialogue">{{ current.line }}</span>
      </figcaption>
    </figure>
    <div class="actions" @keydown="onKey">
      <button ref="primary" type="button" class="primary" @click="last ? show(0) : move(true)">
        {{ last ? controls.restart : controls.next }}
      </button>
      <button type="button" :disabled="index === 0" @click="move(false)">{{ controls.back }}</button>
      <button type="button" class="compare" @click="compare">{{ path.switchLabel }}</button>
      <button v-if="index && !last" type="button" class="restart" @click="show(0)">{{ controls.restart }}</button>
      <p v-if="failed" role="alert">{{ controls.failed }}</p>
    </div>
    <div v-if="last" class="ending">
      <slot name="ending" :path-index="pathIndex" />
    </div>
  </div>
</template>

<style scoped src="./short-layout.css"></style>
<style scoped>
.player {
  --stage-height: clamp(24rem, 66svh, 41rem);
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 1rem 2rem;
  align-items: center;
}
figure { display: contents; }
.stage {
  grid-row: 1 / span 2;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  height: var(--stage-height);
  border-radius: var(--app-radius-lg);
  background: #101d24;
  touch-action: pan-y pinch-zoom;
}
img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #101d24;
  opacity: 0;
  transition: opacity .32s ease;
}
img.previous { opacity: 1; transition: none; }
img.active { opacity: 1; z-index: 1; }
figcaption { align-self: end; }
.progress, .dots { display: flex; align-items: center; gap: .65rem; }
.progress { color: var(--app-accent-strong); font-weight: 600; font-variant-numeric: tabular-nums; }
.dots { flex: 1; gap: .3rem; }
.dots i { flex: 1; height: .3rem; border-radius: 1rem; background: var(--app-border); }
.dots .filled { background: var(--app-accent); }
.dialogue {
  display: flex;
  align-items: center;
  font-size: clamp(1.15rem, 2.2vw, 1.55rem);
  font-weight: 700;
  line-height: 1.75;
  min-height: 5.25em;
}
.actions { align-self: start; }
.actions button { flex: 1; }
.actions .primary { flex: 1.6; order: 1; }
.actions .compare, .actions .restart { flex-basis: 100%; order: 2; }
.actions .restart { background: transparent; border-color: transparent; }
.actions button:disabled { opacity: .6; cursor: default; }
.ending { grid-column: 1 / -1; }
@media (max-width: 42rem) {
  .player { grid-template-columns: minmax(0, 1fr); gap: .55rem; }
  .stage {
    grid-row: auto;
    height: clamp(16rem, 50svh, 34rem);
    width: min(100%, 25rem);
    margin-inline: auto;
  }
  .dialogue { min-height: 3.5em; }
}
@media (prefers-reduced-motion: reduce) {
  img { transition: none; }
}
</style>
