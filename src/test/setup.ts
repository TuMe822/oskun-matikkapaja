import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'
import { clearHistory } from '../history'

// Both the view and past attempts can affect the next test.
afterEach(() => {
  cleanup()
  clearHistory()
})
