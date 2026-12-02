import {
  AudioBufferSource,
  Mp4OutputFormat,
  Output,
  StreamTarget,
  VideoSample,
  VideoSampleSource,
  WebMOutputFormat,
  canEncodeAudio,
  canEncodeVideo,
} from "mediabunny"
import type { StreamTargetChunk } from "mediabunny"
import { registerAacEncoder } from "@mediabunny/aac-encoder"
import { ExportUnsupported } from "./errors.ts"
import { defaultAudioEncodeSettings, defaultEncodeSettings } from "./types.ts"
import type {
  AudioCodec,
  AudioEncodeSettings,
  EncodeSettings,
  FrameSize,
  RenderedFrame,
  VideoSink,
} from "./types.ts"

let aacEncoderRegistered = false

const ensureAudioCodecSupport = async (audio: AudioEncodeSettings): Promise<void> => {
  const config = {
    bitrate: audio.bitrate,
    sampleRate: audio.sampleRate,
    numberOfChannels: audio.numberOfChannels,
  }
  if (await canEncodeAudio(audio.codec, config)) return
  if (audio.codec === "aac" && !aacEncoderRegistered) {
    registerAacEncoder()
    aacEncoderRegistered = true
    if (await canEncodeAudio("aac", config)) return
  }
  throw new ExportUnsupported({
    message: `audio codec "${audio.codec}" is not supported (${String(audio.sampleRate)}Hz, ${String(audio.numberOfChannels)}ch)`,
  })
}

const resolveAudioSettings = (
  container: EncodeSettings["container"],
  audio: Partial<AudioEncodeSettings> | boolean | undefined,
): AudioEncodeSettings | undefined => {
  if (audio === undefined || audio === false) return undefined
  const defaultCodec: AudioCodec = container === "webm" ? "opus" : "aac"
  if (audio === true) {
    return { ...defaultAudioEncodeSettings, codec: defaultCodec }
  }
  return { ...defaultAudioEncodeSettings, codec: defaultCodec, ...audio }
}

const toVideoSample = (frame: RenderedFrame, timestamp: number, duration: number): VideoSample => {
  if (frame.kind === "canvas") {
    return new VideoSample(frame.canvas, { timestamp, duration })
  }
  return new VideoSample(frame.data, {
    format: "RGBA",
    codedWidth: frame.width,
    codedHeight: frame.height,
    timestamp,
    duration,
  })
}

/** Mediabunny Output + VideoSampleSource (and optional AudioBufferSource). `write` receives every chunk with its byte position (positions may repeat/go back: the muxer patches headers). */
export const mediabunnySink = async (options: {
  readonly size: FrameSize
  readonly frameRate: number
  readonly settings?: Partial<EncodeSettings> | undefined
  readonly audio?: Partial<AudioEncodeSettings> | boolean | undefined
  readonly write: (chunk: Uint8Array, position: number) => void | Promise<void>
}): Promise<VideoSink> => {
  const settings: EncodeSettings = { ...defaultEncodeSettings, ...options.settings }
  const { width, height } = options.size
  if (settings.container === "webm" && settings.codec === "avc") {
    throw new ExportUnsupported({
      message: `container "webm" does not support codec "avc" at ${String(width)}x${String(height)}`,
    })
  }
  const supported = await canEncodeVideo(settings.codec, {
    width,
    height,
    bitrate: settings.bitrate,
    frameRate: options.frameRate,
  })
  if (!supported) {
    throw new ExportUnsupported({
      message: `codec "${settings.codec}" is not supported at ${String(width)}x${String(height)}`,
    })
  }
  const audioSettings = resolveAudioSettings(settings.container, options.audio)
  if (audioSettings !== undefined) {
    if (settings.container === "webm" && audioSettings.codec === "aac") {
      throw new ExportUnsupported({
        message: 'container "webm" does not support audio codec "aac"',
      })
    }
    await ensureAudioCodecSupport(audioSettings)
  }
  const format = settings.container === "webm" ? new WebMOutputFormat() : new Mp4OutputFormat()
  const writable = new WritableStream<StreamTargetChunk>({
    write: (chunk) => options.write(chunk.data, chunk.position),
  })
  const output = new Output({ format, target: new StreamTarget(writable) })
  const source = new VideoSampleSource({ codec: settings.codec, bitrate: settings.bitrate })
  output.addVideoTrack(source, { frameRate: options.frameRate })
  const audioSource =
    audioSettings !== undefined
      ? new AudioBufferSource({ codec: audioSettings.codec, bitrate: audioSettings.bitrate })
      : undefined
  if (audioSource !== undefined) {
    output.addAudioTrack(audioSource)
  }
  await output.start()
  let settled = false
  return {
    add: async (frame, timestamp, duration) => {
      const sample = toVideoSample(frame, timestamp, duration)
      try {
        await source.add(sample)
      } finally {
        sample.close()
      }
    },
    ...(audioSource !== undefined
      ? {
          addAudio: async (buffer: AudioBuffer) => {
            await audioSource.add(buffer)
            audioSource.close()
          },
        }
      : {}),
    finish: async () => {
      if (settled) return
      settled = true
      source.close()
      audioSource?.close()
      await output.finalize()
    },
    cancel: async () => {
      if (settled) return
      settled = true
      await output.cancel()
    },
  }
}
