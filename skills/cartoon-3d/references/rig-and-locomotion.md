# Rig, walk cycle and reaching (char/gait.ts, char/skeleton.ts, core/locomotion.ts, core/ik.ts)

The character rig has fixed bone lengths and real joints. Never move a hand, knee or foot by adding an offset to a
position: that stretches bones, twists elbows and makes feet skate. Use the functions below.

## Anatomy, cartoon style
The skeleton follows a human body with cartoon proportions:
- **Shoulder:** the joint sits at the side of the torso, covered by a rounded deltoid ball; the arm hangs from the
  edge of the body (never hooked over its top).
- **Arm:** upper arm + forearm are two straight bones; the elbow is a hinge (0–145°, forward only). When an elbow or a
  hand would enter the torso, the arm opens out a little (abduction) or the elbow turns about the shoulder–hand axis;
  the bones never bend to go around the body.
- **Leg:** thigh + shin are two straight bones; the knee is a hinge (0–150°, forward only); the hip joint sits inside
  the pelvis.
- **Hands:** thumb forward and inward, palm toward the thigh when hanging.
- Joint limits live in `JOINT_LIMITS` (char/skeleton.ts); limb tubes follow `jointPath()` (straight bones, small
  rounded joint), never a curve through the whole limb.

## What the rig guarantees (checked by `npm run test:rig`)
- **Legs:** two-bone IK (thigh = shin ≈ 0.2 h), the knee always bends forward and a touch outward, a soft knee when
  standing (never locked straight).
- **Feet:** a real roll: heel strike (toes up ~16°), flat, toe-off pivoting on the ball (heel up ~34°), then a swing
  that lifts and reaches forward. The shoe pivots at the ankle.
- **Planted feet:** while a foot is on the ground its weight-bearing point does not move in the world (measured
  ≤ 0.1 mm per frame for walk, stroll, brisk and sneak; jog ≤ 6 mm). This only holds when the phase comes from the
  distance walked; always use `walkAlong()`.
- **Pelvis:** its height follows the legs (lowest at contact, highest at passing: the walk bob comes from the
  geometry, not from a sine), a small pelvis twist with the chest turning back by half, a forward lean per gait.
- **Arms:** a free arm swings opposite its leg from the shoulder (bone lengths fixed), the elbow bends forward more
  at the front of the swing. An arm with its own pose (armL / armR / handL / handR) keeps that pose while walking.
- **Hands:** a stable orientation (thumb forward and inward, never flipping); the old `setFromUnitVectors` flip on a
  straight-down arm is gone.

## Walking a character
```tsx
import { walkAlong } from "../inkbeat/core/locomotion";
const w = walkAlong({ path: [[-2, 0.5], [0, 0], [1.2, 1.0]], start: 1.2, t, height: CAST.adult.height, gait: "walk" });
<Character3D {...CAST.adult} position={w.position} yaw={w.yaw} pose={{ walk: w.phase, walkAmt: w.amount, gait: "walk" }} t={t} />
```
- `path`: XZ waypoints on the floor. Corners are rounded (`corner`, default 0.45 m), the body turns into the new
  direction, the walk eases in over the first half stride and out over the last.
- `speed` defaults to `naturalSpeed(height, gait)` (≈ 1.8 strides/s for a walk). A different speed changes the
  cadence, never the planted feet.
- Before `start` the character stands at the first point; after the end it stands at the last (`w.done`), so you can
  switch to `faceCamera`, a gesture or a `reach()` there.
- Gaits: `walk` (default), `stroll` (slow, small steps), `brisk` (hurry), `jog` (flight phase, bent elbows), `sneak`
  (low, careful). Or pass custom numbers: `gait: { stride: 0.5, arm: 30, lean: 6 }`.
- Pass the same `gait` to `walkAlong` and to `pose.gait` (the stride length links distance and phase).
- Kids walk with shorter strides automatically (stride is a fraction of their height); give them `brisk` so they keep up.

## Reaching and holding
```tsx
import { reach, holdInFront } from "../inkbeat/core/ik";
const r = reach({ position, yaw, side: "R", target: doorHandle, height, build });       // r.err > 0.02 m = out of reach
<Character3D ... pose={{ ...r.pose }} />
const mug = holdInFront({ position, yaw, height, build, up: 0.44, forward: 0.18 });
<Character3D ... pose={{ ...mug.pose }} hold="mug" />
```
- `reach()` is analytic two-bone IK with the elbow down, out and a little back (`elbow` overrides the hint). Prefer it
  over the old `solveArm` grid search, which could pick a twisted arm plane (the "sengklek" arm).
- Reach on a standing pose. If the character also walks, its free arm swings; a reaching arm stays on the target.
- Out of reach (err > 0.02 m): move the character closer, never stretch the arm.

## Sitting
```tsx
import { sitOn } from "../inkbeat/sets/layout";
const s = sitOn(layoutItem("sofa"), CAST.elder.height, { offset: -0.45 });   // offset = along the seat
<Character3D {...CAST.elder} position={s.position} yaw={s.yaw} pose={{ sit: s.sit }} />
```
Hips on the cushion, knees just past the front edge, shins down, feet on the floor, a slight forward lean. A seated
character's free arms rest at its sides; give one a `reach()` to hold a cup or a book. Don't list a seated character
with `charAt()` in `checkLayout` (it overlaps its seat by design).

## QA before a storyboard
1. `npm run test:rig`: slide, bone length, knee and elbow checks for every gait (must print ALL RIG CHECKS PASSED).
2. Render `DemoWalkSheet` (side) and `DemoWalkSheet34` (3/4): one stride as six poses. Knees bend forward, the back
   foot rolls onto the ball, the swing foot clears the floor, arms swing opposite the legs.
3. For a walking shot, render 3 stills a few frames apart and compare the planted shoe against a floor seam.

## When you change the family proportions
Leg bones come from `hipY - ANKLE_Y` in the layout, the stride from the gait (fraction of height). After changing
torso height, head scale or limb settings, rerun `npm run test:rig` and the walk sheets.
