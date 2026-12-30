<script setup lang="ts">
import { computed } from 'vue'
import { conversationCopy } from '../../../features/shorts/conversation'
import photo from '../../assets/shorts/01-cafe-opening.webp'
import AppIcon from '../ui/AppIcon.vue'

const props = defineProps<{ locale: 'fa' | 'en' }>()
const copy = computed(() => conversationCopy[props.locale])
</script>

<template>
  <NuxtLink class="conversation-entry" :to="`/${locale}/shorts/conversation`" :prefetch="false">
    <img :src="photo" :alt="copy.alt" width="780" height="1040">
    <span class="caption">
      <strong>{{ copy.heading }}</strong>
      <span class="start">
        {{ copy.start }}
        <AppIcon :name="locale === 'fa' ? 'arrow-left' : 'arrow-right'" />
      </span>
    </span>
  </NuxtLink>
</template>

<style scoped src="./short-entry.css"></style>
