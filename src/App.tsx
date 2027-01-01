import { useEffect, useRef, useState } from 'react'
import { describeCameraError } from './cameraError.ts'
import PointerOverlay from './PointerOverlay.tsx'
import { useWordPointer } from './useWordPointer.ts'

function App() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isLive, setIsLive] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const pointer = useWordPointer(videoRef, isLive)

  useEffect(() => {
    let stream: MediaStream | undefined
    let closed = false

    async function startCamera() {
      try {
        const newStream = await navigator.mediaDevices.getUserMedia({
          // Browsers often default to 640x480, too blurry to read a book page.
          video: {
            facingMode: 'environment',
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
        })
        // The page may have closed while the permission prompt was open.
        if (closed) {
          stopCamera(newStream)
          return
        }
        stream = newStream
        videoRef.current!.srcObject = newStream
      } catch (error) {
        if (!closed) setErrorMessage(describeCameraError(error))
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
        className={isLive ? 'camera live' : 'camera'}
        aria-label="Live camera"
        autoPlay
        muted
        playsInline
        onPlaying={() => setIsLive(true)}
      />
      {isLive && <PointerOverlay {...pointer} />}
      {!isLive && (
        <div className="message">
          <h1>Paper Owl</h1>
          {errorMessage ? (
            <>
              <p role="alert">{errorMessage}</p>
              <button onClick={() => window.location.reload()}>Try again</button>
            </>
          ) : (
            <p>Allow the camera to start reading.</p>
          )}
        </div>
      )}
    </main>
  )
}

function stopCamera(stream: MediaStream) {
  stream.getTracks().forEach((track) => track.stop())
}

export default App
