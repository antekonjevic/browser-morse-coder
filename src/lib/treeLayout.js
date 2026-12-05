import { MORSE } from './morse'

// Positions of the letters A–Z in the tree. The tree grows from the antenna:
// dots run right, dashes run left. A branch keeps its direction while the same
// element repeats and turns 90° when it changes. F is the one exception: it
// continues straight below U, because there is no free spot beside U.
const COL = { O: 50, M: 115, T: 180, ROOT: 222, E: 262, I: 308, S: 353, H: 398 }
const ROW = [100, 168, 232, 296, 362, 424, 488]

export const ROOT = Object.freeze({ x: COL.ROOT, y: ROW[0] })

const PLACEMENT = [
  // [letter, x, y, label side]
  ['E', COL.E, ROW[0], 'top'],
  ['I', COL.I, ROW[0], 'top'],
  ['S', COL.S, ROW[0], 'top'],
  ['H', COL.H, ROW[0], 'top'],
  ['T', COL.T, ROW[0], 'top'],
  ['M', COL.M, ROW[0], 'top'],
  ['O', COL.O, ROW[0], 'top'],

  ['G', COL.M, ROW[1], 'right'],
  ['Q', COL.O, ROW[1], 'bottom'],
  ['Z', COL.M, ROW[2], 'right'],

  ['N', COL.T, ROW[3], 'right'],
  ['K', COL.M, ROW[3], 'top'],
  ['Y', COL.O, ROW[3], 'top'],
  ['C', COL.M, ROW[4], 'right'],
  ['D', COL.T, ROW[5], 'right'],
  ['X', COL.M, ROW[5], 'left'],
  ['B', COL.T, ROW[6], 'left'],

  ['U', COL.I, ROW[1], 'left'],
  ['F', COL.I, ROW[2], 'right'],
  ['V', COL.S, ROW[1], 'right'],

  ['A', COL.E, ROW[3], 'left'],
  ['R', COL.I, ROW[3], 'bottom'],
  ['L', COL.S, ROW[3], 'right'],
  ['W', COL.E, ROW[5], 'left'],
  ['P', COL.I, ROW[5], 'right'],
  ['J', COL.E, ROW[6], 'right'],
]

const byCode = new Map(
  PLACEMENT.map(([char, x, y, label]) => [MORSE[char], { char, code: MORSE[char], x, y, label }]),
)

export const NODES = Object.freeze(
  Array.from(byCode.values(), (node) => {
    const parent = byCode.get(node.code.slice(0, -1)) ?? ROOT
    const isDot = node.code.endsWith('.')
    const shape = isDot ? 'dot' : parent.y === node.y ? 'dash-h' : 'dash-v'
    return Object.freeze({ ...node, parent: { x: parent.x, y: parent.y }, shape })
  }),
)
