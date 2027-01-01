import { expect, test } from 'vitest'
import { videoBoxToScreen } from './geometry.ts'

test('scales the box and removes the part of the video cropped by the screen', () => {
  const box = { x: 500, y: 100, width: 50, height: 20 }

  // Scale 0.5: the 1000 px wide video becomes 500 px, cropped by 100 px on each side.
  const result = videoBoxToScreen(box, { width: 1000, height: 1000 }, { width: 300, height: 500 })

  expect(result).toEqual({ x: 150, y: 50, width: 25, height: 10 })
})
