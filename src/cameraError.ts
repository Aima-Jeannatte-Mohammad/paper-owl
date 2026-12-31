// getUserMedia reports what went wrong through the error name.
export function describeCameraError(error: unknown): string {
  const name = error instanceof Error ? error.name : ''

  switch (name) {
    case 'NotAllowedError':
      return 'Camera access is blocked. Allow it in the site settings, then try again.'
    case 'NotFoundError':
      return 'No camera was found on this device.'
    case 'NotReadableError':
      return 'The camera is not responding. Close other apps that use it, then try again.'
    default:
      return 'The camera could not start.'
  }
}
