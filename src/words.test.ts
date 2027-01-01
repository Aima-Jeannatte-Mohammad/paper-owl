import { expect, test } from 'vitest'
import { cleanWord, findPointedWord, isPossibleReference } from './words.ts'

// Lays words out on one line: 100 px wide, 30 px high, 10 px apart.
function line(sentence: string, y = 0) {
  return sentence.split(' ').map((text, i) => ({
    text,
    box: { x: i * 110, y, width: 100, height: 30 },
  }))
}

test('picks the word just above the finger', () => {
  const words = [...line('the first line'), ...line('the second line', 50)]

  expect(words[findPointedWord(words, { x: 160, y: 90 })].text).toBe('second')
})

test('ignores words below the finger, far away, or without letters', () => {
  expect(findPointedWord(line('below', 100), { x: 50, y: 90 })).toBe(-1)
  expect(findPointedWord(line('far'), { x: 50, y: 300 })).toBe(-1)
  expect(findPointedWord(line('|'), { x: 50, y: 40 })).toBe(-1)
})

test('removes the punctuation around a word', () => {
  expect(cleanWord('«l’été,')).toBe('l’été')
})

test.each([
  ['He read Proust again', 2, true],
  ['Il relit l’Odyssée ce soir', 2, true],
  ['He read books again', 2, false],
  ['It ended. Then he left', 2, false],
  ['Yesterday I left', 1, false],
  ['Proust wrote it', 0, false],
])('"%s", word %i: possible reference is %s', (sentence, index, expected) => {
  expect(isPossibleReference(line(sentence), index)).toBe(expected)
})
