import { useEffect, useEffectEvent, useLayoutEffect, useReducer, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Icon } from '../components/Icon'
import { Keypad } from '../components/Keypad'
import { Osku } from '../components/Osku'
import { hintText } from '../components/hintText'
import {
  createBagPicker, createSession, hintFor, MAX_HINTS, problemKey, problemsFor, type Picker, type Problem,
} from '../engine'
import { recordAttempt } from '../history'
import { useI18n } from '../i18n/context'
import { format } from '../i18n/format'
import type { ModeId, PracticePlan, SpeedPlan } from '../modes'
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
  mode: ModeId
  plan: PracticePlan | SpeedPlan
  createPicker?: (pool: readonly Problem[]) => Picker
  onAgain: () => void
  againLabel?: string
}

export function Practice({ mode, plan, createPicker = createBagPicker, onAgain, againLabel }: Props) {
  const { t } = useI18n()
  const mastery = mode === 'mastery'
  const count = 'count' in plan ? plan.count : undefined
  const seconds = 'seconds' in plan ? plan.seconds : undefined
  // Created once; methods are called from event handlers only
  const [session] = useState(() =>
    createSession({ picker: createPicker(problemsFor(plan.tables)), length: count, maxTries: mastery ? 1 : 2 }),
  )
  const { remaining, canPlay } = useCountdown(session, seconds)
  const [, rerender] = useReducer((n: number) => n + 1, 0)
  const [input, setInput] = useState('')
  const [feedback, setFeedback] = useState<Feedback>({ kind: 'none' })
  const locked = feedback.kind === 'correct' || feedback.kind === 'reveal'
  const showResults = remaining === 0 || (session.finished && feedback.kind === 'none')
  const resultTitle = useRef<HTMLHeadingElement>(null)

  useLayoutEffect(() => {
    if (!mastery && seconds === undefined) return
    document.documentElement.scrollTop = 0
    if (showResults) resultTitle.current?.focus({ preventScroll: true })
  }, [mastery, seconds, showResults])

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
    if (mastery || !canPlay() || locked) return
    session.requestHint()
    rerender()
  }
  const submit = () => {
    if (!canPlay() || locked) return
    const shown = session.current
    const result = session.submit(input)
    if (!result) return
    recordAttempt(mode, result.attempt)
    setInput('')
    // In a test, advance identically for correct and incorrect answers.
    if (mastery) return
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
      if (event.target instanceof HTMLAnchorElement) return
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
    const missed = mastery ? session.attempts.filter((attempt) => !attempt.correct) : []
    let heading = t.play.resultsTitle
    let again = againLabel ?? t.play.again
    if (seconds !== undefined) {
      heading = t.speed.finished
      again = format(t.speed.again, { time: format(t.options.timeValue, { n: seconds }) })
    } else if (mastery) {
      heading = missed.length ? t.mastery.finished : t.mastery.perfect
      again = t.mastery.again
    }
    return (
      <main className={mastery ? 'page results results--mastery' : 'page results'}>
        <div className="hero">
          {!mastery && <Osku size="lg" />}
          <h1 ref={resultTitle} tabIndex={mastery || seconds !== undefined ? -1 : undefined}>
            {heading}
          </h1>
        </div>
        <p className="bubble">
          {mastery && <span className="bubble__line">{format(t.play.tableValue, { n: plan.tables[0] })}</span>}
          {score} · {format(t.play.resultsPoints, { n: summary.points })}
        </p>
        {missed.length > 0 && (
          <section className="card mastery-review">
            <h2>{t.mastery.review}</h2>
            <ul role="list">
              {missed.map(({ problem }) => (
                <li key={problemKey(problem)}>{format(t.learn.equation, { ...problem })}</li>
              ))}
            </ul>
          </section>
        )}
        <div className="action-bar">
          <button type="button" className="button button--secondary" onClick={onAgain}>
            {again}
          </button>
          <Link className="button" to="/">
            {t.play.home}
          </Link>
          {mastery && <Osku size="md" />}
        </div>
      </main>
    )
  }

  const problem = feedback.kind === 'correct' || feedback.kind === 'reveal' ? feedback.problem : session.current
  const hint = locked ? null : hintFor(problem, session.hintsUsed)
  const step = session.completed + (locked ? 0 : 1)

  let message: string
  if (mastery) message = t.mastery.instructions
  else if (feedback.kind === 'correct') message = t.play.praise[session.completed % t.play.praise.length]
  else if (feedback.kind === 'reveal') message = format(t.play.reveal, { answer: feedback.problem.answer })
  else if (feedback.kind === 'retry') message = t.play.retry
  else message = hint ? '' : t.play.ready

  return (
    <main className={seconds === undefined ? 'page practice' : 'page practice practice--timed'}>
      <header className="practice-top">
        <Link className="icon-button" to="/" aria-label={t.play.quit}>
          <Icon name="close" />
        </Link>
        <h1>{t.modes[mode].name}</h1>
        {'count' in plan ? (
          <span className="progress-text">{format(t.play.progress, { n: step, total: plan.count })}</span>
        ) : (
          <span className="countdown" role="timer" aria-label={t.speed.remaining}>
            {format(t.options.timeValue, { n: remaining ?? plan.seconds })}
          </span>
        )}
      </header>

      <p className="equation">
        <span aria-live={mastery ? 'polite' : undefined} aria-atomic={mastery || undefined}>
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
      ) : !mastery && (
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
