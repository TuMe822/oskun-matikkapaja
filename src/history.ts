import { createProblem, MAX_FACTOR, MAX_HINTS, MAX_TABLE, MIN_TABLE, type Attempt } from './engine'
import { isModeId, type ModeId } from './modes'

const HISTORY_KEY = 'om1-history-v1'
export const HISTORY_LIMIT = 1000

export interface RecordedAttempt extends Attempt {
  mode: ModeId
}

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function integer(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max
}

// Rebuild only the known fields, even when a stored record contains extra data.
function parseAttempt(value: unknown): RecordedAttempt | null {
  if (!isObject(value) || !isObject(value.problem)) return null
  const { mode, given, correct, hintsUsed, tryNumber, final, timeMs, answeredAt } = value
  const { a, b, answer } = value.problem
  if (
    typeof mode !== 'string' || !isModeId(mode) ||
    !integer(a, 1, MAX_FACTOR) || !integer(b, MIN_TABLE, MAX_TABLE) || answer !== a * b ||
    !integer(given, 0, 999) || correct !== (given === answer) ||
    !integer(hintsUsed, 0, MAX_HINTS) || !integer(tryNumber, 1, 2) ||
    !integer(timeMs, 0, Number.MAX_SAFE_INTEGER) || !integer(answeredAt, 0, Number.MAX_SAFE_INTEGER)
  ) return null

  const mastery = mode === 'mastery'
  if (mastery && (tryNumber !== 1 || hintsUsed !== 0)) return null
  if (final !== (correct || mastery || tryNumber === 2)) return null
  return { mode, problem: createProblem(a, b), given, correct, hintsUsed, tryNumber, final, timeMs, answeredAt }
}

function decode(raw: string | null): RecordedAttempt[] {
  // Even the largest valid record fits in 256 characters.
  if (!raw || raw.length > HISTORY_LIMIT * 256) return []
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return []
  }
  if (!Array.isArray(data)) return []
  return data.map(parseAttempt).filter((entry) => entry !== null).slice(-HISTORY_LIMIT)
}

export function readHistory(): RecordedAttempt[] {
  try {
    return decode(localStorage.getItem(HISTORY_KEY))
  } catch {
    return []
  }
}

export function recordAttempt(mode: ModeId, attempt: Attempt): boolean {
  const entry = parseAttempt({ ...attempt, mode })
  if (!entry) return false
  try {
    // Read afresh so a clear in another tab takes effect. Never overwrite a failed read.
    const history = decode(localStorage.getItem(HISTORY_KEY))
    history.push(entry)
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(-HISTORY_LIMIT)))
    return true
  } catch {
    // The session can still show feedback and score without persistent storage.
    return false
  }
}

export function clearHistory(): boolean {
  try {
    localStorage.removeItem(HISTORY_KEY)
    return true
  } catch {
    return false
  }
}
