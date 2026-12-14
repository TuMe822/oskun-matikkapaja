import { problemKey } from './problems'
import { shuffle } from './random'
import type { Picker, Problem, Random } from './types'

/** Keep neighbouring facts together when learning a table. */
export function createOrderedPicker(pool: readonly Problem[]): Picker {
  if (pool.length === 0) throw new RangeError('Problem pool is empty')
  let index = 0
  return {
    next() {
      const problem = pool[index]
      index = (index + 1) % pool.length
      return problem
    },
  }
}

// The next draw is from the end. Avoid repeating the last draw across refills.
function makeDraw<T>(pool: readonly T[], key: (item: T) => string | number, random: Random) {
  if (pool.length === 0) throw new RangeError('Problem pool is empty')
  let bag: T[] = []
  let last: T | undefined

  return () => {
    if (bag.length === 0) {
      bag = shuffle(pool, random)
      const end = bag.length - 1
      if (last !== undefined && end > 0 && key(bag[end]) === key(last)) {
        ;[bag[0], bag[end]] = [bag[end], bag[0]]
      }
    }
    last = bag.pop() as T
    return last
  }
}

/** Every problem once in random order before any repeat. */
export function createBagPicker(pool: readonly Problem[], random: Random = Math.random): Picker {
  return { next: makeDraw(pool, problemKey, random) }
}

/** Draw every table once per pass, with a separate bag of facts for each table. */
export function createChallengePicker(pool: readonly Problem[], random: Random = Math.random): Picker {
  const tables = [...new Set(pool.map((p) => p.b))].map((b) => ({
    b,
    draw: makeDraw(pool.filter((p) => p.b === b), problemKey, random),
  }))
  const nextTable = makeDraw(tables, (table) => table.b, random)
  return { next: () => nextTable().draw() }
}
