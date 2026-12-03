// Camera smoothness: measure a camera path and smooth it. Every camera in a project is a pure function of t, so we can
// sample it and check it BEFORE rendering: no snaps, no whip-speed drifts, no zoom pumping, no shaky follow.
//   const report = cameraReport((t) => shotCam(t), 0, 4.2);   // console.table(report) in a test or a still overlay
//   const cam = smoothed((t) => followCam(t), t);               // a follow camera without jitter (deterministic)
import type { Cam } from "./rig";

/** limits for a SMOOTH camera (per second), per style. "shorts" = the energetic 9:16 beat rig (moves are fast but always
 *  eased: no snaps); "calm" = 16:9 films, dialogue, slow reveals. Whip pans and punch-ins are the only allowed
 *  exceptions: pass their windows in `allow`. Every value is measured at a 1.7 m character scale. */
export const CAM_PROFILES = {
  shorts: { maxTurn: 80, maxTurnAccel: 600, maxMove: 5, maxMoveAccel: 40, maxZoom: 20, maxRoll: 6 },
  calm: { maxTurn: 45, maxTurnAccel: 220, maxMove: 2.2, maxMoveAccel: 9, maxZoom: 12, maxRoll: 3 },
} as const;
export const CAM_LIMITS = CAM_PROFILES.calm;
type Limits = (typeof CAM_PROFILES)[keyof typeof CAM_PROFILES];

const sub = (a: number[], b: number[]) => a.map((v, i) => v - b[i]);
const len = (a: number[]) => Math.hypot(...a);
const dir = (c: Cam) => {
  const d = sub(c.look, c.pos);
  const L = len(d) || 1;
  return d.map((v) => v / L);
};
const angle = (a: number[], b: number[]) => (Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) * 180) / Math.PI;

export type CamReport = { maxTurn: number; maxTurnAccel: number; maxMove: number; maxMoveAccel: number; maxZoom: number; maxRoll: number; problems: string[] };

/** sample a camera from t0 to t1 at `rate` samples per second (default 4× the frame rate) and measure it */
export const cameraReport = (cam: (t: number) => Cam, t0: number, t1: number, o: { rate?: number; allow?: [number, number][]; profile?: keyof typeof CAM_PROFILES } = {}): CamReport => {
  const rate = o.rate ?? 120;
  const dt = 1 / rate;
  const allowed = (t: number) => (o.allow ?? []).some(([a, b]) => t >= a && t <= b);
  let prevTurn = 0;
  let prevMove = 0;
  const r: CamReport = { maxTurn: 0, maxTurnAccel: 0, maxMove: 0, maxMoveAccel: 0, maxZoom: 0, maxRoll: 0, problems: [] };
  let c0 = cam(t0);
  for (let t = t0 + dt, i = 0; t <= t1; t += dt, i++) {
    const c1 = cam(t);
    const turn = angle(dir(c0), dir(c1)) / dt;
    const move = len(sub(c1.pos, c0.pos)) / dt;
    const zoom = Math.abs(c1.fov - c0.fov) / dt;
    const roll = Math.abs(c1.roll ?? 0);
    const tA = i > 0 ? Math.abs(turn - prevTurn) / dt : 0;
    const mA = i > 0 ? Math.abs(move - prevMove) / dt : 0;
    if (!allowed(t)) {
      r.maxTurn = Math.max(r.maxTurn, turn);
      r.maxTurnAccel = Math.max(r.maxTurnAccel, tA);
      r.maxMove = Math.max(r.maxMove, move);
      r.maxMoveAccel = Math.max(r.maxMoveAccel, mA);
      r.maxZoom = Math.max(r.maxZoom, zoom);
      r.maxRoll = Math.max(r.maxRoll, roll);
    }
    prevTurn = turn;
    prevMove = move;
    c0 = c1;
  }
  const L: Limits = CAM_PROFILES[o.profile ?? "calm"];
  if (r.maxTurn > L.maxTurn) r.problems.push(`turns ${r.maxTurn.toFixed(0)}°/s (limit ${L.maxTurn})`);
  if (r.maxTurnAccel > L.maxTurnAccel) r.problems.push(`snaps: turn accel ${r.maxTurnAccel.toFixed(0)}°/s² (limit ${L.maxTurnAccel})`);
  if (r.maxMove > L.maxMove) r.problems.push(`moves ${r.maxMove.toFixed(2)} m/s (limit ${L.maxMove})`);
  if (r.maxMoveAccel > L.maxMoveAccel) r.problems.push(`jerks: move accel ${r.maxMoveAccel.toFixed(1)} m/s² (limit ${L.maxMoveAccel})`);
  if (r.maxZoom > L.maxZoom) r.problems.push(`zoom pumps ${r.maxZoom.toFixed(1)}°/s (limit ${L.maxZoom})`);
  if (r.maxRoll > L.maxRoll) r.problems.push(`roll ${r.maxRoll.toFixed(1)}° (limit ${L.maxRoll})`);
  return r;
};

/** a deterministic, critically damped follow of any camera: simulated from `start` to t with a fixed step every call,
 *  so it is still a pure function of t (no state between frames). `hz` ≈ how fast it catches up (1–2.5 for a follow
 *  camera, lower = floatier). It removes snaps and the jitter of a lens chasing a walking character. */
export const smoothed = (cam: (t: number) => Cam, t: number, hz = 1.4, start = 0, step = 1 / 240): Cam => {
  const w = 2 * Math.PI * hz;
  const c0 = cam(start);
  // two critically damped springs in a row: the second follows the first, so even the acceleration stays smooth
  const a = [...c0.pos, ...c0.look, c0.fov, c0.roll ?? 0];
  const va = a.map(() => 0);
  const x = [...a];
  const v = a.map(() => 0);
  const n = Math.max(0, Math.round((t - start) / step));
  for (let i = 1; i <= n; i++) {
    const c = cam(start + i * step);
    const target = [...c.pos, ...c.look, c.fov, c.roll ?? 0];
    for (let k = 0; k < x.length; k++) {
      va[k] += (w * w * (target[k] - a[k]) - 2 * w * va[k]) * step;
      a[k] += va[k] * step;
      v[k] += (w * w * (a[k] - x[k]) - 2 * w * v[k]) * step;
      x[k] += v[k] * step;
    }
  }
  return { pos: [x[0], x[1], x[2]], look: [x[3], x[4], x[5]], fov: x[6], roll: x[7] };
};
