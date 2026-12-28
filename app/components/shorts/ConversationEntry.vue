<script setup lang="ts">
import { computed } from 'vue'
import { conversationCopy } from '../../../features/shorts/conversation'
import photo from '../../assets/shorts/conversation.webp'
import AppIcon from '../ui/AppIcon.vue'

const props = defineProps<{ locale: 'fa' | 'en' }>()
const copy = computed(() => conversationCopy[props.locale])
</script>

<template>
  <NuxtLink class="conversation-entry" :to="`/${locale}/shorts/conversation`" :prefetch="false">
    <img :src="photo" :alt="copy.alt" width="1536" height="1024">
    <span class="caption">
      <strong>{{ copy.heading }}</strong>
      <span class="start">
        {{ copy.start }}
        <AppIcon :name="locale === 'fa' ? 'arrow-left' : 'arrow-right'" />
      </span>
    </span>
  </NuxtLink>
</template>

<style scoped>
.conversation-entry {
  display: grid;
  border-radius: var(--app-radius-lg);
  overflow: hidden;
  background: #101d24;
  color: white;
  box-shadow: 0 12px 30px rgb(0 0 0 / 25%);
}
.conversation-entry:focus-visible {
  outline: 3px solid #ffbd71;
  outline-offset: 4px;
}
img {
  width: 100%;
  height: auto;
}
.caption {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: .75rem;
  padding: clamp(1rem, 2vw, 1.5rem);
}
strong {
  font-size: clamp(1.35rem, 1.9vw, 1.85rem);
  line-height: 1.4;
}
.start {
  display: inline-flex;
  align-items: center;
  gap: .6rem;
  min-height: 44px;
  padding: .6rem 1rem;
  border-radius: 2rem;
  color: #092621;
  background: #76ead7;
  font-weight: 700;
}
.conversation-entry:is(:hover, :focus-visible) .start {
  background: #adf5e8;
}
</style>
