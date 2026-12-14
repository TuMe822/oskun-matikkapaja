import { problemKey } from './problems'
import { shuffle } from './random'
import type { Attempt, Picker, Problem, Random } from './types'

const DAY_MS = 86_400_000
const MAX_TIMING_MS = 60_000

interface FactEstimate {
  fluent: boolean
  need: number
  overdueDays: number
  assisted: boolean
}

function independent(attempt: Attempt) {
  return attempt.correct && attempt.tryNumber === 1 && attempt.hintsUsed === 0
}

// Ignore clock resets and long interruptions. Pace alone never changes mastery.
function typicalTime(attempts: readonly Attempt[]) {
  const times = attempts.filter(independent).map((a) => a.timeMs)
    .filter((ms) => ms > 0 && ms <= MAX_TIMING_MS).sort((a, b) => a - b)
  if (times.length < 5) return Infinity
  const middle = Math.floor(times.length / 2)
  return (times[middle] + times[Math.floor((times.length - 1) / 2)]) / 2
}

// Count each encounter once, including a miss with no retry and a truncated first record.
function groupByFact(attempts: readonly Attempt[]) {
  const facts = new Map<string, Attempt[]>()
  for (const attempt of attempts) {
    const key = problemKey(attempt.problem)
    const group = facts.get(key) ?? []
    if (attempt.tryNumber === 2 && group.at(-1)?.final === false) group.pop()
    group.push(attempt)
    facts.set(key, group)
  }
  return facts
}

function isFluent(attempts: readonly Attempt[]) {
  let streak = 0
  let fluent = false
  let lastMiss = -Infinity
  for (const [index, attempt] of attempts.entries()) {
    if (independent(attempt)) {
      if (++streak >= 3) fluent = true
    } else {
      streak = 0
      // An isolated slip cannot undo three independent successes.
      if (index - lastMiss <= 2) fluent = false
      lastMiss = index
    }
  }
  return fluent
}

function difficulty(attempt: Attempt) {
  if (!attempt.correct) return attempt.final ? 4 : 3
  if (attempt.tryNumber > 1) return 2 + attempt.hintsUsed / 3
  return attempt.hintsUsed / 2
}

/** Estimate review needs for ordered pairs using this player's attempts only. */
export function assessFacts(attempts: readonly Attempt[], now: number) {
  const pace = typicalTime(attempts)
  const facts = groupByFact(attempts)
  const estimates = new Map<string, FactEstimate>()
  for (const [key, answers] of facts) {
    const latest = answers[answers.length - 1]
    const fluent = isFluent(answers)
    const recent = answers.slice(-5)
    const errors = recent.reduce((sum, a) => sum / 2 + difficulty(a), 0)
    const slow = recent.slice(-3).filter((a) =>
      independent(a) && a.timeMs <= MAX_TIMING_MS && a.timeMs > pace * 1.5,
    )
    const days = Math.max(0, now - latest.answeredAt) / DAY_MS
    estimates.set(key, {
      fluent,
      need: (fluent ? 0 : errors) + (slow.length >= 2 ? 0.25 : 0),
      overdueDays: days - (fluent ? 7 : 1),
      assisted: !independent(latest),
    })
  }
  return estimates
}

type Slot = 'focus' | 'review' | 'new'
const slots: Record<'daily' | 'tricky', Slot[]> = {
  daily: ['focus', 'review', 'new', 'focus', 'review', 'new', 'focus', 'review', 'new', 'focus'],
  tricky: ['focus', 'focus', 'focus', 'focus', 'review', 'focus', 'focus', 'focus', 'focus', 'new'],
}

interface AdaptiveOptions {
  mode: keyof typeof slots
  previous: readonly Attempt[]
  now?: () => number
  random?: Random
}

export function createAdaptivePicker(
  pool: readonly Problem[],
  { mode, previous, now = Date.now, random = Math.random }: AdaptiveOptions,
): Picker {
  if (!pool.length) throw new RangeError('Problem pool is empty')
  const draws: string[] = []
  const pattern = slots[mode]

  return {
    next(history) {
      // Storage is a snapshot from before the round. The session supplies the live attempts.
      const facts = assessFacts([...previous, ...history], now())
      const choices = shuffle(pool, random).map((problem) => {
        const key = problemKey(problem)
        return { problem, key, fact: facts.get(key) }
      })
      const fresh = choices.filter(({ key }) => !draws.includes(key))
      const focus = choices.filter(({ key, fact }) => {
        if (!fact || fact.need === 0) return false
        const first = draws.indexOf(key)
        // Allow one more try after three intervening problems, only if help was needed.
        return first < 0 || (fact.assisted && draws.length - first >= 4 && first === draws.lastIndexOf(key))
      }).sort((a, b) => b.fact!.need - a.fact!.need)
      const review = fresh.filter(({ fact }) => fact)
        .sort((a, b) => b.fact!.overdueDays - a.fact!.overdueDays)
      const unseen = fresh.find(({ fact }) => !fact)
      const slot = pattern[draws.length % pattern.length]
      const preferred = { focus: focus[0], review: review[0], new: unseen }[slot]
      // Cold start and small pools still need a valid draw.
      const chosen = preferred ?? unseen ?? review[0] ??
        choices.find(({ key }) => key !== draws.at(-1)) ?? choices[0]
      draws.push(chosen.key)
      return chosen.problem
    },
  }
}
