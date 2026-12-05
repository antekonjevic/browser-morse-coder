import { onScopeDispose, toValue, watch } from 'vue'

const VOLUME = 0.15
const RAMP_S = 0.004 // short attack/decay so the tone doesn't click

/** A continuous oscillator gated by a gain node, like a real CW sidetone. */
export function useSidetone({ enabled, frequency = 600 }) {
  let ctx = null
  let gain = null

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext ?? window.webkitAudioContext
      if (!AudioCtx) return false
      ctx = new AudioCtx()
      const osc = ctx.createOscillator()
      gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = frequency
      gain.gain.value = 0
      osc.connect(gain).connect(ctx.destination)
      osc.start()
    }
    // Browsers keep the context suspended until a user gesture resumes it.
    // If resuming is refused, the key still works, just silently.
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    return true
  }

  function rampTo(value) {
    const t = ctx.currentTime
    gain.gain.cancelScheduledValues(t)
    gain.gain.setTargetAtTime(value, t, RAMP_S)
  }

  function start() {
    if (toValue(enabled) && ensureContext()) rampTo(VOLUME)
  }

  function stop() {
    if (ctx) rampTo(0)
  }

  watch(
    () => toValue(enabled),
    (on) => !on && stop(),
  )

  onScopeDispose(() => ctx?.close())

  return { start, stop }
}
