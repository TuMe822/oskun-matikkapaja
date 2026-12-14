import { describe, expect, it } from 'vitest'
import { assessFacts, createAdaptivePicker } from './adaptive'
import { createProblem, problemKey, problemsFor } from './problems'
import { seededRandom } from './random'
import { createSession } from './session'
import type { Attempt, Problem } from './types'

const day = 86_400_000
const today = 100 * day
const now = () => today
const pool = problemsFor([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
const target = createProblem(7, 8)
const reverse = createProblem(8, 7)

function hit(problem = target, overrides: Partial<Attempt> = {}): Attempt {
  return {
    problem, given: problem.answer, correct: true, final: true,
    hintsUsed: 0, tryNumber: 1, timeMs: 2000, answeredAt: today, ...overrides,
  }
}

function miss(problem = target) {
  return hit(problem, { given: 0, correct: false })
}

const fluent = (problem = target) => [hit(problem), hit(problem), hit(problem)]
const estimate = (...attempts: Attempt[]) => assessFacts(attempts, today).get(problemKey(target))!

describe('Per-fact estimates', () => {
  it('distinguishes ordered pairs, ignores missing facts and requires several independent answers', () => {
    const facts = assessFacts([...fluent(), miss(reverse)], today)
    expect(facts.size).toBe(2)
    expect(facts.get('7x8')).toMatchObject({ fluent: true, need: 0 })
    expect(facts.get('8x7')?.need).toBeGreaterThan(0)
    expect(estimate(hit(), hit()).fluent).toBe(false)
    expect(estimate(miss(), miss(), hit()).need).toBeGreaterThan(0)
    expect(estimate(miss(), ...fluent())).toMatchObject({ fluent: true, need: 0 })
  })

  it('protects mastery from one slip, but responds to repeated difficulty', () => {
    expect(estimate(...fluent(), miss())).toMatchObject({ fluent: true, need: 0 })
    expect(estimate(...fluent(), miss(), hit(), miss()).fluent).toBe(false)
    expect(estimate(...fluent(), miss(), hit(), hit(), miss()).fluent).toBe(true)
    expect(estimate(...fluent(), miss(), miss(), ...fluent()).fluent).toBe(true)
  })

  it('counts an interrupted miss, a successful retry and a final miss differently', () => {
    const interrupted = { ...miss(), final: false }
    const retry = hit(target, { tryNumber: 2, hintsUsed: 1 })
    const reveal = { ...retry, given: 0, correct: false }
    expect(estimate(interrupted).need).toBeGreaterThan(estimate(interrupted, retry).need)
    expect(estimate(interrupted, reveal).need).toBeGreaterThan(estimate(interrupted).need)
    expect(estimate(interrupted, retry)).toEqual(estimate(retry))
    expect(estimate(interrupted, reveal)).toEqual(estimate(reveal))
    expect(estimate(...fluent(), interrupted, reveal).fluent).toBe(true)
  })

  it('weights recent errors more and increases practice with hints, independently of points', () => {
    const one = hit(target, { hintsUsed: 1 })
    const three = hit(target, { hintsUsed: 3 })
    expect(estimate(hit(), miss()).need).toBeGreaterThan(estimate(miss(), hit()).need)
    expect(estimate(three).need).toBeGreaterThan(estimate(one).need)
    expect(estimate(one).need).toBeGreaterThan(estimate(hit()).need)
    expect(estimate(one, one, one).fluent).toBe(false)
  })

  it('uses repeated delays relative to the player’s median, never a fixed speed target', () => {
    const slow = hit(target, { timeMs: 5000 })
    const fastPlayer = pool.slice(0, 5).map((p) => hit(p))
    const slowerPlayer = pool.slice(0, 5).map((p) => hit(p, { timeMs: 4000 }))
    expect(estimate(...fastPlayer, slow, slow).need).toBeGreaterThan(0)
    expect(estimate(...slowerPlayer, slow, slow).need).toBe(0)
    expect(estimate(...fastPlayer, slow).need).toBe(0)
    expect(estimate(slow, slow).need).toBe(0)
    expect(estimate(...fastPlayer, hit(target, { timeMs: 0 }), hit(target, { timeMs: 90_000 }), slow).need).toBe(0)
    expect(estimate(...fastPlayer, slow, slow, slow).fluent).toBe(true)
  })

  it('uses the last recorded encounter for spacing and tolerates a backwards clock', () => {
    const past = hit(target, { answeredAt: today - 3 * day })
    expect(estimate(past).overdueDays).toBe(2)
    expect(estimate(past, past, past).overdueDays).toBe(-4)
    expect(estimate(hit(target, { answeredAt: today + day })).overdueDays).toBe(-1)
    expect(estimate(hit(), past).overdueDays).toBe(2)
  })
})

function round(mode: 'daily' | 'tricky', previous: Attempt[], seed = 12, failFirst = false) {
  const picker = createAdaptivePicker(pool, { mode, previous, now, random: seededRandom(seed) })
  const session = createSession({ picker, length: 10, maxTries: 2, now })
  const problems: Problem[] = []
  while (!session.finished) {
    problems.push(session.current)
    if (failFirst && problems.length === 1) {
      session.submit('0')
      session.requestHint()
    }
    session.submit(String(session.current.answer))
  }
  return problems
}

describe('Adaptive picker', () => {
  it.each(['daily', 'tricky'] as const)('starts %s with ten different facts and is reproducible', (mode) => {
    const first = round(mode, [])
    expect(new Set(first.map(problemKey)).size).toBe(10)
    expect(first).toEqual(round(mode, []))
    expect(first).not.toEqual(round(mode, [], 77))
  })

  it.each(['daily', 'tricky'] as const)('uses live attempts in %s even with no persistent history', (mode) => {
    const problems = round(mode, [], 42, true)
    const repeats = problems.flatMap((p, i) => p === problems[0] ? [i] : [])
    expect(repeats).toHaveLength(2)
    expect(repeats[1]).toBeGreaterThanOrEqual(4)
    expect(new Set(problems.map(problemKey)).size).toBe(9)
  })

  it('reserves different amounts of room for difficulty, overdue review and unseen facts', () => {
    const weak = pool.slice(0, 10)
    const old = pool.slice(10, 20)
    const previous = [
      ...old.flatMap((p) => fluent(p).map((a) => ({ ...a, answeredAt: today - 14 * day }))),
      ...weak.map(miss),
    ]
    for (let seed = 1; seed <= 50; seed++) {
      const daily = round('daily', previous, seed)
      const tricky = round('tricky', previous, seed)
      expect(daily.filter((p) => weak.includes(p))).toHaveLength(4)
      expect(daily.filter((p) => old.includes(p))).toHaveLength(3)
      expect(tricky.filter((p) => weak.includes(p))).toHaveLength(8)
      expect(tricky.filter((p) => old.includes(p))).toHaveLength(1)
      expect(new Set(tricky).size).toBe(10)
    }
  })

  it('favours a struggling fact over a fluent one while preserving review of the oldest', () => {
    const oldest = pool[42]
    const previous = pool.flatMap((p) => fluent(p).map((a) =>
      p === oldest ? { ...a, answeredAt: today - 8 * day } : a,
    ))
    previous.push(miss(target), miss(target), miss(reverse))
    let weakDraws = 0
    let strongDraws = 0
    for (let seed = 1; seed <= 50; seed++) {
      const draws = round('daily', previous, seed).map(problemKey)
      expect(draws[0]).toBe('7x8')
      expect(draws[1]).toBe(problemKey(oldest))
      weakDraws += draws.filter((key) => key === '7x8').length
      strongDraws += draws.filter((key) => key === '8x7').length
    }
    expect(weakDraws).toBeGreaterThan(strongDraws)
  })

  it('never draws outside the pool and avoids immediate repetition even with constant errors', () => {
    const picker = createAdaptivePicker([target, reverse], { mode: 'tricky', previous: [miss()], now })
    const history: Attempt[] = []
    for (let step = 0; step < 20; step++) {
      const current = picker.next(history)
      expect(current).toEqual(step % 2 === 0 ? target : reverse)
      history.push(miss(current))
    }
    const options = { mode: 'daily', previous: [], now } as const
    expect(createAdaptivePicker([target], options).next([])).toEqual(target)
    expect(() => createAdaptivePicker([], options)).toThrow(RangeError)
  })
})
