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
      <span class="caption">
        <strong>{{ copy.title }}</strong>
        <span class="start">
          {{ copy.start }}
          <AppIcon :name="locale === 'fa' ? 'arrow-left' : 'arrow-right'" />
        </span>
      </span>
    </NuxtLink>
  </div>
</template>

<style scoped src="./short-entry.css"></style>
<style scoped>
.review-shorts { display: grid; gap: .85rem; }
</style>
