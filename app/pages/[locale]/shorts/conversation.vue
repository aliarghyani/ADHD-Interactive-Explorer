<script setup lang="ts">
import { computed } from 'vue'
import ConversationShort from '../../../components/shorts/ConversationShort.vue'
import { conversationCopy } from '../../../../features/shorts/conversation'

definePageMeta({ i18n: false, key: 'conversation-short' })
const route = useRoute()
const locale = computed(() => route.params.locale === 'fa' ? 'fa' : 'en')
useSeoMeta({
  title: () => conversationCopy[locale.value].heading,
  robots: 'noindex, nofollow',
})
</script>

<template>
  <ConversationShort :locale="locale" />
</template>
