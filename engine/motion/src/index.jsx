// Registers one composition per content/<piece>/reel.json (id = folder name).
// Style and timing: src/card.jsx. Rules: engine/STYLE.md.
import React from "react";
import { Composition, registerRoot } from "remotion";
import { CardReel, T } from "./card.jsx";

const ctx = require.context("../../../content", true, /^\.\/[^/]+\/reel\.json$/);
const reels = ctx.keys().map(k => ({ id: k.split("/")[1], reel: ctx(k) }));

const Root = () => (
  <>
    {reels.map(({ id, reel }) => (
      <Composition key={id} id={id} component={CardReel} defaultProps={{ reel, voice: null }} durationInFrames={T.end} fps={30} width={1080} height={1920} />
    ))}
  </>
);

registerRoot(Root);
