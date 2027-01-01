export type Point = { x: number; y: number }
export type Box = { x: number; y: number; width: number; height: number }
export type Size = { width: number; height: number }

// The video covers the screen (CSS object-fit: cover), so it is scaled and cropped.
export function videoBoxToScreen(box: Box, video: Size, screen: Size): Box {
  const scale = Math.max(screen.width / video.width, screen.height / video.height)
  return {
    x: box.x * scale + (screen.width - video.width * scale) / 2,
    y: box.y * scale + (screen.height - video.height * scale) / 2,
    width: box.width * scale,
    height: box.height * scale,
  }
}
