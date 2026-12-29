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
  <figure class="short-scene" :class="{ interrupted: interruption, returned }">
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
  background: #102a2b;
}
img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 3 / 2;
  transition: filter var(--app-motion-standard);
}
.interrupted img { filter: brightness(.7); }
.returned img { filter: saturate(.8); }
figcaption {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: flex-start;
  padding: .8rem clamp(1rem, 3vw, 1.6rem);
  gap: .2rem;
  background: #102a2b;
  color: white;
  font-weight: 700;
}
.dialogue {
  font-size: clamp(1.15rem, 3vw, 1.65rem);
  line-height: 1.5;}
.incoming {
  position: absolute;
  bottom: calc(100% + 1rem);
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
.context { color: #b9e6db; font-size: .96rem; font-weight: 500; }
</style>
