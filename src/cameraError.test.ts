import { expect, test } from 'vitest'
import { describeCameraError } from './cameraError.ts'

test.each([
  ['NotAllowedError', /access is blocked/],
  ['NotFoundError', /no camera was found/i],
  ['NotReadableError', /not responding/],
  ['OtherError', /could not start/],
])('explains %s', (name, message) => {
  const error = new Error()
  error.name = name

  expect(describeCameraError(error)).toMatch(message)
})
