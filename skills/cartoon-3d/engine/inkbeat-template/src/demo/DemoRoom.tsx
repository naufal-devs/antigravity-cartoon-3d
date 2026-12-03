// DemoRoom: a dressed living room built from sets/room.tsx + sets/props.tsx, placed with sets/layout.ts and checked
// with checkLayout() (a red box lists any problem right in the still, so the storyboard catches it). One character
// walks in from the door along a path that avoids the furniture; the other holds a mug with analytic IK.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CAST } from "../inkbeat/char/cast";
import { Character3D, headOf } from "../inkbeat/char/Character3D";
import { CastLight } from "../inkbeat/core/castLight";
import { useFonts } from "../inkbeat/core/frame";
import { holdInFront } from "../inkbeat/core/ik";
import { walkAlong } from "../inkbeat/core/locomotion";
import { moodOf } from "../inkbeat/core/moods";
import { aim } from "../inkbeat/core/rig";
import { View } from "../inkbeat/core/View";
import { againstWall, charAt, checkLayout, place, sitOn } from "../inkbeat/sets/layout";
import { Bookshelf, Cabinet, CoffeeTable, FloorLamp, Frame, Plant, Rug, Sofa, TVStand, WallClock } from "../inkbeat/sets/props";
import { Room, onWallOf } from "../inkbeat/sets/room";
import type { RoomSpec } from "../inkbeat/sets/room";
import type { V3 } from "../inkbeat/types";

export const ROOM_FRAMES = 150;
const ROOM: RoomSpec = { w: 6, d: 5, h: 2.7, wall: "#e9c9a0", dado: "#b9866a", floor: "planks", lamp: 0.8, windows: [{ wall: "back", x: 1.9 }], door: { wall: "left", z: 1.2, open: 0.8 } };
const WALK_PATH: [number, number][] = [[-2.7, 1.2], [-1.4, 0.9], [-0.4, 0.2]];
const KID_AT: V3 = [1.5, 0, 0.5];

// the layout as data: what the storyboard check sees is exactly what gets drawn
const LAYOUT = [
  place("rug", [0.3, 0, -0.6], 0, "rug"),
  againstWall(ROOM, "back", 0.5, "sofa", 0.02, "sofa"),
  place("coffeeTable", [0.5, 0, -1.15], 0, "coffeeTable"),
  againstWall(ROOM, "left", -1.1, "bookshelf", 0.02, "bookshelf"),
  againstWall(ROOM, "back", -0.85, "floorLamp", 0.05, "floorLamp"),
  againstWall(ROOM, "back", -1.9, "cabinet", 0.02, "cabinet"),
  againstWall(ROOM, "back", 2.55, "plant", 0.04, "plant"),
  againstWall(ROOM, "right", -0.4, "tvStand", 0.02, "tvStand"),
  charAt("kid", KID_AT),
];
const ISSUES = checkLayout(LAYOUT, { room: ROOM, paths: [{ id: "adult", path: WALK_PATH, radius: 0.22 }] });
const at = (id: string) => LAYOUT.find((x) => x.id === id)!;

export const DemoRoom: React.FC = () => {
  const ready = useFonts();
  const f = useCurrentFrame();
  if (!ready) return <AbsoluteFill style={{ background: "#1a1220" }} />;
  const t = f / 30;
  const m = moodOf("lamp");
  const a = CAST.adult;
  const k = CAST.kid;
  const w = walkAlong({ path: WALK_PATH, start: 0.3, t, height: a.height });
  const kidYaw = Math.atan2(w.position[0] - KID_AT[0], w.position[2] - KID_AT[2]);
  const mug = holdInFront({ position: KID_AT, yaw: kidYaw, height: k.height, build: k.build, up: 0.42, forward: 0.16 });
  const e = CAST.elder;
  const seat = sitOn(at("sofa"), e.height, { offset: -0.45 });
  const cam = aim([0.35, 1.7, 6.3], [0.1, 0.9, -0.5], 52, 0.45);
  const clock = onWallOf(ROOM, "back", -1.9, 1.95);
  const fr1 = onWallOf(ROOM, "back", 0.1, 1.55);
  const fr2 = onWallOf(ROOM, "back", 0.95, 1.6);
  return (
    <AbsoluteFill style={{ background: "#1a1220" }}>
      <View mood={m} cam={cam} t={t} focus={headOf(w.position, a.height, a.build)} blur={0.35}>
        <Room {...ROOM}>
          <Rug p={at("rug").p} />
          <Sofa p={at("sofa").p} yaw={at("sofa").yaw} color="#c8645a" />
          <CoffeeTable p={at("coffeeTable").p} />
          <Bookshelf p={at("bookshelf").p} yaw={at("bookshelf").yaw} seed={5} />
          <FloorLamp p={at("floorLamp").p} on={1} />
          <Cabinet p={at("cabinet").p} yaw={at("cabinet").yaw} />
          <Plant p={at("plant").p} h={1.1} />
          <TVStand p={at("tvStand").p} yaw={at("tvStand").yaw} />
          <WallClock p={clock.p} yaw={clock.yaw} t={t} />
          <Frame p={fr1.p} yaw={fr1.yaw} w={0.55} h={0.42} seed={2} />
          <Frame p={fr2.p} yaw={fr2.yaw} w={0.38} h={0.5} seed={7} />
        </Room>
        <Character3D {...a} position={w.position} yaw={w.yaw} t={t} face={{ eyes: "open", mouth: "smile" }} pose={{ walk: w.phase, walkAmt: w.amount }} faceCamera={w.done ? cam.pos : undefined} />
        <Character3D {...k} position={KID_AT} yaw={kidYaw} t={t + 2} face={{ eyes: "open", mouth: "grin" }} pose={{ ...mug.pose }} hold="mug" />
        <Character3D {...e} position={seat.position} yaw={seat.yaw} t={t + 5} face={{ eyes: "open", mouth: "smile" }} pose={{ sit: seat.sit, headYaw: 25 }} />
        <CastLight at={headOf(w.position, a.height, a.build)} cam={cam.pos} mood={m} />
      </View>
      {ISSUES.length ? (
        <div style={{ position: "absolute", left: 40, top: 40, right: 40, background: "rgba(200,30,30,.85)", color: "#fff", font: "600 30px Poppins", padding: 20, borderRadius: 16 }}>
          LAYOUT: {ISSUES.join(" · ")}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
