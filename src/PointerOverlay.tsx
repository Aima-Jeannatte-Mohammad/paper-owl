import type { WordPointer } from './useWordPointer.ts'

const HINTS = {
  loading: 'Preparing the reader… The first time, this downloads about 30 MB.',
  ready: 'Point just below a word and hold for one second. Keep your hand in view.',
  reading: 'Reading…',
  'no-word': 'No word found here. Point just below a word.',
  error: 'The reader could not start. Check your connection and reload the page.',
}

function PointerOverlay({ status, finger, word, highlight }: WordPointer) {
  return (
    <>
      {finger && <div className="finger" style={{ left: finger.x, top: finger.y }} />}
      {word && highlight && (
        <div
          className={word.isReference ? 'highlight reference' : 'highlight'}
          data-testid="highlight"
          style={{
            left: highlight.x,
            top: highlight.y,
            width: highlight.width,
            height: highlight.height,
          }}
        />
      )}
      <section className="panel" aria-live="polite">
        {status === 'word' && word ? (
          <>
            <h2>{word.text}</h2>
            {word.isReference && <p className="badge">🌐 Possible reference: needs a web search</p>}
            <p className="options">
              <span>← Define</span>
              <span>Translate →</span>
            </p>
            <small>Options are a preview. Read in {word.readingMs} ms.</small>
          </>
        ) : (
          status !== 'word' && <p>{HINTS[status]}</p>
        )}
      </section>
    </>
  )
}

export default PointerOverlay
