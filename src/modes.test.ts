import { describe, expect, it } from 'vitest'
import { masteryPlan, practicePlan, speedPlan, TABLES } from './modes'

const params = (query: string) => new URLSearchParams(query)

describe('masteryPlan', () => {
  it.each(TABLES)('tests table %i once regardless of count and time', (table) => {
    expect(masteryPlan(params(`table=${table}&count=20&time=30`))).toEqual({ tables: [table], count: 10 })
  })

  it.each(['', 'table=0', 'table=11', 'table=2.5', 'table=1e1', 'table=nope'])(
    'uses the menu default for "%s"',
    (query) => expect(masteryPlan(params(query))).toEqual({ tables: [1], count: 10 }),
  )
})

describe('speedPlan', () => {
  it.each([30, 60, 120])('uses all tables and a %i second limit regardless of other choices', (seconds) => {
    expect(speedPlan(params(`time=${seconds}&table=7&count=10`))).toEqual({ tables: [...TABLES], seconds })
  })

  it.each(['', 'time=', 'time=0', 'time=-30', 'time=30.5', 'time=3e1', 'time=999', 'time=nope'])(
    'uses the menu default for "%s"',
    (query) => expect(speedPlan(params(query)).seconds).toBe(60),
  )
})

describe('practicePlan', () => {
  it('uses the chosen table and count', () => {
    expect(practicePlan('practice', params('table=7&count=20'))).toEqual({ tables: [7], count: 20 })
  })

  it('falls back to safe values for missing or invalid parameters', () => {
    expect(practicePlan('practice', params('table=99&count=5'))).toEqual({ tables: [...TABLES], count: 10 })
  })

  it('uses all tables in modes without a table choice', () => {
    expect(practicePlan('mixed', params('table=7&count=10'))).toEqual({ tables: [...TABLES], count: 10 })
  })

  it.each(['daily', 'tricky'] as const)('ignores all menu options in %s', (mode) => {
    expect(practicePlan(mode, params('table=7&count=20&time=30'))).toEqual({ tables: [...TABLES], count: 10 })
  })

  it('only accepts menu values, not other numeric representations', () => {
    expect(practicePlan('practice', params('table=1e1&count=2e1'))).toEqual({ tables: [...TABLES], count: 10 })
  })

  it('leaves modes with their own view out of basic practice', () => {
    expect(practicePlan('learn', params('table=7'))).toBeNull()
    expect(practicePlan('speed', params('time=60'))).toBeNull()
    expect(practicePlan('mastery', params('table=7'))).toBeNull()
  })
})
