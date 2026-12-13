import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { I18nProvider } from './I18nProvider'

function renderHome() {
  return render(
    <MemoryRouter>
      <I18nProvider>
        <App />
      </I18nProvider>
    </MemoryRouter>,
  )
}

describe('Language selection', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.removeItem('om1-lang')
  })

  it('switches languages, remembers the choice after remounting and translates the next view', () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('fi-FI')
    const home = renderHome()
    expect(screen.getByRole('group', { name: 'Kieli' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Suomi/, pressed: true })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /English/ }))
    expect(screen.getByRole('heading', { name: "Osku's Math Workshop" })).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('en')
    expect(document.title).toBe("Osku's Math Workshop")
    expect(localStorage.getItem('om1-lang')).toBe('en')

    home.unmount()
    renderHome()
    expect(screen.getByRole('button', { name: /English/, pressed: true })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('link', { name: 'Choose practice' }))
    expect(screen.getByRole('heading', { name: 'What shall we practise?' })).toBeInTheDocument()
  })

  it('uses the browser language until the user chooses a language', () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-GB')
    renderHome()
    expect(screen.getByRole('group', { name: 'Language' })).toBeInTheDocument()
    expect(localStorage.getItem('om1-lang')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /Suomi/ }))
    expect(document.documentElement.lang).toBe('fi')
    expect(localStorage.getItem('om1-lang')).toBe('fi')
  })

  it('falls back to Finnish for other browser languages and an invalid saved value', () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('sv-SE')
    localStorage.setItem('om1-lang', 'invalid')
    renderHome()
    expect(screen.getByRole('heading', { name: 'Oskun Matikkapaja' })).toBeInTheDocument()
  })

  it('still switches languages when storage is blocked', () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-US')
    const blocked = () => {
      throw new DOMException('Storage blocked', 'SecurityError')
    }
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked)
    renderHome()
    fireEvent.click(screen.getByRole('button', { name: /Suomi/ }))
    expect(screen.getByRole('link', { name: 'Päivän harjoitus' })).toBeInTheDocument()
  })
})
