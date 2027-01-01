const SAVED_CAMERA_KEY = 'paper-owl.camera'

export const getSavedCamera = () => localStorage.getItem(SAVED_CAMERA_KEY)

// Tries the chosen camera, then the rear one, then any camera.
// "exact" matters: Chrome may ignore a simple preference and open the front camera.
export async function openCamera(cameraId: string | null): Promise<MediaStream> {
  if (cameraId) {
    const chosen = await tryCamera({ deviceId: { exact: cameraId } })
    if (chosen) {
      localStorage.setItem(SAVED_CAMERA_KEY, cameraId)
      return chosen
    }
  }
  return (await tryCamera({ facingMode: { exact: 'environment' } })) ?? requestCamera({})
}

// Returns null when no camera matches the request. Other errors, such as a refusal, are thrown.
async function tryCamera(choice: MediaTrackConstraints): Promise<MediaStream | null> {
  try {
    return await requestCamera(choice)
  } catch (error) {
    if (error instanceof Error && error.name === 'OverconstrainedError') return null
    throw error
  }
}

function requestCamera(choice: MediaTrackConstraints): Promise<MediaStream> {
  return navigator.mediaDevices.getUserMedia({
    // Browsers often default to 640x480, too blurry to read a book page.
    video: { ...choice, width: { ideal: 1920 }, height: { ideal: 1080 } },
  })
}

export function stopCamera(stream: MediaStream) {
  stream.getTracks().forEach((track) => track.stop())
}

export async function listCameras(): Promise<string[]> {
  const devices = await navigator.mediaDevices.enumerateDevices()
  return devices.filter(({ kind }) => kind === 'videoinput').map(({ deviceId }) => deviceId)
}

export function nextCamera(cameras: string[], stream: MediaStream): string {
  const current = stream.getVideoTracks()[0].getSettings().deviceId ?? ''
  return cameras[(cameras.indexOf(current) + 1) % cameras.length]
}
