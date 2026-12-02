# Areia

Areia makes videos from typed timelines. You declare a timeline with
`Timeline.define({...}).make({...})`: a params schema, a state schema, markers folded
by `evolve`, derived read models, and a `view` that renders each frame to the
DOM. One export pipeline turns those views into video bytes, unchanged whether
it runs in your browser or in headless Chromium on the server:

```text
Video.render(snapshot, i) ──node + sample──▶ Renderer surface ──RenderedFrame──▶ VideoSink (Mediabunny) ──▶ MP4 bytes
```

Renderers are pluggable. HTML-in-Canvas (`drawElementImage`, Chrome 157+, on by
default) is the first; CanvasKit (Skia WASM, Node + every browser) can be added
later as one new module without touching the export loop, the sink, the host,
the manifest or the CLI.

Supported Node: `>=24` (developed on 24.22).

Chromium comes from Playwright (pinned: Chromium 159), not the system browser:

```bash
bunx playwright install chromium
```

Encoding runs on WebCodecs, which only exists in secure contexts (`https:` or
`http://localhost` / `http://127.0.0.1`); the server host serves its bundle
from `http://127.0.0.1` for exactly this reason. Available there at 1080p30:
H.264 High (`avc1.640028`), VP9 and AV1 (no HEVC); audio mixes deterministically
via `OfflineAudioContext` and encodes to AAC-LC (native WebCodecs when available,
with `@mediabunny/aac-encoder` WASM fallback for MP4) or Opus (for WebM).
`ffprobe` (from an FFmpeg install) is handy for checking outputs but is never
part of the pipeline.

Pinned versions: effect 4.1.7, alchemy and @alchemy.run/domain 2.0.0-beta.87,
@stylexjs/stylex and @stylexjs/unplugin 0.19.2, vite 8.4.0, mediabunny 1.66.5,
playwright 1.65.1 (Chromium 159), typescript 7.0.2.

## Concepts

- **Timeline.** `Timeline.define({ name, resolution, frameRate, duration, params, state, markers,
  keyframes })` declares the static shape; `.make({ init, markers, rules, evolve,
  derive, view })` provides the behavior. A timeline with no `prepares` is also a
  JSX component: `<Release start={45} params={params} />`. Timelines borrow editor
  vocabulary from Final Cut Pro, DaVinci Resolve and CapCut: markers fire at frames,
  keyframes animate values, timelines nest as compound clips, generators run alongside,
  and every frame reads as `HH:MM:SS:FF` timecode.
- **Markers + evolve.** Markers are timeline events. `markers` schedules them
  (`Marker.at(24, ReleaseMarker.LabelShown())`); `evolve` folds each fired marker into
  the state (`LabelShown: ($) => $.evolve({ label: true })`). A timeline without
  markers declares `markers: Marker.TaggedEnum({})` and omits `markers`, `rules` and
  `evolve`.
- **Rules.** `Marker.after(Trigger, delay, (trigger) => ...)` derives one marker from
  another: when `Trigger` fires at frame f, the derived marker fires at f + delay
  (dropped if at or past `duration`; rules chain).
- **Keyframes.** Named keyframe animations, e.g. `keyframes: { entrance:
  [{ frame: 0, value: 0 }, { frame: 18, value: 1, ease: "easeOut" }] }`.
  The ease name on the destination keyframe shapes the whole segment (frame 9 of
  0→18 samples exactly 0.875).
- **Derive.** A pure function of the keyframe values (and anything else the timeline
  needs) producing the animated values the view consumes:
  `derive: ({ keyframes }) => ({ opacity: keyframes.entrance, offsetY:
  (1 - keyframes.entrance) * 32 })`.
- **View.** `view: ({ params, state, derived, generators }) => <section>…</section>`
  renders one frame. Styles use StyleX; no daisyUI or Tailwind.
- **Child timelines (compound clips).** A timeline without `prepares` nests inside another timeline's
  view as a JSX component. `<Intro start={0} duration={60} params={{ title:
  params.product }} />` plays Intro's local frames 0–59 while the parent is at
  frames 0–59; outside its window it renders nothing. `duration` defaults to
  the child's own duration.
- **Prepares.** External data is fetched before rendering through
  `Prepare.Service` lookups declared in `prepares` and frozen into
  `render.json`, so replays never touch the network:

```ts
export class ReleaseLookup extends Prepare.Service<ReleaseLookup>()("ReleaseLookup", {
  args: { releaseId: Schema.String },
  success: Schema.Struct({ product: Schema.String, headline: Schema.String }),
})

const WithData = Timeline.define({
  // ...
  params: Schema.Struct({ releaseId: Schema.String }),
  prepares: { release: { service: ReleaseLookup, args: ({ params }) => ({ releaseId: params.releaseId }) } },
}).make({
  init: () => ({}),
  view: ({ prepared }) => <h1>{prepared.release.headline}</h1>,
}).pipe(Timeline.provide(ReleaseLookup.layer))
```

- **Audio.** `audio: ({ params, prepared }) => [Audio.track({ src, start, duration,
  offset, volume, fadeIn, fadeOut, loop })]` attaches soundtrack or sound-effect
  tracks to a timeline. Tracks play synced to the playhead in `areia dev` and are
  mixed deterministically with `OfflineAudioContext` and encoded into the exported
  MP4 (AAC-LC) or WebM (Opus).
- **Generators.** `Generator.make({ state, seed, init, step,
  checkpointEvery })` runs a seeded particle-style generator alongside the
  marker fold: `init` builds the state, `step` advances it one frame with a seeded
  `rng` (`next`/`range`/`int`, identical in Node and Chromium). State at frame
  f is `init` then `step` for frames 0..f, checkpointed every N frames.
- **Determinism and sample hashes.** Every frame hashes `{ frame, markers, state,
  keyframes, derived, generators }` (canonical JSON with numbers rounded to 12
  significant digits → 64-bit hex; the rounding absorbs last-bit `Math`
  differences between Node/Bun and Chromium). Freeze records one checksum per
  frame from the frozen headless bundle. Capture fails when a browser frame
  disagrees; `inspect` and `replay` re-hash every frame with the frozen
  evaluator first and fail on the first mismatch.

## Outer example

`examples/outer/` is the end-to-end demo: `outer.timeline.tsx` (the 1,530-frame,
51-second composition), six modular scene timelines under `scenes/`,
`outer.json` (params), `outer.css`, `tokens.ts`, plus `assets/` (Geist fonts,
marks, and soundtrack).

```bash
areia dev examples/outer/outer.timeline.tsx --params examples/outer/outer.json
areia render examples/outer/outer.timeline.tsx --params examples/outer/outer.json --out out/outer.mp4
areia inspect out/outer.areia/render.json --frame 404
areia replay out/outer.areia/render.json --frame 404 --out out/frame-404.png
areia replay out/outer.areia/render.json --out out/outer-copy.mp4
```

`outer.timeline.tsx` composes six child timelines (`Hook`, `Deploy`, `Ideas`,
`Included`, `How`, `Closing`), drives build steps and live UI updates with
markers + `evolve`, animates floating dither pixels with a seeded `Generator`,
and attaches a soundtrack with `Audio.track`.

`areia dev` opens the Areia viewer: play, pause, previous/next frame stepping, a
scrubber, a readout with frame, timecode and sample hash, a marker index (every
scheduled marker with its frame and source; fired markers are marked, click one to
seek), an inspector with state, keyframes, derived values, generators and clip
traces, and a region for params/preparation errors. Preparation runs on
the dev server; editing the timeline or the params file pushes a fresh snapshot
and keeps the current frame. Where the browser supports HTML-in-Canvas (Chrome
157+), the stage is the `htmlCanvas()` renderer surface — the same surface the
export uses, so preview pixels == export pixels — and the visible canvas is
scaled to fit the viewport with CSS. Other browsers fall back to a DOM stage
with the notice "Export needs Chrome 157+ (HTML-in-Canvas)".

The viewer also exports: pick a codec (avc default, vp9, av1), press Export, and
the live snapshot is encoded in-page via `exportToBuffer` on a separate renderer
instance, with a progress bar (frames done / total) and Cancel, then downloaded
as `<timeline name>.mp4` (or `.webm`):

```ts
import { exportToBuffer } from "areia/export"
import { htmlCanvas } from "areia/renderer/html-canvas"

const { bytes, mimeType } = await exportToBuffer({
  snapshot,
  renderer: htmlCanvas(),
  settings: { codec: "avc" },
  signal: aborter.signal,
  onFrame: (_sample, index, total) => console.log(`${index + 1} / ${total}`),
})
```

`areia render` freezes the prepared input and the built bundle into the replay
directory `out/outer.areia/` (a `render.json` manifest plus `bundle/`). The
server render runs the same export pipeline as the viewer, in pinned headless
Chromium 159: the frozen browser bundle exposes the export over a host protocol
and Mediabunny muxes the encoded chunks into `<out>.partial`, renamed on success.
`render` takes `--codec avc|vp9|av1` (default avc; vp9/av1 still write MP4) and
records it in `render.json`; `replay` re-encodes with that recorded codec. The directory moves as a unit: `inspect` evaluates frames in plain Node
from the frozen headless bundle without starting Chromium, and `replay`
re-renders a single PNG or the full MP4 from the saved manifest without touching
the source project.

### `render.json` fields

```ts
{
  timeline: { name, width, height, frameRate, duration },
  input: { params, prepared },   // frozen JSON: params plus one entry per prepare lookup
  checksums: string[],          // one sample hash per frame, from the frozen headless bundle
  entries: { html: "bundle/index.html", js: "bundle/headless.mjs" },
  files: [{ path, sha256 }],    // sorted, relative to the .areia dir
  renderer: { areia, playwright, chromium, id: "html-canvas", capture: { locale, timezone, deviceScaleFactor } },
  encoding: { encoder: "webcodecs", codec: "avc", bitrate, container: "mp4", frameRate, width, height, frames },
}
```

### The export ports

`areia/export` runs in any JS env with WebCodecs (browser, headless Chromium).
`Video.render(snapshot, i)` produces `{ node, sample }`; a `Renderer` opens one
`RenderSurface` per frame size; each `surface.draw(node, sample)` resolves a
`RenderedFrame` once every pixel of that frame is final; a `VideoSink` (built by
`mediabunnySink`) consumes frames in order and `finish()`es the file. Frames are
rendered strictly in order with timestamps `i / frameRate`, the surface is always
disposed, and failures are typed: `ExportAborted` (cancelled via `signal`),
`ExportUnsupported` (no WebCodecs, or the codec is unsupported at this size —
never a silent fallback), `RenderFailed` (a renderer throw, naming the frame).
`renderStill` renders one frame to PNG bytes.

### Adding a renderer

A renderer is one module implementing two interfaces — for example a future
CanvasKit (Skia WASM) renderer, which works in Node as well as every browser
and would encode via `@mediabunny/server` in a future Node host:

```ts
import type { FrameSize, RenderedFrame, Renderer, RenderSurface } from "areia/export"

export function canvaskit(): Renderer {
  return {
    id: "canvaskit",
    async open(size: FrameSize): Promise<RenderSurface> {
      // create one SkSurface at size.width x size.height
      return {
        async draw(node, sample): Promise<RenderedFrame> {
          // paint the view node, read back pixels
          const data = new Uint8Array(size.width * size.height * 4)
          return { kind: "rgba", data, width: size.width, height: size.height }
        },
        dispose(): void {
          // free the surface
        },
      }
    },
  }
```

`{ kind: "rgba" }` frames are encoded without a canvas; nothing in the export
loop, the sink, the host, the manifest or the CLI changes to adopt it.

The entry file must end in `.timeline.tsx` or `.timeline.ts` and default-export a
timeline. The manifest id is the sha256 of the exact `render.json` bytes.

## Testing with `areia/testing`

`VideoStory.make` builds a story around a timeline; `seek` moves to a frame,
`expectDerived` asserts on derived values, `Locator.text` finds rendered text,
and `VideoStory.check` runs the story headlessly:

```tsx
import { VideoStory, Locator } from "areia/testing"

const story = VideoStory.make(Release, { product: "Areia", headline: "Videos, from typed frames" })
await story.seek(0)
story.expectDerived({ opacity: 0 })
await story.seek(24)
await Locator.text("Areia").waitFor(story)
await VideoStory.check(story)
```

## Strict JSX rules

Views use strict ilha-style JSX (`areia/dom/jsx-runtime`): every element needs
a closed tag, attributes are per-tag typed with `aria-*`/`data-*` template
keys, and event props are removed — `onclick` on any tag is a type error.
`style` accepts a string or a `Record<string, string | number | null |
undefined>`; both `class` and `className` are accepted.
