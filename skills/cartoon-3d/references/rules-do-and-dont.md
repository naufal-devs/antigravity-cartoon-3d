# Rules: what Antigravity MUST and MUST NOT do (the house standard)

These rules are the **baseline for every video**, not a template to copy. Every new video gets its own location,
layout, palette and opening (section 7 enforces it), but it always meets every rule below. When a rule and a "cool
idea" disagree, the rule wins. Each rule exists because a render was rejected without it.

How to use this file: read it before Stage 4; re-read sections 1–6 before every storyboard review; tick section 8
before asking the user to approve the storyboard and again before the final MP4.

---

## 1. Characters and rig (anatomy, cartoon style)
The rig follows human anatomy (bones of fixed length, joints that bend one way) with cartoon proportions (big head,
short limbs, chunky hands). Details: [rig-and-locomotion.md](./rig-and-locomotion.md).

**DO**
- Build every limb as **two straight bones and one joint** (upper arm + forearm at the elbow, thigh + shin at the
  knee). The engine does this (`jointPath`); keep it.
- Hang arms from the **side of the torso** (shoulder joint under a rounded deltoid), never from the top of the body.
- Respect joint limits: elbow 0–145°, knee 0–150°, both bend **one way only** (elbow forward/in, knee forward).
- Move walking characters with `walkAlong()` + `pose.walk` so the planted foot stays still; use the right gait
  (`walk`, `stroll`, `brisk`, `jog`, `sneak`).
- Pose hands with `reach()` / `holdInFront()` (analytic IK, elbow down-out-back). Props sit IN the hand.
- Seat characters with `sitOn()` + `pose.sit` (hips on the cushion, knees at the front edge, feet on the floor).
- Keep characters acting: blinks, breathing, head turns to the speaker, a gesture on key words.
- 3/4 faces (20–35° off the lens). Faces in the upper 30–45% of a 9:16 frame, never under the captions.
- One character family per film (same proportions, ink and palette rules).

**DON'T**
- Don't move a hand, elbow, knee or foot by adding an offset to its position (stretches bones, bends limbs like
  bananas, makes feet skate).
- Don't bend an arm or leg in a smooth curve along its whole length ("noodle" / "sengklek" limbs).
- Don't let a hand pass through the body, an arm through the torso, a foot through the floor or a body through
  furniture.
- Don't use `solveArm` for new work (its grid search can twist the arm plane); use `reach()`.
- Don't animate gestures faster than ~4 rad/s; don't freeze a character while the camera moves.
- Don't stretch an arm to reach an out-of-range target (`err > 0.02 m`): move the character instead.
- Don't use real people's likenesses or names on screen unless the user asks (default on-screen name: the user's
  brand character).

## 2. Layout and sets
**DO**
- **Plan the layout as data before the camera:** list every prop with `place` / `againstWall` / `around` / `charAt` /
  `sitOn`, draw the set from that list, and run `checkLayout(list, { room, paths })`. Zero issues before a still.
- Start interiors from `<Room>` (walls, skirting, ceiling, windows with a view, door) and the prop library
  (`sets/props.tsx`); extend the library with new props in the same style when a story needs them.
- **≥ 12 distinct props in every framing**, in three depth layers: a foreground element 1–2 m from the lens (in about
  half of the shots), the character's ground, the background wall or facade.
- One **story prop** per line being spoken, placed where the eye lands (thirds, near the face).
- Real scale (door 2.1 m, table 0.75 m, chair seat 0.47 m, counter 0.9 m) with toy-like chunkiness and bevels.
- Walk paths that go **around** furniture with ≥ 0.25 m clearance (checked by `checkLayout` paths).
- Windows always show something (sky, trees, a street); ceilings exist whenever the camera can tilt up.
- Lived-in asymmetry: things slightly rotated, clutter in clusters (`scatter` with a seed), wear on edges.

**DON'T**
- Don't leave empty floors, blank walls, empty skies or a "PowerPoint easel" set.
- Don't let props overlap, float above the floor or sink into it; no coplanar faces (walls offset ≥ 1 cm).
- Don't line props up symmetrically like a showroom or center everything on the axis.
- Don't reuse the previous video's room arrangement (section 7).
- No real brands or logos, no readable gibberish text; signs only on the key object.

## 2b. Objects, diagrams and anything that moves (no clipping, symmetric motion)
Layout checks cover the floor plan; **everything else** (diagram objects, floating props, spinning or moving
objects, characters crossing them) is checked in 3D over the whole shot. The usual failure: positions typed by eye
("x = -0.36, x = 0.58") without the sizes, so a 0.65 m tire and a 0.34 m tire overlap by 4.5 cm.

**DO**
- **Place by size, never by guess:** put objects side by side with `row(items, gap)` and on top of each other with
  `stack(items, gap)` (core/motion.tsx), from their real widths / heights (a tire's width = 2 × its outer radius;
  a spinning box's width = the diagonal `hypot(w, d)`). Gap ≥ 0.1 m between neighbours.
- **Describe every object of the shot as a body** (`sphereB`, `boxB`, `charB`) as a function of t and run
  `checkScene(bodiesAt, shot.start, shot.end)` (core/scenecheck.ts): it reports what passes through what, and when.
  Use `allow` only for real contact (a cup in a hand, a box on a table).
- **Run `frameCheck(cam, items)` for every shot:** nothing important cut by the frame edge or behind the lens; no
  in-scene text banner and no face inside the caption band (62–80% of the height). Banners go to the top 10–35%.
- **Spin with `<Spin>`:** ONE axis, about the object's own centre (`pivot`), tilt passed as `tilt` (applied outside
  the spin, so the axis never wobbles), constant speed with eased start/stop (`rpm`, `start`, `stop`, `ease`).
  Build the spinning object centred on its pivot.
- **Round things turn, other things swing:** wheels, tires, coins, globes, fans may spin 360°; boxes, phones,
  characters, labels **swing** (`<Spin swing={30} hz={0.4}>`) or turn once and stop, so a text face is never seen
  backwards or edge-on for long.
- Turn characters and objects the short way: `lerpAngle(from, to, k)` / `angleDelta()`.
- Show the problems of `checkLayout`, `checkScene` and `frameCheck` in a red box on the storyboard stills (see
  `demo/DemoSpin.tsx`, `demo/DemoRoom.tsx`) and fix every one before approval.

**DON'T**
- Don't animate rotation by mixing Euler angles (`rotation={[0.16, t * 0.65, 0.1 * t]}`): it wobbles and turns
  unevenly. Don't spin a group whose children are offset from its origin (the object orbits instead of turning).
- Don't spin text, faces or non-round objects continuously; don't spin faster than ~40 rpm (it strobes at 30 fps).
- Don't let two diagram objects, an object and a character, or a hand-held prop and the body overlap.
- Don't put large objects so close to the lens that they fill or leave the 9:16 frame unless it is a planned wipe.

## 3. Camera angles (where the lens stands)
**DO**
- Choose every angle for a reason: **wide/establishing** to show where we are (first shot of each new place),
  **medium** for action, **close-up** for emotion and reveals, **insert/macro** for the story prop.
- Vary the camera height through the film: low angle (hero, power, scale), eye level (dialogue, neutral), high angle
  (vulnerability, overview, maps). Never one height for a whole video.
- Lens feel: wide 24–30° fov only for establishing and comedy close-ups; 34–40° for most shots; 45–55° only for tight
  interiors. Keep the fov constant inside a shot unless a deliberate dolly-zoom beat.
- **180° rule:** in a scene with two characters, keep the lens on one side of the line between them; cross it only
  with a visible move (an orbit) the viewer can follow.
- **Screen direction:** a character walking left-to-right keeps going left-to-right in the next shot unless we see
  them turn.
- Headroom and lead room: leave space in front of the face/eyeline and in the walking direction.
- Over-the-shoulder shots for conversations; reaction shots after big lines.

**DON'T**
- Don't put the horizon through the middle of every frame, or every subject dead center.
- Don't use dutch angles (roll) except on one planned beat (shock, chaos) and never above 6°.
- Don't frame faces in the caption band (lower 25–30% of a 9:16 frame) or cut heads off at the chin.
- Don't shoot through walls or let the near clip plane cut a prop or a head.
- Don't use pure profile faces or pure frontal faces for long shots.

## 4. Camera movement and transitions (smooth)
**DO**
- **Every move is eased** (ease-in-out, no linear starts or stops); moves start ~6 frames before the word they
  support and settle before the next one.
- Between beats keep a slow drift (push 3%/s + a gentle arc) so the image is never dead still in Shorts; in calm 16:9
  hold the lens still for 3–6 s instead.
- **Motivated moves:** push in for emphasis/realization, pull out for reveal/context, orbit for a new angle on the same
  moment, crane for scale or a change of place, dolly to follow action. One idea per move.
- Follow cameras (tracking a walker) go through `smoothed()` (two critically damped springs): never glue the lens to
  a moving character.
- Check every shot with `cameraReport(cam, t0, t1, { profile, allow })` before rendering: profile `shorts` for the
  9:16 beat rig, `calm` for 16:9 films; zero problems (only whip/punch windows in `allow`).
- Transitions: prefer **match cuts** (shape, motion or color continues across the cut), a **whip pan** into the next
  place (≤ 2 per minute, 0.25–0.35 s with motion blur), a **push-through** (fly into an object/door that fills the
  frame), or a plain cut on action. Keep screen direction across the transition.
- Shorts pacing: about 56 ± 4 beats/min, pushes outnumber pulls ~2:1, ~0 hard cuts (cuts happen on motion).

**DON'T**
- Don't snap the camera (a pose jump between frames) or stack two moves that fight (push + pull, orbit L + orbit R)
  in the same second.
- Don't spin, shake or whip without a story reason; shake only on impacts (≤ 0.4 s).
- Don't zoom by changing the fov in and out ("zoom pumping"); dolly instead.
- Don't use crossfades/dissolves in Shorts (they read as slideshow); no star wipes, no 3D cube transitions.
- Don't cut between two shots with the same framing and angle (a jump cut) unless it is a deliberate comic beat.

## 5. Anti AI-slop (what makes a video look generated and cheap)
**Visual: DON'T**
- generic "stock" compositions (centered subject, symmetrical room, floating particles, blue-purple glow);
- bloom/glow on everything, lens flares, oversaturated neon, plastic-shiny materials, the same rim light on all;
- meaningless text, gibberish UI, fake logos, random numbers on screens;
- floating props, props with no purpose, a crowd of identical clones, characters that stare and do nothing;
- the same pose, the same expression and the same "smile" for every line;
- random camera spins and constant zoom with no motivation;
- every scene at the same time of day with the same palette.

**Visual: DO** specific details that belong to *this* story (a chipped mug, a sticky note with a real reminder, rain
on one window), a clear key light direction, colored shadows, an imperfect lived-in set, acting that reacts.

**Script and voice: DON'T** use AI clichés: "Did you know…", "In a world where…", "Let's dive in", "game-changer",
"unlock", "delve", "Imagine this…" as the default hook, triple adjectives, "Not only… but also…" chains, rhetorical
questions in every line, an emoji in every caption, vague claims without a number or a source.
**DO** open on a concrete image or a specific surprising fact, one idea per sentence, real numbers with sources,
plain spoken words, a payoff that answers the hook.

**Captions and sound: DON'T** stack 6+ words per caption, use a different font every video, or bury the voice under
music. **DO** 1–2 word captions synced to the voice, story SFX on real actions (6–8 per 20 s), music ducked under
speech.

## 6. Determinism and render hygiene
- Every frame is a pure function of `frame`/`t`: no `Math.random`, no `Date.now`, no state kept between frames (use
  seeds and `scatter(seed, …)`; `smoothed()` re-simulates from the start).
- Offsets ≥ 1 cm between coplanar surfaces; one GPU render at a time (`gpu_lock.py`).
- `npx tsc --noEmit` and `npm run test:rig` (rig + camera checks) must pass before bundling.

## 7. Variety: never the same video twice
Before building sets, write `plan/fingerprint.json` with 8 fields:
`location`, `archetype` (layout shape: room-U, room-L, corridor, street-T, open-field, rooftop, vehicle…), `mood`
(day/dusk/night/cold/lamp/golden), `palette` (3 main colors), `opening` (first shot: e.g. "low wide crane-down"),
`camHeight` (low/eye/high), `heroProp`, `cast`. Then run `python <engine>/tools/variety.py` — it fails (exit 2) when
the video shares more than 3 fields with any of the last 5 videos, or repeats location + opening, or archetype +
camera height + mood. Change the listed fields, then `--commit` after the final render.

The rules stay the same; the **choices** change: a different place and layout shape, a different time of day and
palette, a different first shot and camera height, a different hero prop. Same quality bar, new world each time.

## 8. Checklist before asking for approval
Storyboard (Stage 4) and final (Stage 5):
- [ ] `tsc` clean, `npm run test:rig` → ALL RIG / CAMERA / SCENE CHECKS PASSED
- [ ] `checkLayout`, `checkScene` and `frameCheck` → no issues in every shot; no red box in any still
- [ ] every spin made with `<Spin>` (one axis, own centre, eased); non-round objects swing instead of spinning
- [ ] `variety.py` → OK
- [ ] every limb two straight bones; no hand/arm/body through anything; feet on the floor
- [ ] ≥ 12 props per framing, a foreground element in about half the shots, one story prop per line
- [ ] camera heights and shot sizes vary; 180° rule and screen direction kept; faces above the captions
- [ ] `cameraReport` clean for every shot (whip/punch windows allowed only)
- [ ] no AI-slop item from section 5 (visual, script, captions, sound)
- [ ] flicker.py and analyze_pacing.py within targets (render-and-qa.md)
