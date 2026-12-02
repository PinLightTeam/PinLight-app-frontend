import type { LngLat, Map } from 'maplibre-gl'

const DOUBLE_TAP_DELAY = 300
const DOUBLE_TAP_TOLERANCE = 30
const TAP_MOVE_TOLERANCE = 10

export function onDoubleTap(
  map: Map,
  handler: (coordinates: LngLat) => void,
): () => void {
  const canvas = map.getCanvas()
  let start: PointerEvent | null = null
  let lastTap: PointerEvent | null = null
  let frame = 0

  function reset() {
    start = null
    lastTap = null
  }

  function distance(from: PointerEvent, to: PointerEvent) {
    return Math.hypot(to.clientX - from.clientX, to.clientY - from.clientY)
  }

  function onPointerDown(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0) {
      reset()
      return
    }
    start = event
  }

  function onPointerMove(event: PointerEvent) {
    if (start?.pointerId === event.pointerId && distance(start, event) >= TAP_MOVE_TOLERANCE)
      reset()
  }

  function onPointerUp(event: PointerEvent) {
    if (start?.pointerId !== event.pointerId)
      return

    if (distance(start, event) >= TAP_MOVE_TOLERANCE || event.timeStamp - start.timeStamp >= DOUBLE_TAP_DELAY) {
      reset()
      return
    }

    const previous = lastTap
    start = null
    lastTap = event
    if (previous?.pointerType === event.pointerType
      && event.timeStamp - previous.timeStamp < DOUBLE_TAP_DELAY
      && distance(previous, event) < DOUBLE_TAP_TOLERANCE) {
      lastTap = null
      const { left, top } = canvas.getBoundingClientRect()
      const coordinates = map.unproject([event.clientX - left, event.clientY - top])
      // Браузер должен завершить касание до появления окна над картой.
      frame = requestAnimationFrame(() => handler(coordinates))
    }
  }

  canvas.addEventListener('pointerdown', onPointerDown)
  canvas.addEventListener('pointermove', onPointerMove)
  canvas.addEventListener('pointerup', onPointerUp)
  canvas.addEventListener('pointercancel', reset)

  return () => {
    cancelAnimationFrame(frame)
    canvas.removeEventListener('pointerdown', onPointerDown)
    canvas.removeEventListener('pointermove', onPointerMove)
    canvas.removeEventListener('pointerup', onPointerUp)
    canvas.removeEventListener('pointercancel', reset)
  }
}
