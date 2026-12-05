# Morse Coder

A visual Morse code keyer and decoder. Tap out Morse on a single key and watch
each letter's path light up through the Morse tree as you key it.

**[Try it in your browser →](https://antekonjevic.github.io/browser-morse-coder/)**

![Morse Coder: the Morse tree with the path to D lit up, next to the decoded message "HELLO WORLD"](docs/screenshot.png)

- **See where a letter is going.** Every dot and dash lights the next step
  through the tree, so you can tell which letter you're keying before you
  finish it.
- **Real Morse timing.** One speed setting in words per minute sets the length
  of a dot. Dashes, letter gaps and word gaps all follow the standard ratios.
- **Sidetone.** A 600 Hz tone plays while the key is down, like a real radio's.
- **Private.** No account, no tracking, no network requests. Your speed and
  sound settings stay in your browser.
- **Works with a keyboard, mouse or touch screen.**

## Usage

- **Key:** hold <kbd>Space</kbd> or press the on-screen key. A short press is
  a dot, a long press is a dash. On a button you reached with <kbd>Tab</kbd>,
  <kbd>Space</kbd> presses that button instead.
- **Letters and words:** stop keying for 3 dot-lengths to finish a letter,
  and 7 to add a space between words.
- **Edit:** <kbd>Backspace</kbd> drops the letter in progress, or else the
  last character. <kbd>Esc</kbd> clears everything. **Copy** puts the message
  on your clipboard.
- **Speed:** 5 to 30 WPM. If your letters run together, raise it. If they
  split in two, lower it.
- **Sound:** on by default. Turn it off with the **Sound** button.

Sequences that aren't valid Morse decode as `�`. Letters A–Z, digits 0–9 and
the common punctuation marks are supported. The tree shows the letters.

## How the timing works

A dot lasts one *unit* of `1200 / WPM` milliseconds, so 100 ms at 12 WPM.
Everything else is measured in units:

| Event | Rule |
|---|---|
| Dash | A press of 2 units or longer (halfway between a 1-unit dot and a 3-unit dash) |
| End of letter | 3 units with the key up |
| Word space | 7 units with the key up |

While you hold the key, the tree shows a dot until the press reaches 2 units,
then switches to a dash, so you can see when to let go.

## Development

Requires Node.js 22.13+, 24, or 26+.

```sh
npm install
npm run dev       # dev server
npm test          # unit tests (Vitest)
npm run lint      # ESLint
npm run build     # production build in dist/
npm run preview   # serve the build locally
```

`dist/` is a static site with relative paths, so it can be served from any
host or folder. Pushes to `main` are deployed to GitHub Pages.

```
src/
  lib/morse.js                   Morse table and decoding helpers
  lib/treeLayout.js              Tree node positions; shapes derived from each code
  composables/useMorseKeyer.js   Press/release timing → elements → letters → text
  composables/useSidetone.js     Web Audio sidetone
  composables/useStoredRef.js    localStorage-backed ref
  components/MorseTree.vue       SVG tree that lights the active path
  components/TelegraphKey.vue    Pointer-driven key button
  App.vue                        Layout, keyboard shortcuts, readout
```

## License

[MIT](LICENSE) © Ante Konjevic

The app bundles the [Montserrat](https://github.com/JulietaUla/Montserrat)
typeface, © The Montserrat Project Authors, licensed under the
[SIL Open Font License 1.1](https://openfontlicense.org).
