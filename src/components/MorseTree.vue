<script setup>
import { computed } from 'vue'
import { decodeSymbol, prefixes } from '../lib/morse'
import { NODES, ROOT } from '../lib/treeLayout'

const props = defineProps({
  /** Code whose path should light up, e.g. ".-.". */
  code: { type: String, default: '' },
})

const DOT_R = 12
const DASH_LONG = 34
const DASH_SHORT = 15

// Panel decorations, in the outer 500×640 frame. The tree itself is drawn in
// its own coordinates (see treeLayout.js) and offset into the panel.
const TREE_OFFSET = 'translate(30 70)'
const PANEL = '24,52 40,36 290,36 476,36 476,520 384,612 40,612 24,596'
const TAB = '290,37 306,20 476,20 476,37'
const BRACKET = '8,170 8,26 22,12 230,12 230,20 26,20 16,30 16,170'
const CORNER = '492,540 492,628 404,628 418,616 480,616 480,552'
const CIRCUIT = 'M462 62 V514 L380 596 H250'
const MARKERS = Array.from({ length: 9 }, (_, i) => 250 + i * 22)
const STRIPES = Array.from({ length: 7 }, (_, i) => {
  const x = 56 + i * 15
  return `${x + 6},586 ${x + 12},586 ${x + 6},598 ${x},598`
})
const CROSSES = [420, 440, 460]
const DOTS = [40, 56, 72, 88, 104]

const lit = computed(() => new Set(prefixes(props.code)))

const label = computed(() => {
  if (!props.code) return 'Morse tree, idle'
  const char = decodeSymbol(props.code)
  return `Morse tree: ${props.code} ${char ? `is ${char}` : 'has no letter'}`
})

function halfSize(shape) {
  if (shape === 'dot') return [DOT_R, DOT_R]
  return shape === 'dash-h' ? [DASH_LONG / 2, DASH_SHORT / 2] : [DASH_SHORT / 2, DASH_LONG / 2]
}

function labelAttrs({ x, y, shape, label }) {
  const [hw, hh] = halfSize(shape)
  const gap = 8
  switch (label) {
    case 'top':
      return { x, y: y - hh - gap, 'text-anchor': 'middle' }
    case 'bottom':
      return { x, y: y + hh + gap + 13, 'text-anchor': 'middle' }
    case 'left':
      return { x: x - hw - gap, y: y + 6, 'text-anchor': 'end' }
    default:
      return { x: x + hw + gap, y: y + 6, 'text-anchor': 'start' }
  }
}
</script>

<template>
  <svg
    class="tree"
    viewBox="0 0 500 640"
    role="img"
    :aria-label="label"
  >
    <!-- Frame -->
    <polygon
      class="accent"
      :points="BRACKET"
    />
    <polygon
      class="panel"
      :points="PANEL"
    />
    <polygon
      class="accent"
      :points="TAB"
    />
    <polygon
      class="pink"
      :points="CORNER"
    />
    <rect
      v-for="y in MARKERS"
      :key="y"
      class="pink"
      x="6"
      :y="y"
      width="7"
      height="7"
    />
    <rect
      class="pink"
      x="32"
      y="200"
      width="6"
      height="130"
    />
    <polygon
      v-for="points in STRIPES"
      :key="points"
      class="pink"
      :points="points"
    />
    <path
      v-for="x in CROSSES"
      :key="x"
      class="cross"
      :d="`M${x - 5} 23 l10 10 m0 -10 l-10 10`"
    />
    <circle
      v-for="x in DOTS"
      :key="x"
      class="accent"
      :cx="x"
      cy="628"
      r="3.5"
    />
    <path
      class="circuit"
      :d="CIRCUIT"
    />
    <circle
      class="pink"
      cx="462"
      cy="62"
      r="4"
    />
    <circle
      class="pink"
      cx="250"
      cy="596"
      r="4"
    />

    <text
      class="title"
      x="58"
      y="80"
    >MORSE</text>
    <text
      class="subtitle"
      x="60"
      y="97"
    >CODE TREE</text>

    <!-- Tree -->
    <g :transform="TREE_OFFSET">
      <path
        :class="['antenna', { on: code }]"
        d="M206 44 H238 L222 72 Z M213 50 L222 62 L231 50 M222 62 V100"
      />

      <g class="traces">
        <line
          v-for="node in NODES"
          :key="node.code"
          :class="{ on: lit.has(node.code) }"
          :x1="node.parent.x"
          :y1="node.parent.y"
          :x2="node.x"
          :y2="node.y"
        />
      </g>
      <circle
        :class="['junction', { on: code }]"
        :cx="ROOT.x"
        :cy="ROOT.y"
        r="3.5"
      />

      <g
        v-for="node in NODES"
        :key="node.code"
        :class="['node', { on: lit.has(node.code), target: node.code === code }]"
      >
        <circle
          v-if="node.shape === 'dot'"
          :cx="node.x"
          :cy="node.y"
          :r="DOT_R"
        />
        <rect
          v-else
          :x="node.x - halfSize(node.shape)[0]"
          :y="node.y - halfSize(node.shape)[1]"
          :width="halfSize(node.shape)[0] * 2"
          :height="halfSize(node.shape)[1] * 2"
        />
        <text v-bind="labelAttrs(node)">
          {{ node.char }}
        </text>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.tree {
  display: block;
  width: 100%;
  height: auto;
  user-select: none;
}

.panel {
  fill: var(--panel);
}
.accent {
  fill: var(--panel-raised);
}
.pink {
  fill: var(--pink);
}

.cross,
.circuit {
  fill: none;
  stroke: var(--pink);
}
.cross {
  stroke-width: 3;
}
.circuit {
  stroke-width: 1.5;
}

.title {
  fill: var(--text);
  font: 300 32px/1 var(--font-sans);
  letter-spacing: 2px;
}
.subtitle {
  fill: var(--muted);
  font: 500 9px/1 var(--font-sans);
  letter-spacing: 4px;
}

.antenna {
  fill: none;
  stroke: var(--violet);
  stroke-width: 2.5;
  stroke-linejoin: round;
}

.traces line {
  stroke: var(--violet);
  stroke-width: 2.5;
}

.junction {
  fill: var(--violet);
}

.node circle,
.node rect {
  fill: var(--cutout);
  stroke: var(--violet);
  stroke-width: 2.5;
}

.node text {
  fill: var(--text);
  font: 400 18px/1 var(--font-sans);
}

.antenna.on,
.traces line.on {
  stroke: var(--pink);
}
.junction.on {
  fill: var(--pink);
}

.node.on circle,
.node.on rect {
  fill: var(--pink);
  stroke: var(--pink);
}

.node.target text {
  fill: var(--pink);
  font-weight: 700;
}

.node circle,
.node rect,
.node text,
.traces line,
.antenna,
.junction {
  transition:
    fill 90ms ease-out,
    stroke 90ms ease-out;
}

@media (prefers-reduced-motion: reduce) {
  .tree * {
    transition: none !important;
  }
}
</style>
