import { describe, expect, it } from 'vitest'
import { createBagPicker, createChallengePicker, createOrderedPicker } from './picker'
import { createProblem, problemKey, problemsFor } from './problems'
import { seededRandom } from './random'

const draw = (count: number, pool = problemsFor([7]), seed = 1) => {
  const picker = createBagPicker(pool, seededRandom(seed))
  return Array.from({ length: count }, () => problemKey(picker.next([])))
}

describe('createOrderedPicker', () => {
  it('follows the given order and starts over after the last problem', () => {
    const pool = problemsFor([7])
    const picker = createOrderedPicker(pool)
    expect(Array.from({ length: 11 }, () => picker.next([]))).toEqual([...pool, pool[0]])
  })

  it('rejects an empty pool', () => {
    expect(() => createOrderedPicker([])).toThrow(RangeError)
  })
})

describe('createChallengePicker', () => {
  it('covers each table once per pass and all factors before a repeat', () => {
    const tables = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    const pool = problemsFor(tables)
    for (let seed = 1; seed <= 50; seed++) {
      const picker = createChallengePicker(pool, seededRandom(seed))
      const draws = Array.from({ length: 100 }, () => picker.next([]))
      expect(new Set(draws.map(problemKey)).size).toBe(100)
      for (let i = 0; i < 100; i += 10) {
        const pass = draws.slice(i, i + 10)
        expect(pass.map((p) => p.b).sort((a, b) => a - b)).toEqual(tables)
        expect(pass[0].b).not.toBe(draws[i - 1]?.b)
      }
    }
  })

  it('honours the supplied pool and rejects an empty one', () => {
    const only = createProblem(4, 3)
    const picker = createChallengePicker([only])
    expect(picker.next([])).toEqual(only)
    expect(() => createChallengePicker([])).toThrow(RangeError)
  })
})

describe('createBagPicker', () => {
  it('uses every problem once before repeating any', () => {
    expect(new Set(draw(10)).size).toBe(10)
    const twenty = draw(20)
    expect(new Set(twenty.slice(10)).size).toBe(10)
  })

  it('never gives the same problem twice in a row', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const keys = draw(60, problemsFor([2]).slice(0, 3), seed)
      keys.forEach((key, i) => i > 0 && expect(key).not.toBe(keys[i - 1]))
    }
  })

  it('gives the same order for the same seed', () => {
    expect(draw(10, undefined, 42)).toEqual(draw(10, undefined, 42))
    expect(draw(10, undefined, 42)).not.toEqual(draw(10, undefined, 43))
  })

  it('repeats a single problem when the pool has only one', () => {
    expect(draw(3, [createProblem(3, 7)])).toEqual(['3x7', '3x7', '3x7'])
  })

  it('rejects an empty pool', () => {
    expect(() => createBagPicker([])).toThrow(RangeError)
  })
})
