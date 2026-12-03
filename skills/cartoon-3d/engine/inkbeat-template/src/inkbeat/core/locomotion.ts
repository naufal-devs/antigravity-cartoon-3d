// Locomotion: move a character along a path with feet that stay planted. The walk phase is derived from the distance
// travelled (phase = distance / strideWorld * 2π), so the stance foot never slides on the floor. Corners are rounded,
// the body turns smoothly into each new direction, and the gait eases in at the start and out at the end.
//   const w = walkAlong({ path: [[-2, 0], [0, 0.5], [2, 0]], start: 1.0, speed: 1.1, t, height: CAST.adult.height });
//   <Character3D {...CAST.adult} position={w.position} yaw={w.yaw} pose={{ walk: w.phase, walkAmt: w.amount, gait: "walk" }} />
import { gaitOf } from "../char/gait";
import type { GaitKind, GaitParams } from "../char/gait";
import type { V3 } from "../types";

export type WalkState = { position: V3; yaw: number; phase: number; amount: number; done: boolean; distance: number };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** natural walking speed for a character of this height and gait, m/s (cadence ≈ 1.8 strides/s for a walk) */
export const naturalSpeed = (height: number, gait?: GaitKind | Partial<GaitParams>) => {
  const g = gaitOf(gait);
  const cadence = g.stance < 0.5 ? 1.45 : g.stride < 0.35 ? 0.85 : 0.95; // strides per second
  return g.stride * height * cadence;
};

/**
 * Where a walker is at time t. path: XZ waypoints on the floor (y = floorY). start: when the walk begins (s).
 * speed: m/s (default: naturalSpeed). ease: metres used to speed up / slow down at the ends.
 * Before `start` the walker stands at the first point facing the first segment; after the end it stands at the last.
 */
export const walkAlong = (o: {
  path: [number, number][];
  start: number;
  t: number;
  height?: number;
  speed?: number;
  gait?: GaitKind | Partial<GaitParams>;
  ease?: number;
  floorY?: number;
  /** turn radius at corners, metres */
  corner?: number;
}): WalkState => {
  const h = o.height ?? 1.7;
  const g = gaitOf(o.gait);
  const v = o.speed ?? naturalSpeed(h, o.gait);
  const pts = o.path;
  const segs: { a: [number, number]; b: [number, number]; len: number; yaw: number }[] = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 1e-6) continue;
    segs.push({ a, b, len, yaw: Math.atan2(b[0] - a[0], b[1] - a[1]) });
    total += len;
  }
  const y = o.floorY ?? 0;
  if (!segs.length) return { position: [pts[0][0], y, pts[0][1]], yaw: 0, phase: 0, amount: 0, done: true, distance: 0 };
  // distance along the path with an ease-in / ease-out of `ease` metres (constant acceleration)
  const e = Math.min(o.ease ?? 0.35, total / 2);
  const tAcc = (2 * e) / v; // time to cover the ease distance from rest
  const tCruise = (total - 2 * e) / v;
  const T = Math.max(0, o.t - o.start);
  let d: number;
  let speedFrac: number;
  if (T < tAcc) {
    d = (0.5 * v * T * T) / tAcc;
    speedFrac = T / tAcc;
  } else if (T < tAcc + tCruise) {
    d = e + v * (T - tAcc);
    speedFrac = 1;
  } else if (T < 2 * tAcc + tCruise) {
    const s = T - tAcc - tCruise;
    d = e + v * tCruise + v * s - (0.5 * v * s * s) / tAcc;
    speedFrac = 1 - s / tAcc;
  } else {
    d = total;
    speedFrac = 0;
  }
  d = clamp(d, 0, total);
  // position on the polyline + a smoothed heading around corners
  let acc = 0;
  let k = 0;
  while (k < segs.length - 1 && acc + segs[k].len < d) acc += segs[k++].len;
  const s = segs[k];
  const u = (d - acc) / s.len;
  const pos: V3 = [s.a[0] + (s.b[0] - s.a[0]) * u, y, s.a[1] + (s.b[1] - s.a[1]) * u];
  const r = o.corner ?? 0.45;
  let yaw = s.yaw;
  if (k < segs.length - 1 && s.len - (d - acc) < r) {
    const w = 0.5 * (1 - (s.len - (d - acc)) / r);
    yaw = s.yaw + wrap(segs[k + 1].yaw - s.yaw) * w;
  } else if (k > 0 && d - acc < r) {
    const w = 0.5 * (1 - (d - acc) / r);
    yaw = s.yaw + wrap(segs[k - 1].yaw - s.yaw) * w;
  }
  // phase from distance: the feet stay planted; the gait amount follows the speed during the ease
  const strideWorld = g.stride * h;
  const phase = (d / strideWorld) * Math.PI * 2;
  // blend the gait in over the first half stride and out over the last one (the stride length stays constant, so the
  // stance foot stays planted; only the very first and last half step are softened)
  const half = 0.5 * strideWorld;
  const sm = (x: number) => { const c = clamp(x); return c * c * (3 - 2 * c); };
  const amount = T <= 0 || d >= total ? 0 : Math.min(sm(d / half), sm((total - d) / half), 1);
  void speedFrac;
  return { position: pos, yaw, phase, amount, done: d >= total, distance: d };
};
