// Registers one composition per content/<piece>/reel.json (id = folder name).
// Style: src/card.jsx. Timing: src/timeline.js. Rules: engine/STYLE.md.
import React from "react";
import { Composition, registerRoot } from "remotion";
import { CardReel } from "./card.jsx";
import { FPS, timeline } from "./timeline.js";

const ctx = require.context("../../../content", true, /^\.\/[^/]+\/reel\.json$/);
const reels = ctx.keys().map(k => ({ id: k.split("/")[1], reel: ctx(k) }));

const Root = () => (
  <>
    {reels.map(({ id, reel }) => (
      <Composition key={id} id={id} component={CardReel} fps={FPS} width={1080} height={1920}
        defaultProps={{ reel, voice: null, voiceover: null, timing: null }}
        calculateMetadata={({ props }) => {
          const T = timeline(props.timing);
          return { durationInFrames: T.end, props: { ...props, T } };
        }} />
    ))}
  </>
);

registerRoot(Root);
