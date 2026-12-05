// DemoSpin: clean object motion. A tire turning about its own axle (tilt kept outside the spin: no wobble), a parcel
// that is not round swinging ±35° instead of a full turn, both placed with row() from their real sizes, and the
// scene + frame checks drawn on screen (a red box = a problem to fix before the storyboard).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useFonts } from "../inkbeat/core/frame";
import { M, boxG, cylG, torG } from "../inkbeat/core/kit";
import { Spin, row } from "../inkbeat/core/motion";
import { moodOf } from "../inkbeat/core/moods";
import { aim } from "../inkbeat/core/rig";
import { checkScene, frameCheck, sphereB, boxB } from "../inkbeat/core/scenecheck";
import { View } from "../inkbeat/core/View";

export const SPIN_FRAMES = 120;
const TIRE_R = 0.5;
const BOX: [number, number, number] = [0.7, 0.5, 0.5];
const X = row([{ id: "tire", w: TIRE_R * 2 }, { id: "box", w: Math.hypot(BOX[0], BOX[2]) }], 0.25);
const P_TIRE: [number, number, number] = [X.tire, 0.95, 0];
const P_BOX: [number, number, number] = [X.box, 0.95, 0];

export const DemoSpin: React.FC = () => {
  const ready = useFonts();
  const f = useCurrentFrame();
  if (!ready) return <AbsoluteFill style={{ background: "#1a1220" }} />;
  const t = f / 30;
  const m = moodOf("day");
  const cam = aim([0.1, 1.4, 6.4], [0, 0.95, 0], 36, 0.42);
  // the box swings, so its footprint is the circle that contains it at any angle (hypot of w and d)
  const issues = [
    ...checkScene(() => [sphereB("tire", P_TIRE, TIRE_R), boxB("box", P_BOX, [Math.hypot(BOX[0], BOX[2]), BOX[1], Math.hypot(BOX[0], BOX[2])])], 0, 4),
    ...frameCheck(cam, [{ id: "tire", c: P_TIRE, r: TIRE_R }, { id: "box", c: P_BOX, r: 0.45 }]),
  ];
  return (
    <AbsoluteFill style={{ background: "#1a1220" }}>
      <View mood={m} cam={cam} t={t} focus={[0, 1, 0]} blur={0.2}>
        <M g={boxG(14, 0.1, 10)} c="#e8dcc8" tex="plaster" p={[0, -0.05, -1]} />
        <M g={boxG(14, 5, 0.2)} c="#b8d0e0" tex="plaster" p={[0, 2.4, -2.4]} />
        {/* the tire: built centred on its axle (the pivot), spun about z, tilted 20° outside the spin */}
        <Spin t={t} axis="z" rpm={30} start={0.3} stop={3.3} position={P_TIRE} tilt={[0, 0.35, 0]}>
          <M g={torG(TIRE_R - 0.13, 0.13)} c="#1e293b" />
          <M g={cylG(0.25, 0.25, 0.12, 24)} c="#94a3b8" tex="metal" r={[Math.PI / 2, 0, 0]} />
          {[0, 1, 2, 3, 4].map((i) => (
            <M key={i} g={cylG(0.03, 0.03, 0.14, 10)} c="#1e293b" p={[Math.cos((i / 5) * Math.PI * 2) * 0.15, Math.sin((i / 5) * Math.PI * 2) * 0.15, 0]} r={[Math.PI / 2, 0, 0]} />
          ))}
        </Spin>
        {/* the parcel is not round: swing ±35° about its own centre instead of spinning */}
        <Spin t={t} axis="y" swing={35} hz={0.4} start={0.3} position={P_BOX} tilt={[0.12, 0, 0]}>
          <M g={boxG(...BOX)} c="#c89256" tex="paper" />
          <M g={boxG(BOX[0] + 0.02, 0.05, 0.1)} c="#e7ca88" p={[0, BOX[1] / 2, 0]} />
        </Spin>
      </View>
      {issues.length ? (
        <div style={{ position: "absolute", left: 40, top: 40, right: 40, background: "rgba(200,30,30,.85)", color: "#fff", font: "600 30px Poppins", padding: 20, borderRadius: 16 }}>
          SCENE: {issues.join(" · ")}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
