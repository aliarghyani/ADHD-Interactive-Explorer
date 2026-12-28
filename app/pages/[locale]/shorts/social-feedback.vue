<script setup lang="ts">
import { computed } from 'vue'
import SocialFeedbackShort from '../../../components/shorts/SocialFeedbackShort.vue'
import { feedbackCopy } from '../../../../features/shorts/social-feedback'

definePageMeta({ i18n: false, key: 'social-feedback-short' })
const route = useRoute()
const locale = computed(() => route.params.locale === 'fa' ? 'fa' : 'en')
useSeoMeta({
  title: () => feedbackCopy[locale.value].title,
  robots: 'noindex, nofollow',
})
</script>

<template>
  <SocialFeedbackShort :locale="locale" />
</template>
