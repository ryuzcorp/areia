import type { ResolvedAudioTrack } from "../audio.ts"
import { ExportAborted, ExportUnsupported, RenderFailed } from "./errors.ts"

export interface MixAudioOptions {
  readonly tracks: ReadonlyArray<ResolvedAudioTrack>
  readonly fromSeconds: number
  readonly durationSeconds: number
  readonly sampleRate?: number | undefined
  readonly numberOfChannels?: number | undefined
  readonly signal?: AbortSignal | undefined
}

const DEFAULT_SAMPLE_RATE = 48_000
const DEFAULT_CHANNELS = 2

const isAborted = (signal: AbortSignal | undefined): boolean => signal?.aborted === true

const gainAtClipTime = (track: ResolvedAudioTrack, elapsed: number): number => {
  let factor = 1
  if (track.fadeInSeconds > 0 && elapsed < track.fadeInSeconds) {
    factor = Math.min(factor, Math.max(0, elapsed / track.fadeInSeconds))
  }
  const remaining = track.durationSeconds - elapsed
  if (track.fadeOutSeconds > 0 && remaining < track.fadeOutSeconds) {
    factor = Math.min(factor, Math.max(0, remaining / track.fadeOutSeconds))
  }
  return track.volume * factor
}

/**
 * Fetch, decode, and mix timeline audio tracks deterministically into one
 * `AudioBuffer` of exact length `durationSeconds` using `OfflineAudioContext`.
 */
export const mixAudioTracks = async (options: MixAudioOptions): Promise<AudioBuffer> => {
  const { tracks, fromSeconds, durationSeconds, signal } = options
  const sampleRate = options.sampleRate ?? DEFAULT_SAMPLE_RATE
  const numberOfChannels = options.numberOfChannels ?? DEFAULT_CHANNELS
  const totalSamples = Math.max(1, Math.round(durationSeconds * sampleRate))

  if (typeof OfflineAudioContext === "undefined") {
    throw new ExportUnsupported({
      message: "audio mixing requires OfflineAudioContext, which is unavailable in this environment",
    })
  }
  if (isAborted(signal)) {
    throw new ExportAborted({ message: "export aborted before audio mixing" })
  }

  const toSeconds = fromSeconds + durationSeconds
  const active = tracks.filter(
    (track) => track.startSeconds < toSeconds && track.startSeconds + track.durationSeconds > fromSeconds,
  )

  const offline = new OfflineAudioContext(numberOfChannels, totalSamples, sampleRate)
  if (active.length === 0) {
    return offline.startRendering()
  }

  // Decode each unique source URL once so reused clips don't fetch/decode twice.
  const decodedBySrc = new Map<string, AudioBuffer>()
  for (const track of active) {
    if (isAborted(signal)) {
      throw new ExportAborted({ message: "export aborted while loading audio" })
    }
    if (decodedBySrc.has(track.src)) continue
    let bytes: ArrayBuffer
    try {
      const response = await fetch(track.src, signal !== undefined ? { signal } : undefined)
      if (!response.ok) {
        throw new Error(`HTTP ${String(response.status)} ${response.statusText}`)
      }
      bytes = await response.arrayBuffer()
    } catch (error) {
      if (isAborted(signal)) {
        throw new ExportAborted({ message: "export aborted while fetching audio" })
      }
      const detail = error instanceof Error ? error.message : String(error)
      throw new RenderFailed({
        message: `failed to fetch audio "${track.src}": ${detail}`,
        frame: track.startFrame,
      })
    }
    try {
      // `slice(0)` detaches cleanly without mutating any shared buffer.
      const decoded = await offline.decodeAudioData(bytes.slice(0))
      decodedBySrc.set(track.src, decoded)
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error)
      throw new RenderFailed({
        message: `failed to decode audio "${track.src}": ${detail}`,
        frame: track.startFrame,
      })
    }
  }

  for (const track of active) {
    const decoded = decodedBySrc.get(track.src)
    if (decoded === undefined || decoded.duration <= 0) continue

    const clipStart = track.startSeconds
    const clipEnd = track.startSeconds + track.durationSeconds
    const overlapStart = Math.max(clipStart, fromSeconds)
    const overlapEnd = Math.min(clipEnd, toSeconds)
    if (overlapEnd <= overlapStart) continue

    const elapsedAtStart = overlapStart - clipStart
    let sourceOffset = track.offsetSeconds + elapsedAtStart
    let playDuration = overlapEnd - overlapStart
    if (track.loop) {
      sourceOffset = sourceOffset % decoded.duration
    } else {
      if (sourceOffset >= decoded.duration) continue
      playDuration = Math.min(playDuration, decoded.duration - sourceOffset)
    }
    if (playDuration <= 0) continue

    const when = overlapStart - fromSeconds
    const endWhen = when + playDuration

    const source = offline.createBufferSource()
    source.buffer = decoded
    source.loop = track.loop

    const gain = offline.createGain()
    const startGain = gainAtClipTime(track, elapsedAtStart)
    gain.gain.setValueAtTime(startGain, when)

    // Schedule key automation checkpoints strictly within (when, endWhen].
    const fadeInEnd = clipStart + track.fadeInSeconds - fromSeconds
    const fadeOutStart = clipEnd - track.fadeOutSeconds - fromSeconds
    const points: { readonly time: number; readonly elapsed: number }[] = []
    if (track.fadeInSeconds > 0 && fadeInEnd > when && fadeInEnd < endWhen) {
      points.push({ time: fadeInEnd, elapsed: track.fadeInSeconds })
    }
    if (track.fadeOutSeconds > 0 && fadeOutStart > when && fadeOutStart < endWhen) {
      points.push({ time: fadeOutStart, elapsed: track.durationSeconds - track.fadeOutSeconds })
    }
    points.sort((a, b) => a.time - b.time)
    for (const pt of points) {
      gain.gain.linearRampToValueAtTime(gainAtClipTime(track, pt.elapsed), pt.time)
    }
    gain.gain.linearRampToValueAtTime(gainAtClipTime(track, elapsedAtStart + playDuration), endWhen)

    source.connect(gain)
    gain.connect(offline.destination)
    source.start(when, sourceOffset, playDuration)
  }

  if (isAborted(signal)) {
    throw new ExportAborted({ message: "export aborted before rendering audio mix" })
  }
  return offline.startRendering()
}
