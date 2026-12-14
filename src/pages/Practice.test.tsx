import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { problemKey, seededRandom } from '../engine'
import { readHistory } from '../history'
import { I18nProvider } from '../i18n/I18nProvider'

function renderAt(path: string, lang: 'fi' | 'en' = 'fi') {
  render(
    <MemoryRouter initialEntries={[path]}>
      <I18nProvider initialLang={lang}>
        <App />
      </I18nProvider>
    </MemoryRouter>,
  )
}

const EQUATION = /^(\d+) × (\d+) =$/

// The problem order is random, so read the current problem from the screen
const currentAnswer = () => {
  const [, a, b] = screen.getByText(EQUATION).textContent!.match(EQUATION)!
  return Number(a) * Number(b)
}

const answer = (value: number) => {
  for (const digit of String(value)) fireEvent.click(screen.getByRole('button', { name: digit }))
  fireEvent.click(screen.getByRole('button', { name: 'OK' }))
}

const waitForNext = () => act(() => vi.advanceTimersByTime(1000))

describe('Practice', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it.each([
    ['challenge', 'fi', 'Oskun haaste', 20],
    ['challenge', 'en', "Osku's challenge", 10],
    ['mixed', 'fi', 'Sekaharjoittelu', 10],
    ['mixed', 'en', 'Mixed practice', 20],
    ['practice', 'en', 'Practise', 20],
  ] as const)('plays %s in %s from the menu through a restart', (mode, lang, name, count) => {
    vi.spyOn(Math, 'random').mockImplementation(seededRandom(42))
    const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
    const fi = lang === 'fi'
    renderAt('/modes', lang)
    click(new RegExp('^' + name))
    if (mode === 'practice') click('7')
    else expect(screen.queryByRole('group', { name: fi ? 'Kertotaulu' : 'Times table' })).toBeNull()
    click(`${count} ${fi ? 'laskua' : 'sums'}`)
    document.documentElement.scrollTop = 320
    click(fi ? 'Aloita' : 'Start')
    expect(document.documentElement.scrollTop).toBe(0)
    expect(screen.getByRole('heading', { name })).toBeInTheDocument()
    expect(screen.getByText(EQUATION)).toHaveAttribute('aria-live', 'polite')
    answer(0)
    expect(screen.getByText(fi ? /Kokeile uudelleen/ : /Try again/)).toBeInTheDocument()
    for (let i = 0; i < count; i++) {
      expect(screen.getByText(`${i + 1} / ${count}`)).toBeInTheDocument()
      for (const key of String(currentAnswer())) fireEvent.keyDown(window, { key })
      fireEvent.keyDown(window, { key: 'Enter' })
      waitForNext()
    }
    const history = readHistory()
    expect(history).toHaveLength(count + 1)
    expect(history.every((a) => a.mode === mode)).toBe(true)
    const facts = history.filter((a) => a.final).map((a) => a.problem)
    const tables = facts.map((p) => p.b)
    if (mode === 'practice') {
      expect(new Set(tables)).toEqual(new Set([7]))
      expect(new Set(facts.slice(0, 10).map(problemKey)).size).toBe(10)
      expect(new Set(facts.slice(10).map(problemKey)).size).toBe(10)
      expect(facts[9]).not.toEqual(facts[10])
    } else {
      expect(new Set(facts.map(problemKey)).size).toBe(count)
      expect(new Set(tables).size).toBeGreaterThan(1)
      if (mode === 'challenge') {
        expect(new Set(tables.slice(0, 10)).size).toBe(10)
        if (count === 20) expect(new Set(tables.slice(10)).size).toBe(10)
      }
    }
    const score = `${count} / ${count} ${fi ? 'oikein' : 'correct'} · ${count * 10 - 3} ${fi ? 'pistettä' : 'points'}`
    expect(screen.getByText(score)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
    click(fi ? 'Harjoittele uudestaan' : 'Practise again')
    expect(screen.getByText(`1 / ${count}`)).toBeInTheDocument()
    expect(readHistory()).toEqual(history)
  })

  it('praises a correct answer and moves on', () => {
    renderAt('/play?mode=practice&table=7&count=10')
    expect(screen.getByText('1 / 10')).toBeInTheDocument()
    answer(currentAnswer())
    expect(screen.getByText(/Oikein!|Hienoa!|Mahtavaa!|Juuri niin!/)).toBeInTheDocument()
    waitForNext()
    expect(screen.getByText('2 / 10')).toBeInTheDocument()
  })

  it('gives another try with a hint after a wrong answer', () => {
    renderAt('/play?mode=practice&table=7&count=10')
    const correct = currentAnswer()
    answer(correct + 1)
    expect(screen.getByText('Melkein! Kokeile uudelleen.')).toBeInTheDocument()
    expect(screen.getByText(/tarkoittaa/)).toBeInTheDocument()
    expect(currentAnswer()).toBe(correct)
    expect(screen.getByText('1 / 10')).toBeInTheDocument()
  })

  it('shows the right answer after a second wrong answer', () => {
    renderAt('/play?mode=practice&table=7&count=10')
    const correct = currentAnswer()
    answer(correct + 1)
    answer(correct + 2)
    expect(screen.getByText(`Oikea vastaus on ${correct}. Harjoitellaan tätä vielä.`)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Jatka' }))
    expect(screen.getByText('2 / 10')).toBeInTheDocument()
  })

  it('gives up to three hints', () => {
    renderAt('/play?mode=practice&table=7&count=10')
    fireEvent.click(screen.getByRole('button', { name: 'Vihje' }))
    expect(screen.getByText(/tarkoittaa/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Seuraava vihje' }))
    expect(screen.getByText(/Muistatko/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Seuraava vihje' }))
    expect(screen.getByText(/kerrallaan|aina/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Seuraava vihje' })).toBeDisabled()
  })

  it('accepts answers from the keyboard', () => {
    renderAt('/play?mode=practice&table=7&count=10')
    for (const key of String(currentAnswer())) fireEvent.keyDown(window, { key })
    fireEvent.keyDown(window, { key: 'Enter' })
    expect(screen.getByText(/Oikein!|Hienoa!|Mahtavaa!|Juuri niin!/)).toBeInTheDocument()
  })

  it('shows the results after the last problem', () => {
    renderAt('/play?mode=practice&table=2&count=10')
    for (let i = 0; i < 10; i++) {
      answer(currentAnswer())
      waitForNext()
    }
    expect(screen.getByRole('heading', { level: 1, name: 'Hienoa työtä!' })).toBeInTheDocument()
    expect(screen.getByText(/10 \/ 10 oikein/)).toBeInTheDocument()
    expect(screen.getByText(/100 pistettä/)).toBeInTheDocument()
  })

  it('lets Enter continue after the last reveal and activate controls on the results page', () => {
    renderAt('/play?mode=practice&table=2&count=10')
    for (let i = 0; i < 9; i++) {
      answer(currentAnswer())
      waitForNext()
    }
    answer(0)
    answer(0)
    expect(screen.getByRole('button', { name: 'Jatka' })).toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'Enter' })

    // jsdom reports whether the browser's default action was allowed.
    const again = screen.getByRole('button', { name: 'Harjoittele uudestaan' })
    again.focus()
    expect(fireEvent.keyDown(again, { key: 'Enter' })).toBe(true)
  })

  it('starts a fresh round from the results', () => {
    renderAt('/play?mode=practice&table=2&count=10')
    for (let i = 0; i < 10; i++) {
      answer(currentAnswer())
      waitForNext()
    }
    fireEvent.click(screen.getByRole('button', { name: 'Harjoittele uudestaan' }))
    expect(screen.getByText('1 / 10')).toBeInTheDocument()
  })

  it('identifies the chosen table in the separate Learn view', () => {
    renderAt('/play?mode=learn&table=3')
    expect(screen.getByText('3:n kertotaulu')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Opi' })).toBeInTheDocument()
  })
})
