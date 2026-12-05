<script setup>
defineProps({
  pressed: { type: Boolean, default: false },
})

const emit = defineEmits(['press', 'release'])

function onPointerDown(event) {
  if (event.button !== 0) return
  event.currentTarget.setPointerCapture(event.pointerId)
  emit('press')
}
</script>

<template>
  <button
    type="button"
    class="key hud"
    :class="{ pressed }"
    :aria-pressed="pressed"
    aria-label="Morse key. Hold briefly for a dot, longer for a dash. Spacebar also works."
    @pointerdown="onPointerDown"
    @pointerup="emit('release')"
    @pointercancel="emit('release')"
    @lostpointercapture="emit('release')"
    @contextmenu.prevent
  >
    <span
      class="hatch"
      aria-hidden="true"
    />
    <span
      class="bar"
      aria-hidden="true"
    />
    <span
      class="lights"
      aria-hidden="true"
    >
      <i
        v-for="n in 4"
        :key="n"
      />
    </span>
    <span class="cap" />
    <span class="hint">Hold to key</span>
  </button>
</template>

<style scoped>
.key {
  --cut: 22px;
  position: relative;
  display: grid;
  place-items: center;
  gap: 12px;
  width: 100%;
  padding: 22px 16px 18px;
  border: 0;
  background: var(--panel);
  color: var(--muted);
  cursor: pointer;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  -webkit-tap-highlight-color: transparent;
}

.hatch {
  position: absolute;
  top: 16px;
  left: 30px;
}

.bar {
  position: absolute;
  top: 28%;
  right: 16px;
  width: 5px;
  height: 44%;
  background: var(--pink);
}

.lights {
  position: absolute;
  bottom: 16px;
  left: 20px;
  display: flex;
  gap: 6px;
}

.lights i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--cutout);
}

.pressed .lights i {
  background: var(--pink);
}

/* Octagonal cap: violet ring around a recessed face that lights up while held. */
.cap {
  --oct: polygon(30% 0, 70% 0, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0 70%, 0 30%);
  position: relative;
  width: 80px;
  height: 80px;
  background: var(--violet);
  clip-path: var(--oct);
  transition: transform 60ms ease-out;
}

.cap::after {
  content: '';
  position: absolute;
  inset: 7px;
  background: var(--cutout);
  clip-path: var(--oct);
  transition: background 60ms ease-out;
}

.pressed .cap {
  transform: scale(0.94);
}

.pressed .cap::after {
  background: var(--pink);
}

.hint {
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.3em;
  text-transform: uppercase;
}

@media (prefers-reduced-motion: reduce) {
  .cap,
  .cap::after {
    transition: none;
  }
}
</style>
