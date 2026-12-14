import { MAX_FACTOR } from './engine'

export const MODE_IDS = ['learn', 'practice', 'mixed', 'challenge', 'speed', 'tricky', 'daily', 'mastery'] as const

export type ModeId = (typeof MODE_IDS)[number]

export interface ModeConfig {
  table: boolean
  option: 'count' | 'time' | null
}

export const MODES: Record<ModeId, ModeConfig> = {
  learn: { table: true, option: null },
  practice: { table: true, option: 'count' },
  mixed: { table: false, option: 'count' },
  challenge: { table: false, option: 'count' },
  speed: { table: false, option: 'time' },
  tricky: { table: false, option: null },
  daily: { table: false, option: null },
  mastery: { table: true, option: null },
}

export const TABLES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const
export const COUNTS = [10, 20] as const
export const TIMES = [30, 60, 120] as const
export const DEFAULT_TIME = TIMES[1]

export function isModeId(value: string | null): value is ModeId {
  return value !== null && (MODE_IDS as readonly string[]).includes(value)
}

export interface PracticePlan {
  tables: number[]
  count: number
}

export interface SpeedPlan {
  tables: number[]
  seconds: (typeof TIMES)[number]
}

export function speedPlan(params: URLSearchParams): SpeedPlan {
  const value = params.get('time')
  const seconds = TIMES.find((time) => String(time) === value) ?? DEFAULT_TIME
  return { tables: [...TABLES], seconds }
}

/** A single-table mode needs a valid choice even on a direct visit. */
export function selectedTable(params: URLSearchParams): number {
  const value = params.get('table')
  return TABLES.find((table) => String(table) === value) ?? TABLES[0]
}

/** A test always covers the entire chosen table once. */
export function masteryPlan(params: URLSearchParams): PracticePlan {
  return { tables: [selectedTable(params)], count: MAX_FACTOR }
}

/** Modes with their own view return null. */
export function practicePlan(mode: ModeId, params: URLSearchParams): PracticePlan | null {
  if (mode === 'learn' || mode === 'speed' || mode === 'mastery') return null
  const table = TABLES.find((n) => String(n) === params.get('table'))
  const count = COUNTS.find((n) => String(n) === params.get('count'))
  return {
    tables: MODES[mode].table && table !== undefined ? [table] : [...TABLES],
    count: MODES[mode].option === 'count' && count !== undefined ? count : COUNTS[0],
  }
}
