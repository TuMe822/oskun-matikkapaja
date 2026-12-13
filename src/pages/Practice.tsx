import { useEffect, useEffectEvent, useLayoutEffect, useReducer, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Icon } from '../components/Icon'
import { Keypad } from '../components/Keypad'
import { Osku } from '../components/Osku'
import { hintText } from '../components/hintText'
import { createBagPicker, createSession, hintFor, MAX_HINTS, problemsFor, type Picker, type Problem } from '../engine'
import { useI18n } from '../i18n/context'
import { format } from '../i18n/format'
import type { PracticePlan, SpeedPlan } from '../modes'
import { useCountdown } from './useCountdown'
import './Practice.css'

const MAX_DIGITS = 3
const CORRECT_PAUSE_MS = 900

type Feedback =
  | { kind: 'none' }
  | { kind: 'retry' }
  | { kind: 'correct'; problem: Problem }
  | { kind: 'reveal'; problem: Problem }

interface Props {
  title: string
  plan: PracticePlan | SpeedPlan
  createPicker?: (pool: readonly Problem[]) => Picker
  onAgain: () => void
  againLabel?: string
}

export function Practice({ title, plan, createPicker = createBagPicker, onAgain, againLabel }: Props) {
  const { t } = useI18n()
  const count = 'count' in plan ? plan.count : undefined
  const seconds = 'seconds' in plan ? plan.seconds : undefined
  // Created once; methods are called from event handlers only
  const [session] = useState(() =>
    createSession({ picker: createPicker(problemsFor(plan.tables)), length: count, maxTries: 2 }),
  )
  const { remaining, canPlay } = useCountdown(session, seconds)
  const [, rerender] = useReducer((n: number) => n + 1, 0)
  const [input, setInput] = useState('')
  const [feedback, setFeedback] = useState<Feedback>({ kind: 'none' })
  const locked = feedback.kind === 'correct' || feedback.kind === 'reveal'
  const showResults = remaining === 0 || (session.finished && feedback.kind === 'none')
  const resultTitle = useRef<HTMLHeadingElement>(null)

  useLayoutEffect(() => {
    if (seconds === undefined) return
    document.documentElement.scrollTop = 0
    if (showResults) resultTitle.current?.focus({ preventScroll: true })
  }, [seconds, showResults])

  const proceed = () => {
    if (!canPlay()) return
    session.markShown()
    setFeedback({ kind: 'none' })
  }

  // A correct answer stays on screen for a moment, then the next problem
  const advance = useEffectEvent(proceed)
  useEffect(() => {
    if (showResults || feedback.kind !== 'correct') return
    const timer = setTimeout(() => advance(), CORRECT_PAUSE_MS)
    return () => clearTimeout(timer)
  }, [feedback, showResults])

  const addDigit = (digit: string) => {
    if (canPlay() && !locked) setInput((current) => (current.length < MAX_DIGITS ? current + digit : current))
  }
  const erase = () => {
    if (canPlay() && !locked) setInput((current) => current.slice(0, -1))
  }
  const askHint = () => {
    if (!canPlay() || locked) return
    session.requestHint()
    rerender()
  }
  const submit = () => {
    if (!canPlay() || locked) return
    const shown = session.current
    const result = session.submit(input)
    if (!result) return
    setInput('')
    if (result.attempt.correct) {
      setFeedback({ kind: 'correct', problem: shown })
    } else if (result.retry) {
      if (session.hintsUsed === 0) session.requestHint()
      setFeedback({ kind: 'retry' })
    } else {
      setFeedback({ kind: 'reveal', problem: shown })
    }
    rerender()
  }

  // Physical keyboard works too (desktop, iPad keyboard case)
  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (/^\d$/.test(event.key)) addDigit(event.key)
    else if (event.key === 'Backspace') erase()
    else if (event.key === 'Enter') {
      event.preventDefault()
      if (feedback.kind === 'reveal') proceed()
      else submit()
    }
  })
  useEffect(() => {
    if (showResults) return
    const listener = (event: KeyboardEvent) => onKey(event)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [showResults])

  if (showResults) {
    const summary = session.summary()
    const score = summary.total === 0
      ? t.speed.empty
      : format(t.play.resultsScore, { correct: summary.correct, total: summary.total })
    const again = seconds === undefined
      ? againLabel ?? t.play.again
      : format(t.speed.again, { time: format(t.options.timeValue, { n: seconds }) })
    return (
      <main className="page results">
        <div className="hero">
          <Osku size="lg" />
          <h1 ref={resultTitle} tabIndex={seconds === undefined ? undefined : -1}>
            {seconds === undefined ? t.play.resultsTitle : t.speed.finished}
          </h1>
        </div>
        <p className="bubble">
          {score} · {format(t.play.resultsPoints, { n: summary.points })}
        </p>
        <div className="action-bar">
          <button type="button" className="button button--secondary" onClick={onAgain}>
            {again}
          </button>
          <Link className="button" to="/">
            {t.play.home}
          </Link>
        </div>
      </main>
    )
  }

  const problem = feedback.kind === 'correct' || feedback.kind === 'reveal' ? feedback.problem : session.current
  const hint = locked ? null : hintFor(problem, session.hintsUsed)
  const step = session.completed + (locked ? 0 : 1)

  let message: string
  if (feedback.kind === 'correct') message = t.play.praise[session.completed % t.play.praise.length]
  else if (feedback.kind === 'reveal') message = format(t.play.reveal, { answer: feedback.problem.answer })
  else if (feedback.kind === 'retry') message = t.play.retry
  else message = hint ? '' : t.play.ready

  return (
    <main className={seconds === undefined ? 'page practice' : 'page practice practice--timed'}>
      <header className="practice-top">
        <Link className="icon-button" to="/" aria-label={t.play.quit}>
          <Icon name="close" />
        </Link>
        <h1>{title}</h1>
        {'count' in plan ? (
          <span className="progress-text">{format(t.play.progress, { n: step, total: plan.count })}</span>
        ) : (
          <span className="countdown" role="timer" aria-label={t.speed.remaining}>
            {format(t.options.timeValue, { n: remaining ?? plan.seconds })}
          </span>
        )}
      </header>

      <p className="equation">
        <span>
          {problem.a} × {problem.b} =
        </span>
        <span className={input ? 'answer-box' : 'answer-box answer-box--empty'} aria-label={t.play.answer}>
          {feedback.kind === 'correct' ? problem.answer : input || '?'}
        </span>
      </p>

      <div className="coach">
        <Osku size="sm" />
        <p className={`bubble bubble--${feedback.kind}`} aria-live="polite">
          {message && <span className="bubble__line">{message}</span>}
          {hint && <span className="bubble__line">{hintText(t, problem, hint)}</span>}
        </p>
      </div>

      {feedback.kind === 'reveal' ? (
        <button type="button" onClick={proceed}>
          {t.play.next}
        </button>
      ) : (
        <button
          type="button"
          className="button button--secondary"
          onClick={askHint}
          disabled={locked || session.hintsUsed >= MAX_HINTS}
        >
          {session.hintsUsed === 0 ? t.play.hint : t.play.nextHint}
        </button>
      )}

      <div className="push-bottom">
        <Keypad
          onDigit={addDigit}
          onErase={erase}
          onSubmit={submit}
          disabled={locked}
          labels={{ erase: t.play.erase, ok: t.play.ok }}
        />
      </div>
    </main>
  )
}
