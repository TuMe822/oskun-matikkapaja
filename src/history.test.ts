import { afterEach, describe, expect, it, vi } from 'vitest'
import { createProblem, type Attempt } from './engine'
import { clearHistory, HISTORY_LIMIT, readHistory, recordAttempt } from './history'

const key = 'om1-history-v1'
const attempt: Attempt = {
  problem: createProblem(7, 8),
  given: 56,
  correct: true,
  hintsUsed: 0,
  tryNumber: 1,
  final: true,
  timeMs: 1200,
  answeredAt: 10_000,
}
const entry = { ...attempt, mode: 'practice' }

function blocked(): never {
  throw new DOMException('Storage blocked', 'SecurityError')
}

describe('Local attempt history', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.removeItem('om1-lang')
    localStorage.removeItem('unrelated')
  })

  it('keeps ordered pairs and independent attempts even at the same timestamp', () => {
    expect(readHistory()).toEqual([])
    expect(localStorage.getItem(key)).toBeNull()
    const swapped = { ...attempt, problem: createProblem(8, 7), hintsUsed: 3, timeMs: 0 }
    recordAttempt('practice', attempt)
    recordAttempt('mixed', swapped)
    recordAttempt('practice', attempt)
    const expected = [entry, { ...swapped, mode: 'mixed' }, entry]
    expect(JSON.parse(localStorage.getItem(key)!)).toEqual(expected)
    const snapshot = readHistory()
    snapshot[0].problem.a = 1
    expect(readHistory()).toEqual(expected)
  })

  it('bounds reads and writes by insertion order even if the device clock goes back', () => {
    const past = Array.from({ length: HISTORY_LIMIT + 2 }, (_, i) => ({ ...entry, answeredAt: 20_000 + i }))
    localStorage.setItem(key, JSON.stringify(past))
    expect(readHistory()).toEqual(past.slice(2))
    expect(recordAttempt('practice', attempt)).toBe(true)
    expect(JSON.parse(localStorage.getItem(key)!)).toEqual([...past.slice(3), entry])
    expect(readHistory()).toHaveLength(HISTORY_LIMIT)
  })

  it.each(['{', 'null', '{}', 'true', '[]', '["invalid"]'])('recovers after reading %s', (raw) => {
    localStorage.setItem(key, raw)
    expect(readHistory()).toEqual([])
    expect(localStorage.getItem(key)).toBe(raw)
    recordAttempt('practice', attempt)
    expect(readHistory()).toEqual([entry])
  })

  it('ignores oversized payloads before parsing and can start again', () => {
    localStorage.setItem(key, JSON.stringify([{ ...entry, extra: 'x'.repeat(300_000) }]))
    expect(readHistory()).toEqual([])
    recordAttempt('practice', attempt)
    expect(readHistory()).toEqual([entry])
  })

  it('rejects malformed or contradictory records without losing valid neighbours', () => {
    const invalid = [
      { problem: null }, { mode: 'unknown' }, { mode: 1 },
      { problem: createProblem(0, 7) }, { problem: createProblem(7, 11) },
      { problem: { a: 8, b: 8, answer: 56 } }, { given: '56' },
      { given: 1000, correct: false, final: false }, { correct: false }, { final: false },
      { hintsUsed: -1 }, { hintsUsed: 4 }, { tryNumber: 0 }, { tryNumber: 3 },
      { mode: 'mastery', hintsUsed: 1 }, { mode: 'mastery', tryNumber: 2 },
      { timeMs: -1 }, { answeredAt: 0.1 }, { answeredAt: Number.MAX_SAFE_INTEGER + 1 },
    ].map((item) => ({ ...entry, ...item }))
    const last = { ...entry, given: 999, correct: false, final: false }
    localStorage.setItem(key, JSON.stringify([entry, null, 1, [], {}, ...invalid, last]))
    expect(readHistory()).toEqual([entry, last])
    expect(recordAttempt('practice', { ...attempt, given: -1 })).toBe(false)
    expect(recordAttempt('practice', attempt)).toBe(true)
    expect(JSON.parse(localStorage.getItem(key)!)).toEqual([entry, last, entry])
  })

  it('keeps only attempt fields on both read and write', () => {
    const extra = { ...entry, other: 'ignored', problem: { ...entry.problem, extra: true } }
    localStorage.setItem(key, JSON.stringify([extra]))
    expect(readHistory()).toEqual([entry])
    recordAttempt('practice', extra)
    expect(JSON.parse(localStorage.getItem(key)!)).toEqual([entry, entry])
  })

  it('handles a blocked storage getter', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(blocked)
    expect(readHistory()).toEqual([])
    expect(recordAttempt('practice', attempt)).toBe(false)
    expect(clearHistory()).toBe(false)
  })

  it('does not replace earlier attempts when reading or writing fails', () => {
    recordAttempt('practice', attempt)
    const get = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked)
    expect(readHistory()).toEqual([])
    expect(recordAttempt('mastery', attempt)).toBe(false)
    get.mockRestore()
    expect(readHistory()).toEqual([entry])
    vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
      throw new DOMException('Full', 'QuotaExceededError')
    })
    expect(recordAttempt('speed', attempt)).toBe(false)
    expect(readHistory()).toEqual([entry])
    expect(recordAttempt('daily', attempt)).toBe(true)
    expect(readHistory()).toEqual([entry, { ...attempt, mode: 'daily' }])
  })

  it('clears only this history and respects a later clear outside the app', () => {
    localStorage.setItem('om1-lang', 'en')
    localStorage.setItem('unrelated', 'keep')
    recordAttempt('practice', attempt)
    expect(clearHistory()).toBe(true)
    expect(localStorage.getItem(key)).toBeNull()
    expect(localStorage.getItem('om1-lang')).toBe('en')
    expect(localStorage.getItem('unrelated')).toBe('keep')
    recordAttempt('mixed', attempt)
    localStorage.removeItem(key)
    recordAttempt('practice', attempt)
    expect(readHistory()).toEqual([entry])
  })
})
