<script setup lang="ts">
import { computed } from 'vue'
import type { Locale } from '../../../domain'
import { feedbackCopy } from '../../../features/shorts/social-feedback'
import photo from '../../assets/shorts/social-private.webp'
import AppIcon from '../ui/AppIcon.vue'
import ConversationEntry from './ConversationEntry.vue'

const props = defineProps<{ locale: Locale }>()
const copy = computed(() => feedbackCopy[props.locale])
</script>

<template>
  <div class="review-shorts">
    <ConversationEntry :locale="locale" />
    <NuxtLink class="feedback-entry" :to="`/${locale}/shorts/social-feedback`" :prefetch="false">
      <img :src="photo" alt="" width="1536" height="1024">
      <span>
        <strong>{{ copy.title }}</strong>
        {{ copy.start }}
      </span>
      <AppIcon :name="locale === 'fa' ? 'arrow-left' : 'arrow-right'" />
    </NuxtLink>
  </div>
</template>

<style scoped>
.review-shorts { display: grid; gap: .85rem; }
.feedback-entry {
  display: flex;
  align-items: center;
  gap: .85rem;
  padding-block: .65rem;
  padding-inline: .65rem 1rem;
  border-radius: var(--app-radius-lg);
  background: #101d24;
  color: #76ead7;
  font-weight: 700;
}
.feedback-entry:hover { background: #19333b; }
.feedback-entry:focus-visible { outline-color: #ffbd71; }
img { width: 25%; border-radius: var(--app-radius-md); }
strong { display: block; color: white; font-size: 1.1rem; }
span { flex: 1; }
</style>
