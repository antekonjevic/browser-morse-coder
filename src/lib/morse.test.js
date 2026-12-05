import { describe, expect, it } from 'vitest'
import { decodeSymbol, MORSE, prefixes } from './morse'
import { NODES, ROOT } from './treeLayout'

describe('morse table', () => {
  it('has unique codes', () => {
    const codes = Object.values(MORSE)
    expect(new Set(codes).size).toBe(codes.length)
  })

  it('decodes letters, digits and punctuation', () => {
    expect(decodeSymbol('.-')).toBe('A')
    expect(decodeSymbol('-----')).toBe('0')
    expect(decodeSymbol('..--..')).toBe('?')
    expect(decodeSymbol('........')).toBeNull()
  })

  it('lists prefixes', () => {
    expect(prefixes('..-')).toEqual(['.', '..', '..-'])
    expect(prefixes('')).toEqual([])
  })
})

describe('tree layout', () => {
  it('places every letter A–Z exactly once', () => {
    expect(NODES.map((n) => n.char).sort().join('')).toBe('ABCDEFGHIJKLMNOPQRSTUVWXYZ')
  })

  it('links each node to its parent along a straight trace', () => {
    for (const node of NODES) {
      const sameRow = node.parent.y === node.y
      const sameCol = node.parent.x === node.x
      expect(sameRow || sameCol, node.char).toBe(true)
    }
  })

  it('roots single-element letters at the antenna, dots right and dashes left', () => {
    const e = NODES.find((n) => n.char === 'E')
    const t = NODES.find((n) => n.char === 'T')
    expect(e.parent).toEqual(ROOT)
    expect(t.parent).toEqual(ROOT)
    expect(e.x).toBeGreaterThan(ROOT.x)
    expect(t.x).toBeLessThan(ROOT.x)
  })

  it('does not stack two nodes on the same spot', () => {
    const spots = NODES.map((n) => `${n.x},${n.y}`)
    expect(new Set(spots).size).toBe(spots.length)
  })
})
