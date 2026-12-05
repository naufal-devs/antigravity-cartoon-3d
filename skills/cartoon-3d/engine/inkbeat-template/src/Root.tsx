import React from "react";
import { Composition } from "remotion";
import { Demo, DEMO_MOODS } from "./demo/Demo";
import { DemoCast } from "./demo/DemoCast";
import { DemoMove, MOVE_FRAMES } from "./demo/DemoMove";
import { DemoWalkSheet } from "./demo/DemoWalkSheet";
import { DemoWalk, WALK_FRAMES } from "./demo/DemoWalk";
import { DemoRoom, ROOM_FRAMES } from "./demo/DemoRoom";
import { DemoSpin, SPIN_FRAMES } from "./demo/DemoSpin";
import { SUB } from "./inkbeat/core/frame";

// DemoHero: a low hero framing with foreground props. Demo: one still. Demo-<mood>: the same frame in each act light. DemoWide: the whole set.
// DemoCast: the three example characters in a row (a landscape family sheet).
// DemoMove: a 3 s beat-rig move (sharp). DemoMoveSub: the same at SUB × fps for motion blur (average with ffmpeg tmix).
export const Root: React.FC = () => (
  <>
    <Composition id="Demo" component={Demo} durationInFrames={30} fps={30} width={1080} height={1920} defaultProps={{ mood: "day", wide: false }} />
    <Composition id="DemoHero" component={Demo} durationInFrames={30} fps={30} width={1080} height={1920} defaultProps={{ mood: "dusk", wide: false, hero: true }} />
    <Composition id="DemoWide" component={Demo} durationInFrames={30} fps={30} width={1080} height={1920} defaultProps={{ mood: "day", wide: true }} />
    {DEMO_MOODS.map((m) => (
      <Composition key={m} id={`Demo-${m}`} component={Demo} durationInFrames={30} fps={30} width={1080} height={1920} defaultProps={{ mood: m, wide: false }} />
    ))}
    <Composition id="DemoCast" component={DemoCast} durationInFrames={30} fps={30} width={1920} height={1080} defaultProps={{ mood: "day" }} />
    <Composition id="DemoMove" component={DemoMove} durationInFrames={MOVE_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ sub: false }} />
    <Composition id="DemoWalkSheet" component={DemoWalkSheet} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ n: 6, yawDeg: 90 }} />
    <Composition id="DemoWalkSheet34" component={DemoWalkSheet} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ n: 6, yawDeg: 40 }} />
    <Composition id="DemoWalk" component={DemoWalk} durationInFrames={WALK_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ gait: "walk" }} />
    <Composition id="DemoRoom" component={DemoRoom} durationInFrames={ROOM_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="DemoArmFront" component={DemoWalkSheet} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ n: 3, yawDeg: 0, zoom: 2.4 }} />
    <Composition id="DemoArmSide" component={DemoWalkSheet} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ n: 3, yawDeg: 90, zoom: 2.4 }} />
    <Composition id="DemoSpin" component={DemoSpin} durationInFrames={SPIN_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="DemoMoveSub" component={DemoMove} durationInFrames={MOVE_FRAMES * SUB} fps={30 * SUB} width={1080} height={1920} defaultProps={{ sub: true }} />
  </>
);
