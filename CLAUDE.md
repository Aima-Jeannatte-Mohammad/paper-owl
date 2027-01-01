# Paper Owl

Active reading web app for Chrome on a Pixel 7. It is both a portfolio project for
recruiters and an app its author wants to use every day.

## Product

The reader hovers over a book page with the live camera, without taking a photo,
and points at a word.

- on opening: the app asks for the camera at once, with no start button. The dark
  screen then brightens into the live image, which fills the whole background
- finger held still for one second just below a word: the word is highlighted and the
  options (define, translate) appear. A possible cultural reference, which needs a web
  search, gets a different highlight and a badge
- swipe right: translation, based on the meaning of the sentence
- swipe left: definition
- long press: explanation of a concept or a reference

A transparent popup appears over the page. The result is saved in one note per book,
with its title and page number. A button sends a copy to Google Keep.

## Rules

- Talk to the user in French, in simple words: they know Python, not TypeScript.
  Everything in the repository is in English, commits included.
- The development machine runs Windows.
- Stack: React, TypeScript and Vite. Text is read on the phone: Tesseract.js is the
  first candidate, to be measured on the Pixel.
- No Wikipedia and no unreliable source. Early sample data must be clearly labelled.
- No secret key in the repository or in the browser.
- One step = one branch = one pull request, with commits such as `feat: ...`.
  Add nothing that the current step does not need.
- Before every commit: tests, lint and build must pass.
- Before every push: get the user's approval.

## Commands

- `npm run dev`: start the local server
- `npm run lint`: check the code with Oxlint
- `npm test`: run the tests with Vitest
- `npm run build`: check the types and build the app

## Roadmap

1. Foundation: project, tests, lint, CI, README
2. Live camera, published on GitHub Pages to try it on the Pixel
3. Reading the pointed word, with measured time and accuracy
4. Gestures and transparent popup
5. One notebook per book, page number, copy to Keep
6. Sentence-aware translation through a small Python API (DeepL is the likely choice)
7. Definitions and explanations from reliable sources

## Decisions

- The reader points at the word on the paper, not on the screen. The app must therefore
  find the fingertip in the camera image, and swipes and long presses are finger
  movements seen by the camera, not touch events.
- MediaPipe finds the finger, Tesseract.js reads a strip of the page above it. Their
  models are downloaded from public CDNs; the camera image never leaves the phone.
- References are only guessed for now, from a capital letter inside a sentence. Step 7
  must replace this guess with a reliable source.
