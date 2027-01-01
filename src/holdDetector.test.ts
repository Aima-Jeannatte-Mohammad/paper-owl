import { expect, test } from 'vitest'
import { HoldDetector } from './holdDetector.ts'

const finger = { x: 100, y: 100 }

test('waits for one second', () => {
  const detector = new HoldDetector()

  expect(detector.update(finger, 0, 10)).toBe(false)
  expect(detector.update(finger, 900, 10)).toBe(false)
  expect(detector.update({ x: 105, y: 100 }, 1000, 10)).toBe(true)
})

test('starts again when the finger moves to another place', () => {
  const detector = new HoldDetector()
  detector.update(finger, 0, 10)

  expect(detector.update({ x: 150, y: 100 }, 1000, 10)).toBe(false)
  expect(detector.update({ x: 150, y: 100 }, 2000, 10)).toBe(true)
})

test('accepts a short tracking gap but not a finger that left', () => {
  const detector = new HoldDetector()
  detector.update(finger, 0, 10)
  detector.update(finger, 1000, 10)

  expect(detector.update(null, 1300, 10)).toBe(true)
  expect(detector.update(null, 1500, 10)).toBe(false)
  expect(detector.update(finger, 1600, 10)).toBe(false)
})
