import { useEffect, useRef, useState } from 'react'
import { getSavedCamera, listCameras, nextCamera, openCamera, stopCamera } from './camera.ts'
import { describeCameraError } from './cameraError.ts'
import PointerOverlay from './PointerOverlay.tsx'
import { useWordPointer } from './useWordPointer.ts'

function App() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isLive, setIsLive] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [cameraId, setCameraId] = useState(getSavedCamera)
  const [cameras, setCameras] = useState<string[]>([])
  const pointer = useWordPointer(videoRef, isLive)

  useEffect(() => {
    let stream: MediaStream | undefined
    let closed = false

    async function startCamera() {
      try {
        const newStream = await openCamera(cameraId)
        // The page may have closed while the permission prompt was open.
        if (closed) {
          stopCamera(newStream)
          return
        }
        stream = newStream
        videoRef.current!.srcObject = newStream
        const found = await listCameras()
        if (!closed) setCameras(found)
      } catch (error) {
        if (closed) return
        setIsLive(false)
        setErrorMessage(describeCameraError(error))
      }
    }

    startCamera()

    return () => {
      closed = true
      if (stream) stopCamera(stream)
    }
  }, [cameraId])

  function switchCamera() {
    const stream = videoRef.current!.srcObject as MediaStream
    setCameraId(nextCamera(cameras, stream))
  }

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
      {isLive && cameras.length > 1 && (
        <button className="switch-camera" onClick={switchCamera}>
          Switch camera
        </button>
      )}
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

export default App
