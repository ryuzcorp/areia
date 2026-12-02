import { describe, expect, test } from "bun:test"
import { Effect, Schema } from "effect"
import { Audio, Marker, TimelineInvalid, Video } from "../src/index.ts"
import { Timeline } from "../src/dom/index.ts"
import { jsx } from "../src/dom/jsx-runtime.ts"
import { exportVideo } from "../src/export/index.ts"
import type { Renderer, VideoSink } from "../src/export/index.ts"

const Empty = Marker.TaggedEnum({})

const Scored = Timeline.define({
  name: "Scored",
  resolution: { width: 64, height: 48 },
  frameRate: 30,
  duration: 90,
  params: Schema.Struct({ gain: Schema.Number }),
  state: Schema.Struct({}),
  markers: Empty,
}).make({
  init: () => ({}),
  audio: ({ params }) => [
    Audio.track({
      src: "/soundtrack.mp3",
      start: 15,
      offset: 12.5,
      volume: params.gain,
      fadeIn: 15,
      fadeOut: 30,
    }),
    Audio.track({
      src: "/past-end.mp3",
      start: 90,
    }),
  ],
  view: ({ frame }) => jsx("div", { children: String(frame) }),
})

describe("Audio.track and timeline audio", () => {
  test("Audio.track validates inputs and applies defaults", () => {
    const track = Audio.track({ src: "/song.mp3" })
    expect(track).toEqual({
      src: "/song.mp3",
      start: 0,
      duration: undefined,
      offset: 0,
      volume: 1,
      fadeIn: 0,
      fadeOut: 0,
      loop: false,
    })

    expect(() => Audio.track({ src: "" })).toThrow(TimelineInvalid)
    expect(() => Audio.track({ src: "/a.mp3", start: -1 })).toThrow(TimelineInvalid)
    expect(() => Audio.track({ src: "/a.mp3", duration: 0 })).toThrow(TimelineInvalid)
    expect(() => Audio.track({ src: "/a.mp3", offset: -0.5 })).toThrow(TimelineInvalid)
    expect(() => Audio.track({ src: "/a.mp3", volume: -0.1 })).toThrow(TimelineInvalid)
    expect(() => Audio.track({ src: "/a.mp3", fadeIn: -2 })).toThrow(TimelineInvalid)
    expect(() => Audio.track({ src: "/a.mp3", fadeOut: 1.5 })).toThrow(TimelineInvalid)
  })

  test("Video.prepare and Video.restore resolve timeline audio tracks", async () => {
    const prepared = await Effect.runPromise(Video.prepare(Scored, { gain: 0.8 }))
    expect(prepared.audio).toEqual([
      {
        src: "/soundtrack.mp3",
        startFrame: 15,
        durationFrames: 75,
        startSeconds: 0.5,
        durationSeconds: 2.5,
        offsetSeconds: 12.5,
        volume: 0.8,
        fadeInSeconds: 0.5,
        fadeOutSeconds: 1,
        loop: false,
      },
    ])

    const restored = await Effect.runPromise(Video.restore(Scored, prepared.encoded))
    expect(restored.audio).toEqual(prepared.audio)
  })

  test("exportVideo mixes and passes audio to sink.addAudio for the exported range", async () => {
    const snapshot = await Effect.runPromise(Video.prepare(Scored, { gain: 0.75 }))
    const mixCalls: { readonly fromSeconds: number; readonly durationSeconds: number; readonly count: number }[] = []
    const audioBuffers: unknown[] = []
    let finished = 0

    const renderer: Renderer = {
      id: "fake",
      open: async (size) => ({
        draw: async () => ({
          kind: "rgba",
          data: new Uint8Array(size.width * size.height * 4),
          width: size.width,
          height: size.height,
        }),
        dispose: () => undefined,
      }),
    }
    const sink: VideoSink = {
      add: async () => undefined,
      addAudio: async (buffer) => {
        audioBuffers.push(buffer)
      },
      finish: async () => {
        finished += 1
      },
      cancel: async () => undefined,
    }

    const fakeBuffer = { duration: 1, numberOfChannels: 2, sampleRate: 48000 } as unknown as AudioBuffer
    await exportVideo({
      snapshot,
      renderer,
      sink,
      from: 30,
      to: 60,
      mixAudio: async ({ tracks, fromSeconds, durationSeconds }) => {
        mixCalls.push({ fromSeconds, durationSeconds, count: tracks.length })
        return fakeBuffer
      },
    })

    expect(mixCalls).toEqual([{ fromSeconds: 1, durationSeconds: 1, count: 1 }])
    expect(audioBuffers).toEqual([fakeBuffer])
    expect(finished).toBe(1)
  })
})
