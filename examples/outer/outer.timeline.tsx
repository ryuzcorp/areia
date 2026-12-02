/** @jsxImportSource areia/dom */
import * as stylex from "@stylexjs/stylex"
import * as Schema from "effect/Schema"
import { Audio, Marker } from "areia"
import { Timeline } from "areia/dom"
import "./outer.css"
import soundtrack from "./assets/LXNDER_-_Deep_In_Paris.mp3"
import { FPS, HEIGHT, WIDTH } from "./tokens.ts"
import { Hook } from "./scenes/hook.timeline.tsx"
import { Deploy } from "./scenes/deploy.timeline.tsx"
import { Ideas } from "./scenes/ideas.timeline.tsx"
import { Included } from "./scenes/included.timeline.tsx"
import { How } from "./scenes/how.timeline.tsx"
import { Closing } from "./scenes/closing.timeline.tsx"

export const OuterLaunchMarker = Marker.TaggedEnum({})

const styles = stylex.create({
  stage: {
    position: "absolute",
    inset: 0,
    backgroundColor: "#f2efe8",
    overflow: "hidden",
  },
})

export const OuterLaunch = Timeline.define({
  name: "OuterLaunch",
  resolution: { width: WIDTH, height: HEIGHT },
  frameRate: FPS,
  duration: 1530,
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
      offset: 16.5,
      volume: 0.5,
      fadeIn: 18,
      fadeOut: 75,
    }),
  ],
  view: ({ params }) => (
    <section {...stylex.attrs(styles.stage)}>
      <Hook
        start={0}
        duration={180}
        params={{
          brand: params.brand,
          url: params.url,
          headlineLine1: params.headlineLine1,
          headlineLine2: params.headlineLine2,
          subline: params.subline,
        }}
      />
      <Deploy start={180} duration={390} params={{ mcpUrl: params.mcpUrl }} />
      <Ideas start={570} duration={330} params={{}} />
      <Included start={900} duration={210} params={{}} />
      <How start={1110} duration={210} params={{ mcpUrl: params.mcpUrl }} />
      <Closing
        start={1320}
        duration={210}
        params={{
          url: params.url,
          mcpUrl: params.mcpUrl,
          closingLine1: params.closingLine1,
          closingLine2: params.closingLine2,
        }}
      />
    </section>
  ),
})

export default OuterLaunch
