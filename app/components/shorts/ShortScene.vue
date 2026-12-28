<script setup lang="ts">
defineProps<{
  image: string
  alt: string
  caption: string
  context?: string
  interruption?: string
  returned?: boolean
}>()
</script>

<template>
  <figure class="short-scene" :class="{ interrupted: interruption, returned, contextual: context }">
    <img :key="image" :src="image" :alt="alt" width="1536" height="1024">
    <figcaption aria-live="polite" aria-atomic="true">
      <span v-if="context" class="context">{{ context }}</span>
      <span v-if="interruption" class="incoming">
        <span aria-hidden="true">☎</span>
        {{ interruption }}
      </span>
      <span class="dialogue">{{ caption }}</span>
    </figcaption>
  </figure>
</template>

<style scoped>
.short-scene {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  border-radius: var(--app-radius-lg);
  background: #1a3028;
  aspect-ratio: 16 / 9;
}
img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform .8s, filter .5s;
}
.interrupted img { transform: scale(1.05); filter: brightness(.7); }
.returned img { transform: scale(1.1); filter: saturate(.8); }
figcaption {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: flex-start;
  background: linear-gradient(transparent 35%, rgb(10 22 17 / 94%));
  color: white;
  font-weight: 700;
}
.dialogue {
  padding: clamp(1rem, 3vw, 1.6rem);
  font-size: clamp(1.25rem, 3vw, 1.9rem);
  line-height: 1.5;
  text-shadow: 0 2px 8px black;
}
.incoming {
  position: absolute;
  top: 17%;
  align-self: center;
  background: #f8f5e9;
  color: #14251e;
  padding: 1rem 1.6rem;
  border-radius: 1.5rem;
  text-align: center;
  box-shadow: 0 0 0 9px #bce6cf44, 0 22px 50px #0009;
  animation: ring .8s ease 2 alternate;
}
.incoming span { display: block; font-size: 1.8rem; line-height: 1.3; }
@keyframes ring { to { box-shadow: 0 0 0 19px #bce6cf12, 0 22px 50px #0009; } }
@media (prefers-reduced-motion: reduce) {
  .incoming { animation: none; }
}
@media (max-width: 40rem) {
  .short-scene { aspect-ratio: 4 / 5; }
  img { height: 76%; object-position: center; }
  figcaption { background: linear-gradient(transparent 44%, #0b1713 76%); }
  .dialogue { padding: .9rem; font-size: 1.15rem; }
}
.contextual { aspect-ratio: auto; background: #102a2b; }
.contextual img {
  position: static;
  height: auto;
  aspect-ratio: 16 / 9;
  object-position: center top;
}
.contextual figcaption {
  position: static;
  background: none;
  padding: .8rem clamp(1rem, 3vw, 1.6rem);
  gap: .2rem;
}
.context { color: #b9e6db; font-size: .96rem; font-weight: 500; }
.contextual .dialogue { padding: 0; text-shadow: none; font-size: clamp(1.15rem, 3vw, 1.65rem); }
@media (max-width: 40rem) {
  .contextual img { aspect-ratio: 3 / 2; }
}
</style>
