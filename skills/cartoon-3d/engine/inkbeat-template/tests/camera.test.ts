// Camera smoothness checks for the shipped beat rig: a standard Shorts beat sequence must pass CAM_LIMITS (whips and
// punches are allowed inside their own windows), and smoothed() must remove a hard snap from a follow camera.
import { cameraReport, smoothed } from "../src/inkbeat/core/camcheck";
import { aim, poseAt } from "../src/inkbeat/core/rig";
import type { Beat, Cam } from "../src/inkbeat/core/rig";

const fails: string[] = [];
const base = aim([0.6, 1.5, 4.5], [0, 1.0, 0], 34, 0.42);
const beats: Beat[] = [
  { t: 0.6, move: "PUSH", dur: 0.63 },
  { t: 1.6, move: "ORBIT_L", dur: 0.8 },
  { t: 2.8, move: "CRANE_UP", dur: 0.7 },
  { t: 3.9, move: "WHIP", dur: 0.3 },
  { t: 4.6, move: "PULL", dur: 0.7 },
];
const cam = (t: number): Cam => poseAt(base, beats, 0, t);
const rep = cameraReport(cam, 0, 5.6, { allow: [[3.85, 4.3]], profile: "shorts" });
console.log("beat rig      ", JSON.stringify({ turn: rep.maxTurn.toFixed(1), turnAcc: rep.maxTurnAccel.toFixed(0), move: rep.maxMove.toFixed(2), zoom: rep.maxZoom.toFixed(1) }), rep.problems.join("; ") || "smooth");
if (rep.problems.length) fails.push("beat rig: " + rep.problems.join("; "));

// a follow camera that snaps to a new target at t = 1 (a bad hand-made camera)
const snappy = (t: number): Cam => ({ pos: [t < 1 ? 0 : 1.2, 1.5, 4], look: [t < 1 ? 0 : 1.2, 1.0, 0], fov: 34, roll: 0 });
const raw = cameraReport(snappy, 0, 2, { profile: "shorts" });
const fixed = cameraReport((t) => smoothed(snappy, t, 0.9), 0, 2, { profile: "calm", rate: 60 });
console.log("snapping cam  ", raw.problems.join("; ") || "smooth");
console.log("smoothed()    ", fixed.problems.join("; ") || "smooth");
if (!raw.problems.length) fails.push("cameraReport missed a snap");
if (fixed.problems.length) fails.push("smoothed() left a snap: " + fixed.problems.join("; "));

if (fails.length) {
  console.error("\nFAIL\n - " + fails.join("\n - "));
  process.exit(1);
}
console.log("\nALL CAMERA CHECKS PASSED");
