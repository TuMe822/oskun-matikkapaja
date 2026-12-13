import { describe, expect, it } from 'vitest'
import { practicePlan, speedPlan, TABLES } from './modes'

const params = (query: string) => new URLSearchParams(query)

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

  it('leaves modes with their own view out of basic practice', () => {
    expect(practicePlan('learn', params('table=7'))).toBeNull()
    expect(practicePlan('speed', params('time=60'))).toBeNull()
    expect(practicePlan('mastery', params('table=7'))).toBeNull()
  })
})
