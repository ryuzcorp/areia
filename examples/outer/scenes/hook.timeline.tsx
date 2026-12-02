/** @jsxImportSource areia/dom */
import * as stylex from "@stylexjs/stylex"
import * as Schema from "effect/Schema"
import { Marker } from "areia"
import { Timeline } from "areia/dom"
import markSvg from "../assets/mark.svg"
import markDither from "../assets/mark-dither.png"
import { FPS, HEIGHT, WIDTH, easeInOutQuint, easeOutBack, easeOutQuint, tween } from "../tokens.ts"

export const HookMarker = Marker.TaggedEnum({
  ThesisEntered: {},
})

const styles = stylex.create({
  stage: {
    position: "absolute",
    inset: 0,
    backgroundColor: "#f2efe8",
    color: "#141310",
    fontFamily: '"Outer Sans", ui-sans-serif, system-ui, sans-serif',
    overflow: "hidden",
  },
  questionWrap: {
    position: "absolute",
    inset: 0,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    paddingLeft: 100,
    paddingRight: 100,
    textAlign: "center",
  },
  maskLine: {
    overflow: "hidden",
    paddingBottom: 10,
    marginBottom: -10,
  },
  questionPrimary: {
    margin: 0,
    fontSize: 102,
    fontWeight: 600,
    lineHeight: 1.06,
    letterSpacing: "-0.038em",
    color: "#141310",
  },
  questionSecondary: {
    margin: 0,
    fontSize: 102,
    fontWeight: 600,
    lineHeight: 1.06,
    letterSpacing: "-0.038em",
    color: "#5d5a53",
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
    backgroundColor: "#3d2ef2",
  },
  motion: (opacity: number, transform: string) => ({ opacity, transform }),
  fadeOnly: (opacity: number) => ({ opacity }),
  barWidth: (width: string) => ({ width }),
})

export const Hook = Timeline.define({
  name: "OuterHook",
  resolution: { width: WIDTH, height: HEIGHT },
  frameRate: FPS,
  duration: 180,
  params: Schema.Struct({
    brand: Schema.String,
    url: Schema.String,
    headlineLine1: Schema.String,
    headlineLine2: Schema.String,
    subline: Schema.String,
  }),
  state: Schema.Struct({ thesis: Schema.Boolean }),
  markers: HookMarker,
}).make({
  init: () => ({ thesis: false }),
  markers: () => [Marker.at(74, HookMarker.ThesisEntered())],
  evolve: {
    ThesisEntered: ($) => $.evolve({ thesis: true }),
  },
  derive: ({ frame }) => {
    const q1 = tween(frame, 4, 24, easeOutQuint)
    const q2 = tween(frame, 22, 44, easeOutQuint)
    const qOut = 1 - tween(frame, 58, 72, easeInOutQuint)
    const brandIn = tween(frame, 75, 95, easeOutQuint)
    const h1In = tween(frame, 80, 104, easeOutQuint)
    const h2In = tween(frame, 90, 114, easeOutQuint)
    const subIn = tween(frame, 104, 126, easeOutQuint)
    const ditherSpring = tween(frame, 82, 114, (t) => easeOutBack(t, 0.9))
    const ditherAlpha = tween(frame, 82, 108, easeOutQuint)
    const bar = tween(frame, 82, 122, easeOutQuint)
    const sceneOut = 1 - tween(frame, 166, 180, easeInOutQuint)
    return {
      q1Opacity: q1 * qOut,
      q1Y: (1 - q1) * 112 - (1 - qOut) * 24,
      q2Opacity: q2 * qOut,
      q2Y: (1 - q2) * 112 - (1 - qOut) * 24,
      brandOpacity: brandIn * sceneOut,
      brandY: (1 - brandIn) * 26,
      h1Opacity: h1In * sceneOut,
      h1Y: (1 - h1In) * 140,
      h2Opacity: h2In * sceneOut,
      h2Y: (1 - h2In) * 140,
      subOpacity: subIn * sceneOut,
      subY: (1 - subIn) * 32,
      ditherOpacity: ditherAlpha * 0.92 * sceneOut,
      ditherScale: 0.92 + ditherSpring * 0.08,
      barWidth: bar * 100,
      barOpacity: sceneOut,
    }
  },
  view: ({ params, state, derived }) => (
    <section {...stylex.attrs(styles.stage)}>
      {!state.thesis ? (
        <div {...stylex.attrs(styles.questionWrap)}>
          <div {...stylex.attrs(styles.maskLine)}>
            <p
              {...stylex.attrs(
                styles.questionPrimary,
                styles.motion(derived.q1Opacity, `translateY(${derived.q1Y}px)`),
              )}
            >
              Your AI agent can write the app.
            </p>
          </div>
          <div {...stylex.attrs(styles.maskLine)}>
            <p
              {...stylex.attrs(
                styles.questionSecondary,
                styles.motion(derived.q2Opacity, `translateY(${derived.q2Y}px)`),
              )}
            >
              Where does it actually run?
            </p>
          </div>
        </div>
      ) : (
        <>
          <img
            {...stylex.attrs(
              styles.ditherMark,
              styles.motion(derived.ditherOpacity, `scale(${derived.ditherScale})`),
            )}
            src={markDither}
            alt=""
            width={400}
            height={444}
          />
          <div {...stylex.attrs(styles.thesisWrap)}>
            <div
              {...stylex.attrs(
                styles.brandRow,
                styles.motion(derived.brandOpacity, `translateY(${derived.brandY}px)`),
              )}
            >
              <img {...stylex.attrs(styles.brandMark)} src={markSvg} alt="" width={62} height={62} />
              <span {...stylex.attrs(styles.brandName)}>{params.brand}</span>
            </div>

            <h1 {...stylex.attrs(styles.heroTitle)}>
              <div {...stylex.attrs(styles.maskLine)}>
                <span
                  {...stylex.attrs(
                    styles.heroLine,
                    styles.motion(derived.h1Opacity, `translateY(${derived.h1Y}px)`),
                  )}
                >
                  {params.headlineLine1}
                </span>
              </div>
              <div {...stylex.attrs(styles.maskLine)}>
                <span
                  {...stylex.attrs(
                    styles.heroAccent,
                    styles.motion(derived.h2Opacity, `translateY(${derived.h2Y}px)`),
                  )}
                >
                  {params.headlineLine2}
                </span>
              </div>
            </h1>

            <p
              {...stylex.attrs(
                styles.subline,
                styles.motion(derived.subOpacity, `translateY(${derived.subY}px)`),
              )}
            >
              {params.subline}
            </p>
          </div>

          <div {...stylex.attrs(styles.urlTag, styles.fadeOnly(derived.subOpacity))}>{params.url}</div>
          <div
            {...stylex.attrs(
              styles.bottomRule,
              styles.barWidth(`${derived.barWidth}%`),
              styles.fadeOnly(derived.barOpacity),
            )}
          />
        </>
      )}
    </section>
  ),
})

export default Hook
