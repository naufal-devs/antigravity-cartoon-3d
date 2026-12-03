// Gait: a real walk / jog cycle for Character3D. Fixed bone lengths, two-bone leg IK with the knee always bending
// forward, heel-strike -> flat -> toe-off -> swing foot roll, pelvis height that follows the legs (the walk bob comes
// from the geometry, not a sine), pelvis twist with chest counter-twist, and arms that swing opposite the legs with
// the elbow bending forward. Everything is a pure function of the phase, so frames stay deterministic.
//
// Feet stay planted when the phase advances with the distance walked: phase = distance / strideWorld * 2π.
// Use walkAlong() (core/locomotion.ts) to move a character along a path; it returns position, yaw and phase together.
//   <Character3D {...CAST.adult} position={w.position} yaw={w.yaw} pose={{ walk: w.phase, gait: "walk" }} />
import * as THREE from "three";
import { ANKLE_Y, FOOT_X, HIP_X, TORSO_R } from "./family";
import type { Layout } from "./skeleton";

export type GaitKind = "walk" | "stroll" | "brisk" | "jog" | "sneak";
export type GaitParams = {
  /** full stride (two steps) in fractions of the character height */
  stride: number;
  /** fraction of the cycle a foot is on the ground (walk ≈ 0.62, jog ≈ 0.42) */
  stance: number;
  /** peak foot lift during swing (fraction of height) */
  lift: number;
  /** arm swing at the shoulder (degrees, each way) */
  arm: number;
  /** extra elbow bend (degrees) at the front of the swing */
  elbow: number;
  /** pelvis twist about the vertical (degrees, each way); the chest turns back by half */
  twist: number;
  /** forward body lean (degrees) */
  lean: number;
  /** extra knee bend so the legs never lock straight (0..0.06 of leg length) */
  soft: number;
  /** heel-strike toe-up and toe-off heel-lift angles (degrees) */
  heel: number;
  toe: number;
};

export const GAITS: Record<GaitKind, GaitParams> = {
  walk: { stride: 0.46, stance: 0.62, lift: 0.045, arm: 24, elbow: 22, twist: 6, lean: 3, soft: 0.018, heel: 16, toe: 34 },
  stroll: { stride: 0.38, stance: 0.64, lift: 0.035, arm: 16, elbow: 14, twist: 4, lean: 1.5, soft: 0.015, heel: 12, toe: 26 },
  brisk: { stride: 0.54, stance: 0.6, lift: 0.055, arm: 32, elbow: 34, twist: 8, lean: 5, soft: 0.02, heel: 18, toe: 38 },
  jog: { stride: 0.7, stance: 0.42, lift: 0.1, arm: 38, elbow: 80, twist: 10, lean: 9, soft: 0.05, heel: 10, toe: 42 },
  sneak: { stride: 0.3, stance: 0.68, lift: 0.06, arm: 10, elbow: 50, twist: 3, lean: 10, soft: 0.06, heel: 8, toe: 30 },
};
export const gaitOf = (g?: GaitKind | Partial<GaitParams>): GaitParams =>
  typeof g === "string" ? GAITS[g] : { ...GAITS.walk, ...(g ?? {}) };

const D2R = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (u: number) => {
  const x = clamp(u);
  return x * x * (3 - 2 * x);
};
const fract = (x: number) => x - Math.floor(x);

/** foot geometry in the foot frame (ankle at the origin, +z toward the toes), fractions of height */
export const FOOT = { heelZ: -0.03, ballZ: 0.05, ankleY: ANKLE_Y };

export const legBones = (l: Layout) => {
  const len = l.hipY - ANKLE_Y;
  // a hair longer than the standing distance so a standing knee is soft, never hyper-straight
  return { thigh: len * 0.505, shin: len * 0.505 };
};

/** two-bone IK: joint position for a chain root->tip with lengths a, b, bending toward `pole` (unit-ish vector) */
export const twoBone = (root: THREE.Vector3, tip: THREE.Vector3, a: number, b: number, pole: THREE.Vector3) => {
  const d = tip.clone().sub(root);
  let L = d.length();
  const maxL = (a + b) * 0.9995;
  const minL = Math.abs(a - b) + 1e-4;
  const dir = L > 1e-6 ? d.clone().divideScalar(L) : new THREE.Vector3(0, -1, 0);
  L = Math.min(maxL, Math.max(minL, L));
  const along = (a * a - b * b + L * L) / (2 * L);
  const h = Math.sqrt(Math.max(0, a * a - along * along));
  const n = pole.clone().addScaledVector(dir, -pole.dot(dir));
  if (n.lengthSq() < 1e-8) n.set(0, 0, 1).addScaledVector(dir, -dir.z);
  n.normalize();
  const joint = root.clone().addScaledVector(dir, along).addScaledVector(n, h);
  const end = root.clone().addScaledVector(dir, L);
  return { joint, end, reached: d.length() <= maxL + 1e-6 };
};

/** one foot at local phase u (0 = heel strike): ankle position (z relative to the hip line, y above the floor) and pitch */
const footAt = (u: number, g: GaitParams) => {
  const D = g.stride * g.stance; // ground sweep during stance, in body coordinates
  const st = g.stance;
  const stance = (v: number) => {
    // v in [0,1] over the stance
    const zFlat = D / 2 - D * v; // ankle z if the foot were flat
    const strikeEnd = 0.16;
    const rollStart = 0.62;
    let pitch = 0; // + = toes up
    let pivot: "heel" | "ball" | "flat" = "flat";
    if (v < strikeEnd) {
      pitch = g.heel * (1 - smooth(v / strikeEnd));
      pivot = "heel";
    } else if (v > rollStart) {
      pitch = -g.toe * smooth((v - rollStart) / (1 - rollStart));
      pivot = "ball";
    }
    const p = pitch * D2R;
    // ankle = contact point on the floor - R(pitch) * (contact offset from the ankle)
    let z = zFlat;
    let y = FOOT.ankleY;
    if (pivot === "heel") {
      const cz = zFlat + FOOT.heelZ;
      const oy = -FOOT.ankleY;
      const oz = FOOT.heelZ;
      y = 0 - (oy * Math.cos(p) + oz * Math.sin(p));
      z = cz - (-oy * Math.sin(p) + oz * Math.cos(p));
    } else if (pivot === "ball") {
      const cz = zFlat + FOOT.ballZ;
      const oy = -FOOT.ankleY;
      const oz = FOOT.ballZ;
      y = 0 - (oy * Math.cos(p) + oz * Math.sin(p));
      z = cz - (-oy * Math.sin(p) + oz * Math.cos(p));
    }
    return { y, z, pitch: p };
  };
  if (u < st) return { ...stance(u / st), contact: true };
  // swing: from the toe-off pose back to the heel-strike pose, with lift and a forward reach
  const s = (u - st) / (1 - st);
  const a = stance(1);
  const b = stance(0);
  const k = smooth(s);
  const lift = g.lift * Math.pow(Math.sin(Math.PI * Math.min(1, s * 1.12)), 0.9);
  // the toe trails, then the foot flattens and dorsiflexes before the strike
  const pitch = s < 0.5 ? a.pitch * (1 - smooth(s / 0.5)) : b.pitch * smooth((s - 0.5) / 0.5);
  return { y: a.y + (b.y - a.y) * k + lift, z: a.z + (b.z - a.z) * k, pitch, contact: false };
};

export type LegSolve = {
  hip: THREE.Vector3;
  knee: THREE.Vector3;
  ankle: THREE.Vector3;
  /** foot pitch in radians (+ = toes up) */
  pitch: number;
  contact: boolean;
};
export type GaitSolve = {
  legs: { L: LegSolve; R: LegSolve };
  /** pelvis drop (≤ 0) applied to the whole upper body, in fractions of height */
  pelvisY: number;
  /** pelvis shift along z (sitting moves the hips back over the seat), fractions of height */
  pelvisZ?: number;
  /** pelvis yaw (radians); the chest turns back by chestYaw */
  pelvisYaw: number;
  chestYaw: number;
  /** side-to-side roll of the pelvis (radians) */
  pelvisRoll: number;
  lean: number;
  /** shoulder swing (degrees, + = forward) and elbow bend (degrees) per arm */
  arms: { L: { swing: number; elbow: number }; R: { swing: number; elbow: number } };
};

/** stand still: soft knees, flat feet (amount 0) */
const standLeg = (l: Layout, side: 1 | -1, bones: { thigh: number; shin: number }): LegSolve => {
  const hx = side * TORSO_R * l.b.torsoWidth * HIP_X;
  const fx = side * TORSO_R * l.b.torsoWidth * FOOT_X;
  const hip = new THREE.Vector3(hx, l.hipY, 0);
  const ankle = new THREE.Vector3(fx, ANKLE_Y, 0.004);
  const k = twoBone(hip, ankle, bones.thigh, bones.shin, new THREE.Vector3(side * 0.12, 0, 1));
  return { hip, knee: k.joint, ankle: k.end, pitch: 0, contact: true };
};

/**
 * The full body solve for walk phase `phase` (radians, 2π per stride). `amount` 0..1 blends from standing to the
 * full gait (use it to start and stop). Leg L leads at phase 0 (heel strike), leg R half a cycle later.
 */
export const solveGait = (l: Layout, phase: number, kind?: GaitKind | Partial<GaitParams>, amount = 1): GaitSolve => {
  const g0 = gaitOf(kind);
  const amt = clamp(amount);
  // scale the motion, not the timing, when blending in / out
  const g: GaitParams = { ...g0, stride: g0.stride * amt, lift: g0.lift * amt, arm: g0.arm * amt, elbow: g0.elbow * amt, twist: g0.twist * amt, lean: g0.lean * amt, heel: g0.heel * amt, toe: g0.toe * amt };
  const bones = legBones(l);
  const reach = (bones.thigh + bones.shin) * (1 - g0.soft);
  const u = fract(phase / (Math.PI * 2));
  const sides = { L: -1 as const, R: 1 as const };
  const twist = g.twist * D2R * Math.cos(phase); // + when L leg is forward (pelvis L side forward)
  const feet = {
    L: footAt(fract(u), g),
    R: footAt(fract(u + 0.5), g),
  };
  // pelvis height: as high as the shorter leg allows (the stance leg straightens at passing, dips at contact)
  let pelvisH = l.hipY;
  const hipPos = (side: 1 | -1) => {
    const hx = side * TORSO_R * l.b.torsoWidth * HIP_X;
    // twisting the pelvis moves each hip joint forward / back a little
    return new THREE.Vector3(hx * Math.cos(twist), 0, -hx * Math.sin(twist));
  };
  for (const k of ["L", "R"] as const) {
    const side = sides[k];
    const f = feet[k];
    const hp = hipPos(side);
    const fx = side * TORSO_R * l.b.torsoWidth * FOOT_X;
    const dx = fx - hp.x;
    const dz = f.z - hp.z;
    const vert = Math.sqrt(Math.max(0, reach * reach - dx * dx - dz * dz));
    pelvisH = Math.min(pelvisH, f.y + vert);
  }
  // a jog adds a small flight bounce on top
  const flight = g0.stance < 0.5 ? g.lift * 0.35 * Math.max(0, Math.cos(phase * 2)) : 0;
  const pelvisY = Math.min(0, pelvisH - l.hipY) + flight;
  const legs = {} as GaitSolve["legs"];
  for (const k of ["L", "R"] as const) {
    const side = sides[k];
    const f = feet[k];
    const hp = hipPos(side);
    const hip = new THREE.Vector3(hp.x, l.hipY + pelvisY, hp.z);
    const fx = side * TORSO_R * l.b.torsoWidth * FOOT_X;
    const target = new THREE.Vector3(fx, f.y, f.z);
    // knee points forward and a touch outward
    const kk = twoBone(hip, target, bones.thigh, bones.shin, new THREE.Vector3(side * 0.12, 0, 1));
    legs[k] = { hip, knee: kk.joint, ankle: kk.end, pitch: f.pitch, contact: f.contact };
  }
  if (amt <= 0) {
    return {
      legs: { L: standLeg(l, -1, bones), R: standLeg(l, 1, bones) },
      pelvisY: 0,
      pelvisYaw: 0,
      chestYaw: 0,
      pelvisRoll: 0,
      lean: 0,
      arms: { L: { swing: 0, elbow: 0 }, R: { swing: 0, elbow: 0 } },
    };
  }
  // arms swing against the legs: the R arm goes forward with the L leg (phase 0 = L heel strike, L leg forward)
  const sw = Math.cos(phase); // +1 at L heel strike
  const armR = g.arm * sw;
  const armL = -g.arm * sw;
  const elbowOf = (s: number) => 8 * amt + g.elbow * Math.max(0, s / Math.max(1e-6, g.arm)) ** 1.2;
  return {
    legs,
    pelvisY,
    pelvisYaw: twist,
    chestYaw: -twist * 0.55,
    pelvisRoll: g.twist * 0.25 * D2R * Math.sin(phase * 2) * 0,
    lean: g.lean,
    arms: { L: { swing: armL, elbow: elbowOf(armL) }, R: { swing: armR, elbow: elbowOf(armR) } },
  };
};

/**
 * SIT on a seat `seat` (seat height / character height, e.g. a 0.47 m seat for a 1.74 m adult = 0.27). The feet stay
 * at the character's position, the hips sit `thigh` behind them at seat height, knees bend ~90° (IK), the chest leans
 * a touch forward. Place the character with sitOn() (sets/layout.ts) so the hips land on the cushion.
 */
export const solveSit = (l: Layout, seat: number, lean = 6): GaitSolve => {
  const bones = legBones(l);
  const legs = {} as GaitSolve["legs"];
  const hipZ = -bones.thigh * 0.96;
  for (const k of ["L", "R"] as const) {
    const side = k === "L" ? -1 : 1;
    const hx = side * TORSO_R * l.b.torsoWidth * HIP_X;
    const fx = side * TORSO_R * l.b.torsoWidth * (FOOT_X + 0.12);
    const hip = new THREE.Vector3(hx, seat, hipZ);
    const ankle = new THREE.Vector3(fx, ANKLE_Y, 0.03);
    const kk = twoBone(hip, ankle, bones.thigh, bones.shin, new THREE.Vector3(side * 0.08, 1, 0.6));
    legs[k] = { hip, knee: kk.joint, ankle: kk.end, pitch: 0, contact: true };
  }
  return {
    legs,
    pelvisY: seat - l.hipY,
    pelvisZ: hipZ,
    pelvisYaw: 0,
    chestYaw: 0,
    pelvisRoll: 0,
    lean,
    arms: { L: { swing: 4, elbow: 30 }, R: { swing: 4, elbow: 30 } },
  };
};
