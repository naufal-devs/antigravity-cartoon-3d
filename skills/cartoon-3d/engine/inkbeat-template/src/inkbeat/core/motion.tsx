// Object motion that stays clean: spins about the object's own centre on ONE axis, tilt kept separate from the spin,
// constant speed with eased start / stop, shortest-path turns, oscillation for objects that are not round, and
// size-driven placement (row / stack) so objects never overlap by guesswork.
//   <Spin t={t} axis="y" rpm={8} tilt={[0.16, 0, 0]} pivot={[0, 0.3, 0]}> <Parcel /> </Spin>
//   const xs = row([{ id: "big", w: 1.3 }, { id: "small", w: 0.67 }], 0.18);   // centres from real widths + gap
import React from "react";
import * as THREE from "three";
import type { V3 } from "../types";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (u: number) => {
  const x = clamp(u);
  return x * x * (3 - 2 * x);
};

/**
 * the angle (radians) of a spin that eases in over `ease` s, runs at `rpm`, and eases out at `stop` (if given).
 * The integral of an eased speed: no jump in angle and no jump in speed.
 */
export const spinAngle = (t: number, rpm: number, o: { start?: number; stop?: number; ease?: number } = {}) => {
  const w = (rpm * 2 * Math.PI) / 60;
  const s = o.start ?? 0;
  const e = Math.max(0.05, o.ease ?? 0.5);
  // ∫ smoothstep(u) du = u³ − u⁴/2 : the distance covered while the speed ramps from 0 to 1 (or 1 to 0)
  const ramp = (x: number) => {
    const u = clamp(x / e);
    return e * (u * u * u - 0.5 * u * u * u * u);
  };
  const run = (x: number) => (x <= 0 ? 0 : x < e ? ramp(x) : e * 0.5 + (x - e));
  const end = o.stop ?? Infinity;
  let d = run(Math.min(t, end) - s);
  if (t > end) {
    const x = Math.min(t - end, e);
    d += x - ramp(x); // slowing down: ∫ (1 − smoothstep)
  }
  return d * w;
};

const AXES = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };

/**
 * Spin children about ONE axis through `pivot` (the object's centre in its own coordinates). The `tilt` is applied
 * OUTSIDE the spin, so the axis stays put and the motion is symmetric (no wobble). Build the children centred on the
 * pivot. For objects that are not round (a box with a label, a phone), prefer `swing` (an oscillation of ±deg).
 */
export const Spin: React.FC<{
  t: number;
  axis?: "x" | "y" | "z";
  rpm?: number;
  /** oscillate ±swing degrees at `hz` instead of a full turn */
  swing?: number;
  hz?: number;
  start?: number;
  stop?: number;
  ease?: number;
  pivot?: V3;
  tilt?: V3;
  position?: V3;
  children: React.ReactNode;
}> = ({ t, axis = "y", rpm = 8, swing, hz = 0.35, start, stop, ease, pivot = [0, 0, 0], tilt = [0, 0, 0], position = [0, 0, 0], children }) => {
  const ang = swing !== undefined ? ((swing * Math.PI) / 180) * Math.sin(2 * Math.PI * hz * (t - (start ?? 0))) * smooth((t - (start ?? 0)) / Math.max(0.05, ease ?? 0.5)) : spinAngle(t, rpm, { start, stop, ease });
  const q = new THREE.Quaternion().setFromAxisAngle(AXES[axis], ang);
  return (
    <group position={[position[0] + pivot[0], position[1] + pivot[1], position[2] + pivot[2]]} rotation={tilt}>
      <group quaternion={q}>
        <group position={[-pivot[0], -pivot[1], -pivot[2]]}>{children}</group>
      </group>
    </group>
  );
};

/** shortest signed difference between two angles (radians) */
export const angleDelta = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
/** turn from `from` toward `to` by fraction k along the SHORT way (never a 350° spin to turn 10°) */
export const lerpAngle = (from: number, to: number, k: number) => from + angleDelta(from, to) * clamp(k);

/** centres along x for items of width w (left to right) with `gap` between their edges, centred on `center` */
export const row = (items: { id: string; w: number }[], gap: number, center = 0) => {
  const total = items.reduce((s, it) => s + it.w, 0) + gap * (items.length - 1);
  let x = center - total / 2;
  const out: Record<string, number> = {};
  for (const it of items) {
    out[it.id] = x + it.w / 2;
    x += it.w + gap;
  }
  return out;
};
/** centres along y for items of height h stacked from `base` upward with `gap` between them */
export const stack = (items: { id: string; h: number }[], gap: number, base = 0) => {
  let y = base;
  const out: Record<string, number> = {};
  for (const it of items) {
    out[it.id] = y + it.h / 2;
    y += it.h + gap;
  }
  return out;
};
