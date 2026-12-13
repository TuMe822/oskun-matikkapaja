import { act, fireEvent, render, screen } from '@testing-library/react'
import { StrictMode } from 'react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { I18nProvider } from '../i18n/I18nProvider'

function renderAt(path: string, lang: 'fi' | 'en' = 'fi') {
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

function answer(n: number) {
  for (const digit of String(n)) key(digit)
  key('Enter')
}

function factorFor(table: number) {
  const equation = screen.getByText(/^\d+ × \d+ =$/)
  expect(equation).toHaveTextContent(` × ${table} =`)
  return Number(equation.textContent!.split(' ')[0])
}

describe('Mastery test', () => {
  afterEach(() => vi.useRealTimers())

  it('starts from the table choice and lets the child quit without completing the test', () => {
    renderAt('/modes')
    click(/^Mestarikoe\s*Ilman vihjeitä$/)
    expect(screen.queryByRole('group', { name: 'Laskujen määrä' })).not.toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Aika' })).not.toBeInTheDocument()
    click('7')
    click('Aloita')
    expect(screen.getByRole('heading', { name: 'Mestarikoe' })).toBeInTheDocument()
    expect(screen.getByText(/^\d+ × 7 =$/)).toHaveAttribute('aria-live', 'polite')
    expect(screen.getByText(/Yksi yritys ilman vihjeitä/)).toBeInTheDocument()
    answer(0)
    const quit = screen.getByRole('link', { name: 'Lopeta' })
    quit.focus()
    expect(fireEvent.keyDown(quit, { key: 'Enter' })).toBe(true)
    fireEvent.click(quit)
    expect(screen.getByRole('heading', { name: 'Oskun Matikkapaja' })).toBeInTheDocument()
  })

  it('ignores empty submissions and lets the child edit up to three digits before OK', () => {
    renderAt('/play?mode=mastery&table=99')
    const first = factorFor(1)
    click('OK')
    key('x')
    key('Enter')
    expect(factorFor(1)).toBe(first)
    expect(screen.getByText('1 / 10')).toBeInTheDocument()
    for (const digit of '1234') click(digit)
    expect(screen.getByLabelText('Vastauksesi')).toHaveTextContent('123')
    click('Pyyhi')
    key('Backspace')
    expect(screen.getByLabelText('Vastauksesi')).toHaveTextContent('1')
    click('OK')
    click('OK')
    expect(screen.getByText('2 / 10')).toBeInTheDocument()
    expect(screen.getByLabelText('Vastauksesi')).toHaveTextContent('?')
    expect(factorFor(1)).not.toBe(first)
  })

  it('covers the whole table once and withholds all feedback until the tenth answer', () => {
    vi.useFakeTimers()
    renderAt('/play?mode=mastery&table=10&count=20&time=30')
    expect(screen.queryByRole('timer')).not.toBeInTheDocument()
    act(() => vi.advanceTimersByTime(120_000))
    const seen: number[] = []
    const corrections: string[] = []
    for (let step = 1; step <= 10; step++) {
      expect(screen.getByText(`${step} / 10`)).toBeInTheDocument()
      expect(screen.getByLabelText('Vastauksesi')).toHaveTextContent('?')
      expect(screen.queryByRole('button', { name: /vihje|Jatka/i })).not.toBeInTheDocument()
      expect(screen.queryByText(/oikein|Hienoa|Mahtavaa|Juuri niin|Melkein|Oikea vastaus|tarkoittaa/i))
        .not.toBeInTheDocument()
      expect(screen.queryByRole('list')).not.toBeInTheDocument()
      const a = factorFor(10)
      seen.push(a)
      const miss = step === 1 || step === 10
      if (miss) corrections.push(`${a} × 10 = ${a * 10}`)
      answer(miss ? 0 : a * 10)
    }
    expect(seen.sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    expect(screen.getByRole('heading', { name: 'Koe valmis!' })).toHaveFocus()
    expect(screen.getByText('10:n kertotaulu')).toBeInTheDocument()
    expect(screen.getByText('8 / 10 oikein · 80 pistettä')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Kerrataan vielä' })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(corrections)
    expect(screen.queryByRole('button', { name: 'OK' })).not.toBeInTheDocument()
  })

  it('starts a clean test of the same table after ten misses and celebrates a perfect round', () => {
    renderAt('/play?mode=mastery&table=8')
    for (let i = 0; i < 10; i++) answer(0)
    expect(screen.getByText('0 / 10 oikein · 0 pistettä')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(10)
    expect(screen.getByText('7 × 8 = 56')).toBeInTheDocument()
    expect(screen.queryByText('8 × 7 = 56')).not.toBeInTheDocument()
    const again = screen.getByRole('button', { name: 'Uusi koe' })
    again.focus()
    expect(fireEvent.keyDown(again, { key: 'Enter' })).toBe(true)
    fireEvent.click(again)
    expect(screen.getByText('1 / 10')).toBeInTheDocument()
    expect(screen.getByLabelText('Vastauksesi')).toHaveTextContent('?')
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
    for (let i = 0; i < 10; i++) answer(factorFor(8) * 8)
    expect(screen.getByRole('heading', { name: 'Kaikki oikein!' })).toHaveFocus()
    expect(screen.getByText('10 / 10 oikein · 100 pistettä')).toBeInTheDocument()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('link', { name: 'Etusivulle' }))
    expect(screen.getByRole('heading', { name: 'Oskun Matikkapaja' })).toBeInTheDocument()
  })

  it('explains the rules and reviews a missed fact in English', () => {
    renderAt('/play?mode=mastery&table=7', 'en')
    expect(screen.getByRole('heading', { name: 'Mastery test' })).toBeInTheDocument()
    expect(screen.getByText(/One try per sum, no hints/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Hint' })).not.toBeInTheDocument()
    for (let i = 0; i < 10; i++) {
      const a = factorFor(7)
      answer(a === 8 ? 0 : a * 7)
    }
    expect(screen.getByRole('heading', { name: 'Test complete!' })).toHaveFocus()
    expect(screen.getByText('7 times table')).toBeInTheDocument()
    expect(screen.getByText('9 / 10 correct · 90 points')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Let’s review' })).toBeInTheDocument()
    expect(screen.getByRole('listitem')).toHaveTextContent('8 × 7 = 56')
    click('Try again')
    expect(screen.getByText('1 / 10')).toBeInTheDocument()
  })
})
