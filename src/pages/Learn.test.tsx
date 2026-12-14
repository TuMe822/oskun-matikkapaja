import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { StrictMode } from 'react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { I18nProvider } from '../i18n/I18nProvider'
import { TABLES } from '../modes'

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

function answer(value: number) {
  for (const key of String(value)) fireEvent.keyDown(window, { key })
  fireEvent.keyDown(window, { key: 'Enter' })
}

describe('Learn', () => {
  afterEach(() => vi.useRealTimers())

  it('opens the selected table from the menu and lets the child quit', () => {
    renderAt('/modes')
    click(/^Opi\s*Osku näyttää$/)
    expect(screen.queryByRole('group', { name: 'Laskujen määrä' })).not.toBeInTheDocument()
    click('7')
    click('Aloita')
    expect(screen.getByRole('heading', { name: '3 × 7 = 21' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'OK' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('link', { name: 'Lopeta' }))
    expect(screen.getByRole('heading', { name: 'Oskun Matikkapaja' })).toBeInTheDocument()
  })

  it.each(TABLES)('explains the same fact six ways for table %i', (b) => {
    renderAt('/play?mode=learn&table=' + b)
    const methods = within(screen.getByRole('group', { name: 'Valitse selitys' }))
    expect(methods.getAllByRole('button')).toHaveLength(6)
    expect(methods.getByRole('button', { pressed: true })).toHaveTextContent('Ryhmät')
    const dots = b === 1 ? 'yksi pallo' : `${b} palloa`
    expect(screen.getByText(`3 ryhmää, jokaisessa ${dots}. Laske kaikki pallot.`)).toBeInTheDocument()
    click('Summa')
    expect(screen.getByText(`${b} + ${b} + ${b} = ${3 * b}`)).toBeInTheDocument()
    click('Hypyt')
    expect(screen.getByText(`0 → ${b} → ${2 * b} → ${3 * b}`)).toBeInTheDocument()
    click('Naapuri')
    expect(screen.getByText(`${2 * b} + ${b} = ${3 * b}`)).toBeInTheDocument()
    click('Käännä')
    expect(screen.getByText(b === 3 ? /Luvut ovat samat/ : `${b} × 3 = ${3 * b}`)).toBeInTheDocument()
    click('Tarina')
    expect(screen.getByText(`3 × ${b} km = ${3 * b} km`)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: `3 × ${b} = ${3 * b}` })).toBeInTheDocument()
  })

  it('keeps the method when changing factors and handles both ends of a table in English', () => {
    renderAt('/play?mode=learn&table=10', 'en')
    click('Nearby')
    click('1')
    expect(screen.getByText('Remember: 2 × 10 = 20. Take away 10.')).toBeInTheDocument()
    expect(screen.getByText('20 − 10 = 10')).toBeInTheDocument()
    click('Add')
    expect(screen.getByText('Start at zero and add 10 just once.')).toBeInTheDocument()
    expect(screen.getByText('0 + 10 = 10')).toBeInTheDocument()
    click('Jumps')
    expect(screen.getByText('Start at zero and jump forward by 10 once.')).toBeInTheDocument()
    expect(screen.getByText('0 → 10')).toBeInTheDocument()
    click('10')
    click('10')
    expect(screen.getByRole('button', { name: '10', pressed: true })).toBeInTheDocument()
    expect(screen.getByText('Start at zero. Make 10 jumps of 10 each.')).toBeInTheDocument()
    expect(screen.getByText('0 → 10 → 20 → 30 → 40 → 50 → 60 → 70 → 80 → 90 → 100')).toBeInTheDocument()
    click('Swap')
    expect(screen.getByText(/Both numbers are the same/)).toBeInTheDocument()
    click('Story')
    expect(screen.getByText('10 × 10 km = 100 km')).toBeInTheDocument()
    click('Groups')
    expect(screen.getByText(/10 groups of 10 dots/)).toBeInTheDocument()
    click('Try it yourself · 10 sums')
    expect(screen.getByText('1 × 10 =')).toBeInTheDocument()
    click('Hint')
    expect(screen.getByText(/1 × 10 means/)).toBeInTheDocument()
  })

  it.each(['', '&table=0', '&table=11', '&table=2.5', '&table=nope'])('defaults to table one for "%s"', (query) => {
    renderAt('/play?mode=learn' + query)
    expect(screen.getByRole('heading', { name: '3 × 1 = 3' })).toBeInTheDocument()
  })

  it('checks one table in order, preserves feedback and returns to the chosen example', () => {
    vi.useFakeTimers()
    renderAt('/play?mode=learn&table=10&count=20&time=30')
    click('4')
    click('Summa')
    click('Kokeile itse · 10 laskua')
    expect(screen.queryByText('10 + 10 + 10 + 10 = 40')).not.toBeInTheDocument()
    click('0')
    click('OK')
    expect(screen.getByText(/Kokeile uudelleen/)).toBeInTheDocument()
    expect(screen.getByText(/1 × 10 tarkoittaa/)).toBeInTheDocument()
    expect(screen.getByText('1 / 10')).toBeInTheDocument()
    answer(10)
    expect(screen.getByText(/Oikein!|Hienoa!|Mahtavaa!|Juuri niin!/)).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(900))
    expect(screen.getByText('2 × 10 =')).toBeInTheDocument()
    answer(0)
    answer(0)
    act(() => vi.advanceTimersByTime(5000))
    expect(screen.getByText(/Oikea vastaus on 20/)).toBeInTheDocument()
    click('Jatka')
    for (let a = 3; a <= 10; a++) {
      expect(screen.getByText(`${a} × 10 =`)).toBeInTheDocument()
      answer(a * 10)
      act(() => vi.advanceTimersByTime(900))
    }
    expect(screen.getByText('9 / 10 oikein · 87 pistettä')).toBeInTheDocument()
    click('Takaisin esimerkkeihin')
    expect(screen.getByText('10 + 10 + 10 + 10 = 40')).toBeInTheDocument()
    click('Kokeile itse · 10 laskua')
    expect(screen.getByText('1 × 10 =')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Vihje' })).toBeEnabled()
  })
})
