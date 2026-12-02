/** @jsxImportSource areia/dom */
import * as stylex from "@stylexjs/stylex"
import * as Schema from "effect/Schema"
import { Marker } from "areia"
import { Timeline } from "areia/dom"
import { FPS, HEIGHT, WIDTH, easeInOutQuint, easeOutBack, easeOutQuint, tween } from "../tokens.ts"

export const DeployMarker = Marker.TaggedEnum({
  StepAdvanced: { step: Schema.Number },
  LiveReached: {},
  OrderPlaced: {},
})

interface BuildStep {
  readonly title: string
  readonly activeLabel: string
  readonly log: string
  readonly time: string
  readonly frameAt: number
}

const PROMPT_TEXT =
  "Make a pre-order page for Maple Street Bakery. Saturday pickup, 9 to 12. Email me each order."

// Locked to the 120 BPM beat grid (15 frames = 1 beat, 60 frames = 1 bar).
// Local frame 240 = global frame 360 = exact 31.0s main drop in the soundtrack!
// Local frames 180–240 = the 2-second (-24 dB) held quiet breath before the reveal.
const STEPS: readonly BuildStep[] = [
  {
    title: "Read the request",
    activeLabel: "Reading the request",
    log: "pre-order page · pickup slots · order email",
    time: "0:03",
    frameAt: 68,
  },
  {
    title: "Created the app",
    activeLabel: "Creating the app",
    log: "maple-street-bakery · 14 files",
    time: "0:12",
    frameAt: 98,
  },
  {
    title: "Added a database and sign-in",
    activeLabel: "Adding a database and sign-in",
    log: "tables: loaves, slots, orders",
    time: "0:27",
    frameAt: 128,
  },
  {
    title: "Checked the build",
    activeLabel: "Checking the build",
    log: "check passed · screenshot looks right",
    time: "0:45",
    frameAt: 158,
  },
  {
    title: "Deployed",
    activeLabel: "Deploying to outer.now",
    log: "maple-street-bakery.outer.now · 200",
    time: "0:58",
    frameAt: 188,
  },
]

const LOAVES = [
  { name: "Country sourdough", price: "$9", available: true },
  { name: "Seeded rye", price: "$10", available: true },
  { name: "Morning buns, 4", price: "$12", available: false },
] as const

const styles = stylex.create({
  stage: {
    position: "absolute",
    inset: 0,
    backgroundColor: "#f2efe8",
    color: "#141310",
    fontFamily: '"Outer Sans", ui-sans-serif, system-ui, sans-serif',
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 48,
    paddingBottom: 48,
    paddingLeft: 140,
    paddingRight: 140,
    overflow: "hidden",
  },
  panel: {
    width: "100%",
    height: "100%",
    backgroundColor: "#17161a",
    color: "#ece9e2",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#2b2930",
    borderRadius: 28,
    boxShadow: "0 48px 96px -40px rgba(20, 19, 16, 0.54)",
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
  },
  panelBar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    height: 70,
    paddingLeft: 38,
    paddingRight: 38,
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "#2b2930",
    fontFamily: '"Outer Mono", ui-monospace, Menlo, monospace',
    fontSize: 25,
    color: "#9a968f",
    flexShrink: 0,
  },
  panelBarLeft: {
    display: "inline-flex",
    alignItems: "center",
    gap: 16,
  },
  mcpBadge: {
    paddingTop: 4,
    paddingBottom: 4,
    paddingLeft: 12,
    paddingRight: 12,
    borderRadius: 8,
    backgroundColor: "#232228",
    color: "#b7b2ff",
    fontSize: 22,
  },
  panelStatus: {
    display: "inline-flex",
    alignItems: "center",
    gap: 12,
    fontWeight: 500,
  },
  panelDot: {
    width: 13,
    height: 13,
    borderRadius: 999,
  },
  panelAsk: {
    marginTop: 24,
    marginBottom: 14,
    marginLeft: 38,
    marginRight: 38,
    paddingTop: 20,
    paddingBottom: 20,
    paddingLeft: 28,
    paddingRight: 28,
    borderRadius: 18,
    backgroundColor: "#232228",
    fontSize: 32,
    lineHeight: 1.38,
    color: "#f4f1ea",
    minHeight: 128,
    flexShrink: 0,
  },
  caret: {
    display: "inline-block",
    width: 4,
    height: 32,
    marginLeft: 5,
    verticalAlign: "middle",
    backgroundColor: "#8b83ff",
  },
  stepsRegion: {
    position: "relative",
    overflow: "hidden",
    marginLeft: 38,
    marginRight: 38,
    flexShrink: 0,
  },
  stepsList: {
    margin: 0,
    paddingTop: 6,
    paddingBottom: 14,
    paddingLeft: 0,
    paddingRight: 0,
    listStyleType: "none",
  },
  stepRow: {
    display: "grid",
    gridTemplateColumns: "36px 1fr auto",
    alignItems: "center",
    columnGap: 20,
    height: 58,
    fontSize: 30,
  },
  stepMark: {
    width: 32,
    height: 32,
    borderRadius: 999,
    borderWidth: 2.5,
    borderStyle: "solid",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  },
  stepTime: {
    fontFamily: '"Outer Mono", ui-monospace, Menlo, monospace',
    fontSize: 24,
    color: "#8e8a84",
    fontVariantNumeric: "tabular-nums",
  },
  summaryStrip: {
    position: "absolute",
    inset: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 22,
    paddingRight: 22,
    borderRadius: 14,
    backgroundColor: "#14221a",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#244734",
    fontSize: 26,
    color: "#a8e6c5",
  },
  summaryLeft: {
    display: "inline-flex",
    alignItems: "center",
    gap: 14,
    fontWeight: 500,
  },
  summaryTime: {
    fontFamily: '"Outer Mono", ui-monospace, Menlo, monospace',
    fontSize: 22,
    color: "#7fd9a8",
  },
  resultPane: {
    flexGrow: 1,
    marginTop: 14,
    marginBottom: 28,
    marginLeft: 38,
    marginRight: 38,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#2b2930",
    borderRadius: 20,
    backgroundColor: "#0f0e12",
    overflow: "hidden",
    position: "relative",
  },
  logList: {
    margin: 0,
    paddingTop: 28,
    paddingBottom: 28,
    paddingLeft: 32,
    paddingRight: 32,
    listStyleType: "none",
    fontFamily: '"Outer Mono", ui-monospace, Menlo, monospace',
    fontSize: 26,
    lineHeight: 1.95,
    color: "#a7a39b",
  },
  logLine: {
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  logTime: {
    color: "#6e6a63",
    marginRight: 16,
  },
  logNow: {
    color: "#f4f1ea",
  },
  logReady: {
    color: "#7fd9a8",
  },
  appWrap: {
    height: "100%",
    backgroundColor: "#fbfaf7",
    color: "#141310",
    display: "flex",
    flexDirection: "column",
  },
  appBar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 16,
    paddingBottom: 16,
    paddingLeft: 28,
    paddingRight: 28,
    backgroundColor: "#eeece7",
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "#e0ddd6",
    fontFamily: '"Outer Mono", ui-monospace, Menlo, monospace',
    fontSize: 25,
    color: "#4d4a44",
  },
  appBarLeft: {
    display: "inline-flex",
    alignItems: "center",
    gap: 14,
    fontWeight: 500,
    color: "#141310",
  },
  bakeryBody: {
    paddingTop: 26,
    paddingBottom: 24,
    paddingLeft: 36,
    paddingRight: 36,
    flexGrow: 1,
    display: "flex",
    flexDirection: "column",
  },
  bakeryHead: {
    display: "flex",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  bakeryName: {
    margin: 0,
    fontSize: 44,
    fontWeight: 600,
    letterSpacing: "-0.025em",
    color: "#141310",
  },
  bakerySub: {
    margin: 0,
    fontSize: 28,
    color: "#5d5a53",
  },
  bakeryList: {
    margin: 0,
    padding: 0,
    listStyleType: "none",
  },
  bakeryRow: {
    display: "grid",
    gridTemplateColumns: "1fr auto 220px",
    alignItems: "center",
    columnGap: 28,
    paddingTop: 18,
    paddingBottom: 18,
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: "#e7e4de",
    fontSize: 34,
  },
  bakeryPrice: {
    color: "#6b675f",
    fontVariantNumeric: "tabular-nums",
  },
  bakeryBtn: {
    justifySelf: "end",
    paddingTop: 8,
    paddingBottom: 8,
    paddingLeft: 28,
    paddingRight: 28,
    borderRadius: 999,
    fontSize: 26,
    fontWeight: 600,
    textAlign: "center",
  },
  bakerySold: {
    justifySelf: "end",
    fontSize: 28,
    color: "#9a958d",
  },
  orderToast: {
    marginTop: "auto",
    display: "flex",
    alignItems: "center",
    gap: 14,
    paddingTop: 14,
    paddingBottom: 14,
    paddingLeft: 22,
    paddingRight: 22,
    borderRadius: 14,
    backgroundColor: "#e6f8ee",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#b5e6cb",
    fontFamily: '"Outer Mono", ui-monospace, Menlo, monospace',
    fontSize: 24,
    fontWeight: 500,
    color: "#145935",
  },
  motion: (opacity: number, transform: string) => ({ opacity, transform }),
  rackFocus: (opacity: number, filter: string) => ({ opacity, filter }),
  fadeOnly: (opacity: number) => ({ opacity }),
  textColor: (color: string) => ({ color }),
  dotBg: (backgroundColor: string) => ({ backgroundColor }),
  boxHeight: (height: number) => ({ height }),
  markState: (
    borderColor: string,
    backgroundColor: string,
    color: string,
    boxShadow: string,
    transform: string,
  ) => ({
    borderColor,
    backgroundColor,
    color,
    boxShadow,
    transform,
  }),
  btnStyle: (backgroundColor: string, color: string, transform: string) => ({
    backgroundColor,
    color,
    transform,
  }),
})

/**
 * Shots 2–3 (0:04–0:18, 7 bars @ 120 BPM).
 * Fincher principle: locked-off static frame while the agent builds and holds a quiet
 * 2-second breath (frames 180–240 = song 29s–31s). On the exact 31.0s main drop (f=240),
 * one sealed slow push-in + subtle rack focus brings the live Maple Street Bakery app forward.
 */
export const Deploy = Timeline.define({
  name: "OuterDeploy",
  resolution: { width: WIDTH, height: HEIGHT },
  frameRate: FPS,
  duration: 436,
  params: Schema.Struct({
    mcpUrl: Schema.String,
  }),
  state: Schema.Struct({
    step: Schema.Number,
    live: Schema.Boolean,
    ordered: Schema.Boolean,
  }),
  markers: DeployMarker,
}).make({
  init: () => ({ step: 0, live: false, ordered: false }),
  markers: () => [
    Marker.at(68, DeployMarker.StepAdvanced({ step: 1 })),
    Marker.at(98, DeployMarker.StepAdvanced({ step: 2 })),
    Marker.at(128, DeployMarker.StepAdvanced({ step: 3 })),
    Marker.at(158, DeployMarker.StepAdvanced({ step: 4 })),
    Marker.at(188, DeployMarker.StepAdvanced({ step: 5 })),
    Marker.at(248, DeployMarker.LiveReached()),
    Marker.at(308, DeployMarker.OrderPlaced()),
  ],
  evolve: {
    StepAdvanced: ($, { step }) => $.evolve({ step }),
    LiveReached: ($) => $.evolve({ live: true }),
    OrderPlaced: ($) => $.evolve({ ordered: true }),
  },
  derive: ({ frame }) => {
    const promptPct = tween(frame, 14, 60, (t) => t)
    const chars = Math.round(promptPct * PROMPT_TEXT.length)
    const caretVisible = frame >= 14 && frame < 68 && Math.floor(frame / 7) % 2 === 0

    // Exact 31.0s main drop reveal (local frame 248 = global frame 360):
    // Steps smoothly tuck into the summary strip while a single sealed slow push-in
    // settles from 1.0 -> 1.028 and racks focus subtly onto the live app.
    const liveFocus = tween(frame, 248, 274, easeInOutQuint)
    const pushIn = tween(frame, 248, 398, easeOutQuint)
    const panelScale = 1 + pushIn * 0.028
    const panelShiftY = -pushIn * 10
    const stepsHeight = 310 - liveFocus * 244
    const appIn = tween(frame, 252, 276, easeOutQuint)

    // Subtle rack-focus softening on the prompt chrome once the live app takes the stage
    const chromeBlur = liveFocus * 1.4
    const chromeOpacity = 1 - liveFocus * 0.32

    const toastSpring = tween(frame, 308, 330, (t) => easeOutBack(t, 1.0))
    const toastAlpha = tween(frame, 308, 324, easeOutQuint)
    const btnPop = tween(frame, 308, 326, (t) => easeOutBack(t, 1.4))

    const stepScales = STEPS.map((s) =>
      frame >= s.frameAt
        ? 0.8 + 0.2 * tween(frame, s.frameAt, s.frameAt + 12, (t) => easeOutBack(t, 1.5))
        : 1,
    )

    return {
      panelTransform: `translateY(${panelShiftY}px) scale(${panelScale})`,
      chromeOpacity,
      chromeFilter: chromeBlur > 0.1 ? `blur(${chromeBlur}px)` : "none",
      promptShown: PROMPT_TEXT.slice(0, chars),
      caretVisible,
      stepsHeight,
      stepsListOpacity: 1 - tween(frame, 248, 262, easeOutQuint),
      summaryOpacity: tween(frame, 260, 276, easeOutQuint),
      appOpacity: appIn,
      appY: (1 - appIn) * 20,
      toastOpacity: toastAlpha,
      toastY: (1 - toastSpring) * 14,
      orderBtnScale: frame >= 308 ? 0.92 + 0.08 * btnPop : 1,
      stepScales,
      holdingBeforeDrop: frame >= 188 && frame < 248,
    }
  },
  view: ({ params, state, derived }) => {
    const activeIndex = Math.min(state.step, STEPS.length - 1)
    const doneSteps = STEPS.slice(0, state.step)

    return (
      <section {...stylex.attrs(styles.stage)}>
        <div {...stylex.attrs(styles.panel, styles.motion(1, derived.panelTransform))}>
          <div {...stylex.attrs(styles.panelBar)}>
            <span {...stylex.attrs(styles.panelBarLeft)}>
              <span>Agent session</span>
              <span {...stylex.attrs(styles.mcpBadge)}>{params.mcpUrl.replace("https://", "")}</span>
            </span>
            <span
              {...stylex.attrs(
                styles.panelStatus,
                styles.textColor(state.live ? "#7fd9a8" : "#c9c5bc"),
              )}
            >
              <span
                {...stylex.attrs(
                  styles.panelDot,
                  styles.dotBg(state.live ? "#2fa36b" : "#8b83ff"),
                )}
              />
              {state.live ? "Live" : derived.holdingBeforeDrop ? "Ready" : "Building"}
            </span>
          </div>

          <p
            {...stylex.attrs(
              styles.panelAsk,
              styles.rackFocus(derived.chromeOpacity, derived.chromeFilter),
            )}
          >
            {derived.promptShown}
            {derived.caretVisible ? <span {...stylex.attrs(styles.caret)} /> : null}
          </p>

          <div {...stylex.attrs(styles.stepsRegion, styles.boxHeight(derived.stepsHeight))}>
            {derived.stepsListOpacity > 0.01 ? (
              <ol {...stylex.attrs(styles.stepsList, styles.fadeOnly(derived.stepsListOpacity))}>
                {STEPS.map((s, i) => {
                  const isDone = i < state.step
                  const isActive = !state.live && i === state.step
                  const rowColor = isDone ? "#d4d0c7" : isActive ? "#ffffff" : "#6e6a63"
                  const scale = derived.stepScales[i]!
                  const markStyle = isDone
                    ? styles.markState("#2fa36b", "#2fa36b", "#0e1a13", "none", `scale(${scale})`)
                    : isActive
                      ? styles.markState(
                          "#8b83ff",
                          "#8b83ff",
                          "#17161a",
                          "inset 0 0 0 5px #17161a",
                          "scale(1)",
                        )
                      : styles.markState("#4a4752", "transparent", "transparent", "none", "scale(1)")
                  return (
                    <li key={s.title} {...stylex.attrs(styles.stepRow, styles.textColor(rowColor))}>
                      <span {...stylex.attrs(styles.stepMark, markStyle)}>
                        {isDone ? (
                          <svg
                            width={18}
                            height={18}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="3"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                          >
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        ) : null}
                      </span>
                      <span>{s.title}</span>
                      <span {...stylex.attrs(styles.stepTime)}>
                        {isDone || isActive ? s.time : ""}
                      </span>
                    </li>
                  )
                })}
              </ol>
            ) : null}

            {derived.summaryOpacity > 0.01 ? (
              <div {...stylex.attrs(styles.summaryStrip, styles.fadeOnly(derived.summaryOpacity))}>
                <span {...stylex.attrs(styles.summaryLeft)}>
                  <span>✓</span>
                  <span>Built, checked and deployed · Database, sign-in &amp; email ready</span>
                </span>
                <span {...stylex.attrs(styles.summaryTime)}>0:58</span>
              </div>
            ) : null}
          </div>

          <div {...stylex.attrs(styles.resultPane)}>
            {state.live ? (
              <div
                {...stylex.attrs(
                  styles.appWrap,
                  styles.motion(derived.appOpacity, `translateY(${derived.appY}px)`),
                )}
              >
                <div {...stylex.attrs(styles.appBar)}>
                  <span {...stylex.attrs(styles.appBarLeft)}>
                    <span {...stylex.attrs(styles.panelDot, styles.dotBg("#2fa36b"))} />
                    <span>maple-street-bakery.outer.now</span>
                  </span>
                  <span>HTTPS · Live</span>
                </div>
                <div {...stylex.attrs(styles.bakeryBody)}>
                  <div {...stylex.attrs(styles.bakeryHead)}>
                    <p {...stylex.attrs(styles.bakeryName)}>Maple Street Bakery</p>
                    <p {...stylex.attrs(styles.bakerySub)}>
                      Saturday pickup, 9 to 12 · {state.ordered ? "18 orders" : "17 orders"}
                    </p>
                  </div>
                  <ul {...stylex.attrs(styles.bakeryList)}>
                    {LOAVES.map((loaf, idx) => {
                      const isOrderedRow = state.ordered && idx === 0
                      return (
                        <li key={loaf.name} {...stylex.attrs(styles.bakeryRow)}>
                          <span>{loaf.name}</span>
                          <span {...stylex.attrs(styles.bakeryPrice)}>{loaf.price}</span>
                          {loaf.available ? (
                            <span
                              {...stylex.attrs(
                                styles.bakeryBtn,
                                isOrderedRow
                                  ? styles.btnStyle(
                                      "#3d2ef2",
                                      "#ffffff",
                                      `scale(${derived.orderBtnScale})`,
                                    )
                                  : styles.btnStyle("#141310", "#f2efe8", "scale(1)"),
                              )}
                            >
                              {isOrderedRow ? "Ordered ✓" : "Order"}
                            </span>
                          ) : (
                            <span {...stylex.attrs(styles.bakerySold)}>Sold out</span>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                  {state.ordered ? (
                    <div
                      {...stylex.attrs(
                        styles.orderToast,
                        styles.motion(derived.toastOpacity, `translateY(${derived.toastY}px)`),
                      )}
                    >
                      <span>✓</span>
                      <span>Order saved to database · Confirmation emailed</span>
                    </div>
                  ) : null}
                </div>
              </div>
            ) : (
              <ul {...stylex.attrs(styles.logList)}>
                {doneSteps.slice(-4).map((s) => (
                  <li key={s.log} {...stylex.attrs(styles.logLine)}>
                    <span {...stylex.attrs(styles.logTime)}>{s.time}</span>
                    <span>{s.log}</span>
                  </li>
                ))}
                {derived.holdingBeforeDrop ? (
                  <li {...stylex.attrs(styles.logLine, styles.logReady)}>
                    Ready · Opening live app…
                  </li>
                ) : (
                  <li {...stylex.attrs(styles.logLine, styles.logNow)}>
                    {STEPS[activeIndex]!.activeLabel}…
                  </li>
                )}
              </ul>
            )}
          </div>
        </div>
      </section>
    )
  },
})

export default Deploy
