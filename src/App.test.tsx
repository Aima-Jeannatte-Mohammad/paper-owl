import '@testing-library/jest-dom/vitest'
import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import App from './App.tsx'

test('shows the product name and its current status', () => {
  render(<App />)

  expect(screen.getByRole('heading', { name: 'Paper Owl' })).toBeInTheDocument()
  expect(screen.getByText(/not available yet/i)).toBeInTheDocument()
})
