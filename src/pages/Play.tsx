import { useState } from 'react'
import { Navigate, useSearchParams } from 'react-router'
import { isModeId, masteryPlan, practicePlan, selectedTable, speedPlan } from '../modes'
import { Learn } from './Learn'
import { Practice } from './Practice'

export function Play() {
  const [params] = useSearchParams()
  // A new key starts a fresh session for "Practise again"
  const [round, setRound] = useState(0)
  const mode = params.get('mode')
  if (!isModeId(mode)) return <Navigate to="/modes" replace />

  if (mode === 'learn') {
    const table = selectedTable(params)
    return <Learn key={table} table={table} />
  }

  const plan = mode === 'speed' ? speedPlan(params)
    : mode === 'mastery' ? masteryPlan(params)
    : practicePlan(mode, params)
  if (!plan) return <Navigate to="/modes" replace />

  return (
    <Practice
      key={`${params}-${round}`}
      mode={mode}
      plan={plan}
      onAgain={() => setRound((r) => r + 1)}
    />
  )
}
