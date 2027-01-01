import type { Box, Point } from './geometry.ts'

export type Word = { text: string; box: Box }

// The finger sits just below its word, so that it does not hide it.
export function findPointedWord(words: Word[], finger: Point): number {
  let best = -1
  let bestScore = Infinity

  words.forEach(({ text, box }, index) => {
    if (!/\p{L}/u.test(text)) return
    const above = finger.y - (box.y + box.height)
    const aside = Math.max(box.x - finger.x, finger.x - (box.x + box.width), 0)
    if (above < -box.height / 2) return

    const score = Math.abs(above) + 2 * aside
    if (score < bestScore && score <= 3 * box.height) {
      best = index
      bestScore = score
    }
  })
  return best
}

export function cleanWord(text: string): string {
  return text.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')
}

// A simple guess, without any search: a capital letter inside a sentence is often a name.
// It misses names that start a sentence and cannot tell whether a name is famous.
export function isPossibleReference(words: Word[], index: number): boolean {
  const text = cleanWord(words[index].text)
  const withoutArticle = text.replace(/^(?:[cdjlmnst]|qu)['’]/i, '')
  if (!/^\p{Lu}/u.test(withoutArticle)) return false
  if (withoutArticle !== text) return true // "l'Odyssée"
  if (/^I(?:['’]|$)/.test(text)) return false // English "I", "I'm"

  const previous = words[index - 1]?.text
  return previous !== undefined && !/[.!?…:«"“—–-]$/.test(previous)
}
