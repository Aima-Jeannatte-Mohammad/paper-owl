# Paper Owl

Active reading, without leaving the page.

Paper Owl will be a web app for reading paper books with a phone: point at a word
through the live camera, get a translation, a definition or an explanation, and keep
it in a notebook for that book.

## Status

Early development. **Today the app only shows the live rear camera, full screen.**
It cannot read text yet. The video stays on the device: nothing is recorded or sent.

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

React, TypeScript, Vite, Vitest and Oxlint.

## License

[MIT](LICENSE)
