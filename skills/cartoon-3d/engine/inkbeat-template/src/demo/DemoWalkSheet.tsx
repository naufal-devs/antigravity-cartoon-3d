// DemoWalkSheet: one walk cycle as a contact sheet. The same character, side-on, at N evenly spaced phases of one
// stride, left to right. Use it to check knees (always bend forward), planted feet, arm swing and elbows by eye.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CAST } from "../inkbeat/char/cast";
import { Character3D } from "../inkbeat/char/Character3D";
import { useFonts } from "../inkbeat/core/frame";
import { M, boxG } from "../inkbeat/core/kit";
import { moodOf } from "../inkbeat/core/moods";
import { aim } from "../inkbeat/core/rig";
import { View } from "../inkbeat/core/View";

export const DemoWalkSheet: React.FC<{ n?: number; yawDeg?: number; zoom?: number }> = ({ n = 6, yawDeg = 90, zoom = 1 }) => {
  const ready = useFonts();
  if (!ready) return <AbsoluteFill style={{ background: "#1a1220" }} />;
  const m = moodOf("day");
  const span = 1.05;
  const cam = aim([0, 1.0, 9.5 / zoom], [0, 0.95, 0], 30, 0.5);
  const c = CAST.adult;
  return (
    <AbsoluteFill style={{ background: "#1a1220" }}>
      <View mood={m} cam={cam} t={0} focus={[0, 1, 0]} blur={0} width={1920} height={1080}>
        <M g={boxG(16, 0.1, 6)} c="#c9b89c" tex="planks" p={[0, -0.05, 0]} />
        <M g={boxG(16, 4, 0.2)} c="#9fb6c8" tex="plaster" p={[0, 2, -2.6]} />
        {Array.from({ length: n }, (_, i) => (
          <Character3D
            key={i}
            {...c}
            position={[(i - (n - 1) / 2) * span, 0, 0]}
            yaw={(yawDeg * Math.PI) / 180}
            face={{ eyes: "open", mouth: "smile", blink: false }}
            pose={{ walk: (i / n) * Math.PI * 2 }}
          />
        ))}
      </View>
    </AbsoluteFill>
  );
};
