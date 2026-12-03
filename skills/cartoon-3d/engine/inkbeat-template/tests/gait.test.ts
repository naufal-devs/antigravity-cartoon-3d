// Numeric rig checks (run: node tools/run_rig_tests.mjs). Fails loudly when a change breaks the walk.
//  1. planted feet do not slide (the contact point stays still in world space while the foot is on the ground)
//  2. thigh, shin, upper arm and forearm keep their length on every frame
//  3. knees always bend forward, elbows never bend backward
import * as THREE from "three";
import { FOOT, solveGait, GAITS } from "../src/inkbeat/char/gait";
import type { GaitKind } from "../src/inkbeat/char/gait";
import { layoutOf, swingChain, armChain } from "../src/inkbeat/char/skeleton";
import { walkAlong } from "../src/inkbeat/core/locomotion";

const fails: string[] = [];
const check = (ok: boolean, msg: string) => {
  if (!ok) fails.push(msg);
};
const H = 1.74;
const l = layoutOf({ torso: "block", torsoWidth: 1.02 });
// heel, ball and mid-sole points of a foot (character frame), rotated by the foot pitch (+ = toes up)
const solePoints = (ankle: THREE.Vector3, pitch: number) => {
  const at = (oz: number) => {
    const oy = -FOOT.ankleY;
    return new THREE.Vector3(ankle.x, ankle.y + oy * Math.cos(pitch) + oz * Math.sin(pitch), ankle.z - oy * Math.sin(pitch) + oz * Math.cos(pitch));
  };
  return { heel: at(FOOT.heelZ), ball: at(FOOT.ballZ), mid: at(0) };
};
// which sole point carries the weight: the heel at heel strike, the ball at toe-off, the whole sole when flat
const pivotOf = (pitch: number) => (pitch > 1e-4 ? "heel" : pitch < -1e-4 ? "ball" : "mid");

for (const kind of Object.keys(GAITS) as GaitKind[]) {
  let maxSlide = 0;
  let maxBone = 0;
  let minKnee = Infinity;
  let maxArm = 0;
  let prev: Record<string, { heel: THREE.Vector3; ball: THREE.Vector3; mid: THREE.Vector3 } | null> = { L: null, R: null };
  const path: [number, number][] = [[-3, 0], [3, 0]];
  for (let f = 0; f < 30 * 8; f++) {
    const t = f / 30;
    const w = walkAlong({ path, start: 0.5, t, height: H, gait: kind });
    if (w.done) break;
    const gs = solveGait(l, w.phase, kind, w.amount);
    const rot = new THREE.Matrix4().makeRotationY(w.yaw);
    for (const k of ["L", "R"] as const) {
      const leg = gs.legs[k];
      const thigh = leg.hip.distanceTo(leg.knee);
      const shin = leg.knee.distanceTo(leg.ankle);
      const t0 = solveGait(l, 0, kind, 1).legs[k];
      maxBone = Math.max(maxBone, Math.abs(thigh - t0.hip.distanceTo(t0.knee)), Math.abs(shin - t0.knee.distanceTo(t0.ankle)));
      // knee forward of the hip-ankle line (+z = forward)
      const mid = leg.hip.clone().lerp(leg.ankle, 0.5);
      minKnee = Math.min(minKnee, leg.knee.z - mid.z);
      // the weight-bearing sole point must not move between two frames on the ground
      const sp = solePoints(leg.ankle, leg.pitch);
      const toWorld = (v: THREE.Vector3) => v.clone().multiplyScalar(H).applyMatrix4(rot).add(new THREE.Vector3(...w.position));
      const cur = { heel: toWorld(sp.heel), ball: toWorld(sp.ball), mid: toWorld(sp.mid) };
      const onFloor = leg.contact && w.amount > 0.999;
      const p = prev[k];
      if (onFloor && p) {
        const key = pivotOf(leg.pitch);
        maxSlide = Math.max(maxSlide, Math.hypot(cur[key].x - p[key].x, cur[key].z - p[key].z));
      }
      prev[k] = onFloor ? cur : null;
    }
    for (const side of ["L", "R"] as const) {
      const a = gs.arms[side];
      const c = swingChain(side, l, a.swing, a.elbow);
      maxArm = Math.max(maxArm, Math.abs(c.S.distanceTo(c.E) - l.upper), Math.abs(c.E.distanceTo(c.H) - l.fore));
    }
  }
  console.log(`${kind.padEnd(7)} slide ${(maxSlide * 1000).toFixed(1)} mm/frame  bone err ${(maxBone * H * 1000).toFixed(2)} mm  knee min fwd ${(minKnee * H * 1000).toFixed(1)} mm  arm err ${(maxArm * H * 1000).toFixed(2)} mm`);
  check(maxSlide < 0.006, `${kind}: planted foot slides ${(maxSlide * 1000).toFixed(1)} mm per frame`);
  check(maxBone * H < 0.001, `${kind}: leg bones change length`);
  check(minKnee > 0, `${kind}: a knee bends backward`);
  check(maxArm * H < 0.001, `${kind}: arm bones change length`);
}
// IK arm: the hand lands on the target and the elbow points down/out
{
  const target: [number, number, number] = [0.12, 0.5, 0.15];
  const c = armChain({ handR: target }, "R", l);
  const err = c.H.distanceTo(new THREE.Vector3(...target));
  console.log(`arm IK  hand err ${(err * H * 1000).toFixed(2)} mm  elbow below hand line: ${c.E.y < (c.S.y + c.H.y) / 2}`);
  check(err * H < 0.001, "arm IK misses a reachable target");
  check(c.E.y < (c.S.y + c.H.y) / 2 + 1e-3, "IK elbow points up");
}
if (fails.length) {
  console.error("\nFAIL\n - " + fails.join("\n - "));
  process.exit(1);
}
console.log("\nALL RIG CHECKS PASSED");
