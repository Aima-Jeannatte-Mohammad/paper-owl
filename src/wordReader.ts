import { createWorker, PSM } from 'tesseract.js'
import type { Box, Point } from './geometry.ts'
import { cleanWord, findPointedWord, isPossibleReference } from './words.ts'

export type PointedWord = { text: string; box: Box; isReference: boolean; readingMs: number }

// Reads only a strip of the page around the finger: much faster than the whole page.
export async function createWordReader() {
  const worker = await createWorker(['eng', 'fra'])
  await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_BLOCK })
  const canvas = document.createElement('canvas')

  return {
    async read(video: HTMLVideoElement, finger: Point): Promise<PointedWord | null> {
      const startedAt = performance.now()
      const width = video.videoWidth
      const top = Math.max(0, Math.round(finger.y - width * 0.2))
      const bottom = Math.min(video.videoHeight, Math.round(finger.y + width * 0.02))
      if (bottom <= top) return null

      canvas.width = width
      canvas.height = bottom - top
      canvas
        .getContext('2d')!
        .drawImage(video, 0, top, width, canvas.height, 0, 0, width, canvas.height)

      const { data } = await worker.recognize(canvas, {}, { blocks: true, text: false })
      const words = (data.blocks ?? [])
        .flatMap((block) => block.paragraphs)
        .flatMap((paragraph) => paragraph.lines)
        .flatMap((line) => line.words)
        .map(({ text, bbox }) => ({
          text,
          box: {
            x: bbox.x0,
            y: bbox.y0 + top,
            width: bbox.x1 - bbox.x0,
            height: bbox.y1 - bbox.y0,
          },
        }))

      const index = findPointedWord(words, finger)
      if (index === -1) return null
      return {
        text: cleanWord(words[index].text),
        box: words[index].box,
        isReference: isPossibleReference(words, index),
        readingMs: Math.round(performance.now() - startedAt),
      }
    },
    close: () => worker.terminate(),
  }
}
