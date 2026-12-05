export const MORSE = Object.freeze({
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.',
  H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.',
  O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-',
  V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
  0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-',
  5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.',
  '.': '.-.-.-', ',': '--..--', '?': '..--..', "'": '.----.', '!': '-.-.--',
  '/': '-..-.', '(': '-.--.', ')': '-.--.-', '&': '.-...', ':': '---...',
  ';': '-.-.-.', '=': '-...-', '+': '.-.-.', '-': '-....-', _: '..--.-',
  '"': '.-..-.', $: '...-..-', '@': '.--.-.',
})

const DECODE = new Map(Object.entries(MORSE).map(([char, code]) => [code, char]))

export const UNKNOWN_CHAR = '�'

/** Returns the character for a code like ".-", or null if it is not valid Morse. */
export function decodeSymbol(code) {
  return DECODE.get(code) ?? null
}

/** Every non-empty prefix of a code: "..-" -> [".", "..", "..-"]. */
export function prefixes(code) {
  return Array.from(code, (_, i) => code.slice(0, i + 1))
}
