// Scene / motion checks: overlap detection (including the real "200 PSI vs 32 PSI" tire bug), row() spacing,
// frame-edge and caption-band detection, symmetric spin (constant speed, eased, no jump), shortest-path turns.
import { boxB, charB, checkScene, frameCheck, sphereB } from "../src/inkbeat/core/scenecheck";
import { angleDelta, lerpAngle, row, spinAngle } from "../src/inkbeat/core/motion";
import { aim } from "../src/inkbeat/core/rig";

const fails: string[] = [];
const ok = (c: boolean, m: string) => {
  if (!c) fails.push(m);
};

// 1. the tire diagram as the agent built it: big tire r 0.65 at x -0.36, small r 0.335 at x 0.58 -> overlap
const bad = checkScene(() => [sphereB("tire200", [-0.36, 0.24, 0], 0.65), sphereB("tire32", [0.58, 0.08, 0], 0.335)], 0, 0);
console.log("tire diagram (guessed x)   ", bad.join("; ") || "clean");
ok(bad.length === 1, "checkScene missed the overlapping tires");
// 2. the same tires placed with row(): edges 0.15 apart, never overlapping
const xs = row([{ id: "tire200", w: 1.3 }, { id: "tire32", w: 0.67 }], 0.15);
const good = checkScene(() => [sphereB("tire200", [xs.tire200, 0.24, 0], 0.65), sphereB("tire32", [xs.tire32, 0.08, 0], 0.335)], 0, 0);
console.log("tire diagram (row())       ", good.join("; ") || "clean", JSON.stringify(xs));
ok(good.length === 0, "row() placement still overlaps");
// 3. a moving object that crosses a character mid-shot is caught with its time
const moving = checkScene((t) => [charB("hero", [0, 0, 0], 1.7), boxB("cart", [-2 + t * 1.5, 0.4, 0], [0.6, 0.8, 0.5])], 0, 3);
console.log("moving cart vs character   ", moving.join("; ") || "clean");
ok(moving.length === 1 && moving[0].includes("t="), "checkScene missed a moving collision");

// 4. framing: a big object pushed off the edge, a label in the caption band
const cam = aim([0, 1.2, 4], [0, 1.0, 0], 36, 0.42);
const fr = frameCheck(cam, [
  { id: "centredProp", c: [0, 1.1, 0], r: 0.3 },
  { id: "hugeTire", c: [1.1, 0.9, 0], r: 0.7 },
  { id: "banner", c: [0, 0.25, 0.4], r: 0.25, kind: "label" },
]);
console.log("frame check                ", fr.join("; ") || "clean");
ok(fr.some((x) => x.startsWith("hugeTire")), "frameCheck missed a cut object");
ok(fr.some((x) => x.startsWith("banner")), "frameCheck missed a label in the caption band");
ok(!fr.some((x) => x.startsWith("centredProp")), "frameCheck flagged a well framed prop");

// 5. spin: no jump in angle, constant speed after the ease, smooth stop
let maxJump = 0;
let prev = spinAngle(0, 10, { start: 0.5, stop: 3, ease: 0.5 });
const speeds: number[] = [];
for (let t = 1 / 120; t < 4; t += 1 / 120) {
  const a = spinAngle(t, 10, { start: 0.5, stop: 3, ease: 0.5 });
  maxJump = Math.max(maxJump, Math.abs(a - prev));
  speeds.push((a - prev) * 120);
  prev = a;
}
const cruise = speeds.slice(150, 300);
const w = (10 * 2 * Math.PI) / 60;
const spread = Math.max(...cruise) - Math.min(...cruise);
const endSpeed = speeds[speeds.length - 1];
console.log(`spin  max step ${(maxJump * 180 / Math.PI).toFixed(2)}°/frame@120  cruise ${(cruise[0] / w).toFixed(3)}×rpm spread ${spread.toFixed(5)}  end speed ${endSpeed.toFixed(4)}`);
ok(Math.abs(cruise[0] - w) < 1e-3 && spread < 1e-3, "spin speed is not constant at cruise");
ok(Math.abs(endSpeed) < 1e-6, "spin does not stop");

// 6. turning takes the short way
const d = angleDelta(Math.PI * 1.9, Math.PI * 0.1);
ok(Math.abs(d - Math.PI * 0.2) < 1e-9, "angleDelta takes the long way");
ok(Math.abs(lerpAngle(Math.PI * 1.9, Math.PI * 0.1, 1) - Math.PI * 2.1) < 1e-9, "lerpAngle takes the long way");

if (fails.length) {
  console.error("\nFAIL\n - " + fails.join("\n - "));
  process.exit(1);
}
console.log("\nALL SCENE CHECKS PASSED");
