/** @jsxImportSource areia/dom */
import * as stylex from "@stylexjs/stylex"
import * as Schema from "effect/Schema"
import { Marker } from "areia"
import { Timeline } from "areia/dom"
import { FPS, HEIGHT, WIDTH, easeOutQuint, steppedReel, steppedReelVelocity, tween } from "../tokens.ts"

export const IncludedMarker = Marker.TaggedEnum({})

const FEATURES = [
  ["Saved data", "DATABASE", "Orders, sign-ups and replies live in the app's own database."],
  ["Sign-in", "ACCOUNTS", "Members get accounts, so the app knows who is who."],
  ["Email", "AUTOMATIC", "Confirmations and reminders go out on their own."],
  ["File uploads", "STORAGE", "Photos and documents, stored right with the app."],
  ["Schedules", "DAILY JOBS", "Morning digests and weekly reminders run while you sleep."],
  ["Live updates", "REAL-TIME", "Everyone on the page sees changes as they happen."],
  ["Nightly backups", "RESTORE", "Automatic snapshots every night, restore any day."],
  ["One-step rollback", "UNDO", "Undo any deploy in a single step."],
] as const

const CARD_HEIGHT = 276
const CARD_PITCH = 312

const styles = stylex.create({
  stage: {
    position: "absolute",
    inset: 0,
    backgroundColor: "#fbfaf6",
    color: "#141310",
    fontFamily: '"Outer Sans", ui-sans-serif, system-ui, sans-serif',
    display: "grid",
    gridTemplateColumns: "780px 1fr",
    alignItems: "center",
    columnGap: 68,
    paddingLeft: 112,
    paddingRight: 112,
    overflow: "hidden",
  },
  leftCol: {
    display: "flex",
    flexDirection: "column",
    gap: 28,
  },
  eyebrow: {
    margin: 0,
    fontFamily: '"Outer Mono", ui-monospace, Menlo, monospace',
    fontSize: 25,
    fontWeight: 500,
    letterSpacing: "0.06em",
    color: "#3d2ef2",
  },
  maskLine: {
    overflow: "hidden",
    paddingBottom: 8,
    marginBottom: -8,
  },
  title: {
    margin: 0,
    fontSize: 78,
    fontWeight: 600,
    lineHeight: 1.05,
    letterSpacing: "-0.036em",
    color: "#141310",
  },
  titleLine: {
    display: "block",
  },
  titleAccent: {
    display: "block",
    color: "#3d2ef2",
  },
  progressWrap: {
    marginTop: 22,
    display: "flex",
    flexDirection: "column",
    gap: 14,
    maxWidth: 560,
  },
  progressHead: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 24,
    fontFamily: '"Outer Mono", ui-monospace, Menlo, monospace',
    fontSize: 24,
    color: "#5d5a53",
    fontVariantNumeric: "tabular-nums",
    whiteSpace: "nowrap",
  },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: "#e4dfd3",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
    backgroundColor: "#3d2ef2",
  },
  reelViewport: {
    position: "relative",
    height: 1080,
    width: "100%",
    overflow: "hidden",
  },
  reelCard: {
    position: "absolute",
    left: 0,
    right: 0,
    height: CARD_HEIGHT,
    borderRadius: 26,
    borderWidth: 1.5,
    borderStyle: "solid",
    paddingTop: 34,
    paddingBottom: 34,
    paddingLeft: 42,
    paddingRight: 40,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    overflow: "hidden",
  },
  accentStripe: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 10,
    backgroundColor: "#3d2ef2",
  },
  cardTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 20,
    marginBottom: 16,
  },
  cardTerm: {
    margin: 0,
    fontSize: 52,
    fontWeight: 600,
    lineHeight: 1.06,
    letterSpacing: "-0.03em",
    color: "#141310",
  },
  cardBadge: {
    paddingTop: 8,
    paddingBottom: 8,
    paddingLeft: 16,
    paddingRight: 16,
    borderRadius: 10,
    fontFamily: '"Outer Mono", ui-monospace, Menlo, monospace',
    fontSize: 21,
    fontWeight: 500,
    letterSpacing: "0.04em",
    whiteSpace: "nowrap",
  },
  cardDesc: {
    margin: 0,
    fontSize: 32,
    lineHeight: 1.35,
    color: "#4a4740",
    maxWidth: 740,
  },
  motion: (opacity: number, transform: string) => ({ opacity, transform }),
  barWidth: (width: string) => ({ width }),
  cardFrame: (
    top: number,
    opacity: number,
    transform: string,
    filter: string,
    backgroundColor: string,
    borderColor: string,
    boxShadow: string,
  ) => ({
    top,
    opacity,
    transform,
    filter,
    backgroundColor,
    borderColor,
    boxShadow,
  }),
  stripeOpacity: (opacity: number) => ({ opacity }),
  badgeTone: (backgroundColor: string, color: string) => ({ backgroundColor, color }),
})

/**
 * Shot 5 (0:28–0:36, 4 bars @ 120 BPM).
 * Left column holds completely locked-off as the reference plane; right column steps
 * strictly vertically on exact 1.0s (2-beat) intervals with optical shallow depth of field
 * (soft blur on out-of-focus neighbors, razor-sharp center focus). Zero fake 3D skew.
 */
export const Included = Timeline.define({
  name: "OuterIncluded",
  resolution: { width: WIDTH, height: HEIGHT },
  frameRate: FPS,
  duration: 256,
  params: Schema.Struct({}),
  state: Schema.Struct({}),
  markers: IncludedMarker,
}).make({
  init: () => ({}),
  derive: ({ frame }) => {
    const h1 = tween(frame, 6, 24, easeOutQuint)
    const h2 = tween(frame, 12, 30, easeOutQuint)
    const reelEnter = tween(frame, 4, 22, easeOutQuint)
    // 8 features over 240 frames (8.0s): exact 30-frame (2-beat @ 120 BPM) step period starting on f=8 (global f=840)
    const reel = steppedReel(frame, 8, 30, 14, FEATURES.length - 1)
    const reelVel = steppedReelVelocity(frame, 8, 30, 14, FEATURES.length - 1)
    const activeIdx = Math.min(FEATURES.length - 1, Math.round(reel))
    const fillPct = ((reel + 1) / FEATURES.length) * 100

    return {
      h1Opacity: h1,
      h1Y: (1 - h1) * 72,
      h2Opacity: h2,
      h2Y: (1 - h2) * 72,
      reelEnter,
      reel,
      reelVel,
      activeIdx,
      fillPct,
    }
  },
  view: ({ derived }) => (
    <section {...stylex.attrs(styles.stage)}>
      <div {...stylex.attrs(styles.leftCol)}>
        <p {...stylex.attrs(styles.eyebrow, styles.motion(derived.h1Opacity, "none"))}>
          WHAT EVERY APP GETS
        </p>
        <h2 {...stylex.attrs(styles.title)}>
          <div {...stylex.attrs(styles.maskLine)}>
            <span
              {...stylex.attrs(
                styles.titleLine,
                styles.motion(derived.h1Opacity, `translateY(${derived.h1Y}px)`),
              )}
            >
              A page shows words.
            </span>
          </div>
          <div {...stylex.attrs(styles.maskLine)}>
            <span
              {...stylex.attrs(
                styles.titleAccent,
                styles.motion(derived.h2Opacity, `translateY(${derived.h2Y}px)`),
              )}
            >
              These apps remember people.
            </span>
          </div>
        </h2>

        <div {...stylex.attrs(styles.progressWrap, styles.motion(derived.h2Opacity, "none"))}>
          <div {...stylex.attrs(styles.progressHead)}>
            <span>Built in from day one</span>
            <span>0{derived.activeIdx + 1} / 08</span>
          </div>
          <div {...stylex.attrs(styles.progressTrack)}>
            <div {...stylex.attrs(styles.progressFill, styles.barWidth(`${derived.fillPct}%`))} />
          </div>
        </div>
      </div>

      <div {...stylex.attrs(styles.reelViewport)}>
        {FEATURES.map(([term, tag, desc], i) => {
          const delta = i - derived.reel
          const dist = Math.abs(delta)
          if (dist > 2.2) return null
          const focus = Math.max(0, 1 - dist)
          const top = Math.round(HEIGHT / 2 - CARD_HEIGHT / 2 + delta * CARD_PITCH)
          const scale = 0.94 + focus * 0.06
          const baseAlpha = 0.28 + focus * 0.72
          const edgeFade = Math.max(0, 1 - Math.max(0, dist - 1.05) * 1.1)
          const opacity = baseAlpha * edgeFade * derived.reelEnter
          const isFocused = focus > 0.55
          // Optical shallow depth-of-field on out-of-focus neighbors + subtle velocity shutter blur
          const dofBlur = (1 - focus) * 2.4 + derived.reelVel * 2.8

          return (
            <div
              key={term}
              {...stylex.attrs(
                styles.reelCard,
                styles.cardFrame(
                  top,
                  opacity,
                  `scale(${scale})`,
                  dofBlur > 0.15 ? `blur(${dofBlur}px)` : "none",
                  isFocused ? "#ffffff" : "#f4f1ea",
                  isFocused ? "#d4cffc" : "#ddd8cc",
                  isFocused ? "0 28px 56px -28px rgba(24, 18, 96, 0.24)" : "none",
                ),
              )}
            >
              <span {...stylex.attrs(styles.accentStripe, styles.stripeOpacity(focus))} />
              <div {...stylex.attrs(styles.cardTop)}>
                <h3 {...stylex.attrs(styles.cardTerm)}>{term}</h3>
                <span
                  {...stylex.attrs(
                    styles.cardBadge,
                    isFocused
                      ? styles.badgeTone("#eceaff", "#3d2ef2")
                      : styles.badgeTone("#ebe7de", "#767168"),
                  )}
                >
                  {tag}
                </span>
              </div>
              <p {...stylex.attrs(styles.cardDesc)}>{desc}</p>
            </div>
          )
        })}
      </div>
    </section>
  ),
})

export default Included
