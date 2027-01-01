import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from './App.tsx'

// Hand tracking and text recognition need a real browser.
vi.mock('./fingerTracker.ts', () => ({ createFingerTracker: () => new Promise(() => {}) }))
vi.mock('./wordReader.ts', () => ({ createWordReader: () => new Promise(() => {}) }))

const getUserMedia = vi.fn()
const stopTrack = vi.fn()
const enumerateDevices = vi.fn()
const fakeStream = {
  getTracks: () => [{ stop: stopTrack }],
  getVideoTracks: () => [{ getSettings: () => ({ deviceId: 'front' }) }],
}

beforeEach(() => {
  vi.resetAllMocks()
  localStorage.clear()
  getUserMedia.mockResolvedValue(fakeStream)
  enumerateDevices.mockResolvedValue([
    { kind: 'videoinput', deviceId: 'front' },
    { kind: 'audioinput', deviceId: 'microphone' },
    { kind: 'videoinput', deviceId: 'rear' },
  ])
  vi.stubGlobal('navigator', { mediaDevices: { getUserMedia, enumerateDevices } })
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test('asks for the rear camera in Full HD as soon as the app opens', () => {
  render(<App />)

  expect(getUserMedia).toHaveBeenCalledWith({
    video: {
      facingMode: { exact: 'environment' },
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

test('switches to the other camera and remembers it', async () => {
  const { unmount } = render(<App />)
  fireEvent.playing(screen.getByLabelText('Live camera'))
  const rearCamera = { video: expect.objectContaining({ deviceId: { exact: 'rear' } }) }

  fireEvent.click(await screen.findByRole('button', { name: 'Switch camera' }))

  expect(stopTrack).toHaveBeenCalledOnce()
  expect(getUserMedia).toHaveBeenLastCalledWith(rearCamera)
  await waitFor(() => expect(localStorage.getItem('paper-owl.camera')).toBe('rear'))

  unmount()
  getUserMedia.mockClear()
  render(<App />)
  expect(getUserMedia).toHaveBeenCalledWith(rearCamera)
})

test('hides the switch button when there is only one camera', async () => {
  enumerateDevices.mockResolvedValue([{ kind: 'videoinput', deviceId: 'front' }])
  render(<App />)
  fireEvent.playing(screen.getByLabelText('Live camera'))

  await waitFor(() => expect(enumerateDevices).toHaveBeenCalled())
  expect(screen.queryByRole('button', { name: 'Switch camera' })).not.toBeInTheDocument()
})

test('uses any camera when the device has no rear camera', async () => {
  const noMatch = new Error()
  noMatch.name = 'OverconstrainedError'
  getUserMedia.mockRejectedValueOnce(noMatch)
  render(<App />)

  const video = screen.getByLabelText<HTMLVideoElement>('Live camera')
  await waitFor(() => expect(video.srcObject).toBe(fakeStream))
  expect(getUserMedia).toHaveBeenCalledTimes(2)
})
