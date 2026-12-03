// DemoWalk: two characters walking along paths with turns (walkAlong + the gait rig), a following camera.
// Check: feet planted on the floor (no skating), knees bend forward, heel-strike / toe-off, arms swing opposite the
// legs with soft elbows, a smooth turn, ease-in at the start and ease-out at the end. 9:16, 4 s.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CAST } from "../inkbeat/char/cast";
import { Character3D, headOf } from "../inkbeat/char/Character3D";
import { CastLight } from "../inkbeat/core/castLight";
import { useFonts } from "../inkbeat/core/frame";
import { M, boxG } from "../inkbeat/core/kit";
import { walkAlong } from "../inkbeat/core/locomotion";
import { moodOf } from "../inkbeat/core/moods";
import { aim } from "../inkbeat/core/rig";
import { smoothed } from "../inkbeat/core/camcheck";
import { View } from "../inkbeat/core/View";

export const WALK_FRAMES = 120;

export const DemoWalk: React.FC<{ gait?: "walk" | "brisk" | "jog" | "stroll" | "sneak" }> = ({ gait = "walk" }) => {
  const ready = useFonts();
  const f = useCurrentFrame();
  if (!ready) return <AbsoluteFill style={{ background: "#1a1220" }} />;
  const t = f / 30;
  const m = moodOf("day");
  const a = CAST.adult;
  const k = CAST.kid;
  const wa = walkAlong({ path: [[-1.7, -0.6], [0.1, -0.3], [0.6, 1.0]], start: 0.2, t, height: a.height, gait });
  const wk = walkAlong({ path: [[1.9, -1.2], [0.6, -1.0], [-0.6, -1.4]], start: 0.6, t, height: k.height, gait: "brisk" });
  // a follow camera through smoothed(): it trails the walker softly, never glued to it (rules §4)
  const rawCam = (tt: number) => {
    const p = walkAlong({ path: [[-1.7, -0.6], [0.1, -0.3], [0.6, 1.0]], start: 0.2, t: tt, height: a.height, gait }).position;
    const fx = p[0] * 0.35;
    const fz = p[2] * 0.25;
    return aim([fx + 0.3, 1.6, fz + 6.4], [fx, 0.8, fz - 0.3], 36, 0.42);
  };
  const cam = smoothed(rawCam, t, 1.1);
  return (
    <AbsoluteFill style={{ background: "#1a1220" }}>
      <View mood={m} cam={cam} t={t} focus={headOf(wa.position, a.height, a.build)} blur={0.3}>
        <M g={boxG(14, 0.1, 10)} c="#c9b89c" tex="planks" p={[0, -0.05, -1]} />
        <M g={boxG(14, 4, 0.2)} c="#9fb6c8" tex="plaster" p={[0, 2, -3.6]} />
        <Character3D {...a} position={wa.position} yaw={wa.yaw} t={t} face={{ eyes: "open", mouth: "smile" }} pose={{ walk: wa.phase, walkAmt: wa.amount, gait }} />
        <Character3D {...k} position={wk.position} yaw={wk.yaw} t={t + 3} face={{ eyes: "open", mouth: "grin" }} pose={{ walk: wk.phase, walkAmt: wk.amount, gait: "brisk" }} />
        <CastLight at={headOf(wa.position, a.height, a.build)} cam={cam.pos} mood={m} />
      </View>
    </AbsoluteFill>
  );
};
