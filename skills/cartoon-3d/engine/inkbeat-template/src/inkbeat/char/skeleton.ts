// The character's layout and arm chain, shared by Character3D (drawing) and core/ik.ts (props in the hand), so a hand
// placed by IK is exactly where the drawn hand is. All lengths are fractions of the character's height (h = 1).
import * as THREE from "three";
import {
  ARM_R,
  ARM_PLANE_DEG,
  buildOf,
  FOREARM,
  HEAD_BOT,
  HEAD_HW,
  HEAD_TOP,
  HIP_T,
  NECK_LEN,
  SHOULDER_IN,
  SHOULDER_T,
  TORSO_H,
  TORSO_R,
  TORSO_TUCK,
  UPPER_ARM,
} from "./family";
import type { Build } from "./family";
import { torsoProfileAt } from "./geometry";
import { TORSO_DEPTH } from "./family";
import { twoBone } from "./gait";

export type ArmPose = {
  /** [shoulder, elbow] in degrees: 0 = hanging straight down, + = raised outward / forward in the arm plane */
  armL?: [number, number];
  armR?: [number, number];
  /** turns the arm plane forward (+, in front of the body), degrees */
  armLFwd?: number;
  armRFwd?: number;
  /** whole-body lean about the feet, degrees (+ = forward) */
  lean?: number;
  /** body bob in 1/430 h steps (small hops, nods of the body) */
  bob?: number;
  /** IK: put the hand center exactly here (upper-body frame, fractions of height; see core/ik.ts reach()). Wins over armL/armR. */
  handL?: [number, number, number];
  handR?: [number, number, number];
  /** IK elbow direction hint (upper-body frame); default: down, out and a little back */
  elbowL?: [number, number, number];
  elbowR?: [number, number, number];
};

const D2R = Math.PI / 180;
const X_AXIS = new THREE.Vector3(1, 0, 0);
const UP = new THREE.Vector3(0, 1, 0);

export type Layout = {
  b: Build;
  headH: number; // head height
  chinY: number;
  headY: number; // head origin (widest row)
  torsoTop: number;
  torsoY0: number; // torso bottom
  torsoH: number;
  hipY: number;
  shoulderY: number;
  shoulderX: number;
  upper: number;
  fore: number;
  neckY0: number;
  neckY1: number;
};

const layoutCache = new Map<string, Layout>();
/** where everything sits for a build (cached) */
export const layoutOf = (build?: Partial<Build>): Layout => {
  const b = buildOf(build);
  const key = JSON.stringify(b);
  const hit = layoutCache.get(key);
  if (hit) return hit;
  const hs = b.headScale;
  const headH = (HEAD_TOP + HEAD_BOT) * HEAD_HW * hs;
  const chinY = 1 - headH;
  const headY = chinY + HEAD_BOT * HEAD_HW * hs;
  const torsoTop = chinY + TORSO_TUCK - (b.neck - 1) * NECK_LEN;
  const torsoH = TORSO_H * b.torsoHeight;
  const torsoY0 = torsoTop - torsoH;
  const shoulderY = torsoY0 + SHOULDER_T * torsoH;
  const l: Layout = {
    b,
    headH,
    chinY,
    headY,
    torsoTop,
    torsoY0,
    torsoH,
    hipY: torsoY0 + HIP_T * torsoH,
    shoulderY,
    // anatomy: the shoulder joint (glenohumeral) sits at the SIDE of the torso, not inside it; the deltoid ball
    // covers the joint, so the arm hangs from the edge of the body instead of hooking over its top
    shoulderX: torsoRadius(shoulderY, torsoY0, torsoH, b) * Math.max(SHOULDER_IN, 0.97) + ARM_R[0] * b.limb * 0.45,
    upper: UPPER_ARM * b.armLength,
    fore: FOREARM * b.armLength,
    neckY0: torsoTop - torsoH * 0.2,
    neckY1: chinY + HEAD_BOT * HEAD_HW * hs * 0.45,
  };
  if (layoutCache.size > 200) layoutCache.clear();
  layoutCache.set(key, l);
  return l;
};

const torsoRadius = (y: number, y0: number, h: number, b: Build) => TORSO_R * b.torsoWidth * torsoProfileAt((y - y0) / h, b.torso);
/** torso half-width (x) at height y above the soles */
export const torsoRadiusAt = (y: number, l: Layout) => torsoRadius(y, l.torsoY0, l.torsoH, l.b);

/** shoulder, elbow and hand center of one arm in the upper-body frame (before stoop, bob, lean and yaw) */
export const armChain = (pose: ArmPose, side: "L" | "R", l: Layout) => {
  const s = side === "L" ? -1 : 1;
  const target = side === "L" ? pose.handL : pose.handR;
  if (target) {
    const S = new THREE.Vector3(s * l.shoulderX, l.shoulderY, 0.004);
    const T = new THREE.Vector3(...target);
    const hint = side === "L" ? pose.elbowL : pose.elbowR;
    const pole = hint ? new THREE.Vector3(...hint) : new THREE.Vector3(s * 0.55, -0.75, -0.35);
    const k = twoBone(S, T, l.upper, l.fore, pole);
    return { S, E: clearElbow(S, k.joint, k.end, l, s), H: k.end };
  }
  const ang = (side === "L" ? pose.armL : pose.armR) ?? [6, 6];
  const fw = (ARM_PLANE_DEG + ((side === "L" ? pose.armLFwd : pose.armRFwd) ?? 0)) * D2R;
  const out = new THREE.Vector3(s * Math.cos(fw), 0, Math.sin(fw));
  const r1 = ang[0] * D2R;
  const r2 = (ang[0] + ang[1]) * D2R;
  const S = new THREE.Vector3(s * l.shoulderX, l.shoulderY, 0.004);
  const E = S.clone().addScaledVector(out, l.upper * Math.sin(r1)).addScaledVector(UP, -l.upper * Math.cos(r1));
  const H = E.clone().addScaledVector(out, l.fore * Math.sin(r2)).addScaledVector(UP, -l.fore * Math.cos(r2));
  return { S, E: clearElbow(S, E, H, l, s), H };
};

/** joint limits (degrees), from human anatomy: the elbow and the knee only flex one way */
export const JOINT_LIMITS = { elbow: [0, 145], shoulderFlex: [-50, 170], knee: [0, 150] } as const;

/** is a point inside the torso (with a margin)? torso = an elliptic cross-section that follows the profile */
export const insideTorso = (p: THREE.Vector3, l: Layout, margin: number) => {
  if (p.y < l.torsoY0 - 0.01 || p.y > l.torsoTop) return false;
  const rx = torsoRadiusAt(Math.min(Math.max(p.y, l.torsoY0), l.torsoTop), l);
  if (rx <= 0) return false;
  const rz = rx * TORSO_DEPTH * l.b.torsoDepth;
  return Math.hypot(p.x / (rx + margin), p.z / (rz + margin)) < 1;
};

/** keep the elbow out of the torso by swinging it about the shoulder-hand axis (both bone lengths stay exact) */
export const clearElbow = (S: THREE.Vector3, E: THREE.Vector3, H: THREE.Vector3, l: Layout, side: number) => {
  const margin = ARM_R[0] * l.b.limb * 1.05;
  if (!insideTorso(E, l, margin)) return E;
  const axis = H.clone().sub(S);
  if (axis.lengthSq() < 1e-8) return E;
  axis.normalize();
  const v = E.clone().sub(S);
  for (let k = 1; k <= 30; k++) {
    for (const sg of [1, -1]) {
      const c = S.clone().add(v.clone().applyAxisAngle(axis, sg * k * 4 * D2R));
      if (c.x * side > E.x * side && !insideTorso(c, l, margin)) return c;
    }
  }
  return E;
};

/** a natural hanging / swinging arm: shoulder swing (deg, + = forward), elbow flex (deg, forward only, clamped to
 *  the anatomical range), abduction (deg, out to the side). The abduction grows just enough for the elbow and the
 *  hand to clear the torso, so the arm stays two straight bones and never bows around the body. */
export const swingChain = (side: "L" | "R", l: Layout, swing: number, elbow: number, abduct = 5) => {
  const s = side === "L" ? -1 : 1;
  const a = Math.min(JOINT_LIMITS.shoulderFlex[1], Math.max(JOINT_LIMITS.shoulderFlex[0], swing)) * D2R;
  const e = Math.min(JOINT_LIMITS.elbow[1], Math.max(JOINT_LIMITS.elbow[0], elbow)) * D2R;
  const S = new THREE.Vector3(s * l.shoulderX, l.shoulderY, 0.004);
  const margin = ARM_R[0] * l.b.limb * 1.05;
  const build = (abDeg: number) => {
    const ab = abDeg * D2R;
    const up = new THREE.Vector3(s * Math.sin(ab), -Math.cos(a) * Math.cos(ab), Math.sin(a) * Math.cos(ab)).normalize();
    // a real elbow is a hinge: the forearm turns about the axis across the upper arm, toward the front (+z)
    const hinge = new THREE.Vector3().crossVectors(up, new THREE.Vector3(0, 0, 1));
    if (hinge.lengthSq() < 1e-6) hinge.set(-1, 0, 0);
    const fo = up.clone().applyAxisAngle(hinge.normalize(), e);
    const E = S.clone().addScaledVector(up, l.upper);
    const H = E.clone().addScaledVector(fo.normalize(), l.fore);
    return { E, H };
  };
  let ab = abduct;
  let c = build(ab);
  while (ab < 30 && (insideTorso(c.E, l, margin) || insideTorso(c.H, l, margin * 0.8))) c = build((ab += 1.5));
  return { S, E: c.E, H: c.H };
};

/** two straight bones with a small rounded joint: the polyline a limb tube follows (never a banana curve) */
export const jointPath = (a: THREE.Vector3, j: THREE.Vector3, b: THREE.Vector3, fillet: number, n = 30) => {
  const d1 = j.clone().sub(a);
  const d2 = b.clone().sub(j);
  const L1 = d1.length();
  const L2 = d2.length();
  const f1 = Math.min(fillet, L1 * 0.35);
  const f2 = Math.min(fillet, L2 * 0.35);
  const p0 = j.clone().addScaledVector(d1.normalize(), -f1);
  const p1 = j.clone().addScaledVector(d2.normalize(), f2);
  const pts: THREE.Vector3[] = [];
  const n1 = Math.max(3, Math.round(n * 0.45));
  const nj = Math.max(4, Math.round(n * 0.15));
  const n2 = Math.max(3, n - n1 - nj);
  for (let i = 0; i < n1; i++) pts.push(a.clone().lerp(p0, i / n1));
  for (let i = 0; i < nj; i++) {
    const u = i / nj;
    // quadratic bezier p0 -> j -> p1 rounds the joint
    pts.push(p0.clone().multiplyScalar((1 - u) * (1 - u)).addScaledVector(j, 2 * u * (1 - u)).addScaledVector(p1, u * u));
  }
  for (let i = 0; i <= n2; i++) pts.push(p1.clone().lerp(b, i / n2));
  return pts;
};

/** a rotation that points local +y along `dir` with a stable roll: local +z follows `hint` (default: forward, or up
 *  when the limb itself points forward). Never flips, unlike setFromUnitVectors on a straight-down limb. */
export const alongQuat = (dir: THREE.Vector3, hint?: THREE.Vector3) => {
  const Y = dir.clone().normalize();
  let h = hint ? hint.clone() : new THREE.Vector3(0, 0, 1);
  if (Math.abs(h.clone().normalize().dot(Y)) > 0.92) h = Math.abs(Y.y) < 0.92 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(0, 0, 1);
  const Z = h.addScaledVector(Y, -h.dot(Y)).normalize();
  const X = new THREE.Vector3().crossVectors(Y, Z);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
};

/** character frame → upper-body frame (the inverse of toCharacter) */
export const fromCharacter = (p: THREE.Vector3, l: Layout, pose: ArmPose) => {
  const q = p.clone();
  q.applyAxisAngle(X_AXIS, -(pose.lean ?? 0) * D2R);
  q.y -= (pose.bob ?? 0) / 430;
  if (l.b.stoop) {
    q.y -= l.hipY;
    q.applyAxisAngle(X_AXIS, -l.b.stoop * D2R);
    q.y += l.hipY;
  }
  return q;
};

/** upper-body frame → character frame (h = 1, before yaw): stoop about the hips, bob, then lean about the feet */
export const toCharacter = (p: THREE.Vector3, l: Layout, pose: ArmPose) => {
  const q = p.clone();
  if (l.b.stoop) {
    q.y -= l.hipY;
    q.applyAxisAngle(X_AXIS, l.b.stoop * D2R);
    q.y += l.hipY;
  }
  q.y += (pose.bob ?? 0) / 430;
  q.applyAxisAngle(X_AXIS, (pose.lean ?? 0) * D2R);
  return q;
};

/** the hand center in the character frame (h = 1, before yaw); the drawn hand sits exactly here when not walking */
export const handLocal = (pose: ArmPose, side: "L" | "R", build?: Partial<Build>) => {
  const l = layoutOf(build);
  return toCharacter(armChain(pose, side, l).H, l, pose);
};
