# 3D Stylized World, Cameras, VFX & Captions (`/cartoon-3d`)
> **Antigravity Edition** by [naufal-devs](https://github.com/naufal-devs)

## 1. Stylized 3D Environments & Lighting
- **Visual Style:** Clean semi-stylized 3D game world — bold chunky props (machines, giant red buttons, vehicles, control panels, doors, servers) with crisp procedural/canvas textures (grass, wood planks, brick, metallic panels, checkered floors).
- **Location Progression:** Build 3–5 distinct locations per story (e.g., bright daytime plaza → dramatic night room → soaring sky/space). Use lighting shifts (day / golden sunset / midnight / rain) to signal story turns.
- **Cinematic Lighting Setup:**
  - Key `DirectionalLight` with soft shadows (`PCFSoftShadowMap`, bias tuned to avoid shadow acne).
  - `HemisphereLight` for sky/ground fill bounce.
  - Accent `PointLight` / emissive materials for lamps, screens, buttons, or explosions.
  - `renderer.toneMapping = THREE.ACESFilmicToneMapping`, light atmospheric `THREE.FogExp2` for depth, and subtle bloom/DoF on hero moments.
  - Sky: bright gradient dome with low-poly white clouds (day) or starry deep navy dome with glowing moon (night).

## 2. Nonstop Cinematic Cameras & Transitions
- **Camera Never Stops Moving:** Every shot has smooth `easeInOutCubic` camera choreography (`dolly-in`, `orbit`, `crane up/down`, `push-in`, `tracking`) plus subtle handheld drift.
- **Fast Pacing:** New shot every **1.5–3.5 seconds**, synced to narrative beats. Alternate shot scales: *wide establishing* → *two-shot medium* → *tight expression close-up* → *macro prop mechanism* (gears, buttons, gauges).
- **Continuous Transitions:** Favor **whip-pan with motion blur**, **fly-through** (pushing straight through a window, doorway, or portal into the next 3D set), **match-cut**, and **zoom-through**. Reserve hard cuts for comedic reaction beats.
- **Dramatic Angles:** Low angle for smug/giant characters, top-down for scale/crowds, dynamic POV for flying objects or action.
- **Frame-1 Hook:** Open immediately on the weirdest or funniest moment of the story with fast camera push-in.

## 3. Diegetic UI & 3D VFX
- **Zero Floating Overlay Cards:** Never slap big title banners, bullet cards, or progress bars on top of the 3D scene! Put all story UI **inside the 3D world** (glowing monitor screens, physical signboards, buttons, smartphone surfaces).
- **Moving Mechanics & Particles:** Gears spin, levers pull, numbers count up, doors open. Use 3D particle bursts for fireballs, smoke puffs, sparks, dust, glitter, rain/snow, and light trails.

## 4. Auto-Caption & 9:16 Safe Zone
- **1–2 Words per Chunk** (max 3 very short words), synced directly to `timeline.json` word timestamps.
- **Typography:** Static local `Poppins-Bold.ttf`, large (`68–76px` at `1080×1920`), crisp white `#FFFFFF` with thick dark stroke (`#000000`, `10–14px`, rounded join) + soft drop shadow. **No background pill/box.**
- **Animation:** Fast pop-in (`scale 0.85 → 1.0`, ~90 ms) on each new chunk.
- **Position & Safe Zone:** Centered horizontally at **`y = 1340–1380`** (drawn on the final 2D overlay layer above WebGL). Keep character faces in the upper-middle third (`y = 260–1160`, horizontal margin `80px` left/right, `>360px` bottom clearance).
