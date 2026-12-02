import { TimelineInvalid } from "./errors.ts"

export interface AudioTrackInput {
  readonly src: string
  /** Timeline frame where this track starts playing (default 0). */
  readonly start?: number | undefined
  /** Clip duration in frames on the timeline (default: remaining timeline duration). */
  readonly duration?: number | undefined
  /** Start offset inside the source audio file, in seconds (default 0). */
  readonly offset?: number | undefined
  /** Linear gain multiplier >= 0 (default 1). */
  readonly volume?: number | undefined
  /** Fade-in duration in frames (default 0). */
  readonly fadeIn?: number | undefined
  /** Fade-out duration in frames (default 0). */
  readonly fadeOut?: number | undefined
  /** Loop the source audio if shorter than the clip duration (default false). */
  readonly loop?: boolean | undefined
}

export interface AudioTrack {
  readonly src: string
  readonly start: number
  readonly duration: number | undefined
  readonly offset: number
  readonly volume: number
  readonly fadeIn: number
  readonly fadeOut: number
  readonly loop: boolean
}

export interface ResolvedAudioTrack {
  readonly src: string
  readonly startFrame: number
  readonly durationFrames: number
  readonly startSeconds: number
  readonly durationSeconds: number
  readonly offsetSeconds: number
  readonly volume: number
  readonly fadeInSeconds: number
  readonly fadeOutSeconds: number
  readonly loop: boolean
}

const track = (input: AudioTrackInput): AudioTrack => {
  if (typeof input.src !== "string" || input.src.length === 0) {
    throw new TimelineInvalid({ message: "audio track src must be a non-empty string" })
  }
  const start = input.start ?? 0
  if (!Number.isSafeInteger(start) || start < 0) {
    throw new TimelineInvalid({ message: `audio track start must be a nonnegative safe integer, got ${String(start)}` })
  }
  const duration = input.duration
  if (duration !== undefined && (!Number.isSafeInteger(duration) || duration <= 0)) {
    throw new TimelineInvalid({ message: `audio track duration must be a positive safe integer, got ${String(duration)}` })
  }
  const offset = input.offset ?? 0
  if (typeof offset !== "number" || !Number.isFinite(offset) || offset < 0) {
    throw new TimelineInvalid({ message: `audio track offset must be a nonnegative finite number, got ${String(offset)}` })
  }
  const volume = input.volume ?? 1
  if (typeof volume !== "number" || !Number.isFinite(volume) || volume < 0) {
    throw new TimelineInvalid({ message: `audio track volume must be a nonnegative finite number, got ${String(volume)}` })
  }
  const fadeIn = input.fadeIn ?? 0
  if (!Number.isSafeInteger(fadeIn) || fadeIn < 0) {
    throw new TimelineInvalid({ message: `audio track fadeIn must be a nonnegative safe integer, got ${String(fadeIn)}` })
  }
  const fadeOut = input.fadeOut ?? 0
  if (!Number.isSafeInteger(fadeOut) || fadeOut < 0) {
    throw new TimelineInvalid({ message: `audio track fadeOut must be a nonnegative safe integer, got ${String(fadeOut)}` })
  }
  const loop = input.loop ?? false
  return { src: input.src, start, duration, offset, volume, fadeIn, fadeOut, loop }
}

export const resolveAudioTracks = (
  tracks: ReadonlyArray<AudioTrack>,
  timelineDuration: number,
  frameRate: number,
): ResolvedAudioTrack[] => {
  const resolved: ResolvedAudioTrack[] = []
  for (const raw of tracks) {
    const validated = track(raw)
    if (validated.start >= timelineDuration) continue
    const remaining = timelineDuration - validated.start
    const durationFrames = validated.duration === undefined ? remaining : Math.min(validated.duration, remaining)
    if (durationFrames <= 0) continue
    const fadeInFrames = Math.min(validated.fadeIn, durationFrames)
    const fadeOutFrames = Math.min(validated.fadeOut, durationFrames)
    resolved.push({
      src: validated.src,
      startFrame: validated.start,
      durationFrames,
      startSeconds: validated.start / frameRate,
      durationSeconds: durationFrames / frameRate,
      offsetSeconds: validated.offset,
      volume: validated.volume,
      fadeInSeconds: fadeInFrames / frameRate,
      fadeOutSeconds: fadeOutFrames / frameRate,
      loop: validated.loop,
    })
  }
  return resolved
}

export const Audio = { track }
