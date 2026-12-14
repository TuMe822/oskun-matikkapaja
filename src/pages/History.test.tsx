import { act, fireEvent, render, screen } from '@testing-library/react'
import { StrictMode } from 'react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { createProblem, seededRandom, summarize } from '../engine'
import { readHistory, recordAttempt } from '../history'
import { I18nProvider } from '../i18n/I18nProvider'
import { MODE_IDS } from '../modes'

const start = 1_700_000_000_000
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const key = (key: string) => fireEvent.keyDown(window, { key })
const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms))

function renderAt(path: string, lang: 'fi' | 'en' = 'fi') {
  return render(
    <StrictMode>
      <MemoryRouter initialEntries={[path]}>
        <I18nProvider initialLang={lang}>
          <App />
        </I18nProvider>
      </MemoryRouter>
    </StrictMode>,
  )
}

function currentProblem() {
  const equation = /^(\d+) × (\d+) =$/
  const [, a, b] = screen.getByText(equation).textContent!.match(equation)!
  return createProblem(Number(a), Number(b))
}

function answer(n: number) {
  for (const digit of String(n)) key(digit)
  key('Enter')
}

function saveMiss() {
  const problem = createProblem(7, 8)
  recordAttempt('mastery', {
    problem, given: 0, correct: false, final: true,
    tryNumber: 1, hintsUsed: 0, timeMs: 1200, answeredAt: start - 5000,
  })
  return problem
}

describe('History across games', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: start })
    vi.spyOn(Math, 'random').mockImplementation(seededRandom(42))
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
    localStorage.removeItem('om1-lang')
  })

  it.each(MODE_IDS)('records exactly one entry for an accepted answer in %s', (mode) => {
    renderAt(`/play?mode=${mode}&table=7`)
    if (mode === 'learn') {
      click('Summa')
      click(/^Kokeile itse/)
    }
    key('x')
    key('Enter')
    click('OK')
    expect(readHistory()).toEqual([])
    const problem = currentProblem()
    advance(1250)
    answer(problem.answer)
    key('Enter')
    advance(1000)
    fireEvent.click(screen.getByRole('link', { name: 'Lopeta' }))
    expect(readHistory()).toEqual([{
      mode, problem, given: problem.answer, correct: true, final: true,
      hintsUsed: 0, tryNumber: 1, timeMs: 1250, answeredAt: start + 1250,
    }])
  })

  it.each(MODE_IDS)('preserves the answers behind a complete %s result after remounting', (mode) => {
    const round = renderAt(`/play?mode=${mode}&table=7&count=10&time=30`)
    if (mode === 'learn') click(/^Kokeile itse/)
    const mastery = mode === 'mastery'
    const problems = []
    for (let i = 0; i < 10; i++) {
      const problem = currentProblem()
      problems.push(problem)
      advance(500)
      if (i === 0) answer(0)
      if (i > 0 || !mastery) answer(problem.answer)
      advance(900)
    }
    if (mode === 'speed') advance(30_000)
    const correct = mastery ? 9 : 10
    const points = mastery ? 90 : 97
    expect(screen.getByText(`${correct} / 10 oikein · ${points} pistettä`)).toBeInTheDocument()
    round.unmount()
    renderAt('/')
    const saved = readHistory()
    expect(saved).toHaveLength(mastery ? 10 : 11)
    expect(saved.every((entry) => entry.mode === mode)).toBe(true)
    expect(saved.filter((entry) => entry.final).map((entry) => entry.problem)).toEqual(problems)
    expect(summarize(saved)).toMatchObject({ correct, total: 10, points })
  })

  it('keeps both tries, hint levels and timings across a remount without replaying them', () => {
    const first = renderAt('/play?mode=practice&table=7')
    const problem = currentProblem()
    advance(1400)
    click('0')
    click('OK')
    const miss = {
      mode: 'practice', problem, given: 0, correct: false, final: false,
      hintsUsed: 0, tryNumber: 1, timeMs: 1400, answeredAt: start + 1400,
    }
    expect(readHistory()).toEqual([miss])
    click('Seuraava vihje')
    expect(readHistory()).toEqual([miss])
    advance(700)
    answer(problem.answer)
    first.unmount()
    renderAt('/play?mode=mastery&table=8')
    const testProblem = currentProblem()
    answer(0)
    expect(screen.getByText('2 / 10')).toBeInTheDocument()
    expect(readHistory()).toEqual([
      miss,
      {
        ...miss, given: problem.answer, correct: true, final: true, hintsUsed: 2,
        tryNumber: 2, timeMs: 700, answeredAt: start + 2100,
      },
      {
        ...miss, mode: 'mastery', problem: testProblem, final: true,
        timeMs: 0, answeredAt: start + 2100,
      },
    ])
  })

  it.each(['daily', 'tricky'] as const)('uses earlier mistakes in %s without scoring them again', (mode) => {
    const target = saveMiss()
    renderAt('/modes', 'en')
    click(mode === 'daily' ? /^Today's practice/ : /^Tricky sums/)
    click('Start')
    expect(currentProblem()).toEqual(target)
    for (let i = 0; i < 10; i++) {
      expect(screen.getByText(`${i + 1} / 10`)).toBeInTheDocument()
      if (i === 9) answer(0)
      answer(currentProblem().answer)
      advance(900)
    }
    expect(screen.getByText('10 / 10 correct · 97 points')).toBeInTheDocument()
    const history = readHistory()
    expect(history).toHaveLength(12)
    expect(history.filter((a) => a.mode === mode && a.final)).toHaveLength(10)
    click('Practise again')
    expect(currentProblem()).toEqual(history.at(-1)?.problem)
    expect(readHistory()).toEqual(history)
  })

  it('uses the daily shortcut and stops prioritising past misses after a confirmed clear', () => {
    vi.mocked(Math.random).mockReturnValue(0)
    const target = saveMiss()
    renderAt('/')
    const startDaily = () => fireEvent.click(screen.getByRole('link', { name: 'Päivän harjoitus' }))
    startDaily()
    expect(currentProblem()).toEqual(target)
    fireEvent.click(screen.getByRole('link', { name: 'Lopeta' }))
    click('Harjoitteluhistoria')
    click('Tyhjennä historia')
    click('Kyllä, tyhjennä')
    startDaily()
    expect(currentProblem()).not.toEqual(target)
    expect(readHistory()).toEqual([])
  })

  it('adapts within the current round even when the browser blocks storage', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError')
    })
    renderAt('/play?mode=tricky')
    const first = currentProblem()
    answer(0)
    answer(0)
    click('Jatka')
    for (let i = 0; i < 4; i++) {
      expect(currentProblem()).not.toEqual(first)
      answer(currentProblem().answer)
      advance(900)
    }
    expect(currentProblem()).toEqual(first)
    expect(readHistory()).toEqual([])
  })

  it('records the final miss before Continue and never replays the round on restart', () => {
    renderAt('/play?mode=practice&table=7&count=10')
    for (let i = 0; i < 9; i++) {
      answer(currentProblem().answer)
      advance(900)
    }
    const problem = currentProblem()
    answer(0)
    answer(0)
    const saved = readHistory()
    expect(saved).toHaveLength(11)
    expect(saved.slice(-2)).toMatchObject([
      { problem, correct: false, tryNumber: 1, hintsUsed: 0, final: false },
      { problem, correct: false, tryNumber: 2, hintsUsed: 1, final: true },
    ])
    click('Jatka')
    expect(screen.getByText('9 / 10 oikein · 90 pistettä')).toBeInTheDocument()
    click('Harjoittele uudestaan')
    expect(readHistory()).toEqual(saved)
  })

  it('keeps a speed miss but ignores the late retry and starts a clean round', () => {
    renderAt('/play?mode=speed&time=30')
    advance(29_999)
    answer(0)
    key('1')
    vi.setSystemTime(start + 30_000)
    key('Enter')
    expect(screen.getByText('0 laskua valmiina · 0 pistettä')).toBeInTheDocument()
    expect(readHistory()).toMatchObject([{ mode: 'speed', given: 0, final: false, answeredAt: start + 29_999 }])
    click('Uusi pikahaaste · 30 s')
    answer(currentProblem().answer)
    advance(30_000)
    expect(screen.getByText('1 / 1 oikein · 10 pistettä')).toBeInTheDocument()
    expect(readHistory()).toMatchObject([
      { mode: 'speed', correct: false, final: false },
      { mode: 'speed', correct: true, final: true, tryNumber: 1, hintsUsed: 0 },
    ])
  })

  it('still shows feedback and scores the session if writes are blocked', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Full', 'QuotaExceededError')
    })
    renderAt('/play?mode=speed&time=30')
    answer(0)
    expect(screen.getByText(/Kokeile uudelleen/)).toBeInTheDocument()
    answer(currentProblem().answer)
    advance(30_000)
    expect(screen.getByText('1 / 1 oikein · 7 pistettä')).toBeInTheDocument()
    expect(readHistory()).toEqual([])
  })

  it('requires confirmation, lets the child cancel and preserves language when clearing', () => {
    renderAt('/play?mode=daily')
    answer(0)
    fireEvent.click(screen.getByRole('link', { name: 'Lopeta' }))
    const saved = readHistory()
    expect(saved).toHaveLength(1)
    const toggle = screen.getByRole('button', { name: 'Harjoitteluhistoria', expanded: false })
    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText(/yhteinen historia/)).toBeInTheDocument()
    click('Tyhjennä historia')
    const cancel = screen.getByRole('button', { name: 'Peruuta' })
    expect(cancel).toHaveFocus()
    expect(cancel).toHaveAccessibleDescription(/Poistoa ei voi perua/)
    fireEvent.click(cancel)
    expect(toggle).toHaveFocus()
    expect(readHistory()).toEqual(saved)

    click(/English/)
    click('Practice history')
    click('Clear history')
    expect(screen.getByText(/This cannot be undone/)).toBeInTheDocument()
    expect(readHistory()).toEqual(saved)
    click('Yes, clear history')
    expect(screen.getByRole('status')).toHaveTextContent('Practice history cleared.')
    expect(toggle).toHaveFocus()
    expect(localStorage.getItem('om1-lang')).toBe('en')
    expect(readHistory()).toEqual([])
    fireEvent.click(screen.getByRole('link', { name: "Today's practice" }))
    answer(currentProblem().answer)
    expect(readHistory()).toMatchObject([{ correct: true }])
  })

  it('reports a failed clear and allows a second attempt', () => {
    renderAt('/play?mode=mixed')
    answer(0)
    fireEvent.click(screen.getByRole('link', { name: 'Lopeta' }))
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementationOnce(() => {
      throw new DOMException('Blocked', 'SecurityError')
    })
    const clear = () => {
      click('Harjoitteluhistoria')
      click('Tyhjennä historia')
      click('Kyllä, tyhjennä')
    }
    clear()
    expect(screen.getByRole('status')).toHaveTextContent(/tyhjennys ei onnistunut/)
    expect(readHistory()).toHaveLength(1)
    clear()
    expect(screen.getByRole('status')).toHaveTextContent(/on tyhjennetty/)
    expect(readHistory()).toEqual([])
  })

  it('leaves a scrolled confirmation without erasing history or skipping the top of the menu', () => {
    renderAt('/play?mode=daily')
    answer(0)
    fireEvent.click(screen.getByRole('link', { name: 'Lopeta' }))
    click('Harjoitteluhistoria')
    click('Tyhjennä historia')
    document.documentElement.scrollTop = 320
    fireEvent.click(screen.getByRole('link', { name: 'Valitse harjoitus' }))
    expect(screen.getByRole('heading', { name: 'Mitä harjoitellaan?' })).toBeInTheDocument()
    expect(document.documentElement.scrollTop).toBe(0)
    expect(readHistory()).toHaveLength(1)
  })
})
