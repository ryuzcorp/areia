/** @jsxImportSource areia/dom */
import * as stylex from "@stylexjs/stylex"
import * as Schema from "effect/Schema"
import { Marker } from "areia"
import { Timeline } from "areia/dom"
import markSvg from "../assets/mark.svg"
import markDither from "../assets/mark-dither.png"
import { FPS, HEIGHT, WIDTH, easeOutQuint, tween } from "../tokens.ts"

export const HookMarker = Marker.TaggedEnum({})

const styles = stylex.create({
  stage: {
    position: "absolute",
    inset: 0,
    backgroundColor: "#f2efe8",
    color: "#141310",
    fontFamily: '"Outer Sans", ui-sans-serif, system-ui, sans-serif',
    overflow: "hidden",
  },
  thesisWrap: {
    position: "absolute",
    inset: 0,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    paddingLeft: 132,
    paddingRight: 132,
  },
  brandRow: {
    display: "flex",
    alignItems: "center",
    gap: 18,
    marginBottom: 46,
  },
  brandMark: {
    width: 62,
    height: 62,
    display: "block",
  },
  brandName: {
    fontSize: 52,
    fontWeight: 600,
    letterSpacing: "-0.028em",
    color: "#141310",
  },
  heroTitle: {
    margin: 0,
    fontSize: 136,
    fontWeight: 600,
    lineHeight: 1.03,
    letterSpacing: "-0.04em",
    color: "#141310",
  },
  heroLine: {
    display: "block",
    whiteSpace: "nowrap",
  },
  heroAccent: {
    display: "block",
    whiteSpace: "nowrap",
    color: "#3d2ef2",
  },
  subline: {
    marginTop: 42,
    marginBottom: 0,
    fontSize: 44,
    fontWeight: 400,
    lineHeight: 1.32,
    letterSpacing: "-0.018em",
    color: "#5d5a53",
    maxWidth: 1020,
  },
  ditherMark: {
    position: "absolute",
    right: 92,
    top: 306,
    width: 400,
    height: 444,
    imageRendering: "pixelated",
    pointerEvents: "none",
  },
  urlTag: {
    position: "absolute",
    left: 132,
    bottom: 66,
    fontFamily: '"Outer Mono", ui-monospace, Menlo, monospace',
    fontSize: 30,
    fontWeight: 500,
    color: "#5d5a53",
  },
  bottomRule: {
    position: "absolute",
    left: 0,
    bottom: 0,
    height: 14,
    width: "100%",
    backgroundColor: "#3d2ef2",
  },
  parallax: (transform: string) => ({ transform }),
  fade: (opacity: number, transform: string) => ({ opacity, transform }),
})

/**
 * Shot 1 (0:00–0:04, 2 bars @ 120 BPM).
 * Frame 0 is a finished cover poster (thumbnail-ready for X.com): locked-off static
 * typography with one subtle, sealed depth drift between foreground copy and background
 * dithered mark. Zero artificial 3D skew.
 */
export const Hook = Timeline.define({
  name: "OuterHook",
  resolution: { width: WIDTH, height: HEIGHT },
  frameRate: FPS,
  duration: 128,
  params: Schema.Struct({
    brand: Schema.String,
    url: Schema.String,
    headlineLine1: Schema.String,
    headlineLine2: Schema.String,
    subline: Schema.String,
  }),
  state: Schema.Struct({}),
  markers: HookMarker,
}).make({
  init: () => ({}),
  derive: ({ frame }) => {
    // One sealed, almost imperceptible slow push-in (1.000 -> 1.022) with true 2-plane parallax:
    // background dithered mark shifts subtly slower than the foreground headline.
    const p = tween(frame, 0, 120, easeOutQuint)
    const fgScale = 1 + p * 0.022
    const bgScale = 1 + p * 0.008
    const bgShiftX = p * 14
    const subReveal = 0.85 + tween(frame, 0, 18, easeOutQuint) * 0.15
    return {
      fgTransform: `scale(${fgScale})`,
      bgTransform: `translateX(${bgShiftX}px) scale(${bgScale})`,
      subOpacity: subReveal,
      subY: (1 - subReveal) * 8,
    }
  },
  view: ({ params, derived }) => (
    <section {...stylex.attrs(styles.stage)}>
      <img
        {...stylex.attrs(styles.ditherMark, styles.parallax(derived.bgTransform))}
        src={markDither}
        alt=""
        width={400}
        height={444}
      />

      <div {...stylex.attrs(styles.thesisWrap, styles.parallax(derived.fgTransform))}>
        <div {...stylex.attrs(styles.brandRow)}>
          <img {...stylex.attrs(styles.brandMark)} src={markSvg} alt="" width={62} height={62} />
          <span {...stylex.attrs(styles.brandName)}>{params.brand}</span>
        </div>

        <h1 {...stylex.attrs(styles.heroTitle)}>
          <span {...stylex.attrs(styles.heroLine)}>{params.headlineLine1}</span>
          <span {...stylex.attrs(styles.heroAccent)}>{params.headlineLine2}</span>
        </h1>

        <p
          {...stylex.attrs(
            styles.subline,
            styles.fade(derived.subOpacity, `translateY(${derived.subY}px)`),
          )}
        >
          {params.subline}
        </p>
      </div>

      <div {...stylex.attrs(styles.urlTag)}>{params.url}</div>
      <div {...stylex.attrs(styles.bottomRule)} />
    </section>
  ),
})

export default Hook
