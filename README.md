# Paper Owl

Active reading, without leaving the page.

Paper Owl will be a web app for reading paper books with a phone: point at a word
through the live camera, get a translation, a definition or an explanation, and keep
it in a notebook for that book.

## Status

Early development. **Today the app finds the word you point at, and nothing more.**
Hold a finger just below a printed word for one second: the word is highlighted and the
"define" and "translate" options appear. They are a preview and do nothing yet.

A capitalized word inside a sentence is marked as a possible cultural reference. This is
a simple guess: no search is made.

The video stays on the device: nothing is recorded or sent. The first visit downloads
about 30 MB of recognition models.

[Open the live demo](https://aima-jeannatte-mohammad.github.io/paper-owl/) on a phone
and allow the camera.

## Roadmap

- [x] Project foundation
- [x] Live camera, published on GitHub Pages
- [ ] Reading the pointed word on the phone, with measured time and accuracy
- [ ] Gestures and transparent popup
- [ ] One notebook per book, with a copy to Google Keep
- [ ] Translation based on the sentence
- [ ] Definitions and explanations from reliable sources

The target device is a Pixel 7 running Chrome.

## Run it locally

You need [Node.js](https://nodejs.org) 24 or later.

```sh
npm install
npm run dev
```

Checks, also run on every pull request:

```sh
npm run lint
npm test
npm run build
```

## Built with

React, TypeScript, Vite, MediaPipe, Tesseract.js, Vitest and Oxlint.

## License

[MIT](LICENSE)
