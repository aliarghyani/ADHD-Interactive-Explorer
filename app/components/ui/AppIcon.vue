<script setup lang="ts">
defineProps<{ name: string }>()
</script>

<template>
  <UIcon :name="`i-explorer-${name}`" class="app-icon" aria-hidden="true" />
</template>

<style scoped>
.app-icon { width: 1.25em; height: 1.25em; flex: 0 0 auto; vertical-align: middle; }
</style>
