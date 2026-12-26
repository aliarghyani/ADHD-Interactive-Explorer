<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import type { EvidenceLevel } from '../../../domain'
import type { EvidenceCopy } from '../../../features/evidence/copy'
import { evidenceDisplayName, readableEvidenceContext, type EvidenceIndexItem } from '../../../features/evidence/model'
import AppPageHeader from '../ui/AppPageHeader.vue'
import AppPanel from '../ui/AppPanel.vue'
import EvidenceBadge from '../ui/EvidenceBadge.vue'
import SafetyNotice from '../ui/SafetyNotice.vue'
import AppIcon from '../ui/AppIcon.vue'

const props = defineProps<{ locale: 'en' | 'fa', records: readonly EvidenceIndexItem[], copy: EvidenceCopy, safetyText: string, initialQuery?: string }>()
// Static HTML contains the unfiltered index. Apply the URL after mount and
// follow source changes when navigation reuses this page.
const query = ref('')
function syncSource() {
  query.value = props.initialQuery ?? ''
}
onMounted(syncSource)
watch(() => props.initialQuery, syncSource)
const selectedLevel = ref<'all' | EvidenceLevel>('all')
const levels: readonly EvidenceLevel[] = ['Clinical', 'Strong', 'Moderate', 'Limited']
const levelItems = computed(() => [
  { label: props.copy.allLevels, value: 'all' },
  ...levels.map((level) => ({ label: level, value: level })),
])

const visibleRecords = computed(() => {
  const needle = query.value.trim().toLocaleLowerCase()
  return props.records.filter((record) => {
    if (selectedLevel.value !== 'all' && record.level !== selectedLevel.value) return false
    if (!needle) return true
    return [record.id, record.summary, record.constructStatus, record.epistemicStatus, record.searchableSourceText]
      .some((value) => value.toLocaleLowerCase().includes(needle))
  })
})
</script>

<template>
  <main class="evidence-index">
    <AppPageHeader :kicker="copy.kicker" :title="copy.indexTitle" :summary="copy.indexSummary" />

    <AppPanel class="evidence-index__controls" tone="secondary" labelledby="evidence-filter-heading">
      <h2 id="evidence-filter-heading" class="visually-hidden">{{ copy.searchLabel }}</h2>
      <label>
        <span>{{ copy.searchLabel }}</span>
        <span class="evidence-search"><AppIcon name="search" /><input v-model="query" type="search" :placeholder="copy.searchPlaceholder"></span>
      </label>
      <div class="evidence-level-field">
        <label id="evidence-level-label" for="evidence-level">{{ copy.levelLabel }}</label>
        <USelect id="evidence-level" v-model="selectedLevel" :items="levelItems" aria-labelledby="evidence-level-label" :dir="locale === 'fa' ? 'rtl' : 'ltr'" size="xl" class="app-select" :content="{ align: 'start', sideOffset: 8 }" :ui="{ content: 'app-select-menu', item: 'app-select-option' }" />
      </div>
      <p role="status"><strong>{{ visibleRecords.length }}</strong> {{ copy.resultCount }}</p>
    </AppPanel>

    <p class="evidence-index__language">{{ copy.authoritativeLanguage }}</p>
    <SafetyNotice :text="safetyText" kind="evidence" />
    <div v-if="visibleRecords.length" class="evidence-index__records">
      <AppPanel v-for="record in visibleRecords" :key="record.id" as="article" class="evidence-card">
        <div class="evidence-card__meta">
          <bdi dir="ltr" class="app-canonical-id">{{ record.id }}</bdi>
          <EvidenceBadge :label="record.level" />
        </div>
        <h2 lang="en" dir="ltr">{{ evidenceDisplayName(record.id) }}</h2>
        <p lang="en" dir="ltr">{{ record.summary }}</p>
        <dl>
          <div><dt>{{ copy.epistemicContext }}</dt><dd lang="en" dir="ltr">{{ readableEvidenceContext(record.epistemicStatus) }}</dd></div>
          <div><dt>{{ copy.constructContext }}</dt><dd lang="en" dir="ltr">{{ readableEvidenceContext(record.constructStatus) }}</dd></div>
        </dl>
        <div class="evidence-card__footer">
          <small>{{ record.sourceCount }} {{ copy.sourceCount }}</small>
          <NuxtLink :to="`/${locale}/evidence/${record.id}`" :prefetch="false">{{ copy.openDetail }}</NuxtLink>
        </div>
      </AppPanel>
    </div>
    <AppPanel v-else tone="quiet" role="status"><p>{{ copy.noResults }}</p></AppPanel>
  </main>
</template>

<style scoped>
.evidence-index { display: grid; gap: var(--app-space-6); }
.evidence-index__controls :deep(.app-panel__content) {
  display: grid; grid-template-columns: minmax(0, 1fr) minmax(12rem, 0.35fr) auto; align-items: end; gap: var(--app-space-4);
}
.evidence-index__controls label, .evidence-level-field { display: grid; gap: var(--app-space-2); font-weight: 760; }
.evidence-index__controls input {
  width: 100%; min-height: 2.75rem; padding: 0.55rem 0.75rem; border: 1px solid var(--app-border-strong); border-radius: var(--app-radius-sm); background: var(--app-surface-primary); color: var(--app-text); font: inherit;
}
.evidence-search { position: relative; display: flex; align-items: center; }
.evidence-search > :deep(.app-icon) { position: absolute; inset-inline-start: .85rem; color: var(--app-text-muted); pointer-events: none; }
.evidence-search input { padding-inline-start: 2.75rem; min-height: 3.1rem; }
.evidence-index__controls p { padding-block: .6rem; font-size: .85rem; }
.evidence-index__controls p strong { color: var(--app-accent-strong); font-size: 1.2rem; }
.evidence-index__controls p, .evidence-index__language { margin: 0; color: var(--app-text-muted); }
.evidence-index__records { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr)); gap: var(--app-space-4); }
.evidence-card :deep(.app-panel__content) { display: grid; height: 100%; gap: var(--app-space-4); }
.evidence-card__meta, .evidence-card__footer { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--app-space-3); }
.evidence-card h2, .evidence-card p, .evidence-card dl { margin: 0; }
.evidence-card p { color: var(--app-text-secondary); line-height: 1.7; }
.evidence-card dl { display: grid; gap: var(--app-space-3); }
.evidence-card dt { color: var(--app-text-muted); font-size: 0.76rem; font-weight: 800; }
.evidence-card dd { margin: var(--app-space-1) 0 0; }
.evidence-card__footer { align-self: end; padding-block-start: var(--app-space-3); border-block-start: 1px solid var(--app-border); }
.evidence-card__footer a { font-weight: 780; }
.visually-hidden { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
@media (max-width: 52rem) { .evidence-index__controls :deep(.app-panel__content) { grid-template-columns: 1fr; } }
</style>
