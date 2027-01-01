import { expect, test } from 'vitest'
import { findPointingTip } from './fingerTracker.ts'

function handWith(indexTipY: number, middleTipY: number) {
  const hand = Array.from({ length: 21 }, () => ({ x: 0, y: 0 }))
  hand[7] = { x: 10, y: indexTipY + 50 }
  hand[8] = { x: 10, y: indexTipY }
  hand[12] = { x: 0, y: middleTipY }
  return hand
}

test('finds the real end of a pointing index finger', () => {
  expect(findPointingTip(handWith(-200, -100))).toEqual({ x: 10, y: -220 })
})

test('ignores a flat hand', () => {
  expect(findPointingTip(handWith(-200, -210))).toBeNull()
})
