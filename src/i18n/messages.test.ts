import { describe, expect, it } from 'vitest'
import { hintText } from '../components/hintText'
import { hintFor, MAX_HINTS, problemsFor } from '../engine'
import { TABLES } from '../modes'
import { en } from './en'
import { fi } from './fi'
import { format } from './format'

// The Messages type checks keys, but a typo inside a placeholder still compiles.
function placeholders(value: unknown, path = ''): Record<string, string[]> {
  if (typeof value === 'string') {
    expect(value.trim(), path).not.toBe('')
    return { [path]: [...new Set(value.match(/\{\w+\}/g))].sort() }
  }
  return Object.assign({}, ...Object.entries(value as object).map(
    ([key, child]) => placeholders(child, `${path}.${key}`),
  ))
}

describe('Translations', () => {
  it('keeps both languages complete with the same template variables', () => {
    expect(placeholders(en)).toEqual(placeholders(fi))
  })

  it.each([['fi', fi], ['en', en]] as const)('formats every fact and hint level in %s', (_, t) => {
    for (const problem of problemsFor(TABLES)) {
      const { a, b, answer } = problem
      expect(format(t.play.question, { a, b })).toBe(`${a} × ${b} =`)
      expect(format(t.learn.equation, { a, b, answer })).toBe(`${a} × ${b} = ${answer}`)
      for (let level = 1; level <= MAX_HINTS; level++) {
        const message = hintText(t, problem, hintFor(problem, level)!)
        expect(message).not.toMatch(/[{}]|undefined|NaN/)
        expect(message).toContain(String(b))
      }
    }
  })
})
