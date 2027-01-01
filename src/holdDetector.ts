import type { Point } from './geometry.ts'

const HOLD_MS = 1000
// Hand tracking can miss a few frames while the finger has not moved.
const MAX_GAP_MS = 400

// Tells when a finger has stayed in the same place for one second.
export class HoldDetector {
  private start: Point | null = null
  private startedAt = 0
  private lastSeenAt = 0

  update(finger: Point | null, now: number, maxMove: number): boolean {
    if (finger) {
      const moved =
        !this.start || Math.hypot(finger.x - this.start.x, finger.y - this.start.y) > maxMove
      if (moved) {
        this.start = finger
        this.startedAt = now
      }
      this.lastSeenAt = now
    } else if (now - this.lastSeenAt > MAX_GAP_MS) {
      this.start = null
    }
    return this.start !== null && now - this.startedAt >= HOLD_MS
  }
}
