import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision'
import type { Point } from './geometry.ts'

// Keep this version equal to the one in package.json.
const WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm'
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'

// Positions in the list of 21 hand points returned by MediaPipe.
const WRIST = 0
const INDEX_LAST_JOINT = 7
const INDEX_TIP = 8
const MIDDLE_TIP = 12

// MediaPipe puts the "tip" under the nail. The real end of the finger is further along,
// by about 40% of the distance from the last joint.
const TIP_EXTENSION = 0.4

export async function createFingerTracker() {
  const files = await FilesetResolver.forVisionTasks(WASM_URL)
  const landmarker = await HandLandmarker.createFromOptions(files, {
    baseOptions: { modelAssetPath: MODEL_URL, delegate: 'GPU' },
    runningMode: 'VIDEO',
    numHands: 1,
  })

  return {
    find(video: HTMLVideoElement): Point | null {
      const [hand] = landmarker.detectForVideo(video, performance.now()).landmarks
      if (!hand) return null
      const points = hand.map(({ x, y }) => ({ x: x * video.videoWidth, y: y * video.videoHeight }))
      return findPointingTip(points)
    },
    close: () => landmarker.close(),
  }
}

// A hand points when its index finger reaches clearly further than its middle finger.
// This ignores a flat hand that only holds the book open.
export function findPointingTip(hand: Point[]): Point | null {
  const reach = (point: Point) => Math.hypot(point.x - hand[WRIST].x, point.y - hand[WRIST].y)
  const tip = hand[INDEX_TIP]
  if (reach(tip) <= 1.15 * reach(hand[MIDDLE_TIP])) return null

  const joint = hand[INDEX_LAST_JOINT]
  return {
    x: tip.x + TIP_EXTENSION * (tip.x - joint.x),
    y: tip.y + TIP_EXTENSION * (tip.y - joint.y),
  }
}
