export interface Problem {
  /** Multiplier: the 3 in "3 × 7" */
  a: number
  /** Times table: the 7 in "3 × 7" */
  b: number
  answer: number
}

export interface Attempt {
  problem: Problem
  /** Parsed answer */
  given: number
  correct: boolean
  hintsUsed: number
  /** 1 for the first try, 2 for a retry */
  tryNumber: number
  /** Last try for this problem: the problem is either solved or revealed */
  final: boolean
  /** Time from showing the problem (or the previous try) to answering */
  timeMs: number
  /** Epoch ms; used for scheduling reviews */
  answeredAt: number
}

/** Returns a number in [0, 1), like Math.random */
export type Random = () => number

/** History contains only attempts from the ongoing session. */
export interface Picker {
  next(history: readonly Attempt[]): Problem
}
