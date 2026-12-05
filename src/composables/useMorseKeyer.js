import { computed, onScopeDispose, ref, toValue } from 'vue'
import { decodeSymbol, UNKNOWN_CHAR } from '../lib/morse'

// Standard Morse timing, in units of one dot length (1200 / WPM ms).
// A press of 2+ units is a dash (halfway between a dot's 1 and a dash's 3);
// 3 units of silence closes the letter, 7 units closes the word. The space
// for a closed word is added with the next letter, so the text never ends in one.
export const DASH_UNITS = 2
export const LETTER_GAP_UNITS = 3
export const WORD_GAP_UNITS = 7

/**
 * Turns key presses into Morse elements and decoded text.
 * Call press()/release() from whatever drives the key (pointer, keyboard).
 */
export function useMorseKeyer({ wpm, now = () => performance.now() }) {
  const entries = ref([]) // { code, char } for letters, { space: true } for word gaps
  const wordGap = ref(false) // the last word is closed; the next letter starts a new one
  const current = ref('') // elements of the letter being keyed
  const pressing = ref(false)
  const holdIsDash = ref(false)
  const lastCode = ref('') // most recently committed letter, kept for display

  let pressedAt = 0
  let dashTimer
  let letterTimer
  let wordTimer

  const unitMs = () => 1200 / toValue(wpm)

  function clearGapTimers() {
    clearTimeout(letterTimer)
    clearTimeout(wordTimer)
  }

  function press() {
    if (pressing.value) return
    clearGapTimers()
    pressing.value = true
    holdIsDash.value = false
    lastCode.value = ''
    pressedAt = now()
    dashTimer = setTimeout(() => (holdIsDash.value = true), unitMs() * DASH_UNITS)
  }

  function release() {
    if (!pressing.value) return
    clearTimeout(dashTimer)
    const held = now() - pressedAt
    current.value += held >= unitMs() * DASH_UNITS ? '-' : '.'
    pressing.value = false
    holdIsDash.value = false
    letterTimer = setTimeout(commitLetter, unitMs() * LETTER_GAP_UNITS)
  }

  function commitLetter() {
    if (!current.value) return
    if (wordGap.value) entries.value.push({ space: true })
    wordGap.value = false
    entries.value.push({ code: current.value, char: decodeSymbol(current.value) })
    lastCode.value = current.value
    current.value = ''
    wordTimer = setTimeout(
      () => (wordGap.value = true),
      unitMs() * (WORD_GAP_UNITS - LETTER_GAP_UNITS),
    )
  }

  /**
   * Discards the letter in progress, or removes the last committed character.
   * Removing a character reopens its word, so the next letter joins it.
   */
  function backspace() {
    if (pressing.value) return
    clearGapTimers()
    lastCode.value = ''
    if (current.value) {
      current.value = ''
    } else {
      entries.value.pop()
      wordGap.value = false
    }
  }

  function clear() {
    clearTimeout(dashTimer)
    clearGapTimers()
    entries.value = []
    wordGap.value = false
    current.value = ''
    lastCode.value = ''
    pressing.value = false
    holdIsDash.value = false
  }

  onScopeDispose(clear)

  const pendingElement = computed(() => (pressing.value ? (holdIsDash.value ? '-' : '.') : ''))
  const activeCode = computed(() => current.value + pendingElement.value)
  const text = computed(() =>
    entries.value.map((e) => (e.space ? ' ' : (e.char ?? UNKNOWN_CHAR))).join(''),
  )
  const morse = computed(() => {
    const codes = entries.value.map((e) => (e.space ? '/' : e.code))
    if (wordGap.value) codes.push('/') // shows that the word has closed
    return codes.join(' ')
  })

  return {
    text,
    morse,
    current,
    activeCode,
    lastCode,
    pressing,
    press,
    release,
    backspace,
    clear,
  }
}
