import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope } from 'vue'
import { useMorseKeyer } from './useMorseKeyer'

const WPM = 12
const UNIT = 1200 / WPM // 100 ms

describe('useMorseKeyer', () => {
  let clock
  let scope
  let keyer

  const advance = (ms) => {
    clock += ms
    vi.advanceTimersByTime(ms)
  }
  const dot = () => (keyer.press(), advance(UNIT), keyer.release(), advance(UNIT))
  const dash = () => (keyer.press(), advance(3 * UNIT), keyer.release(), advance(UNIT))

  beforeEach(() => {
    vi.useFakeTimers()
    clock = 0
    scope = effectScope()
    keyer = scope.run(() => useMorseKeyer({ wpm: WPM, now: () => clock }))
  })

  afterEach(() => {
    scope.stop()
    vi.useRealTimers()
  })

  it('decodes a letter after the letter gap', () => {
    dot()
    dash()
    expect(keyer.current.value).toBe('.-')
    expect(keyer.text.value).toBe('')
    advance(2 * UNIT)
    expect(keyer.text.value).toBe('A')
    expect(keyer.lastCode.value).toBe('.-')
  })

  it('shows the held element switching from dot to dash', () => {
    keyer.press()
    expect(keyer.activeCode.value).toBe('.')
    advance(2 * UNIT)
    expect(keyer.activeCode.value).toBe('-')
    keyer.release()
    expect(keyer.current.value).toBe('-')
  })

  it('puts a single space between words and none after the last', () => {
    dot()
    advance(10 * UNIT)
    dash()
    advance(10 * UNIT)
    expect(keyer.text.value).toBe('E T')
    expect(keyer.morse.value).toBe('. / - /')
  })

  it('backspace after a word gap removes the last letter and reopens the word', () => {
    dot()
    advance(3 * UNIT)
    dash()
    advance(10 * UNIT)
    expect(keyer.text.value).toBe('ET')
    keyer.backspace()
    expect(keyer.text.value).toBe('E')
    expect(keyer.morse.value).toBe('.')
    dot()
    advance(3 * UNIT)
    expect(keyer.text.value).toBe('EE')
  })

  it('keeps the word gap when the first letter of the next word is discarded', () => {
    dot()
    advance(10 * UNIT)
    dash()
    keyer.backspace()
    dot()
    advance(3 * UNIT)
    expect(keyer.text.value).toBe('E E')
  })

  it('marks unknown sequences', () => {
    for (let i = 0; i < 8; i++) dot()
    advance(3 * UNIT)
    expect(keyer.text.value).toBe('�')
  })

  it('backspace drops the letter in progress, then committed characters', () => {
    dot()
    advance(3 * UNIT)
    dash()
    keyer.backspace()
    expect(keyer.current.value).toBe('')
    expect(keyer.text.value).toBe('E')
    keyer.backspace()
    expect(keyer.text.value).toBe('')
  })

  it('clear resets everything and cancels pending timers', () => {
    dot()
    keyer.clear()
    advance(20 * UNIT)
    expect(keyer.text.value).toBe('')
    expect(keyer.activeCode.value).toBe('')
  })
})
