/** @jsxImportSource areia/dom */
import * as stylex from "@stylexjs/stylex"
import * as Schema from "effect/Schema"
import { Generator, Marker } from "areia"
import { Timeline } from "areia/dom"
import markSvg from "../assets/mark.svg"
import markDither from "../assets/mark-dither.png"
import { FPS, HEIGHT, WIDTH, easeOutBack, easeOutQuint, tween } from "../tokens.ts"

export const ClosingMarker = Marker.TaggedEnum({})

const Pixel = Schema.Struct({
  x: Schema.Number,
  y: Schema.Number,
  vy: Schema.Number,
  size: Schema.Number,
  alpha: Schema.Number,
  sky: Schema.Boolean,
})
const Pixels = Schema.Array(Pixel)

const PIXEL_COUNT = 28

const FACTS = [
  "Open beta · Free to start",
  "Your code is yours to export",
  "Unlisted until you share",
] as const

const styles = stylex.create({
  stage: {
    position: "absolute",
    inset: 0,
    backgroundColor: "#141310",
    color: "#f2efe8",
    fontFamily: '"Outer Sans", ui-sans-serif, system-ui, sans-serif',
    overflow: "hidden",
  },
  ambientGlow: {
    position: "absolute",
    inset: 0,
    backgroundImage:
      "radial-gradient(circle 680px at 88% 46%, rgba(61, 46, 242, 0.16) 0%, rgba(20, 19, 16, 0) 72%)",
    pointerEvents: "none",
  },
  field: {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    pointerEvents: "none",
  },
  ditherMark: {
    position: "absolute",
    right: -64,
    top: 196,
    width: 500,
    height: 555,
    imageRendering: "pixelated",
    pointerEvents: "none",
  },
  bottomScrim: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 360,
    backgroundImage:
      "linear-gradient(to top, rgba(20, 19, 16, 0.98) 0%, rgba(20, 19, 16, 0.9) 46%, rgba(20, 19, 16, 0.38) 78%, rgba(20, 19, 16, 0) 100%)",
    pointerEvents: "none",
  },
  content: {
    position: "relative",
    height: "100%",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    paddingTop: 146,
    paddingBottom: 82,
    paddingLeft: 124,
    paddingRight: 124,
  },
  mainBlock: {
    display: "flex",
    flexDirection: "column",
    gap: 58,
  },
  maskLine: {
    overflow: "hidden",
    paddingBottom: 10,
    marginBottom: -10,
  },
  title: {
    margin: 0,
    fontSize: 112,
    fontWeight: 600,
    lineHeight: 1.04,
    letterSpacing: "-0.038em",
    color: "#f2efe8",
  },
  line1: {
    display: "block",
    whiteSpace: "nowrap",
  },
  line2: {
    display: "block",
    whiteSpace: "nowrap",
    color: "#9d96ff",
  },
  ctaRow: {
    display: "flex",
    alignItems: "center",
    gap: 36,
  },
  brandLockup: {
    display: "inline-flex",
    alignItems: "center",
    gap: 20,
  },
  brandMark: {
    width: 66,
    height: 66,
    display: "block",
  },
  brandUrl: {
    fontSize: 62,
    fontWeight: 600,
    letterSpacing: "-0.03em",
    color: "#f2efe8",
  },
  mcpPill: {
    display: "inline-flex",
    alignItems: "center",
    paddingTop: 20,
    paddingBottom: 20,
    paddingLeft: 32,
    paddingRight: 32,
    borderRadius: 16,
    backgroundColor: "#3d2ef2",
    color: "#ffffff",
    fontFamily: '"Outer Mono", ui-monospace, Menlo, monospace',
    fontSize: 32,
    fontWeight: 500,
  },
  facts: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    columnGap: 44,
    margin: 0,
    paddingTop: 32,
    paddingLeft: 0,
    paddingRight: 0,
    paddingBottom: 0,
    listStyleType: "none",
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: "rgba(242, 239, 232, 0.22)",
    fontSize: 28,
    fontWeight: 500,
    lineHeight: 1.35,
    color: "#ebe7de",
  },
  motion: (opacity: number, transform: string) => ({ opacity, transform }),
})

/**
 * Shot 7 (0:44–0:50, 3 bars @ 120 BPM on the musical breakdown).
 * Motivated single-source indigo glow behind the dithered mark, soft bottom gradient scrim
 * for footer contrast, and a calm sealed pull-back that settles completely still for the
 * final 2.5 seconds as the soundtrack fades to silence.
 */
export const Closing = Timeline.define({
  name: "OuterClosing",
  resolution: { width: WIDTH, height: HEIGHT },
  frameRate: FPS,
  duration: 189,
  params: Schema.Struct({
    url: Schema.String,
    mcpUrl: Schema.String,
    closingLine1: Schema.String,
    closingLine2: Schema.String,
  }),
  state: Schema.Struct({}),
  markers: ClosingMarker,
}).make({
  init: () => ({}),
  derive: ({ frame }) => {
    const l1 = tween(frame, 10, 30, easeOutQuint)
    const l2 = tween(frame, 21, 42, easeOutQuint)
    const ditherAlpha = tween(frame, 8, 44, easeOutQuint) * 0.56
    // One sealed, flat parallax settle (finishes cleanly by f=114 so the final 2.5s hold dead still)
    const settle = tween(frame, 8, 114, easeOutQuint)
    const ditherShiftX = (1 - settle) * 28
    const ditherScale = 1.03 - settle * 0.03
    const ctaSpring = tween(frame, 42, 66, (t) => easeOutBack(t, 0.8))
    const ctaAlpha = tween(frame, 42, 60, easeOutQuint)
    const factsIn = tween(frame, 60, 84, easeOutQuint)

    return {
      l1Opacity: l1,
      l1Y: (1 - l1) * 116,
      l2Opacity: l2,
      l2Y: (1 - l2) * 116,
      ditherOpacity: ditherAlpha,
      ditherTransform: `translateX(${ditherShiftX}px) scale(${ditherScale})`,
      ctaOpacity: ctaAlpha,
      ctaY: (1 - ctaSpring) * 24,
      ctaScale: 0.96 + ctaSpring * 0.04,
      factsOpacity: factsIn,
      factsY: (1 - factsIn) * 16,
    }
  },
  generators: {
    pixels: Generator.make({
      state: Pixels,
      seed: "outer-dither-pixels",
      init: () =>
        Array.from({ length: PIXEL_COUNT }, (_, i) => ({
          x: 1220 + ((i * 157 + 43) % 660),
          y: (i * 211 + 89) % 1080,
          vy: -0.45 - ((i * 29) % 4) * 0.2,
          size: i % 3 === 0 ? 6 : 4,
          alpha: 0.14 + ((i * 37) % 32) / 100,
          sky: i % 2 === 0,
        })),
      step: (state, { rng }) =>
        state.map((p) => {
          const y = p.y + p.vy
          if (y < -12) {
            return {
              x: 1220 + rng.range(0, 660),
              y: 1092,
              vy: -rng.range(0.4, 1.1),
              size: rng.int(0, 2) === 0 ? 6 : 4,
              alpha: rng.range(0.14, 0.44),
              sky: rng.int(0, 2) === 0,
            }
          }
          return {
            x: p.x,
            y,
            vy: p.vy,
            size: p.size,
            alpha: p.alpha,
            sky: p.sky,
          }
        }),
      checkpointEvery: 30,
    }),
  },
  view: ({ params, derived, generators }) => (
    <section {...stylex.attrs(styles.stage)}>
      <div {...stylex.attrs(styles.ambientGlow)} />

      <svg {...stylex.attrs(styles.field)} viewBox="0 0 1920 1080">
        {generators.pixels.map((p, i) => (
          <rect
            key={i}
            x={Math.round(p.x / 6) * 6}
            y={Math.round(p.y / 6) * 6}
            width={p.size}
            height={p.size}
            fill={p.sky ? "#34A5FF" : "#4634FF"}
            opacity={p.alpha * Math.min(1, derived.ditherOpacity * 1.8)}
          />
        ))}
      </svg>

      <img
        {...stylex.attrs(
          styles.ditherMark,
          styles.motion(derived.ditherOpacity, derived.ditherTransform),
        )}
        src={markDither}
        alt=""
        width={500}
        height={555}
      />

      <div {...stylex.attrs(styles.bottomScrim)} />

      <div {...stylex.attrs(styles.content)}>
        <div {...stylex.attrs(styles.mainBlock)}>
          <h2 {...stylex.attrs(styles.title)}>
            <div {...stylex.attrs(styles.maskLine)}>
              <span
                {...stylex.attrs(
                  styles.line1,
                  styles.motion(derived.l1Opacity, `translateY(${derived.l1Y}px)`),
                )}
              >
                {params.closingLine1}
              </span>
            </div>
            <div {...stylex.attrs(styles.maskLine)}>
              <span
                {...stylex.attrs(
                  styles.line2,
                  styles.motion(derived.l2Opacity, `translateY(${derived.l2Y}px)`),
                )}
              >
                {params.closingLine2}
              </span>
            </div>
          </h2>

          <div
            {...stylex.attrs(
              styles.ctaRow,
              styles.motion(
                derived.ctaOpacity,
                `translateY(${derived.ctaY}px) scale(${derived.ctaScale})`,
              ),
            )}
          >
            <div {...stylex.attrs(styles.brandLockup)}>
              <img {...stylex.attrs(styles.brandMark)} src={markSvg} alt="" width={66} height={66} />
              <span {...stylex.attrs(styles.brandUrl)}>{params.url}</span>
            </div>
            <span {...stylex.attrs(styles.mcpPill)}>{params.mcpUrl.replace("https://", "")}</span>
          </div>
        </div>

        <ul
          {...stylex.attrs(
            styles.facts,
            styles.motion(derived.factsOpacity, `translateY(${derived.factsY}px)`),
          )}
        >
          {FACTS.map((fact) => (
            <li key={fact}>{fact}</li>
          ))}
        </ul>
      </div>
    </section>
  ),
})

export default Closing
