export function clampProgress(value: number) {
  return Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0
}

/** Progress is a function of position, so reversing/jumping never skips a scene. */
export function progressBetween(value: number, start: number, end: number) {
  if (end <= start) return value >= end ? 1 : 0
  return clampProgress((value - start) / (end - start))
}

export function smoothProgress(value: number) {
  const progress = clampProgress(value)
  return progress * progress * (3 - 2 * progress)
}

export function sceneProgress(top: number, height: number, viewport: number) {
  return progressBetween(viewport - top, 0, viewport + Math.max(0, height))
}
