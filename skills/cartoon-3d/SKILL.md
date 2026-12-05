---
name: cartoon-3d
description: >-
  Studio-grade 5-stage workflow for creating 9:16 vertical Shorts/Reels and calm 16:9 films featuring
  toon-shaded 3D cartoon characters with post-process ink outlines in Remotion 4 + React Three Fiber
  (InkBeat Engine v2): articulated 3D cast with arm IK, mood lighting, painted procedural materials,
  beat-driven viral Shorts camera rig (~56 beats/min), deterministic motion blur, flicker & pacing QA,
  narrative voiceover (Edge-TTS / Gemini TTS / ElevenLabs), 1-2 word synced captions, and combined
  storyboard.png review before full MP4 rendering.
  Use when the user runs /cartoon-3d or asks for a 3D cartoon animated story video.
  Built for Google Antigravity by github.com/naufal-devs (integrating InkBeat MIT engine).
---

# /cartoon-3d — Toon-Shaded 3D Cartoon Shorts & Films (InkBeat Engine v2)
> **Built for Google Antigravity** by **[naufal-devs](https://github.com/naufal-devs)** · Integrates the MIT-licensed **InkBeat** Remotion 4 + React Three Fiber toon/ink engine (see [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)).

Follow this **5-stage gated workflow** strictly in order.
**MANDATORY RULE:** Every stage **MUST be reviewed and approved by the user** before advancing to the next stage. Never jump to full video rendering before inspecting the combined `stills/storyboard.png`.

## Studio References (Read Before Building Stage 4!)
- **⭐ THE HOUSE RULES — Do & Don't for characters, layout, camera angles, smooth moves & transitions, anti AI-slop, variety:** [references/rules-do-and-dont.md](./references/rules-do-and-dont.md) (read first; tick its checklist before every approval)
- **Ink Outlines, Grade, Moods & Lighting:** [references/look-and-ink.md](./references/look-and-ink.md)
- **3D Articulated Character Family, 3/4 Heads & Acting:** [references/characters.md](./references/characters.md)
- **Rig, Walk Cycle (planted feet, knee IK, heel-toe roll) & Reaching IK:** [references/rig-and-locomotion.md](./references/rig-and-locomotion.md)
- **Painted Materials, Real Scale, ≥12 Props/Framing, Prop Library, Room Builder & Layout Check:** [references/sets-and-materials.md](./references/sets-and-materials.md)
- **Viral Shorts Beat Rig (~56 bpm) vs Calm 16:9 Film Grammar:** [references/camera-and-editing.md](./references/camera-and-editing.md)
- **Shorts Framing, 70% Captions & Sound-Off Tags:** [references/shorts.md](./references/shorts.md)
- **Flicker Root Causes & Pure-Frame Determinism:** [references/flicker-and-determinism.md](./references/flicker-and-determinism.md)
- **Render Recipe, 4× Motion Blur, GPU Lock & QA Thresholds:** [references/render-and-qa.md](./references/render-and-qa.md)
- **Audio Levels, Per-Voice SFX & −14 LUFS Mastering:** [references/audio-and-voice.md](./references/audio-and-voice.md)
- **Anti-Slop & Unique Location Rules:** [references/world-3d-and-camera.md](./references/world-3d-and-camera.md)

## Environment Setup
`SKILL_DIR` is the directory containing this `SKILL.md` (globally installed at `%USERPROFILE%\.gemini\config\skills\cartoon-3d` in Antigravity).
```powershell
$SKILL_DIR = "$env:USERPROFILE\.gemini\config\skills\cartoon-3d"
$ENGINE = Join-Path $SKILL_DIR "engine"
$KIT = (Get-Content (Join-Path $ENGINE "kitpath.txt") -Raw).Trim()
$PY = Join-Path $KIT ".venv\Scripts\python.exe"
$TOOLS = Join-Path $ENGINE "tools"
```
Output all generated projects inside `reels/cartoon-3d/<slug>/` in the active workspace.
Spin up a new **InkBeat 3D project** cleanly (reuses shared pre-installed Remotion + R3F `node_modules` without re-downloading):
```powershell
& "$TOOLS\init_inkbeat_project.ps1" -Slug "<slug>"
```

---

## Several Videos, Long Sessions & Resuming (read when asked for more than one video)
Agent sessions break when one turn or one conversation carries too much (seen as `NOT_FOUND (code 404)`, stream
timeouts, or `model not found` in the middle of a batch). The skill's code is not the cause; keep the work small:
- **One video at a time, all the way to its final MP4** (Stages 2–5), then start the next. Never run TTS / mix /
  sets for all videos first and render later.
- **Small turns:** at most 2–3 files written per turn and ≤ ~250 lines per new file (split sets, cast and shots into
  separate files: `src/<Set>.tsx`, `src/<Shots>.tsx`, `src/<Props>.tsx`). Never paste whole files or long logs into
  the chat; summarize in 3–5 lines.
- **Keep `plan/STATUS.md` up to date in every project** (one line per stage: done / next step / files touched /
  open issues). Update it after every step that changes files.
- **Resume:** when the user says "lanjutkan" / "continue" (or names a slug), read `plan/STATUS.md` of that project
  first and continue from its "Next" line; do not redo finished stages (keep `audio/vo.wav`, `audio/mix.wav`,
  `timeline.json`).
- If the platform errors repeat, tell the user to open a **new conversation**, pick an available model, and type
  `/cartoon-3d lanjutkan <slug>`.

## Stage 1: Concept & Scope (Concise)
If the user has not provided basic details, ask at most 4 short questions:
1. **Topic & core story** (history, surprising fact, "how X works", funny or educational scenario)
2. **Aspect ratio** (`9:16` Vertical for Shorts/Reels/TikTok — default — or `16:9` Landscape)
3. **Target duration** (e.g., `45s` or `60s`)
4. **Lead characters & narrator tone** (e.g., curious rookie vs expert guide; witty / dramatic / playful)

**Unique Setting Rule:** Never recycle the same opening location or camera layout across consecutive videos (enforced in Stage 4 by `plan/fingerprint.json` + `tools/variety.py`). Give every story a fresh architectural 3D setting & distinct opening composition. Summarize the concept in 2–3 lines (3D locations, custom 3D cast overrides, conflict + payoff) and **ask approval to proceed to Stage 2**.

---

## Stage 2: Clean Narrative Script
Write a tight, fact-checked, high-retention third-person storytelling script:
- **Arc:** Frame-1 hook straight into conflict/oddity (key object on screen within first 2 s) → escalating beats → twist/mechanism → crisp closing payoff.
- **Clean Presentation Rule:** Display **ONLY the clean flowing narration text** inside a copyable ```` ```text ... ``` ```` code block — **NO** scene labels (`Scene 1`), **NO** structural tags (`Hook:`, `CTA:`), and **NO** inline `[expression tags]` inside the copy block. Keep brief delivery notes outside the block.
- **Ask approval to proceed to Stage 3.**

---

## Stage 3: Voice Over & Word-Anchored Timeline
Offer **Voice Over options**:
1. **Edge-TTS (`edge-tts` — Free, 100+ Languages, Default):**
   Write `script.json` (JSON array of sentences) inside `reels\cartoon-3d\<slug>\` and run:
   `& $PY "$TOOLS\tts_edge.py" "en-US-AndrewNeural" "+4%"` (or `"id-ID-ArdiNeural" "-4%"`, `"id-ID-GadisNeural"`, etc.).
   Automatically trims dead air and writes `audio/vo.wav` + **`timeline.json`** (duration, 30fps RMS envelope, and exact word timestamps for beat anchoring & auto-captions).
2. **Google AI Studio (`gemini-2.5-flash-preview-tts`)** or **ElevenLabs (`eleven_multilingual_v2`):**
   - **SECURITY RULE:** **NEVER ask the user to paste API keys into chat!**
   - Point them to a local `.env` file (`GEMINI_API_KEY=...` or `ELEVENLABS_API_KEY=...`) or `setx` in PowerShell. *(Users can also drop in their own pre-recorded `.wav`/`.mp3` file!)*
3. **Ask approval to proceed to Stage 4.**

---

## Stage 4: Word-Anchored Plan, 3D InkBeat World & Storyboard (`storyboard.png`)
1. Initialize the project via `& "$TOOLS\init_inkbeat_project.ps1" -Slug "<slug>"` (builds directly on the InkBeat Remotion 4 + R3F starter — **DO NOT rebuild** `PostFX`, `Character3D`, `char/gait.ts`, `char/skeleton.ts`, `core/rig.ts`, `core/ik.ts`, `core/locomotion.ts`, `core/moods.ts`, `core/shadows.ts`, `mat/materials.ts`, `mat/paint.ts`, `mat/sky.tsx`, or `sets/*`!).
2. **Variety Gate:** write `plan/fingerprint.json` (location, archetype, mood, palette, opening, camHeight, heroProp, cast) and run `& $PY "$TOOLS\variety.py"` — fix every field it flags (exit 2 = too similar to a recent video). Commit it with `--commit` after the final render.
3. **Plan First (`plan/plan_src.py`):** Anchor every camera beat, mood shift, character pose/expression, caption, and sound-off tag to exact word timestamps from `timeline.json` (Shorts target: **56 ± 4 beats/min**, nonstop smooth drift, moves start 6 frames early, pushes outnumber pulls 2:1, ~0 hard cuts; Long-form 16:9: calm 3–6 s holds, zero drift, classic coverage).
4. **Build Rich Architectural 3D Sets & 3D Cast (follow rules-do-and-dont.md §1–§2):**
   - **Real 3D Toon Characters (`Character3D.tsx`):** Customize `char/cast.ts` inside one cohesive family (`char/family.ts`) — lit & colored shadow sides, 3/4 heads (`threeQuarter: 22°`), heavier inverted-hull character ink, two-bone arm IK (`solveArm`, `holdInFront`) so props sit cleanly IN hand, deterministic blinking & acting!
   - **Anatomical rig:** limbs are two straight bones with hinge joints (elbow/knee bend one way, within `JOINT_LIMITS`); arms hang from the side of the torso under a deltoid. Seat characters with `sitOn()` + `pose.sit`.
   - **Walking & Reaching (never hand-animate positions):** move every walking character with `walkAlong({ path, start, t, height, gait })` and pass `pose={{ walk: w.phase, walkAmt: w.amount, gait }}` (planted feet, knee IK, heel-toe roll, arm swing); pose hands with `reach()` / `holdInFront()` (analytic IK, elbows never twisted). See `rig-and-locomotion.md`.
   - **Layout First (`sets/room.tsx`, `sets/props.tsx`, `sets/layout.ts`):** build interiors with `<Room>` and the prop library, describe each set as a layout list (`place`, `againstWall`, `around`, `charAt`) and run `checkLayout(list, { room, paths })`; zero issues before any still.
   - **Rich Lived-In Sets (≥12 props per framing, real scale, zero PowerPoint easels, zero empty sky voids):** Use painted procedural textures (`mat/paint.ts`), act-based lighting moods (`day`, `dusk`, `night`, `cold`, `lamp`, `golden`), warm-vs-cool contrast, colored shadows, and unlit high-contrast diegetic sound-off tags on key objects.
   - **Camera (rules §3–§4):** pick each angle and move for a reason, vary camera height and shot size, keep the 180° rule and screen direction, ease every move, put follow cams through `smoothed()`, and check every shot with `cameraReport(..., { profile: "shorts" })` (whip/punch windows in `allow`).
   - **No clipping, symmetric motion (rules §2b):** place diagram objects with `row()` / `stack()` from their real sizes, spin with `<Spin>` (one axis, own centre, tilt outside), swing non-round objects; run `checkScene()` + `frameCheck()` on every shot (nothing passes through anything, nothing cut by the frame, no banner in the caption band).
   - **Anti AI-slop (rules §5):** no generic centered stock compositions, glow-everything, gibberish text, idle clones or AI-cliché narration.
   - **Determinism & Zero Flicker:** Every frame MUST be a pure function of `frame` (zero `Math.random`, zero `Date.now`, zero `Object3D.id` caches, `offset ≥ 1 cm` on coplanar walls).
5. **Typecheck & Rig Gate:** Run `npx tsc --noEmit` and `npm run test:rig` (must print `ALL RIG CHECKS PASSED`, `ALL CAMERA CHECKS PASSED` and `ALL SCENE CHECKS PASSED`) — fix all errors before bundling! When a shot has walking, also render `DemoWalkSheet` once to eyeball the stride.
6. **Render Look-Dev / Storyboard Stills (GPU Locked!):**
   - Always wrap Remotion GPU commands in `gpu_lock.py` so two renders never collide on the GPU!
   - Bundle once: `npx remotion bundle src/index.ts --out-dir=build`
   - Export 1 representative still per beat/scene (`stills/s_01.png`, ...) via `& $PY "$TOOLS\gpu_lock.py" -- npx remotion still build <Comp> stills/s_01.png --frame=<f> --gl=angle --timeout=240000`
   - Stitch into **1 combined overview grid (`stills/storyboard.png`)** via `& $PY "$TOOLS\storyboard.py" 4`.
7. Tick the checklist in rules-do-and-dont.md §8, then visually inspect `stills/storyboard.png` (check physical plausibility, zero interpenetration, zero empty sky/missing ceiling, faces in upper 30–45% above 70% captions, crisp ink outlines, mean L\* ≥ 50 on day scenes), share it with the user, and **ask approval** before Stage 5.

---

## Stage 5: Deterministic Render, Audio Master & Automated QA
1. **Render Video via GPU Lock (`--gl=angle`):**
   - For sharp renders or optional 4× shutter motion blur (`CompSub` + ffmpeg `tmix=frames=4:weights='1 1 1 1',select='eq(mod(n\,4)\,3)',setpts=N/30/TB`), run ONE render on the GPU at a time:
     `& $PY "$TOOLS\gpu_lock.py" -- npx remotion render build <Comp> out/picture.mp4 --gl=angle --timeout=240000 --concurrency=4 --codec=h264 --crf=17 --pixel-format=yuv420p --muted`
2. **Audio Mix & Mastering (`audio.py` + FFmpeg Loudnorm):**
   - Mix narration (`0 dB` lead) + word-timed story SFX (6–8 per 20 s, leveled ~8 dB under VO peak) + ducked underscore music (`-14` to `-20 dB`, −3 dB duck under speech) → `audio/mix.wav`.
   - Mux `out/picture.mp4` + `audio/mix.wav` with FFmpeg (`-c:v copy`, `alimiter`, `loudnorm=I=-14:TP=-1.0:LRA=9`, `aac 192k 48kHz`, `+faststart`) → `reels/cartoon-3d/<slug>/<slug>.mp4`.
3. **Mandatory Automated QA Suite:**
   - **Flicker & Broken-Tab Check:** `& $PY "$TOOLS\flicker.py" out/picture.mp4` (exit code 3 = broken tab stride → re-render at lower concurrency!).
   - **Pacing & Brightness Check:** `& $PY "$TOOLS\analyze_pacing.py" <slug>.mp4` (verify Shorts targets: beats/min, % still, % fast, hard cuts, mean L\*).
   - **Stream & Visual Check:** `ffprobe` + inspect 2–3 frames from final MP4 (zero black frames or missing textures), then clean up `build/` & temp `out/picture.mp4`.
4. Record the variety fingerprint: `& $PY "$TOOLS\variety.py" --commit`.
5. Hand over `reels/cartoon-3d/<slug>/<slug>.mp4`.
