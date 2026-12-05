// Scene checks for EVERYTHING that is not floor furniture: diagram objects, floating props, moving / spinning objects,
// characters. Describe each thing as a simple body (sphere, box, character) as a function of t, and:
//  - checkScene(): finds bodies that pass through each other at any time of the shot (sampled), with the time;
//  - frameCheck(): finds things cut by the frame edge, behind the lens, or text / faces sitting in the caption band.
// Run both on every shot during the storyboard stage; show the problems on the still (see demo/DemoRoom.tsx) and fix.
//   const bodies = (t) => [sphereB("bigTire", [-0.4, 0.3, 0], 0.65), sphereB("smallTire", [x(t), 0.1, 0], 0.34), charB("hero", heroPos(t), 1.74)];
//   const hits = checkScene(bodies, shot.start, shot.end);            // [] = clean
//   const cut = frameCheck(cam, [{ id: "bigTire", c: [-0.4, 0.3, 0], r: 0.65 }, { id: "label", c: [0, -0.4, 0.4], r: 0.3, kind: "label" }]);
import * as THREE from "three";
import type { Cam } from "./rig";
import type { V3 } from "../types";

export type Body =
  | { id: string; type: "sphere"; c: V3; r: number; allow?: string[] }
  | { id: string; type: "box"; c: V3; half: V3; allow?: string[] };

export const sphereB = (id: string, c: V3, r: number, allow?: string[]): Body => ({ id, type: "sphere", c, r, allow });
/** an axis-aligned box: centre and full size (w, h, d) */
export const boxB = (id: string, c: V3, size: V3, allow?: string[]): Body => ({ id, type: "box", c, half: [size[0] / 2, size[1] / 2, size[2] / 2], allow });
/** a standing character as a box around its body (soles at position.y, height h; arms included) */
export const charB = (id: string, position: V3, h: number, allow?: string[]): Body => boxB(id, [position[0], position[1] + h / 2, position[2]], [0.34 * h, h, 0.24 * h], allow);

const sphereSphere = (a: Extract<Body, { type: "sphere" }>, b: Extract<Body, { type: "sphere" }>, tol: number) =>
  Math.hypot(a.c[0] - b.c[0], a.c[1] - b.c[1], a.c[2] - b.c[2]) < a.r + b.r - tol;
const boxBox = (a: Extract<Body, { type: "box" }>, b: Extract<Body, { type: "box" }>, tol: number) =>
  [0, 1, 2].every((k) => Math.abs(a.c[k] - b.c[k]) < a.half[k] + b.half[k] - tol);
const sphereBox = (s: Extract<Body, { type: "sphere" }>, b: Extract<Body, { type: "box" }>, tol: number) => {
  const d = [0, 1, 2].map((k) => Math.max(0, Math.abs(s.c[k] - b.c[k]) - b.half[k]));
  return Math.hypot(d[0], d[1], d[2]) < s.r - tol;
};
const overlap = (a: Body, b: Body, tol: number) => {
  if (a.type === "sphere" && b.type === "sphere") return sphereSphere(a, b, tol);
  if (a.type === "box" && b.type === "box") return boxBox(a, b, tol);
  return a.type === "sphere" ? sphereBox(a, b as Extract<Body, { type: "box" }>, tol) : sphereBox(b as Extract<Body, { type: "sphere" }>, a, tol);
};

/** bodies that pass through each other between t0 and t1 (sampled every `step` s); allow: ids a body may touch */
export const checkScene = (bodiesAt: (t: number) => Body[], t0: number, t1: number, o: { step?: number; tol?: number } = {}): string[] => {
  const step = o.step ?? 1 / 15;
  const tol = o.tol ?? 0.005;
  const seen = new Set<string>();
  const out: string[] = [];
  for (let t = t0; t <= t1 + 1e-9; t += step) {
    const B = bodiesAt(t);
    for (let i = 0; i < B.length; i++)
      for (let j = i + 1; j < B.length; j++) {
        const a = B[i];
        const b = B[j];
        if (a.allow?.includes(b.id) || b.allow?.includes(a.id)) continue;
        const key = a.id + "|" + b.id;
        if (seen.has(key)) continue;
        if (overlap(a, b, tol)) {
          seen.add(key);
          out.push(`${a.id} passes through ${b.id} at t=${t.toFixed(2)}s`);
        }
      }
  }
  return out;
};

export type FrameItem = { id: string; c: V3; r: number; kind?: "object" | "label" | "face" };
/** caption band (fraction of the frame height from the top) reserved for the 1–2 word captions */
export const CAPTION_BAND: [number, number] = [0.62, 0.8];

/** things cut by the frame edge, behind the lens, or text / faces in the caption band */
export const frameCheck = (cam: Cam, items: FrameItem[], o: { aspect?: number; margin?: number } = {}): string[] => {
  const aspect = o.aspect ?? 9 / 16;
  const margin = o.margin ?? 0.02;
  const pc = new THREE.PerspectiveCamera(cam.fov, aspect, 0.05, 500);
  pc.position.set(...cam.pos);
  pc.lookAt(new THREE.Vector3(...cam.look));
  if (cam.roll) pc.rotateZ(cam.roll);
  pc.updateMatrixWorld(true);
  pc.updateProjectionMatrix();
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(pc.quaternion);
  const out: string[] = [];
  for (const it of items) {
    const c = new THREE.Vector3(...it.c);
    const view = c.clone().applyMatrix4(pc.matrixWorldInverse);
    if (view.z > -0.05) {
      out.push(`${it.id} is behind the lens`);
      continue;
    }
    const p = c.clone().project(pc);
    const e = c.clone().addScaledVector(up, it.r).project(pc);
    const ry = Math.abs(e.y - p.y); // radius in NDC (vertical)
    const rx = ry / aspect;
    const left = p.x - rx;
    const right = p.x + rx;
    const top = p.y + ry;
    const bottom = p.y - ry;
    const lim = 1 - margin * 2;
    if (right < -1 || left > 1 || top < -1 || bottom > 1) out.push(`${it.id} is outside the frame`);
    else if (left < -lim || right > lim || top > lim || bottom < -lim) out.push(`${it.id} is cut by the frame edge`);
    if (it.kind === "label" || it.kind === "face") {
      const yTop = (1 - top) / 2;
      const yBot = (1 - bottom) / 2;
      if (yBot > CAPTION_BAND[0] && yTop < CAPTION_BAND[1]) out.push(`${it.id} (${it.kind}) sits in the caption band`);
    }
  }
  return out;
};
