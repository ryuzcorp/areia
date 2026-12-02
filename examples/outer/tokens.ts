export const WIDTH = 1920
export const HEIGHT = 1080
export const FPS = 30

export const SANS = '"Outer Sans", ui-sans-serif, system-ui, sans-serif'
export const MONO = '"Outer Mono", ui-monospace, Menlo, monospace'

export function clamp01(t: number): number {
  if (t <= 0) return 0
  if (t >= 1) return 1
  return t
}

/** Silky long-tail deceleration (1 - (1 - t)^5). */
export function easeOutQuint(t: number): number {
  const c = clamp01(t)
  const u = 1 - c
  return 1 - u * u * u * u * u
}

/** Fast crisp glide with silky starts and landings. */
export function easeInOutQuint(t: number): number {
  const c = clamp01(t)
  if (c < 0.5) return 16 * c * c * c * c * c
  const u = -2 * c + 2
  return 1 - (u * u * u * u * u) / 2
}

/** Smooth S-curve with slightly quicker snap than quintic. */
export function easeInOutQuart(t: number): number {
  const c = clamp01(t)
  if (c < 0.5) return 8 * c * c * c * c
  const u = -2 * c + 2
  return 1 - (u * u * u * u) / 2
}

/** Subtle, tactile spring-settle overshoot (never rubbery). */
export function easeOutBack(t: number, overshoot = 1.15): number {
  const c = clamp01(t)
  const c3 = overshoot + 1
  const u = c - 1
  return 1 + c3 * u * u * u + overshoot * u * u
}

/** Linear normalized progress on [start, end], passed through an easing fn. */
export function tween(
  frame: number,
  start: number,
  end: number,
  ease: (t: number) => number = easeOutQuint,
): number {
  if (frame <= start) return 0
  if (frame >= end) return 1
  return ease((frame - start) / (end - start))
}

/** Smooth bell pulse on [0, 1] peaking at 1.0 at t=0.5 (for velocity-based motion blur). */
export function bellPulse(t: number): number {
  const c = clamp01(t)
  const b = 4 * c * (1 - c)
  return b * b
}

/**
 * Stepped reel position: smoothly glides from step k to k+1 using `easeInOutQuint`
 * over `glideFrames`, then holds cleanly at k+1 for the remainder of `stepPeriod`.
 * Returns a continuous float in [0, maxStep].
 */
export function steppedReel(
  frame: number,
  startFrame: number,
  stepPeriod: number,
  glideFrames: number,
  maxStep: number,
): number {
  if (frame <= startFrame) return 0
  const elapsed = frame - startFrame
  const idx = Math.floor(elapsed / stepPeriod)
  if (idx >= maxStep) return maxStep
  const local = elapsed - idx * stepPeriod
  const hold = Math.max(0, stepPeriod - glideFrames)
  if (local <= hold) return idx
  const t = (local - hold) / glideFrames
  return idx + easeInOutQuint(t)
}

/**
 * Normalized instantaneous velocity [0..1] during a `steppedReel` glide,
 * peaking at 1.0 at the midpoint of each glide (used for subtle shutter motion blur
 * and dynamic 3D tilt during fast transitions).
 */
export function steppedReelVelocity(
  frame: number,
  startFrame: number,
  stepPeriod: number,
  glideFrames: number,
  maxStep: number,
): number {
  if (frame <= startFrame) return 0
  const elapsed = frame - startFrame
  const idx = Math.floor(elapsed / stepPeriod)
  if (idx >= maxStep) return 0
  const local = elapsed - idx * stepPeriod
  const hold = Math.max(0, stepPeriod - glideFrames)
  if (local <= hold) return 0
  return bellPulse((local - hold) / glideFrames)
}
