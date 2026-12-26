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
import GraphLegend from './GraphLegend.vue'
import GraphNode from './GraphNode.vue'
import AppIcon from '../ui/AppIcon.vue'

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
  fullscreen?: boolean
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
  toggleFullscreen: []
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
const defaultViewNodeId = () => props.model.nodes.find((node) => node.id === 'REG2' && node.visible)?.id
  ?? props.model.nodes.find((node) => node.visible && node.category !== 'clinical-anchor')?.id
  ?? firstFocusableNodeId()
const viewNodeId = ref<CanonicalNodeId | null>(props.model.selectedNodeId ?? defaultViewNodeId())
const dragging = ref(false)
let pan: { pointerId: number, x: number, y: number, left: number, top: number } | null = null
let panCenter: { x: number, y: number } | null = null
const layerDestinations = computed(() => Object.entries(categoryVisualTokens).flatMap(([category, token]) => {
  const nodes = props.model.nodes.filter((node) => node.visible && node.category === category)
  const closest = nodes.toSorted((a, b) => Math.abs((geometry.get(a.id)?.x ?? 0) - props.layout.graphBounds.width / 2)
    - Math.abs((geometry.get(b.id)?.x ?? 0) - props.layout.graphBounds.width / 2))[0]
  return closest ? [{ id: closest.id, token }] : []
}))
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
  void nextTick(() => centerNode(viewNodeId.value))
  resizeObserver = new ResizeObserver(() => {
    if (panCenter) {
      restorePanCenter()
      return
    }
    const active = viewport.value?.contains(document.activeElement)
    centerNode(active ? focusedNodeId.value : viewNodeId.value)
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
  viewNodeId.value = id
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
  panCenter = null
  viewNodeId.value = id
  box.scrollLeft = (node.x + node.width / 2) * scale.value - box.clientWidth / 2
  box.scrollTop = (node.y + node.height / 2) * scale.value - box.clientHeight / 2
}

function resetView() {
  fitToGraph()
  void nextTick(() => centerNode(props.model.selectedNodeId ?? defaultViewNodeId()))
  emit('resetRequested')
}

function zoomBy(factor: number) {
  const nextScale = Math.min(props.viewportTransform.maxScale, Math.max(props.viewportTransform.minScale, scale.value * factor))
  if (nextScale === scale.value) return
  scale.value = nextScale
  void nextTick(() => panCenter ? restorePanCenter() : centerNode(viewNodeId.value))
}

function restorePanCenter(): void {
  const box = viewport.value
  if (!box || !panCenter) return
  box.scrollLeft = panCenter.x * scale.value - box.clientWidth / 2
  box.scrollTop = panCenter.y * scale.value - box.clientHeight / 2
}

function jumpToLayer(nodeId: CanonicalNodeId): void {
  focusedNodeId.value = nodeId
  centerNode(nodeId)
}

function startPan(event: PointerEvent): void {
  if (event.pointerType === 'touch' || event.button !== 0 || (event.target as Element).closest('button')) return
  const box = viewport.value
  if (!box) return
  event.preventDefault()
  pan = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, left: box.scrollLeft, top: box.scrollTop }
  box.setPointerCapture(event.pointerId)
  dragging.value = true
}

function movePan(event: PointerEvent): void {
  if (!pan || pan.pointerId !== event.pointerId || !viewport.value) return
  viewport.value.scrollLeft = pan.left - (event.clientX - pan.x)
  viewport.value.scrollTop = pan.top - (event.clientY - pan.y)
  panCenter = {
    x: (viewport.value.scrollLeft + viewport.value.clientWidth / 2) / scale.value,
    y: (viewport.value.scrollTop + viewport.value.clientHeight / 2) / scale.value,
  }
}

function endPan(): void {
  pan = null
  dragging.value = false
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
  panCenter = null
  viewNodeId.value = nodeId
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
      <GraphLegend :locale="locale" :heading="copy.legend" />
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
          <AppIcon name="rotate" />
          {{ copy.resetView }}
        </UButton>
        <UButton type="button" class="system-fullscreen-toggle" color="primary" variant="solid" :aria-label="fullscreen ? copy.exitFullscreen : copy.fullscreen" :aria-pressed="fullscreen" @click="emit('toggleFullscreen')">
          <AppIcon :name="fullscreen ? 'shrink' : 'expand'" />
          <span>{{ fullscreen ? copy.exitFullscreen : copy.fullscreen }}</span>
        </UButton>
      </div>
    </header>

    <nav class="system-layer-shortcuts" :aria-label="copy.jumpToLayer" :dir="locale === 'fa' ? 'rtl' : 'ltr'">
      <span>{{ copy.jumpToLayer }}</span>
      <button v-for="layer in layerDestinations" :key="layer.id" type="button" @click="jumpToLayer(layer.id)">
        <span class="system-filter-shape" aria-hidden="true" :class="layer.token.className" />
        {{ semanticText(layer.token.label, locale) }}
      </button>
    </nav>

    <p id="system-visual-graph-description" class="system-visually-hidden">{{ copy.graphDescription }}</p>
    <p id="system-visual-graph-instructions" class="system-visually-hidden">{{ copy.graphKeyboardInstructions }}</p>

    <div
      ref="viewport"
      class="system-graph-viewport"
      :class="{ 'is-dragging': dragging }"
      dir="ltr"
      role="group"
      :aria-label="copy.graphKeyboardInstructions"
      :data-focused-node-id="focusedNodeId"
      data-testid="system-visual-graph"
      @pointerdown="startPan"
      @pointermove="movePan"
      @pointerup="endPan"
      @pointercancel="endPan"
      @lostpointercapture="endPan"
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
    <p class="system-pan-hint"><AppIcon name="hand" />{{ copy.panHint }}</p>
  </div>
</template>
