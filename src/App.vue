<script setup>
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import MorseTree from './components/MorseTree.vue'
import TelegraphKey from './components/TelegraphKey.vue'
import { useMorseKeyer } from './composables/useMorseKeyer'
import { useSidetone } from './composables/useSidetone'
import { useStoredRef } from './composables/useStoredRef'
import { decodeSymbol, UNKNOWN_CHAR } from './lib/morse'

const MIN_WPM = 5
const MAX_WPM = 30
const DEFAULT_WPM = 10

const wpm = useStoredRef('browser-morse-coder.wpm', DEFAULT_WPM)
const sound = useStoredRef('browser-morse-coder.sound', true)
// The stored value may be missing, corrupt or out of range: always key at a sane speed.
const safeWpm = computed(() =>
  Math.min(MAX_WPM, Math.max(MIN_WPM, Number(wpm.value) || DEFAULT_WPM)),
)
const speedFill = computed(() => `${((safeWpm.value - MIN_WPM) / (MAX_WPM - MIN_WPM)) * 100}%`)

const { text, morse, activeCode, lastCode, pressing, press, release, backspace, clear } =
  useMorseKeyer({ wpm: safeWpm })
const tone = useSidetone({ enabled: sound })

function keyDown() {
  press()
  tone.start()
}

function keyUp() {
  release()
  tone.stop()
}

const treeCode = computed(() => activeCode.value || lastCode.value)
const preview = computed(() => {
  const code = treeCode.value
  if (!code) return null
  return {
    elements: code.replaceAll('.', '·').replaceAll('-', '−'),
    char: decodeSymbol(code) ?? UNKNOWN_CHAR,
    done: !activeCode.value,
  }
})

// Space keys Morse from anywhere on the page, with one exception: on a button
// reached with Tab it presses that button as usual, so the controls stay usable
// from the keyboard. After a click or tap, Space keys Morse again.
const morseKey = useTemplateRef('morseKey')
let tabbing = false // focus was last moved with Tab
let spaceOnButton = false // the Space press in progress belongs to a button

function isTabbedButton(target) {
  return (
    tabbing &&
    target instanceof HTMLButtonElement &&
    !target.disabled &&
    target !== morseKey.value?.$el
  )
}

function stopTabbing() {
  tabbing = false
}

function onKeyDown(event) {
  if (event.key === 'Tab') tabbing = true
  if (event.metaKey || event.ctrlKey || event.altKey) return
  if (event.code === 'Space') {
    if (!event.repeat) spaceOnButton = isTabbedButton(event.target)
    if (spaceOnButton) return
    event.preventDefault()
    if (!event.repeat) keyDown()
  } else if (event.key === 'Backspace') {
    event.preventDefault()
    backspace()
  } else if (event.key === 'Escape') {
    clear()
  }
}

function onKeyUp(event) {
  if (event.code !== 'Space') return
  if (spaceOnButton) {
    spaceOnButton = false
    return
  }
  event.preventDefault()
  keyUp()
}

const copied = ref(false)
let copiedTimer

async function copy() {
  try {
    await navigator.clipboard.writeText(text.value.trim())
    copied.value = true
    clearTimeout(copiedTimer)
    copiedTimer = setTimeout(() => (copied.value = false), 1500)
  } catch {
    // Clipboard denied (e.g. insecure context); the text is still selectable.
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
  window.addEventListener('pointerdown', stopTabbing)
  window.addEventListener('blur', keyUp) // don't leave the key stuck down on tab switch
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown)
  window.removeEventListener('keyup', onKeyUp)
  window.removeEventListener('pointerdown', stopTabbing)
  window.removeEventListener('blur', keyUp)
  clearTimeout(copiedTimer)
})
</script>

<template>
  <main class="app">
    <section
      class="device"
      aria-label="Morse tree"
    >
      <MorseTree :code="treeCode" />
    </section>

    <section class="console">
      <header class="masthead">
        <h1>Morse Coder</h1>
        <p class="tagline">
          Signal decoder
        </p>
      </header>

      <div class="readout hud">
        <div class="readout-head">
          <span class="eyebrow"><span
            class="hatch"
            aria-hidden="true"
          />Message</span>
          <div class="actions">
            <button
              type="button"
              class="hud"
              :disabled="!text && !activeCode"
              title="Delete last letter (Backspace)"
              @click="backspace"
            >
              Delete
            </button>
            <button
              type="button"
              class="hud"
              :disabled="!text && !activeCode"
              title="Clear everything (Esc)"
              @click="clear"
            >
              Clear
            </button>
            <button
              type="button"
              class="hud"
              :disabled="!text.trim()"
              @click="copy"
            >
              {{ copied ? 'Copied' : 'Copy' }}
            </button>
          </div>
        </div>

        <output
          class="text hud"
          aria-live="polite"
        >
          <template v-if="text">{{ text }}</template>
          <span
            v-else
            class="placeholder"
          >Your message appears here</span>
        </output>

        <p
          class="morse"
          aria-label="Morse code"
        >
          {{ morse }}<span
            v-if="activeCode"
            class="pending"
          >{{ morse ? ' ' : '' }}{{ activeCode }}</span>
        </p>
      </div>

      <div
        class="letter"
        :class="{ done: preview?.done }"
        aria-hidden="true"
      >
        <span class="tick" />
        <template v-if="preview">
          <span class="elements">{{ preview.elements }}</span>
          <span class="arrow">→</span>
          <span class="char">{{ preview.char }}</span>
        </template>
        <span
          v-else
          class="placeholder"
        >Waiting for input</span>
        <span class="tick" />
      </div>

      <TelegraphKey
        ref="morseKey"
        :pressed="pressing"
        @press="keyDown"
        @release="keyUp"
      />

      <div class="settings">
        <label class="speed">
          <span class="eyebrow">Speed</span>
          <input
            v-model.number="wpm"
            type="range"
            :min="MIN_WPM"
            :max="MAX_WPM"
            step="1"
            :style="{ '--fill': speedFill }"
          >
          <span class="value">{{ safeWpm }} WPM</span>
        </label>
        <button
          type="button"
          class="toggle hud"
          :aria-pressed="sound"
          @click="sound = !sound"
        >
          Sound {{ sound ? 'on' : 'off' }}
        </button>
      </div>

      <p class="help">
        Hold <kbd>Space</kbd> or the key. A short press is a dot, a long press a dash. Pause to
        finish a letter, pause longer for a space. <kbd>Backspace</kbd> deletes, <kbd>Esc</kbd>
        clears.
      </p>
    </section>
  </main>
</template>

<style scoped>
.app {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  width: 100%;
  max-width: 1040px;
  margin: 0 auto;
  padding: 16px 16px 32px;
}

/* On phones, cap the tree's height so the key stays on screen beside it. */
.device {
  width: 100%;
  max-width: min(460px, calc(45svh * 500 / 640));
  margin: 0 auto;
}

.console {
  display: grid;
  gap: 14px;
  width: 100%;
  max-width: 460px;
  margin: 0 auto;
  align-content: start;
}

/* The tree panel already carries the title; keep the masthead for screen readers only. */
.masthead {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@media (min-width: 900px) {
  .app {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 40px;
    align-items: start;
    padding-top: 56px;
  }
  .device {
    max-width: 480px;
    position: sticky;
    top: 32px;
  }
  .masthead {
    position: static;
    width: auto;
    height: auto;
    overflow: visible;
    clip-path: none;
    margin-bottom: 4px;
  }
}

h1 {
  margin: 0;
  font-size: 2rem;
  font-weight: 300;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.tagline {
  margin: 2px 0 0 3px;
  color: var(--muted);
  font-size: 0.68rem;
  font-weight: 500;
  letter-spacing: 0.4em;
  text-transform: uppercase;
}

.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: var(--muted);
  font-size: 0.68rem;
  font-weight: 500;
  letter-spacing: 0.28em;
  text-transform: uppercase;
}

.eyebrow .hatch {
  width: 34px;
}

.readout {
  --cut: 20px;
  display: grid;
  gap: 12px;
  padding: 16px 16px 14px;
  background: var(--panel);
}

.readout-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 8px;
}

.actions {
  display: flex;
  gap: 6px;
}

.actions button,
.toggle {
  --cut: 7px;
  padding: 8px 12px;
  border: 0;
  background: var(--panel-raised);
  color: var(--text);
  font: inherit;
  font-size: 0.66rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  cursor: pointer;
  transition:
    background 120ms ease-out,
    color 120ms ease-out;
}

.actions button:hover:not(:disabled),
.toggle:hover {
  background: var(--pink);
  color: var(--bg);
}

@media (max-width: 420px) {
  .readout-head .hatch {
    display: none;
  }
  .actions button {
    padding: 8px 9px;
    letter-spacing: 0.1em;
  }
}

.actions button:disabled {
  opacity: 0.35;
  cursor: default;
}

.text {
  --cut: 12px;
  display: block;
  min-height: 3.6rem;
  padding: 12px 14px;
  background: var(--cutout);
  font-size: 1.6rem;
  font-weight: 300;
  line-height: 1.35;
  letter-spacing: 0.14em;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.morse {
  min-height: 1.4em;
  margin: 0;
  font: 0.95rem/1.4 var(--font-mono);
  color: var(--muted);
  overflow-wrap: anywhere;
}

.pending {
  color: var(--pink);
}

.placeholder {
  color: var(--muted);
  opacity: 0.7;
  font-size: 0.72rem;
  font-weight: 500;
  font-family: var(--font-sans);
  letter-spacing: 0.24em;
  text-transform: uppercase;
}

.letter {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  min-height: 48px;
}

.tick {
  flex: 1;
  max-width: 64px;
  height: 2px;
  background: var(--panel-raised);
}

.elements {
  font: 1.6rem var(--font-mono);
  letter-spacing: 0.15em;
  color: var(--pink);
}

.arrow {
  color: var(--muted);
}

.char {
  min-width: 1.2em;
  font-size: 2.2rem;
  font-weight: 300;
  text-align: center;
  color: var(--muted);
}

.letter.done .char {
  color: var(--pink);
  font-weight: 600;
}

.settings {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.speed {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1 1 240px;
}

.speed .value {
  min-width: 4.8em;
  white-space: nowrap;
  text-align: right;
  font-size: 0.8rem;
  font-weight: 500;
  letter-spacing: 0.1em;
  font-variant-numeric: tabular-nums;
}

/* Range: violet track filled pink up to the thumb, diamond thumb. */
.speed input {
  flex: 1;
  min-width: 60px;
  height: 24px;
  margin: 0;
  background: transparent;
  appearance: none;
  cursor: pointer;
}

.speed input::-webkit-slider-runnable-track {
  height: 4px;
  background: linear-gradient(to right, var(--pink) var(--fill), var(--panel-raised) var(--fill));
}

.speed input::-moz-range-track {
  height: 4px;
  background: linear-gradient(to right, var(--pink) var(--fill), var(--panel-raised) var(--fill));
}

.speed input::-webkit-slider-thumb {
  width: 13px;
  height: 13px;
  margin-top: -4.5px;
  border: 0;
  background: var(--pink);
  transform: rotate(45deg);
  appearance: none;
}

.speed input::-moz-range-thumb {
  width: 13px;
  height: 13px;
  border: 0;
  border-radius: 0;
  background: var(--pink);
  transform: rotate(45deg);
}

.speed input:focus-visible {
  outline-offset: 2px;
}

.toggle {
  padding: 10px 16px;
}

.toggle[aria-pressed='true'] {
  background: var(--pink);
  color: var(--bg);
}

.help {
  margin: 4px 0 0;
  color: var(--muted);
  font-size: 0.82rem;
  line-height: 1.75;
}

kbd {
  padding: 2px 7px;
  background: var(--panel-raised);
  color: var(--text);
  font: 0.85em var(--font-mono);
  clip-path: polygon(4px 0, 100% 0, 100% calc(100% - 4px), calc(100% - 4px) 100%, 0 100%, 0 4px);
}
</style>
