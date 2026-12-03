// Room: an interior in one component. Floor, back + side walls (never coplanar: walls are inset 1 cm from each other),
// skirting boards, an optional ceiling with a lamp (no "missing ceiling" when the camera looks up), windows that show
// an outside view, a door. Dimensions in metres; the floor is y = 0, the room is centred on x, the back wall at
// z = -depth/2. Dress it with sets/props.tsx and place props with sets/layout.ts.
//   <Room w={6} d={5} h={2.7} wall="#e8c8a0" floor="planks" windows={[{ wall: "back", x: -1.2 }]} door={{ wall: "left", z: 0.6 }} />
import React from "react";
import { boxG, coreMat, cylG, M, sphG } from "../core/kit";
import type { TexKind } from "../mat/materials";
import type { V3 } from "../types";

export type WallSide = "back" | "left" | "right";
export type RoomSpec = {
  w?: number;
  d?: number;
  h?: number;
  wall?: string;
  wallTex?: TexKind;
  /** a second color below the dado rail (0 = none) */
  dado?: string;
  floor?: TexKind;
  floorColor?: string;
  ceiling?: boolean;
  /** a hanging ceiling lamp (on 0..1) */
  lamp?: number;
  windows?: { wall: WallSide; x?: number; z?: number; w?: number; h?: number; sill?: number; night?: boolean }[];
  door?: { wall: WallSide; x?: number; z?: number; color?: string; open?: number };
};

/** world transform of a point on a wall: u = position along the wall (m from its centre), y = height */
export const onWallOf = (spec: RoomSpec, wall: WallSide, u: number, y: number, out = 0.012): { p: V3; yaw: number } => {
  const w = spec.w ?? 6;
  const d = spec.d ?? 5;
  if (wall === "back") return { p: [u, y, -d / 2 + out], yaw: 0 };
  if (wall === "left") return { p: [-w / 2 + out, y, u], yaw: Math.PI / 2 };
  return { p: [w / 2 - out, y, u], yaw: -Math.PI / 2 };
};

const RoomWindow: React.FC<{ w: number; h: number; night?: boolean }> = ({ w, h, night }) => (
  <group>
    {/* the outside: a soft sky and a far roofline, so a window never shows a flat void */}
    <mesh geometry={boxG(w, h, 0.01)} material={coreMat(night ? "#24345e" : "#bfe6ff", night ? 0.9 : 0.95)} position={[0, 0, -0.02]} />
    <mesh geometry={boxG(w, h * 0.28, 0.01)} material={coreMat(night ? "#18203f" : "#8fb88a", 0.9)} position={[0, -h * 0.36, -0.015]} />
    {[-1, 1].map((s) => <M key={s} g={boxG(w + 0.12, 0.07, 0.07)} c="#f4efe4" tex="wood" p={[0, (s * (h + 0.07)) / 2, 0.02]} />)}
    {[-1, 1].map((s) => <M key={s} g={boxG(0.07, h, 0.07)} c="#f4efe4" tex="wood" p={[(s * (w + 0.05)) / 2, 0, 0.02]} />)}
    <M g={boxG(0.045, h, 0.05)} c="#f4efe4" tex="wood" p={[0, 0, 0.022]} />
    <M g={boxG(w + 0.26, 0.06, 0.2)} c="#e8dcc8" tex="wood" p={[0, -h / 2 - 0.08, 0.1]} />
    {/* curtains */}
    {[-1, 1].map((s) => <M key={s} g={boxG(0.28, h + 0.3, 0.05)} c="#d88a6a" tex="fabric" p={[s * (w / 2 + 0.2), 0.05, 0.08]} />)}
    <M g={cylG(0.02, 0.02, w + 0.9, 8)} c="#5a4a3a" tex="metal" p={[0, h / 2 + 0.22, 0.09]} r={[0, 0, Math.PI / 2]} />
  </group>
);

export const Room: React.FC<RoomSpec & { children?: React.ReactNode }> = (spec) => {
  const w = spec.w ?? 6;
  const d = spec.d ?? 5;
  const h = spec.h ?? 2.7;
  const wall = spec.wall ?? "#e8c8a0";
  const wt = spec.wallTex ?? "plaster";
  const T = 0.12; // wall thickness
  return (
    <group>
      {/* the floor runs 6 m toward the camera so a wide lens never sees past its edge */}
      <M g={boxG(w + 0.6, 0.1, d + 6.3)} c={spec.floorColor ?? "#c9a47a"} tex={spec.floor ?? "planks"} p={[0, -0.05, 3]} cast={false} />
      {/* back wall, then the side walls inset by 1 cm so no faces are coplanar (flicker) */}
      <M g={boxG(w + 2 * T, h, T)} c={wall} tex={wt} p={[0, h / 2, -d / 2 - T / 2]} />
      <M g={boxG(T, h - 0.01, d)} c={wall} tex={wt} p={[-w / 2 - T / 2 + 0.01, h / 2, 0]} />
      <M g={boxG(T, h - 0.01, d)} c={wall} tex={wt} p={[w / 2 + T / 2 - 0.01, h / 2, 0]} />
      {spec.dado ? (
        <>
          <M g={boxG(w, 0.9, 0.02)} c={spec.dado} tex="wood" p={[0, 0.45, -d / 2 + 0.011]} />
          <M g={boxG(w, 0.04, 0.04)} c="#f4efe4" tex="wood" p={[0, 0.92, -d / 2 + 0.03]} />
        </>
      ) : null}
      {/* skirting boards */}
      <M g={boxG(w, 0.1, 0.03)} c="#f4efe4" tex="wood" p={[0, 0.05, -d / 2 + 0.016]} />
      {[-1, 1].map((s) => <M key={s} g={boxG(0.03, 0.1, d - 0.04)} c="#f4efe4" tex="wood" p={[s * (w / 2 - 0.016), 0.05, 0]} />)}
      {spec.ceiling !== false ? <M g={boxG(w + 0.3, 0.08, d + 0.3)} c="#f4efe4" tex="plaster" p={[0, h + 0.04, 0]} cast={false} /> : null}
      {spec.lamp !== undefined ? (
        <group position={[0, h, 0]}>
          <M g={cylG(0.008, 0.008, 0.6, 6)} c="#2a2a2a" p={[0, -0.3, 0]} />
          <M g={cylG(0.08, 0.26, 0.2, 20, true)} c="#f4e2b8" tex="fabric" p={[0, -0.68, 0]} side={2} />
          <mesh geometry={sphG(0.06, 12)} material={coreMat("#ffe0a0", 0.6 + 0.6 * spec.lamp)} position={[0, -0.72, 0]} />
          {spec.lamp > 0 ? <pointLight position={[0, -0.8, 0]} color="#ffc878" intensity={5 * spec.lamp} distance={7} decay={2} /> : null}
        </group>
      ) : null}
      {(spec.windows ?? []).map((win, i) => {
        const o = onWallOf(spec, win.wall, win.wall === "back" ? win.x ?? 0 : win.z ?? 0, (win.sill ?? 0.9) + (win.h ?? 1.2) / 2, 0.02);
        return (
          <group key={i} position={o.p} rotation={[0, o.yaw, 0]}>
            <RoomWindow w={win.w ?? 1.1} h={win.h ?? 1.2} night={win.night} />
          </group>
        );
      })}
      {spec.door
        ? (() => {
            const dr = spec.door;
            const o = onWallOf(spec, dr.wall, dr.wall === "back" ? dr.x ?? 0 : dr.z ?? 0, 0, 0.02);
            return (
              <group position={o.p} rotation={[0, o.yaw, 0]}>
                {[-1, 1].map((s) => <M key={s} g={boxG(0.08, 2.15, 0.08)} c="#f4efe4" tex="wood" p={[s * 0.5, 1.075, 0.02]} />)}
                <M g={boxG(1.08, 0.08, 0.08)} c="#f4efe4" tex="wood" p={[0, 2.19, 0.02]} />
                <group position={[-0.45, 0, 0.03]} rotation={[0, -(dr.open ?? 0) * 1.4, 0]}>
                  <M g={boxG(0.9, 2.1, 0.05)} c={dr.color ?? "#8a5a3a"} tex="planks" p={[0.45, 1.05, 0]} />
                  <M g={sphG(0.035, 10)} c="#e0c070" p={[0.82, 1.0, 0.05]} />
                </group>
              </group>
            );
          })()
        : null}
      {spec.children}
    </group>
  );
};
