import { useEffect, useRef, useState } from 'react'

type Status = 'waiting' | 'live' | 'error'

function App() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [status, setStatus] = useState<Status>('waiting')

  useEffect(() => {
    let stream: MediaStream | undefined
    let closed = false

    async function startCamera() {
      try {
        const newStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        })
        // The page may have closed while the permission prompt was open.
        if (closed) {
          stopCamera(newStream)
          return
        }
        stream = newStream
        videoRef.current!.srcObject = newStream
      } catch {
        if (!closed) setStatus('error')
      }
    }

    startCamera()

    return () => {
      closed = true
      if (stream) stopCamera(stream)
    }
  }, [])

  return (
    <main>
      <video
        ref={videoRef}
        className={status === 'live' ? 'camera live' : 'camera'}
        aria-label="Live camera"
        autoPlay
        muted
        playsInline
        onPlaying={() => setStatus('live')}
      />
      {status !== 'live' && (
        <div className="message">
          <h1>Paper Owl</h1>
          {status === 'waiting' && <p>Allow the camera to start reading.</p>}
          {status === 'error' && <p role="alert">The camera could not start.</p>}
        </div>
      )}
    </main>
  )
}

function stopCamera(stream: MediaStream) {
  stream.getTracks().forEach((track) => track.stop())
}

export default App
