import '@testing-library/jest-dom/vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import PointerOverlay from './PointerOverlay.tsx'

afterEach(cleanup)

const box = { x: 10, y: 20, width: 80, height: 30 }

test('highlights the word and shows the options', () => {
  const word = { text: 'lantern', box, isReference: false, readingMs: 400 }
  render(<PointerOverlay status="word" finger={null} word={word} highlight={box} />)

  expect(screen.getByRole('heading', { name: 'lantern' })).toBeInTheDocument()
  expect(screen.getByText(/define/i)).toBeInTheDocument()
  expect(screen.getByText(/translate/i)).toBeInTheDocument()
  expect(screen.getByTestId('highlight')).toHaveStyle({ left: '10px', width: '80px' })
  expect(screen.queryByText(/possible reference/i)).not.toBeInTheDocument()
})

test('marks a possible reference differently', () => {
  const word = { text: 'Proust', box, isReference: true, readingMs: 400 }
  render(<PointerOverlay status="word" finger={null} word={word} highlight={box} />)

  expect(screen.getByText(/possible reference/i)).toBeInTheDocument()
  expect(screen.getByTestId('highlight')).toHaveClass('reference')
})

test('tells the reader what to do before a word is found', () => {
  render(<PointerOverlay status="ready" finger={null} word={null} highlight={null} />)

  expect(screen.getByText(/hold for one second/i)).toBeInTheDocument()
})
