/** @jsxImportSource areia/dom */
import * as stylex from "@stylexjs/stylex"
import * as Schema from "effect/Schema"
import { Audio, Marker } from "areia"
import { Timeline } from "areia/dom"
import "./outer.css"
import soundtrack from "./assets/LXNDER_-_Deep_In_Paris.mp3"
import { FPS, HEIGHT, WIDTH, bellPulse, easeInOutQuint, easeOutQuint } from "./tokens.ts"
import { Hook } from "./scenes/hook.timeline.tsx"
import { Deploy } from "./scenes/deploy.timeline.tsx"
import { Ideas } from "./scenes/ideas.timeline.tsx"
import { Included } from "./scenes/included.timeline.tsx"
import { How } from "./scenes/how.timeline.tsx"
import { Closing } from "./scenes/closing.timeline.tsx"

export const OuterLaunchMarker = Marker.TaggedEnum({})

type TransitionKind = "none" | "focusPush" | "whipX" | "whipY" | "indigoSweep" | "darkRack"

interface LayerState {
  readonly opacity: number
  readonly transform: string
  readonly filter: string
  readonly blurX: number
  readonly blurY: number
}

/**
 * Computes bespoke optical transition motion & directional blur for one scene layer.
 * Every transition is centered on an exact 120 BPM downbeat with scale >= 1.0 overscan
 * so edges stay completely clean while directional SVG feGaussianBlur streaks along the
 * axis of motion (X for horizontal whips, Y for vertical sweeps, isotropic for rack focus).
 */
function layerState(
  frame: number,
  start: number,
  duration: number,
  inKind: TransitionKind,
  inFrames: number,
  outKind: TransitionKind,
  outFrames: number,
  inFilterId: string,
  outFilterId: string,
): LayerState {
  const local = frame - start
  if (local < 0 || local >= duration) {
    return { opacity: 0, transform: "none", filter: "none", blurX: 0, blurY: 0 }
  }

  if (inKind !== "none" && inFrames > 0 && local < inFrames) {
    const t = local / inFrames
    const p = easeOutQuint(t)
    const mix = easeInOutQuint(t)
    const rem = 1 - mix
    switch (inKind) {
      case "focusPush": {
        const b = rem * 18
        const bright = 1 + rem * 0.08
        return {
          opacity: mix,
          transform: `scale(${1.08 - p * 0.08})`,
          filter: b > 0.2 ? `url(#${inFilterId}) brightness(${bright})` : "none",
          blurX: b,
          blurY: b,
        }
      }
      case "whipX": {
        const bx = rem * 28
        const by = rem * 1.5
        const tx = (1 - p) * 90
        return {
          opacity: mix,
          transform: `translateX(${tx}px) scale(${1.12 - p * 0.12})`,
          filter: bx > 0.2 ? `url(#${inFilterId})` : "none",
          blurX: bx,
          blurY: by,
        }
      }
      case "whipY": {
        const bx = rem * 1.5
        const by = rem * 26
        const ty = (1 - p) * 72
        return {
          opacity: mix,
          transform: `translateY(${ty}px) scale(${1.15 - p * 0.15})`,
          filter: by > 0.2 ? `url(#${inFilterId})` : "none",
          blurX: bx,
          blurY: by,
        }
      }
      case "indigoSweep": {
        const bx = rem * 22
        const by = rem * 4
        const tx = (1 - p) * 80
        const bright = 1 + rem * 0.2
        return {
          opacity: mix,
          transform: `translateX(${tx}px) scale(${1.11 - p * 0.11})`,
          filter: bx > 0.2 ? `url(#${inFilterId}) brightness(${bright})` : "none",
          blurX: bx,
          blurY: by,
        }
      }
      case "darkRack": {
        const b = rem * 20
        const bright = 1 + rem * 0.14
        return {
          opacity: mix,
          transform: `scale(${1.07 - p * 0.07})`,
          filter: b > 0.2 ? `url(#${inFilterId}) brightness(${bright})` : "none",
          blurX: b,
          blurY: b,
        }
      }
    }
  }

  if (outKind !== "none" && outFrames > 0 && local >= duration - outFrames) {
    const t = (local - (duration - outFrames)) / outFrames
    const q = easeInOutQuint(t)
    switch (outKind) {
      case "focusPush": {
        const b = q * 18
        const bright = 1 + q * 0.08
        return {
          opacity: 1 - q,
          transform: `scale(${1 + q * 0.1})`,
          filter: b > 0.2 ? `url(#${outFilterId}) brightness(${bright})` : "none",
          blurX: b,
          blurY: b,
        }
      }
      case "whipX": {
        const bx = q * 28
        const by = q * 1.5
        const tx = -q * 90
        return {
          opacity: 1 - q,
          transform: `translateX(${tx}px) scale(${1 + q * 0.12})`,
          filter: bx > 0.2 ? `url(#${outFilterId})` : "none",
          blurX: bx,
          blurY: by,
        }
      }
      case "whipY": {
        const bx = q * 1.5
        const by = q * 26
        const ty = -q * 72
        return {
          opacity: 1 - q,
          transform: `translateY(${ty}px) scale(${1 + q * 0.15})`,
          filter: by > 0.2 ? `url(#${outFilterId})` : "none",
          blurX: bx,
          blurY: by,
        }
      }
      case "indigoSweep": {
        const bx = q * 22
        const by = q * 4
        const tx = -q * 80
        return {
          opacity: 1 - q,
          transform: `translateX(${tx}px) scale(${1 + q * 0.11})`,
          filter: bx > 0.2 ? `url(#${outFilterId})` : "none",
          blurX: bx,
          blurY: by,
        }
      }
      case "darkRack": {
        const b = q * 22
        const bright = 1 - q * 0.42
        return {
          opacity: 1 - q,
          transform: `scale(${1 + q * 0.06})`,
          filter: b > 0.2 ? `url(#${outFilterId}) brightness(${bright})` : "none",
          blurX: b,
          blurY: b,
        }
      }
    }
  }

  return { opacity: 1, transform: "none", filter: "none", blurX: 0, blurY: 0 }
}

const styles = stylex.create({
  stage: {
    position: "absolute",
    inset: 0,
    backgroundColor: "#141310",
    overflow: "hidden",
  },
  svgDefs: {
    position: "absolute",
    width: 0,
    height: 0,
    pointerEvents: "none",
  },
  layer: (opacity: number, transform: string, filter: string) => ({
    position: "absolute",
    inset: 0,
    opacity,
    transform,
    filter,
  }),
  indigoLightSweep: {
    position: "absolute",
    top: -120,
    bottom: -120,
    width: 960,
    backgroundImage:
      "linear-gradient(90deg, rgba(61, 46, 242, 0) 0%, rgba(92, 79, 255, 0.48) 42%, rgba(157, 150, 255, 0.56) 55%, rgba(61, 46, 242, 0) 100%)",
    filter: "blur(36px)",
    pointerEvents: "none",
  },
  darkBloomVeil: {
    position: "absolute",
    inset: 0,
    backgroundImage:
      "radial-gradient(ellipse 90% 80% at 62% 48%, rgba(70, 52, 255, 0.34) 0%, rgba(30, 20, 136, 0.16) 48%, rgba(20, 19, 16, 0) 80%)",
    pointerEvents: "none",
  },
  overlayMove: (opacity: number, transform: string) => ({ opacity, transform }),
  overlayFade: (opacity: number) => ({ opacity }),
})

/**
 * Outer Launch Video (50.0s · 1,500 frames @ 30fps · 25 exact bars @ 120 BPM).
 * Five bespoke directional-blur transitions centered on exact 120 BPM downbeats:
 *   f=120  (0:04): Focus push-through (Hook -> Deploy)
 *   f=540  (0:18): Horizontal whip pan with X-axis motion blur (Deploy -> Ideas)
 *   f=840  (0:28): Vertical pedestal sweep with Y-axis motion blur (Ideas -> Included)
 *   f=1080 (0:36): Luminous indigo light-sweep + directional blur (Included -> How)
 *   f=1320 (0:44): Dark rack-focus optical dissolve + indigo bloom (How -> Closing)
 */
export const OuterLaunch = Timeline.define({
  name: "OuterLaunch",
  resolution: { width: WIDTH, height: HEIGHT },
  frameRate: FPS,
  duration: 1500,
  params: Schema.Struct({
    brand: Schema.String,
    url: Schema.String,
    mcpUrl: Schema.String,
    headlineLine1: Schema.String,
    headlineLine2: Schema.String,
    subline: Schema.String,
    closingLine1: Schema.String,
    closingLine2: Schema.String,
  }),
  state: Schema.Struct({}),
  markers: OuterLaunchMarker,
}).make({
  init: () => ({}),
  audio: () => [
    Audio.track({
      src: soundtrack,
      offset: 19.0,
      volume: 0.5,
      fadeIn: 10,
      fadeOut: 90,
    }),
  ],
  derive: ({ frame }) => {
    const hook = layerState(frame, 0, 128, "none", 0, "focusPush", 16, "outer-in", "outer-out")
    const deploy = layerState(frame, 112, 436, "focusPush", 16, "whipX", 16, "outer-in", "outer-out")
    const ideas = layerState(frame, 532, 316, "whipX", 16, "whipY", 16, "outer-in", "outer-out")
    const included = layerState(frame, 832, 256, "whipY", 16, "indigoSweep", 16, "outer-in", "outer-out")
    const how = layerState(frame, 1072, 257, "indigoSweep", 16, "darkRack", 18, "outer-in", "outer-out")
    const closing = layerState(frame, 1311, 189, "darkRack", 18, "none", 0, "outer-in", "outer-out")

    const layers = [hook, deploy, ideas, included, how, closing]
    let inBlurX = 0
    let inBlurY = 0
    let outBlurX = 0
    let outBlurY = 0
    for (const l of layers) {
      if (l.filter.includes("outer-in")) {
        inBlurX = Math.max(inBlurX, l.blurX)
        inBlurY = Math.max(inBlurY, l.blurY)
      }
      if (l.filter.includes("outer-out")) {
        outBlurX = Math.max(outBlurX, l.blurX)
        outBlurY = Math.max(outBlurY, l.blurY)
      }
    }

    // Luminous indigo light sweep across Cut 4 (frames 1072..1088)
    const sweepT = frame >= 1072 && frame <= 1088 ? (frame - 1072) / 16 : -1
    const sweepOpacity = sweepT >= 0 ? bellPulse(sweepT) * 0.9 : 0
    const sweepX = sweepT >= 0 ? -700 + easeInOutQuint(sweepT) * 2600 : -1200

    // Soft indigo rack-focus bloom across Cut 5 (frames 1311..1329)
    const bloomT = frame >= 1311 && frame <= 1329 ? (frame - 1311) / 18 : -1
    const bloomOpacity = bloomT >= 0 ? bellPulse(bloomT) * 0.85 : 0

    return {
      hook,
      deploy,
      ideas,
      included,
      how,
      closing,
      inBlur: `${inBlurX.toFixed(2)} ${inBlurY.toFixed(2)}`,
      outBlur: `${outBlurX.toFixed(2)} ${outBlurY.toFixed(2)}`,
      sweepOpacity,
      sweepTransform: `translateX(${sweepX}px)`,
      bloomOpacity,
    }
  },
  view: ({ params, derived }) => (
    <section {...stylex.attrs(styles.stage)}>
      <svg {...stylex.attrs(styles.svgDefs)} width={0} height={0}>
        <defs>
          <filter id="outer-in" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur in="SourceGraphic" stdDeviation={derived.inBlur} edgeMode="duplicate" />
          </filter>
          <filter id="outer-out" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur in="SourceGraphic" stdDeviation={derived.outBlur} edgeMode="duplicate" />
          </filter>
        </defs>
      </svg>

      {derived.hook.opacity > 0 ? (
        <div
          {...stylex.attrs(
            styles.layer(derived.hook.opacity, derived.hook.transform, derived.hook.filter),
          )}
        >
          <Hook
            start={0}
            duration={128}
            params={{
              brand: params.brand,
              url: params.url,
              headlineLine1: params.headlineLine1,
              headlineLine2: params.headlineLine2,
              subline: params.subline,
            }}
          />
        </div>
      ) : null}

      {derived.deploy.opacity > 0 ? (
        <div
          {...stylex.attrs(
            styles.layer(derived.deploy.opacity, derived.deploy.transform, derived.deploy.filter),
          )}
        >
          <Deploy start={112} duration={436} params={{ mcpUrl: params.mcpUrl }} />
        </div>
      ) : null}

      {derived.ideas.opacity > 0 ? (
        <div
          {...stylex.attrs(
            styles.layer(derived.ideas.opacity, derived.ideas.transform, derived.ideas.filter),
          )}
        >
          <Ideas start={532} duration={316} params={{}} />
        </div>
      ) : null}

      {derived.included.opacity > 0 ? (
        <div
          {...stylex.attrs(
            styles.layer(
              derived.included.opacity,
              derived.included.transform,
              derived.included.filter,
            ),
          )}
        >
          <Included start={832} duration={256} params={{}} />
        </div>
      ) : null}

      {derived.how.opacity > 0 ? (
        <div
          {...stylex.attrs(
            styles.layer(derived.how.opacity, derived.how.transform, derived.how.filter),
          )}
        >
          <How start={1072} duration={257} params={{ mcpUrl: params.mcpUrl }} />
        </div>
      ) : null}

      {derived.closing.opacity > 0 ? (
        <div
          {...stylex.attrs(
            styles.layer(
              derived.closing.opacity,
              derived.closing.transform,
              derived.closing.filter,
            ),
          )}
        >
          <Closing
            start={1311}
            duration={189}
            params={{
              url: params.url,
              mcpUrl: params.mcpUrl,
              closingLine1: params.closingLine1,
              closingLine2: params.closingLine2,
            }}
          />
        </div>
      ) : null}

      {derived.sweepOpacity > 0.01 ? (
        <div
          {...stylex.attrs(
            styles.indigoLightSweep,
            styles.overlayMove(derived.sweepOpacity, derived.sweepTransform),
          )}
        />
      ) : null}

      {derived.bloomOpacity > 0.01 ? (
        <div {...stylex.attrs(styles.darkBloomVeil, styles.overlayFade(derived.bloomOpacity))} />
      ) : null}
    </section>
  ),
})

export default OuterLaunch
