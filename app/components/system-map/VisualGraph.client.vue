<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { moveSpatialFocus, type SpatialNavigationKey } from '../../../accessibility/system-map/spatial-navigation'
import type { CanonicalNodeId, Locale } from '../../../domain'
import type { GraphReadModel } from '../../../features/system-map/graph-read-model'
import type { SystemMapCopy } from '../../../features/system-map/copy'
import type { LayoutArtifact, NodeGeometry } from '../../../visualization/system-map/layout'
import { nodeGeometryById } from '../../../visualization/system-map/layout'
import { categoryVisualTokens, semanticText } from '../../../visualization/system-map/semantic-tokens'
import GraphEdgeLayer from './GraphEdgeLayer.vue'
import GraphNode from './GraphNode.vue'

export interface ViewportTransformOptions {
  readonly minScale: number
  readonly maxScale: number
  readonly padding: number
}

const props = withDefaults(defineProps<{
  model: GraphReadModel
  layout: LayoutArtifact
  locale: Locale
  copy: SystemMapCopy
  viewportTransform?: ViewportTransformOptions
}>(), {
  viewportTransform: () => ({ minScale: 0.65, maxScale: 1, padding: 20 }),
})

const emit = defineEmits<{
  nodeSelected: [id: CanonicalNodeId]
  resetRequested: []
  nodeFocused: [id: CanonicalNodeId]
  escapeRequested: []
  ready: []
}>()

const viewport = ref<HTMLElement | null>(null)
const scale = ref(1)
const geometry = nodeGeometryById(props.layout)
let resizeObserver: ResizeObserver | undefined

const hasSelection = computed(() => Boolean(props.model.selectedNodeId))
const visibleGeometry = computed(() => props.model.nodes
  .filter((node) => node.visible)
  .map((node) => geometry.get(node.id))
  .filter((item): item is NodeGeometry => Boolean(item)))
const firstFocusableNodeId = () => visibleGeometry.value
  .toSorted((a, b) => a.y - b.y || a.x - b.x || a.id.localeCompare(b.id))[0]?.id ?? null
const focusedNodeId = ref<CanonicalNodeId | null>(firstFocusableNodeId())
const scaledWidth = computed(() => props.layout.graphBounds.width * scale.value)
const scaledHeight = computed(() => props.layout.graphBounds.height * scale.value)
const anchorGeometry = computed(() => props.model.nodes
  .filter((node) => node.category === 'clinical-anchor')
  .map((node) => geometry.get(node.id))
  .filter((item): item is NodeGeometry => Boolean(item)))
const anchorBounds = computed(() => {
  const items = anchorGeometry.value
  // Reserve space for both lines of the clinical boundary above the anchors.
  const left = Math.min(...items.map((item) => item.x)) - 190
  const top = Math.min(...items.map((item) => item.y)) - 84
  const right = Math.max(...items.map((item) => item.x + item.width)) + 190
  const bottom = Math.max(...items.map((item) => item.y + item.height)) + 38
  return { left, top, width: right - left, height: bottom - top }
})
const layerBands = computed(() => Object.entries(categoryVisualTokens)
  .filter(([category]) => category !== 'clinical-anchor')
  .map(([category, token]) => {
    const items = props.model.nodes
      .filter((node) => node.category === category)
      .map((node) => geometry.get(node.id))
      .filter((item): item is NodeGeometry => Boolean(item))
    const top = Math.min(...items.map((item) => item.y)) - 42
    const bottom = Math.max(...items.map((item) => item.y + item.height)) + 28
    return { category, token, top, height: bottom - top }
  }))

onMounted(() => {
  fitToGraph()
  // Center the internal viewport without moving the surrounding document.
  void nextTick(() => centerNode(props.model.selectedNodeId ?? firstFocusableNodeId()))
  resizeObserver = new ResizeObserver(() => {
    const active = viewport.value?.contains(document.activeElement)
    centerNode(active ? focusedNodeId.value : props.model.selectedNodeId ?? focusedNodeId.value)
    if (active && focusedNodeId.value) revealNode(focusedNodeId.value)
  })
  if (viewport.value) resizeObserver.observe(viewport.value)
  requestAnimationFrame(() => {
    emit('ready')
  })
})

onBeforeUnmount(() => resizeObserver?.disconnect())

watch(visibleGeometry, (nodes) => {
  if (!focusedNodeId.value || !nodes.some((node) => node.id === focusedNodeId.value)) {
    focusedNodeId.value = firstFocusableNodeId()
  }
})

watch(() => props.model.selectedNodeId, (id) => {
  if (!id) return
  // History may change selection while focus still belongs to the old node.
  // Semantic navigation must keep focus outside the visual renderer.
  if (viewport.value?.contains(document.activeElement)) {
    if (focusedNodeId.value === id) revealNode(id)
    else void focusNode(id)
  } else {
    centerNode(id)
  }
}, { flush: 'post' })

function fitToGraph() {
  const width = viewport.value?.clientWidth ?? props.layout.graphBounds.width
  const availableWidth = Math.max(1, width - props.viewportTransform.padding * 2)
  const nextScale = Math.min(
    props.viewportTransform.maxScale,
    Math.max(0.72, props.viewportTransform.minScale, availableWidth / props.layout.graphBounds.width),
  )
  if (Math.abs(nextScale - scale.value) >= 0.001) scale.value = nextScale
}

function centerNode(id: CanonicalNodeId | null) {
  const box = viewport.value
  const node = id && geometry.get(id)
  if (!box || !node) return
  box.scrollLeft = (node.x + node.width / 2) * scale.value - box.clientWidth / 2
  box.scrollTop = (node.y + node.height / 2) * scale.value - box.clientHeight / 2
}

function resetView() {
  fitToGraph()
  void nextTick(() => centerNode(props.model.selectedNodeId ?? firstFocusableNodeId()))
  emit('resetRequested')
}

function zoomBy(factor: number) {
  const nextScale = Math.min(props.viewportTransform.maxScale, Math.max(props.viewportTransform.minScale, scale.value * factor))
  if (nextScale === scale.value) return
  scale.value = nextScale
  void nextTick(() => centerNode(props.model.selectedNodeId ?? focusedNodeId.value))
}

function graphNodeElement(nodeId: CanonicalNodeId): HTMLElement | undefined {
  return [...(viewport.value?.querySelectorAll<HTMLElement>('[data-node-id]') ?? [])]
    .find((element) => element.dataset.nodeId === nodeId)
}

async function focusNode(nodeId: CanonicalNodeId | null = props.model.selectedNodeId): Promise<void> {
  const targetId = nodeId && visibleGeometry.value.some((node) => node.id === nodeId)
    ? nodeId
    : focusedNodeId.value ?? firstFocusableNodeId()
  if (!targetId) return
  focusedNodeId.value = targetId
  await nextTick()
  graphNodeElement(targetId)?.focus({ preventScroll: true })
  revealNode(targetId)
}

function revealNode(nodeId: CanonicalNodeId): void {
  graphNodeElement(nodeId)?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
}

function selectVisibleNode(nodeId: CanonicalNodeId): void {
  // Wait for click rather than pointer-down so the button can't move under the pointer.
  revealNode(nodeId)
  emit('nodeSelected', nodeId)
}

function handleNodeFocus(nodeId: CanonicalNodeId): void {
  focusedNodeId.value = nodeId
  if (graphNodeElement(nodeId)?.matches(':focus-visible')) revealNode(nodeId)
  emit('nodeFocused', nodeId)
}

function handleNodeKeydown(nodeId: CanonicalNodeId, event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault()
    emit('escapeRequested')
    return
  }
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    selectVisibleNode(nodeId)
    return
  }
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return
  event.preventDefault()
  const targetId = moveSpatialFocus(visibleGeometry.value, nodeId, event.key as SpatialNavigationKey)
  void focusNode(targetId)
}

defineExpose({ focusedNodeId, focusNode })
</script>

<template>
  <div role="group" class="system-visual-graph" aria-labelledby="system-visual-graph-heading" aria-describedby="system-visual-graph-description system-visual-graph-instructions">
    <header class="system-graph-toolbar">
      <div>
        <h2 id="system-visual-graph-heading">{{ copy.mapHeading }}</h2>
      </div>
      <div class="system-viewport-controls">
        <UTooltip :text="copy.zoomOut">
          <UButton type="button" color="neutral" variant="outline" square :aria-label="copy.zoomOut" :aria-disabled="scale <= viewportTransform.minScale" @click="zoomBy(0.82)">
            <span aria-hidden="true">−</span>
          </UButton>
        </UTooltip>
        <UTooltip :text="copy.zoomIn">
          <UButton type="button" color="neutral" variant="outline" square :aria-label="copy.zoomIn" :aria-disabled="scale >= viewportTransform.maxScale" @click="zoomBy(1.22)">
            <span aria-hidden="true">+</span>
          </UButton>
        </UTooltip>
        <UButton type="button" class="system-reset-button" color="primary" variant="soft" @click="resetView">
          {{ copy.resetView }}
        </UButton>
      </div>
    </header>

    <p id="system-visual-graph-description" class="system-visually-hidden">{{ copy.graphDescription }}</p>
    <p id="system-visual-graph-instructions" class="system-visually-hidden">{{ copy.graphKeyboardInstructions }}</p>

    <div
      ref="viewport"
      class="system-graph-viewport"
      dir="ltr"
      role="group"
      :aria-label="copy.graphKeyboardInstructions"
      :data-focused-node-id="focusedNodeId"
      data-testid="system-visual-graph"
    >
      <div class="system-graph-canvas" :style="{ width: `${scaledWidth}px`, height: `${scaledHeight}px` }">
        <div
          class="system-graph-stage"
          :style="{
            width: `${layout.graphBounds.width}px`,
            height: `${layout.graphBounds.height}px`,
            transform: `scale(${scale})`,
          }"
        >
          <div
            v-for="band in layerBands"
            :key="band.category"
            class="system-layer-band"
            :class="band.token.className"
            :style="{ top: `${band.top}px`, height: `${band.height}px` }"
          >
            <span>{{ semanticText(band.token.label, locale) }}</span>
          </div>

          <div
            class="system-clinical-region"
            :style="{
              left: `${anchorBounds.left}px`,
              top: `${anchorBounds.top}px`,
              width: `${anchorBounds.width}px`,
              height: `${anchorBounds.height}px`,
            }"
          >
            <strong>{{ copy.clinicalRegion }}</strong>
            <span>{{ copy.clinicalRegionNote }}</span>
          </div>

          <GraphEdgeLayer :edges="model.edges" :layout="layout" :has-selection="hasSelection" />
          <GraphNode
            v-for="node in model.nodes"
            :key="node.id"
            :node="node"
            :geometry="geometry.get(node.id)!"
            :locale="locale"
            :deemphasized="hasSelection && !node.highlighted"
            :tab-index="focusedNodeId === node.id ? 0 : -1"
            @select="selectVisibleNode"
            @focus-node="handleNodeFocus"
            @navigate="handleNodeKeydown"
          />
        </div>
      </div>
    </div>
  </div>
</template>
