/** @jsxImportSource areia/dom */
import * as stylex from "@stylexjs/stylex"
import * as Schema from "effect/Schema"
import { Marker } from "areia"
import { Timeline } from "areia/dom"
import {
  FPS,
  HEIGHT,
  WIDTH,
  easeOutBack,
  easeOutQuint,
  steppedReel,
  steppedReelVelocity,
  tween,
} from "../tokens.ts"

export const IdeasMarker = Marker.TaggedEnum({
  StarAdded: {},
  RsvpUpdated: {},
  StandupUpdated: {},
})

const styles = stylex.create({
  svgDefs: {
    position: "absolute",
    width: 0,
    height: 0,
    pointerEvents: "none",
  },
  stage: {
    position: "absolute",
    inset: 0,
    backgroundColor: "#f2efe8",
    color: "#141310",
    fontFamily: '"Outer Sans", ui-sans-serif, system-ui, sans-serif',
    paddingTop: 58,
    paddingBottom: 46,
    paddingLeft: 96,
    paddingRight: 96,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  header: {
    display: "flex",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 32,
    marginBottom: 34,
  },
  heading: {
    margin: 0,
    fontSize: 68,
    fontWeight: 600,
    lineHeight: 1.04,
    letterSpacing: "-0.035em",
    color: "#141310",
    whiteSpace: "nowrap",
  },
  counter: {
    fontFamily: '"Outer Mono", ui-monospace, Menlo, monospace',
    fontSize: 28,
    fontWeight: 500,
    color: "#5d5a53",
    fontVariantNumeric: "tabular-nums",
  },
  viewport: {
    overflow: "hidden",
    width: 1728,
    flexGrow: 1,
    position: "relative",
  },
  track: {
    display: "flex",
    flexDirection: "row",
    width: 1728 * 3,
    height: "100%",
  },
  slide: {
    width: 1728,
    height: "100%",
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    columnGap: 56,
    alignContent: "center",
    paddingLeft: 4,
    paddingRight: 4,
  },
  card: {
    display: "flex",
    flexDirection: "column",
  },
  prompt: {
    marginTop: 0,
    marginBottom: 22,
    fontSize: 36,
    fontWeight: 500,
    lineHeight: 1.26,
    letterSpacing: "-0.02em",
    color: "#141310",
    minHeight: 94,
  },
  quoteMark: {
    fontWeight: 700,
  },
  mock: {
    overflow: "hidden",
    borderWidth: 1.5,
    borderStyle: "solid",
    borderRadius: 24,
    boxShadow: "0 28px 52px -30px rgba(20, 19, 16, 0.42)",
    height: 556,
    display: "flex",
    flexDirection: "column",
  },
  mockHead: {
    display: "flex",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 16,
    paddingTop: 22,
    paddingBottom: 22,
    paddingLeft: 30,
    paddingRight: 30,
  },
  mockName: {
    fontWeight: 600,
    fontSize: 32,
    letterSpacing: "-0.02em",
    whiteSpace: "nowrap",
  },
  mockSlug: {
    fontFamily: '"Outer Mono", ui-monospace, Menlo, monospace',
    fontSize: 22,
    opacity: 0.86,
    whiteSpace: "nowrap",
  },
  mockBody: {
    paddingTop: 28,
    paddingBottom: 30,
    paddingLeft: 32,
    paddingRight: 32,
    flexGrow: 1,
    display: "flex",
    flexDirection: "column",
  },
  mockCaption: {
    marginTop: 0,
    marginBottom: 18,
    fontSize: 26,
    color: "#5d5a53",
  },
  mockList: {
    margin: 0,
    padding: 0,
    listStyleType: "none",
  },
  mockRowFirst: {
    display: "flex",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 16,
    paddingTop: 12,
    paddingBottom: 20,
    fontSize: 32,
  },
  mockRow: {
    display: "flex",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 16,
    paddingTop: 20,
    paddingBottom: 20,
    borderTopWidth: 1.5,
    borderTopStyle: "solid",
    fontSize: 32,
  },
  dim: {
    opacity: 0.48,
  },
  strong: {
    fontWeight: 600,
  },
  bigStat: {
    marginTop: 10,
    marginBottom: 0,
    fontSize: 96,
    fontWeight: 600,
    lineHeight: 1.02,
    letterSpacing: "-0.035em",
    fontVariantNumeric: "tabular-nums",
  },
  meterTrack: {
    height: 18,
    marginTop: 26,
    marginBottom: 26,
    borderRadius: 999,
    overflow: "hidden",
  },
  meterFill: {
    display: "block",
    height: "100%",
    borderRadius: 999,
  },
  mockFoot: {
    marginTop: "auto",
    marginBottom: 0,
    fontSize: 28,
    color: "#5d5a53",
  },
  postItemFirst: {
    paddingTop: 10,
    paddingBottom: 24,
    fontSize: 31,
    lineHeight: 1.38,
  },
  postItem: {
    paddingTop: 24,
    paddingBottom: 24,
    borderTopWidth: 1.5,
    borderTopStyle: "solid",
    fontSize: 31,
    lineHeight: 1.38,
  },
  choiceRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: 14,
    marginTop: 22,
  },
  choicePill: {
    paddingTop: 12,
    paddingBottom: 12,
    paddingLeft: 26,
    paddingRight: 26,
    borderRadius: 999,
    borderWidth: 1.5,
    borderStyle: "solid",
    fontSize: 28,
    fontWeight: 500,
  },
  bookBlock: {
    marginBottom: 28,
  },
  bookHead: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "baseline",
    fontSize: 32,
    marginBottom: 14,
  },
  dotsRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    marginTop: 18,
  },
  dotPill: {
    height: 12,
    borderRadius: 999,
  },
  textColor: (color: string) => ({ color }),
  trackMove: (transform: string, filter: string) => ({ transform, filter }),
  parallaxShift: (transform: string) => ({ transform }),
  mockTheme: (backgroundColor: string, borderColor: string, transform: string) => ({
    backgroundColor,
    borderColor,
    transform,
  }),
  headTheme: (backgroundColor: string, color: string) => ({ backgroundColor, color }),
  borderTopColor: (borderTopColor: string) => ({ borderTopColor }),
  bgColor: (backgroundColor: string) => ({ backgroundColor }),
  fillBar: (width: string, backgroundColor: string) => ({ width, backgroundColor }),
  pillTheme: (backgroundColor: string, borderColor: string, color: string, transform: string) => ({
    backgroundColor,
    borderColor,
    color,
    transform,
  }),
  dotStyle: (width: number, backgroundColor: string) => ({ width, backgroundColor }),
})

/**
 * Shot 4 (0:18–0:28, 5 bars @ 120 BPM).
 * Pure lateral truck (flat camera plane, zero artificial 3D trapezoid tilt) with real
 * two-layer parallax between prompt copy and app cards + crisp velocity shutter blur
 * only during the 20-frame beat-locked glides.
 */
export const Ideas = Timeline.define({
  name: "OuterIdeas",
  resolution: { width: WIDTH, height: HEIGHT },
  frameRate: FPS,
  duration: 316,
  params: Schema.Struct({}),
  state: Schema.Struct({
    extraStar: Schema.Boolean,
    rsvpChosen: Schema.Boolean,
    standupDone: Schema.Boolean,
  }),
  markers: IdeasMarker,
}).make({
  init: () => ({ extraStar: false, rsvpChosen: false, standupDone: false }),
  markers: () => [
    Marker.at(53, IdeasMarker.StarAdded()),
    Marker.at(143, IdeasMarker.RsvpUpdated()),
    Marker.at(158, IdeasMarker.StandupUpdated()),
  ],
  evolve: {
    StarAdded: ($) => $.evolve({ extraStar: true }),
    RsvpUpdated: ($) => $.evolve({ rsvpChosen: true }),
    StandupUpdated: ($) => $.evolve({ standupDone: true }),
  },
  derive: ({ frame }) => {
    // Beat-locked lateral truck: 90 frames (1.5 bars = 3.0s) per pair, 20-frame whip glide
    const reel = steppedReel(frame, 8, 90, 20, 2)
    const velocity = steppedReelVelocity(frame, 8, 90, 20, 2)
    const slideIdx = Math.min(2, Math.round(reel))

    const yogaFill = 70 + tween(frame, 26, 74, easeOutQuint) * 15
    const bookFill = 62 + tween(frame, 212, 266, easeOutQuint) * 38
    const rsvpPop =
      frame >= 143 ? 0.9 + 0.1 * tween(frame, 143, 158, (t) => easeOutBack(t, 1.5)) : 1

    const dotWidths = [0, 1, 2].map((i) => {
      const dist = Math.max(0, 1 - Math.abs(reel - i))
      return 14 + dist * 46
    })

    // True X-axis directional shutter blur (streaks strictly horizontally along the truck axis)
    const promptLead = velocity * 26
    const blurX = velocity * 14

    return {
      reel,
      slideIdx,
      blurX,
      trackTransform: `translateX(${-reel * 1728}px)`,
      trackFilter: blurX > 0.25 ? "url(#outer-ideas-xblur)" : "none",
      promptParallax: `translateX(${promptLead}px)`,
      yogaPct: yogaFill,
      yogaSpots: Math.round((yogaFill / 100) * 20),
      bookPct: bookFill,
      bookCount: Math.round((bookFill / 100) * 8),
      rsvpPop,
      dotWidths,
    }
  },
  view: ({ state, derived }) => {
    const pairLabel =
      derived.slideIdx === 0 ? "01–02 / 06" : derived.slideIdx === 1 ? "03–04 / 06" : "05–06 / 06"
    return (
      <section {...stylex.attrs(styles.stage)}>
        <svg {...stylex.attrs(styles.svgDefs)} width={0} height={0}>
          <defs>
            <filter id="outer-ideas-xblur">
              <feGaussianBlur in="SourceGraphic" stdDeviation={`${derived.blurX} 0.4`} />
            </filter>
          </defs>
        </svg>
        <div {...stylex.attrs(styles.header)}>
          <h2 {...stylex.attrs(styles.heading)}>Every one started as one sentence.</h2>
          <span {...stylex.attrs(styles.counter)}>{pairLabel}</span>
        </div>

        <div {...stylex.attrs(styles.viewport)}>
          <div
            {...stylex.attrs(
              styles.track,
              styles.trackMove(derived.trackTransform, derived.trackFilter),
            )}
          >
            {/* Slide 1: Saturday yoga + Chore chart */}
            <div {...stylex.attrs(styles.slide)}>
              <div {...stylex.attrs(styles.card)}>
                <p {...stylex.attrs(styles.prompt, styles.parallaxShift(derived.promptParallax))}>
                  <span {...stylex.attrs(styles.quoteMark, styles.textColor("#3f6b48"))}>
                    &#8220;
                  </span>
                  A sign-up sheet for Saturday yoga with 20 spots and a waitlist.&#8221;
                </p>
                <div
                  {...stylex.attrs(
                    styles.mock,
                    styles.mockTheme("#f6faf5", "#d9e6d8", "rotate(-0.5deg)"),
                  )}
                >
                  <div {...stylex.attrs(styles.mockHead, styles.headTheme("#5f8466", "#ffffff"))}>
                    <span {...stylex.attrs(styles.mockName)}>Saturday yoga</span>
                    <span {...stylex.attrs(styles.mockSlug)}>saturday-yoga.outer.now</span>
                  </div>
                  <div {...stylex.attrs(styles.mockBody)}>
                    <p {...stylex.attrs(styles.mockCaption)}>Saturday 9:00 · Hall B</p>
                    <p {...stylex.attrs(styles.bigStat)}>
                      {derived.yogaSpots}
                      <span {...stylex.attrs(styles.dim)}>/20</span>
                    </p>
                    <div {...stylex.attrs(styles.meterTrack, styles.bgColor("#d9e6d8"))}>
                      <span
                        {...stylex.attrs(
                          styles.meterFill,
                          styles.fillBar(`${derived.yogaPct}%`, "#3f6b48"),
                        )}
                      />
                    </div>
                    <p {...stylex.attrs(styles.mockFoot)}>
                      Priya, Tom, Ana, Jo and {derived.yogaSpots - 4} more signed up
                    </p>
                  </div>
                </div>
              </div>

              <div {...stylex.attrs(styles.card)}>
                <p {...stylex.attrs(styles.prompt, styles.parallaxShift(derived.promptParallax))}>
                  <span {...stylex.attrs(styles.quoteMark, styles.textColor("#a86a12"))}>
                    &#8220;
                  </span>
                  A chore chart for our family where the kids earn stars each week.&#8221;
                </p>
                <div
                  {...stylex.attrs(
                    styles.mock,
                    styles.mockTheme("#fffbef", "#f0e2b6", "rotate(0.5deg)"),
                  )}
                >
                  <div {...stylex.attrs(styles.mockHead, styles.headTheme("#f2c14e", "#3a2a00"))}>
                    <span {...stylex.attrs(styles.mockName)}>Chore chart</span>
                    <span {...stylex.attrs(styles.mockSlug)}>okafor-chores.outer.now</span>
                  </div>
                  <div {...stylex.attrs(styles.mockBody)}>
                    <p {...stylex.attrs(styles.mockCaption)}>Week of Nov 24</p>
                    <ul {...stylex.attrs(styles.mockList)}>
                      <li {...stylex.attrs(styles.mockRowFirst)}>
                        <span>
                          <b>Maya</b> <span {...stylex.attrs(styles.dim)}>Tidy room</span>
                        </span>
                        <span {...stylex.attrs(styles.textColor("#a86a12"))}>
                          ★★★★<span {...stylex.attrs(styles.dim)}>★</span>
                        </span>
                      </li>
                      <li {...stylex.attrs(styles.mockRow, styles.borderTopColor("#f0e2b6"))}>
                        <span>
                          <b>Leo</b> <span {...stylex.attrs(styles.dim)}>Dishes</span>
                        </span>
                        <span {...stylex.attrs(styles.textColor("#a86a12"))}>
                          {state.extraStar ? "★★★★" : "★★★"}
                          <span {...stylex.attrs(styles.dim)}>{state.extraStar ? "★" : "★★"}</span>
                        </span>
                      </li>
                      <li {...stylex.attrs(styles.mockRow, styles.borderTopColor("#f0e2b6"))}>
                        <span>
                          <b>Noah</b> <span {...stylex.attrs(styles.dim)}>Walk Biscuit</span>
                        </span>
                        <span {...stylex.attrs(styles.textColor("#a86a12"))}>★★★★★</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Slide 2: Elena & Sam + Standup */}
            <div {...stylex.attrs(styles.slide)}>
              <div {...stylex.attrs(styles.card)}>
                <p {...stylex.attrs(styles.prompt, styles.parallaxShift(derived.promptParallax))}>
                  <span {...stylex.attrs(styles.quoteMark, styles.textColor("#a84962"))}>
                    &#8220;
                  </span>
                  An RSVP page for our wedding with meal choices.&#8221;
                </p>
                <div
                  {...stylex.attrs(
                    styles.mock,
                    styles.mockTheme("#fff7f8", "#f1d6dc", "rotate(-0.4deg)"),
                  )}
                >
                  <div {...stylex.attrs(styles.mockHead, styles.headTheme("#c9667e", "#ffffff"))}>
                    <span {...stylex.attrs(styles.mockName)}>Elena &amp; Sam</span>
                    <span {...stylex.attrs(styles.mockSlug)}>elena-and-sam.outer.now</span>
                  </div>
                  <div {...stylex.attrs(styles.mockBody)}>
                    <p {...stylex.attrs(styles.mockCaption)}>
                      June 13 · {state.rsvpChosen ? "65 of 80 replied" : "64 of 80 replied"}
                    </p>
                    <div {...stylex.attrs(styles.choiceRow)}>
                      <span
                        {...stylex.attrs(
                          styles.choicePill,
                          styles.pillTheme("#a84962", "#a84962", "#ffffff", "scale(1)"),
                        )}
                      >
                        Joyfully accepts
                      </span>
                      <span
                        {...stylex.attrs(
                          styles.choicePill,
                          styles.pillTheme("#ffffff", "#f1d6dc", "#141310", "scale(1)"),
                        )}
                      >
                        Declines
                      </span>
                    </div>
                    <div {...stylex.attrs(styles.choiceRow)}>
                      <span
                        {...stylex.attrs(
                          styles.choicePill,
                          state.rsvpChosen
                            ? styles.pillTheme("#ffffff", "#f1d6dc", "#141310", "scale(1)")
                            : styles.pillTheme("#a84962", "#a84962", "#ffffff", "scale(1)"),
                        )}
                      >
                        Chicken
                      </span>
                      <span
                        {...stylex.attrs(
                          styles.choicePill,
                          state.rsvpChosen
                            ? styles.pillTheme(
                                "#a84962",
                                "#a84962",
                                "#ffffff",
                                `scale(${derived.rsvpPop})`,
                              )
                            : styles.pillTheme("#ffffff", "#f1d6dc", "#141310", "scale(1)"),
                        )}
                      >
                        Fish
                      </span>
                      <span
                        {...stylex.attrs(
                          styles.choicePill,
                          styles.pillTheme("#ffffff", "#f1d6dc", "#141310", "scale(1)"),
                        )}
                      >
                        Vegetarian
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div {...stylex.attrs(styles.card)}>
                <p {...stylex.attrs(styles.prompt, styles.parallaxShift(derived.promptParallax))}>
                  <span {...stylex.attrs(styles.quoteMark, styles.textColor("#2f3b4c"))}>
                    &#8220;
                  </span>
                  A board where our team posts yesterday&#8217;s work and what&#8217;s next.&#8221;
                </p>
                <div
                  {...stylex.attrs(
                    styles.mock,
                    styles.mockTheme("#f7f8fa", "#dee2e8", "rotate(0.4deg)"),
                  )}
                >
                  <div {...stylex.attrs(styles.mockHead, styles.headTheme("#2f3b4c", "#ffffff"))}>
                    <span {...stylex.attrs(styles.mockName)}>Standup</span>
                    <span {...stylex.attrs(styles.mockSlug)}>fieldnotes-standup.outer.now</span>
                  </div>
                  <div {...stylex.attrs(styles.mockBody)}>
                    <p {...stylex.attrs(styles.mockCaption)}>
                      Monday · {state.standupDone ? "7 of 7 posted" : "6 of 7 posted"}
                    </p>
                    <ul {...stylex.attrs(styles.mockList)}>
                      <li {...stylex.attrs(styles.postItemFirst)}>
                        <b {...stylex.attrs(styles.textColor("#2f3b4c"))}>Ines</b> Shipped the
                        invoice export. Today: reminders.
                      </li>
                      <li {...stylex.attrs(styles.postItem, styles.borderTopColor("#dee2e8"))}>
                        <b {...stylex.attrs(styles.textColor("#2f3b4c"))}>Dev</b>{" "}
                        {state.standupDone
                          ? "Logo file in. Ready for review."
                          : "Blocked on the logo file from Ana."}
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Slide 3: Maple Street Bakery + Chapter & Verse */}
            <div {...stylex.attrs(styles.slide)}>
              <div {...stylex.attrs(styles.card)}>
                <p {...stylex.attrs(styles.prompt, styles.parallaxShift(derived.promptParallax))}>
                  <span {...stylex.attrs(styles.quoteMark, styles.textColor("#a2461f"))}>
                    &#8220;
                  </span>
                  Take pre-orders for our bakery&#8217;s Saturday sourdough run.&#8221;
                </p>
                <div
                  {...stylex.attrs(
                    styles.mock,
                    styles.mockTheme("#fff8f2", "#eed9cb", "rotate(-0.5deg)"),
                  )}
                >
                  <div {...stylex.attrs(styles.mockHead, styles.headTheme("#b8552f", "#ffffff"))}>
                    <span {...stylex.attrs(styles.mockName)}>Maple Street Bakery</span>
                    <span {...stylex.attrs(styles.mockSlug)}>maple-street-bakery.outer.now</span>
                  </div>
                  <div {...stylex.attrs(styles.mockBody)}>
                    <p {...stylex.attrs(styles.mockCaption)}>Pickup Saturday, 9 to 12 · 18 orders</p>
                    <ul {...stylex.attrs(styles.mockList)}>
                      <li {...stylex.attrs(styles.mockRowFirst)}>
                        <b>Country sourdough</b>
                        <span {...stylex.attrs(styles.strong, styles.textColor("#a2461f"))}>
                          11 left
                        </span>
                      </li>
                      <li {...stylex.attrs(styles.mockRow, styles.borderTopColor("#eed9cb"))}>
                        <b>Seeded rye</b>
                        <span {...stylex.attrs(styles.strong, styles.textColor("#a2461f"))}>
                          5 left
                        </span>
                      </li>
                      <li {...stylex.attrs(styles.mockRow, styles.borderTopColor("#eed9cb"))}>
                        <b>Morning buns, 4</b>
                        <span {...stylex.attrs(styles.dim)}>Sold out</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              <div {...stylex.attrs(styles.card)}>
                <p {...stylex.attrs(styles.prompt, styles.parallaxShift(derived.promptParallax))}>
                  <span {...stylex.attrs(styles.quoteMark, styles.textColor("#5b3a73"))}>
                    &#8220;
                  </span>
                  Track what our book club is reading and who has finished.&#8221;
                </p>
                <div
                  {...stylex.attrs(
                    styles.mock,
                    styles.mockTheme("#faf6fc", "#e5d9ec", "rotate(0.4deg)"),
                  )}
                >
                  <div {...stylex.attrs(styles.mockHead, styles.headTheme("#5b3a73", "#ffffff"))}>
                    <span {...stylex.attrs(styles.mockName)}>Chapter &amp; Verse</span>
                    <span {...stylex.attrs(styles.mockSlug)}>chapter-and-verse.outer.now</span>
                  </div>
                  <div {...stylex.attrs(styles.mockBody)}>
                    <p {...stylex.attrs(styles.mockCaption)}>Next meeting Dec 12</p>
                    <div {...stylex.attrs(styles.bookBlock)}>
                      <div {...stylex.attrs(styles.bookHead)}>
                        <b>The Berry Pickers</b>
                        <span {...stylex.attrs(styles.dim)}>all 8 finished</span>
                      </div>
                      <div {...stylex.attrs(styles.meterTrack, styles.bgColor("#e5d9ec"))}>
                        <span
                          {...stylex.attrs(styles.meterFill, styles.fillBar("100%", "#5b3a73"))}
                        />
                      </div>
                    </div>
                    <div {...stylex.attrs(styles.bookBlock)}>
                      <div {...stylex.attrs(styles.bookHead)}>
                        <b>James</b>
                        <span {...stylex.attrs(styles.dim)}>{derived.bookCount} of 8</span>
                      </div>
                      <div {...stylex.attrs(styles.meterTrack, styles.bgColor("#e5d9ec"))}>
                        <span
                          {...stylex.attrs(
                            styles.meterFill,
                            styles.fillBar(`${derived.bookPct}%`, "#5b3a73"),
                          )}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div {...stylex.attrs(styles.dotsRow)}>
          {derived.dotWidths.map((w, i) => (
            <span
              key={i}
              {...stylex.attrs(
                styles.dotPill,
                styles.dotStyle(w, w > 30 ? "#141310" : "#cfc9bc"),
              )}
            />
          ))}
        </div>
      </section>
    )
  },
})

export default Ideas
