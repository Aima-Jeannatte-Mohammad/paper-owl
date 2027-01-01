import { useEffect, useState, type RefObject } from 'react'
import { createFingerTracker } from './fingerTracker.ts'
import { videoBoxToScreen, type Box, type Point } from './geometry.ts'
import { HoldDetector } from './holdDetector.ts'
import { createWordReader, type PointedWord } from './wordReader.ts'

const TRACKING_INTERVAL_MS = 100
// Share of the image width the finger may drift and still count as "not moving".
const MAX_MOVE = 0.05

export type WordPointer = {
  status: 'loading' | 'ready' | 'reading' | 'word' | 'no-word' | 'error'
  finger: Point | null // on the screen
  word: PointedWord | null
  highlight: Box | null // on the screen
}

const LOADING: WordPointer = { status: 'loading', finger: null, word: null, highlight: null }

// Follows the finger in the video and reads the word it points at for one second.
export function useWordPointer(
  videoRef: RefObject<HTMLVideoElement | null>,
  isLive: boolean,
): WordPointer {
  const [pointer, setPointer] = useState(LOADING)

  useEffect(() => {
    const video = videoRef.current
    if (!isLive || !video) return

    let closed = false
    let timer: number | undefined
    const tools = Promise.all([createFingerTracker(), createWordReader()])

    async function run(video: HTMLVideoElement) {
      const [tracker, reader] = await tools
      const detector = new HoldDetector()
      let reading: { finger: Point; word?: PointedWord | null } | null = null
      let lastFinger: Point | null = null

      function fail() {
        if (!closed) setPointer({ ...LOADING, status: 'error' })
        closed = true
      }

      function track() {
        if (closed) return
        // There is no image for a moment while the camera switches.
        const hasImage = video.readyState >= video.HAVE_CURRENT_DATA && video.videoWidth > 0
        const finger = hasImage ? tracker.find(video) : null
        lastFinger = finger ?? lastFinger
        const isHeld = detector.update(finger, performance.now(), video.videoWidth * MAX_MOVE)

        if (!isHeld) {
          reading = null
        } else if (!reading && lastFinger) {
          const current: { finger: Point; word?: PointedWord | null } = { finger: lastFinger }
          reading = current
          reader.read(video, lastFinger).then((word) => (current.word = word), fail)
        }

        setPointer(describe(video, finger, lastFinger, reading))
        timer = window.setTimeout(safeTrack, TRACKING_INTERVAL_MS)
      }

      function safeTrack() {
        try {
          track()
        } catch {
          fail()
        }
      }

      safeTrack()
    }

    run(video).catch(() => {
      if (!closed) setPointer({ ...LOADING, status: 'error' })
    })

    return () => {
      closed = true
      window.clearTimeout(timer)
      tools.then(([tracker, reader]) => {
        tracker.close()
        reader.close()
      }, () => {})
    }
  }, [videoRef, isLive])

  return pointer
}

function describe(
  video: HTMLVideoElement,
  finger: Point | null,
  lastFinger: Point | null,
  reading: { finger: Point; word?: PointedWord | null } | null,
): WordPointer {
  const toScreen = (box: Box) =>
    videoBoxToScreen(
      box,
      { width: video.videoWidth, height: video.videoHeight },
      { width: video.clientWidth, height: video.clientHeight },
    )

  const screenFinger = finger && toScreen({ ...finger, width: 0, height: 0 })
  if (!reading) return { status: 'ready', finger: screenFinger, word: null, highlight: null }

  const { word } = reading
  if (!word) {
    const status = word === undefined ? 'reading' : 'no-word'
    return { status, finger: screenFinger, word: null, highlight: null }
  }

  // The finger rests on the page: if it moved in the image, the page moved with it.
  const dx = lastFinger ? lastFinger.x - reading.finger.x : 0
  const dy = lastFinger ? lastFinger.y - reading.finger.y : 0
  const highlight = toScreen({ ...word.box, x: word.box.x + dx, y: word.box.y + dy })
  return { status: 'word', finger: screenFinger, word, highlight }
}
