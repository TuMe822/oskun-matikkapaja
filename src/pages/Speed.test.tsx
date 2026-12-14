import { act, fireEvent, render, screen } from '@testing-library/react'
import { StrictMode } from 'react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { I18nProvider } from '../i18n/I18nProvider'

function renderAt(path = '/play?mode=speed&time=30', lang: 'fi' | 'en' = 'fi') {
  render(
    <StrictMode>
      <MemoryRouter initialEntries={[path]}>
        <I18nProvider initialLang={lang}>
          <App />
        </I18nProvider>
      </MemoryRouter>
    </StrictMode>,
  )
}

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const key = (key: string) => fireEvent.keyDown(window, { key })
const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms))
const timer = () => screen.getByRole('timer', { name: 'Aikaa jäljellä' })
const results = () => screen.getByRole('heading', { name: 'Aika loppui!' })

function expectStopped() {
  // Focusing the results heading queues a zero-delay selectionchange in jsdom.
  advance(0)
  expect(vi.getTimerCount()).toBe(0)
}

function correctAnswer() {
  const equation = /^(\d+) × (\d+) =$/
  const [, a, b] = screen.getByText(equation).textContent!.match(equation)!
  return String(Number(a) * Number(b))
}

function answer(value: string) {
  for (const digit of value) key(digit)
  key('Enter')
}

describe('Speed challenge', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('starts on Start, counts down the selected time and finishes without input', () => {
    renderAt('/modes')
    click(/^Pikahaaste/)
    expect(screen.getByRole('button', { name: '60 s', pressed: true })).toBeInTheDocument()
    click('30 s')
    advance(10_000)
    click('Aloita')
    expect(timer()).toHaveTextContent('30 s')
    advance(1000)
    expect(timer()).toHaveTextContent('29 s')
    advance(28_999)
    expect(timer()).toHaveTextContent('1 s')
    advance(1)
    expect(results()).toHaveFocus()
    expect(screen.getByText('0 laskua valmiina · 0 pistettä')).toBeInTheDocument()
    expect(screen.queryByRole('timer')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'OK' })).not.toBeInTheDocument()
    expectStopped()
  })

  it('accepts a last-millisecond answer and ends during praise without leaking into a restart', () => {
    renderAt()
    advance(29_999)
    for (const digit of correctAnswer()) click(digit)
    click('OK')
    expect(screen.getByRole('button', { name: 'OK' })).toBeDisabled()
    advance(1)
    expect(screen.getByText('1 / 1 oikein · 10 pistettä')).toBeInTheDocument()
    expectStopped()
    const again = screen.getByRole('button', { name: 'Uusi pikahaaste · 30 s' })
    expect(fireEvent.keyDown(again, { key: 'Enter' })).toBe(true)
    fireEvent.click(again)
    expect(timer()).toHaveTextContent('30 s')
    expect(screen.getByLabelText('Vastauksesi')).toHaveTextContent('?')
    answer('0')
    advance(1000)
    expect(screen.getByText(/Kokeile uudelleen/)).toBeInTheDocument()
    advance(29_000)
    expect(screen.getByText('0 laskua valmiina · 0 pistettä')).toBeInTheDocument()
  })

  it('keeps the automatic hint, retry and reveal while time runs, counting each final answer once', () => {
    renderAt()
    const correct = correctAnswer()
    answer('0')
    expect(screen.getByText(/tarkoittaa/)).toBeInTheDocument()
    answer(correct)
    advance(900)
    click('Vihje')
    click('Seuraava vihje')
    answer(correctAnswer())
    advance(900)
    answer('0')
    answer('0')
    expect(screen.getByText(/Oikea vastaus on/)).toBeInTheDocument()
    advance(28_199)
    expect(screen.getByRole('button', { name: 'Jatka' })).toBeInTheDocument()
    advance(1)
    expect(screen.getByText('2 / 3 oikein · 12 pistettä')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Jatka' })).not.toBeInTheDocument()
  })

  it('ignores a count limit and runs for two minutes in English', () => {
    renderAt('/play?mode=speed&time=120&count=10', 'en')
    expect(screen.getByRole('timer', { name: 'Time left' })).toHaveTextContent('120 s')
    for (let i = 0; i < 11; i++) {
      answer(correctAnswer())
      advance(900)
    }
    advance(110_099)
    expect(screen.getByRole('timer')).toHaveTextContent('1 s')
    advance(1)
    expect(screen.getByRole('heading', { name: 'Time’s up!' })).toHaveFocus()
    expect(screen.getByText('11 / 11 correct · 110 points')).toBeInTheDocument()
    click('Play again · 120 s')
    expect(screen.getByRole('timer')).toHaveTextContent('120 s')
  })

  it.each(['Enter', 'OK'])('rejects %s at the deadline even before a delayed timeout runs', (submit) => {
    renderAt()
    for (const digit of correctAnswer()) key(digit)
    vi.setSystemTime(Date.now() + 30_000)
    if (submit === 'Enter') key('Enter')
    else click('OK')
    expect(screen.getByText('0 laskua valmiina · 0 pistettä')).toBeInTheDocument()
    expectStopped()
  })

  it('catches up on visibility changes and after restoring the page, without adding time', () => {
    renderAt('/play?mode=speed&time=invalid')
    expect(timer()).toHaveTextContent('60 s')
    vi.setSystemTime(Date.now() + 57_300)
    fireEvent(document, new Event('visibilitychange'))
    expect(timer()).toHaveTextContent('3 s')
    advance(700)
    expect(timer()).toHaveTextContent('2 s')
    vi.setSystemTime(Date.now() + 5000)
    fireEvent(window, new Event('pageshow'))
    expect(results()).toBeInTheDocument()
    expectStopped()
  })

  it('does not extend the round when the device clock moves backwards', () => {
    renderAt()
    advance(10_000)
    vi.setSystemTime(Date.now() - 60_000)
    fireEvent(document, new Event('visibilitychange'))
    expect(timer()).toHaveTextContent('20 s')
    advance(20_000)
    expect(results()).toBeInTheDocument()
    expectStopped()
  })

  it('discards unfinished input, resets hints and starts a fresh full round', () => {
    renderAt()
    click('Vihje')
    key('9')
    advance(30_000)
    expect(results()).toBeInTheDocument()
    advance(5000)
    click('Uusi pikahaaste · 30 s')
    expect(timer()).toHaveTextContent('30 s')
    expect(screen.getByLabelText('Vastauksesi')).toHaveTextContent('?')
    expect(screen.getByRole('button', { name: 'Vihje' })).toBeEnabled()
    answer(correctAnswer())
    advance(30_000)
    expect(screen.getByText('1 / 1 oikein · 10 pistettä')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('link', { name: 'Etusivulle' }))
    expect(screen.getByRole('heading', { name: 'Oskun Matikkapaja' })).toBeInTheDocument()
  })

  it('cleans up both timers on quit and leaves the next untimed session alone', () => {
    renderAt()
    answer(correctAnswer())
    // Let jsdom dispatch the zero-delay storage event before counting game timers.
    advance(0)
    expect(vi.getTimerCount()).toBe(2)
    fireEvent.click(screen.getByRole('link', { name: 'Lopeta' }))
    expect(vi.getTimerCount()).toBe(0)
    fireEvent.click(screen.getByRole('link', { name: 'Päivän harjoitus' }))
    fireEvent(document, new Event('visibilitychange'))
    advance(120_000)
    expect(screen.queryByRole('timer')).not.toBeInTheDocument()
    expect(screen.getByText('1 / 10')).toBeInTheDocument()
    expect(vi.getTimerCount()).toBe(0)
  })
})
