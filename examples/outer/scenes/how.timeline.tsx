/** @jsxImportSource areia/dom */
import * as stylex from "@stylexjs/stylex"
import * as Schema from "effect/Schema"
import { Marker } from "areia"
import { Timeline } from "areia/dom"
import { FPS, HEIGHT, WIDTH, easeOutBack, easeOutQuint, tween } from "../tokens.ts"

export const HowMarker = Marker.TaggedEnum({
  McpCopied: {},
  LinkLive: {},
})

const styles = stylex.create({
  stage: {
    position: "absolute",
    inset: 0,
    backgroundColor: "#1e1488",
    color: "#f4f2ff",
    fontFamily: '"Outer Sans", ui-sans-serif, system-ui, sans-serif',
    paddingTop: 88,
    paddingBottom: 88,
    paddingLeft: 88,
    paddingRight: 88,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    overflow: "hidden",
  },
  vignette: {
    position: "absolute",
    inset: 0,
    backgroundImage:
      "radial-gradient(ellipse 85% 85% at 50% 45%, rgba(255, 255, 255, 0.04) 0%, rgba(10, 6, 56, 0.34) 100%)",
    pointerEvents: "none",
  },
  header: {
    position: "relative",
    display: "flex",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginBottom: 52,
  },
  title: {
    margin: 0,
    fontSize: 84,
    fontWeight: 600,
    lineHeight: 1.04,
    letterSpacing: "-0.036em",
    color: "#ffffff",
  },
  headerTag: {
    fontFamily: '"Outer Mono", ui-monospace, Menlo, monospace',
    fontSize: 26,
    color: "rgba(244, 242, 255, 0.76)",
  },
  stepsGrid: {
    position: "relative",
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    columnGap: 40,
    margin: 0,
    padding: 0,
    listStyleType: "none",
  },
  stepCard: {
    paddingTop: 34,
    paddingBottom: 38,
    paddingLeft: 34,
    paddingRight: 34,
    borderRadius: 24,
    backgroundColor: "rgba(255, 255, 255, 0.06)",
    borderWidth: 1.5,
    borderStyle: "solid",
    display: "flex",
    flexDirection: "column",
    minHeight: 616,
  },
  num: {
    display: "block",
    marginBottom: 20,
    fontSize: 108,
    fontWeight: 300,
    lineHeight: 1,
    letterSpacing: "-0.035em",
    color: "rgba(255, 255, 255, 0.56)",
    fontVariantNumeric: "tabular-nums",
  },
  stepTitle: {
    margin: 0,
    fontSize: 44,
    fontWeight: 600,
    lineHeight: 1.1,
    letterSpacing: "-0.026em",
    color: "#ffffff",
  },
  stepBody: {
    marginTop: 16,
    marginBottom: 0,
    fontSize: 29,
    lineHeight: 1.36,
    color: "rgba(244, 242, 255, 0.86)",
  },
  widgetArea: {
    marginTop: "auto",
    paddingTop: 34,
  },
  mcpChip: {
    display: "flex",
    alignItems: "stretch",
    height: 74,
    borderWidth: 1.5,
    borderStyle: "solid",
    borderColor: "rgba(255, 255, 255, 0.36)",
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    overflow: "hidden",
  },
  mcpAddr: {
    display: "inline-flex",
    alignItems: "center",
    paddingLeft: 20,
    paddingRight: 16,
    flexGrow: 1,
    fontFamily: '"Outer Mono", ui-monospace, Menlo, monospace',
    fontSize: 25,
    color: "#ffffff",
  },
  mcpBtn: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    paddingLeft: 20,
    paddingRight: 20,
    borderLeftWidth: 1.5,
    borderLeftStyle: "solid",
    borderLeftColor: "rgba(255, 255, 255, 0.3)",
    fontSize: 24,
    fontWeight: 600,
    whiteSpace: "nowrap",
  },
  clientsRow: {
    display: "block",
    marginTop: 18,
    fontFamily: '"Outer Mono", ui-monospace, Menlo, monospace',
    fontSize: 22,
    color: "rgba(244, 242, 255, 0.74)",
  },
  chatWrap: {
    display: "flex",
    flexDirection: "column",
    gap: 14,
  },
  chatYou: {
    margin: 0,
    paddingTop: 16,
    paddingBottom: 16,
    paddingLeft: 22,
    paddingRight: 22,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
    borderBottomLeftRadius: 6,
    backgroundColor: "rgba(255, 255, 255, 0.17)",
    color: "#ffffff",
    fontSize: 26,
    lineHeight: 1.32,
    alignSelf: "flex-start",
  },
  chatAgent: {
    margin: 0,
    paddingTop: 16,
    paddingBottom: 16,
    paddingLeft: 22,
    paddingRight: 22,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 6,
    backgroundColor: "#f4f2ff",
    color: "#1d1694",
    fontSize: 26,
    fontWeight: 600,
    lineHeight: 1.32,
    alignSelf: "flex-end",
  },
  linkPill: {
    display: "flex",
    alignItems: "center",
    gap: 16,
    paddingTop: 22,
    paddingBottom: 22,
    paddingLeft: 24,
    paddingRight: 24,
    borderRadius: 16,
    backgroundColor: "rgba(10, 6, 60, 0.48)",
    borderWidth: 1.5,
    borderStyle: "solid",
    fontFamily: '"Outer Mono", ui-monospace, Menlo, monospace',
    fontSize: 25,
    color: "#ffffff",
  },
  dotWrap: {
    position: "relative",
    width: 18,
    height: 18,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  liveDot: {
    width: 14,
    height: 14,
    borderRadius: 999,
  },
  pulseRing: {
    position: "absolute",
    inset: -6,
    borderRadius: 999,
    borderWidth: 2,
    borderStyle: "solid",
    borderColor: "#7fd9a8",
  },
  motion: (opacity: number, transform: string) => ({ opacity, transform }),
  cardBorder: (borderColor: string) => ({ borderColor }),
  btnTone: (backgroundColor: string, color: string) => ({ backgroundColor, color }),
  dotBg: (backgroundColor: string) => ({ backgroundColor }),
})

/**
 * Shot 6 (0:36–0:44, 4 bars @ 120 BPM).
 * Kubrick/Fincher locked-off architectural symmetry: the camera holds completely still
 * while steps 1 -> 2 -> 3 stage left-to-right on exact 120 BPM bars (f=0, f=60, f=120)
 * and their live UI widgets fire on exact beats. Zero artificial 3D skew.
 */
export const How = Timeline.define({
  name: "OuterHow",
  resolution: { width: WIDTH, height: HEIGHT },
  frameRate: FPS,
  duration: 257,
  params: Schema.Struct({
    mcpUrl: Schema.String,
  }),
  state: Schema.Struct({
    copied: Schema.Boolean,
    linkLive: Schema.Boolean,
  }),
  markers: HowMarker,
}).make({
  init: () => ({ copied: false, linkLive: false }),
  markers: () => [
    Marker.at(38, HowMarker.McpCopied()),
    Marker.at(158, HowMarker.LinkLive()),
  ],
  evolve: {
    McpCopied: ($) => $.evolve({ copied: true }),
    LinkLive: ($) => $.evolve({ linkLive: true }),
  },
  derive: ({ frame }) => {
    const titleIn = tween(frame, 6, 22, easeOutQuint)
    const s1 = tween(frame, 8, 30, easeOutQuint)
    const s2 = tween(frame, 68, 90, easeOutQuint)
    const chat1 = tween(frame, 83, 98, (t) => easeOutBack(t, 0.8))
    const chat2 = tween(frame, 98, 114, (t) => easeOutBack(t, 0.8))
    const s3 = tween(frame, 128, 150, easeOutQuint)
    const linkPop = tween(frame, 143, 160, (t) => easeOutBack(t, 0.8))
    const pulse = frame >= 158 ? ((frame - 158) % 30) / 30 : 0
    const pulseScale = 1 + easeOutQuint(pulse) * 1.35
    const pulseOpacity = frame >= 158 ? (1 - pulse) * 0.72 : 0

    return {
      titleOpacity: titleIn,
      titleY: (1 - titleIn) * 20,
      s1Alpha: s1,
      s1Y: (1 - s1) * 32,
      s2Alpha: s2,
      s2Y: (1 - s2) * 32,
      chat1Opacity: Math.min(1, chat1),
      chat1Y: (1 - chat1) * 16,
      chat2Opacity: Math.min(1, chat2),
      chat2Y: (1 - chat2) * 16,
      s3Alpha: s3,
      s3Y: (1 - s3) * 32,
      linkOpacity: Math.min(1, linkPop),
      linkScale: 0.94 + linkPop * 0.06,
      pulseScale,
      pulseOpacity,
    }
  },
  view: ({ params, state, derived }) => {
    const shortMcp = params.mcpUrl.replace("https://", "")
    return (
      <section {...stylex.attrs(styles.stage)}>
        <div {...stylex.attrs(styles.vignette)} />

        <div
          {...stylex.attrs(
            styles.header,
            styles.motion(derived.titleOpacity, `translateY(${derived.titleY}px)`),
          )}
        >
          <h2 {...stylex.attrs(styles.title)}>How it works</h2>
          <span {...stylex.attrs(styles.headerTag)}>Three steps · Free to start</span>
        </div>

        <ol {...stylex.attrs(styles.stepsGrid)}>
          <li
            {...stylex.attrs(
              styles.stepCard,
              styles.cardBorder(
                state.copied ? "rgba(255, 255, 255, 0.42)" : "rgba(255, 255, 255, 0.22)",
              ),
              styles.motion(derived.s1Alpha, `translateY(${derived.s1Y}px)`),
            )}
          >
            <span {...stylex.attrs(styles.num)}>1</span>
            <h3 {...stylex.attrs(styles.stepTitle)}>Connect your agent</h3>
            <p {...stylex.attrs(styles.stepBody)}>
              Add Outer in Claude, ChatGPT, Codex or any MCP client.
            </p>
            <div {...stylex.attrs(styles.widgetArea)}>
              <div {...stylex.attrs(styles.mcpChip)}>
                <span {...stylex.attrs(styles.mcpAddr)}>{shortMcp}</span>
                <span
                  {...stylex.attrs(
                    styles.mcpBtn,
                    state.copied
                      ? styles.btnTone("#f4f2ff", "#1e1488")
                      : styles.btnTone("transparent", "#ffffff"),
                  )}
                >
                  {state.copied ? "✓ Copied" : "Copy"}
                </span>
              </div>
              <span {...stylex.attrs(styles.clientsRow)}>Claude · ChatGPT · Codex</span>
            </div>
          </li>

          <li
            {...stylex.attrs(
              styles.stepCard,
              styles.cardBorder("rgba(255, 255, 255, 0.28)"),
              styles.motion(derived.s2Alpha, `translateY(${derived.s2Y}px)`),
            )}
          >
            <span {...stylex.attrs(styles.num)}>2</span>
            <h3 {...stylex.attrs(styles.stepTitle)}>Say what you want</h3>
            <p {...stylex.attrs(styles.stepBody)}>
              Plain words are enough. Your agent builds and deploys it.
            </p>
            <div {...stylex.attrs(styles.widgetArea)}>
              <div {...stylex.attrs(styles.chatWrap)}>
                <p
                  {...stylex.attrs(
                    styles.chatYou,
                    styles.motion(derived.chat1Opacity, `translateY(${derived.chat1Y}px)`),
                  )}
                >
                  Email me when a spot opens.
                </p>
                <p
                  {...stylex.attrs(
                    styles.chatAgent,
                    styles.motion(derived.chat2Opacity, `translateY(${derived.chat2Y}px)`),
                  )}
                >
                  Done. Alerts are in.
                </p>
              </div>
            </div>
          </li>

          <li
            {...stylex.attrs(
              styles.stepCard,
              styles.cardBorder(
                state.linkLive ? "rgba(127, 217, 168, 0.52)" : "rgba(255, 255, 255, 0.22)",
              ),
              styles.motion(derived.s3Alpha, `translateY(${derived.s3Y}px)`),
            )}
          >
            <span {...stylex.attrs(styles.num)}>3</span>
            <h3 {...stylex.attrs(styles.stepTitle)}>Share the link</h3>
            <p {...stylex.attrs(styles.stepBody)}>
              Live at its own link for your family, team or customers.
            </p>
            <div {...stylex.attrs(styles.widgetArea)}>
              <div
                {...stylex.attrs(
                  styles.linkPill,
                  styles.cardBorder(
                    state.linkLive ? "rgba(127, 217, 168, 0.65)" : "rgba(255, 255, 255, 0.24)",
                  ),
                  styles.motion(derived.linkOpacity, `scale(${derived.linkScale})`),
                )}
              >
                <span {...stylex.attrs(styles.dotWrap)}>
                  <span
                    {...stylex.attrs(
                      styles.pulseRing,
                      styles.motion(derived.pulseOpacity, `scale(${derived.pulseScale})`),
                    )}
                  />
                  <span
                    {...stylex.attrs(
                      styles.liveDot,
                      styles.dotBg(state.linkLive ? "#2fa36b" : "#9d96ff"),
                    )}
                  />
                </span>
                <span>saturday-yoga.outer.now</span>
              </div>
            </div>
          </li>
        </ol>
      </section>
    )
  },
})

export default How
