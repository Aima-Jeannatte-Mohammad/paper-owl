import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from './App.tsx'

// Hand tracking and text recognition need a real browser.
vi.mock('./fingerTracker.ts', () => ({ createFingerTracker: () => new Promise(() => {}) }))
vi.mock('./wordReader.ts', () => ({ createWordReader: () => new Promise(() => {}) }))

const getUserMedia = vi.fn()
const stopTrack = vi.fn()
const fakeStream = { getTracks: () => [{ stop: stopTrack }] }

beforeEach(() => {
  vi.resetAllMocks()
  getUserMedia.mockResolvedValue(fakeStream)
  vi.stubGlobal('navigator', { mediaDevices: { getUserMedia } })
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test('asks for the rear camera in Full HD as soon as the app opens', () => {
  render(<App />)

  expect(getUserMedia).toHaveBeenCalledWith({
    video: {
      facingMode: 'environment',
      width: { ideal: 1920 },
      height: { ideal: 1080 },
    },
  })
  expect(screen.getByText(/allow the camera/i)).toBeInTheDocument()
})

test('reveals the camera and hides the message once the video plays', async () => {
  render(<App />)
  const video = screen.getByLabelText<HTMLVideoElement>('Live camera')
  await waitFor(() => expect(video.srcObject).toBe(fakeStream))
  expect(video).not.toHaveClass('live')

  fireEvent.playing(video)

  expect(video).toHaveClass('live')
  expect(screen.getByText(/preparing the reader/i)).toBeInTheDocument()
  expect(screen.queryByText(/allow the camera/i)).not.toBeInTheDocument()
})

test('shows a message when the camera cannot start', async () => {
  getUserMedia.mockRejectedValue(new Error('no camera'))
  render(<App />)

  expect(await screen.findByRole('alert')).toHaveTextContent('The camera could not start.')
  expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
})

test('stops the camera when the app closes', async () => {
  const { unmount } = render(<App />)
  const video = screen.getByLabelText<HTMLVideoElement>('Live camera')
  await waitFor(() => expect(video.srcObject).toBe(fakeStream))

  unmount()

  expect(stopTrack).toHaveBeenCalledOnce()
})

test('stops the camera if permission arrives after the app closes', async () => {
  const { unmount } = render(<App />)

  unmount()

  await waitFor(() => expect(stopTrack).toHaveBeenCalledOnce())
})
