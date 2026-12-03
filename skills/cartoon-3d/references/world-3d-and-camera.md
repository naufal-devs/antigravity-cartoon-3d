> The full house rules (anti AI-slop, camera angles, smooth moves, layout, variety gate) live in
> [rules-do-and-dont.md](./rules-do-and-dont.md); this page is the short version.

# 3D Stylized World, Cameras, VFX & Captions (`/cartoon-3d`)
> **Antigravity Edition** by [naufal-devs](https://github.com/naufal-devs)

## 0. STRICT ANTI-AI-SLOP & UNIQUE LOCATION RULE (NEVER VIOLATE!)
- **NEVER reuse the same opening location or camera layout across consecutive videos!** Every new video must open in a **fresh architectural setting AND distinct opening camera composition** (never recycle the exact same foreground-table + wall-menu layout or room archetype back-to-back).
- **NEVER build sterile "presenter stages" or empty sky/checkerboard voids!** Every shot must live inside a **rich, lived-in, architecturally complete 3D environment** (walls, ceilings/roofs, streets, furniture, shelves, windows, lamps, signage, distant horizon/buildings, background props in depth — ≥12 props per framing).
- **NEVER put giant PowerPoint-style rectangular title boards/easels behind standing characters!** If a story needs text inside the 3D world, anchor it naturally to a real physical object (wall menu, smartphone screen held in hand, street sign, lab monitor, medical poster on a clinic wall).
- **NEVER repeat the same symmetrical wide two-shot back-to-back!** Mix **Extreme Close-Ups (ECU)**, **Over-the-Shoulder (OTS)** shots, **Low-Angle Hero** shots, **Foreground-Framed** shots, and **Dynamic 3/4 Action**.

## 1. Studio 3D Environments, Ink Outlines & Lighting (InkBeat Engine v2)
- Use the built-in InkBeat **PostFX chain** (depth + normal + object-ID post-process ink outlines colored per mood, crisp grade, selective bloom on lamp cores, mild DOF, zero grain — see `look-and-ink.md`).
- Build sets with painted procedural textures (`mat/paint.ts`), act-based lighting moods (`day`, `dusk`, `night`, `cold`, `lamp`, `golden`), warm-vs-cool contrast, colored shadows, and real scale (`sets-and-materials.md`).

## 2. Viral Shorts Beat Rig (~56 bpm) vs Calm 16:9 Films
- **Shorts (9:16):** Nonstop smooth camera motion via `core/rig.ts` (~56 beats/min, moves start ~6 frames before the word, pushes outnumber pulls 2:1, ~0 hard cuts, optional 4× shutter motion blur).
- **Long-form (16:9):** Calm 3–6 s holds, zero handheld drift, classic coverage (`camera-and-editing.md`).

## 3. Clean Auto-Captions & 9:16 Safe Zone
- **1–2 Words per Chunk**, synced directly to `timeline.json` word timestamps (swapped 2 frames early).
- **Typography:** Static local `Poppins-Bold.ttf` / `Poppins-ExtraBold.ttf`, crisp white `#FFFFFF` with thick dark rounded outline (`#000000`). **No background pill/box.**
- **Position:** Centered at **~70% height (`y ≈ 1340` at 1080×1920)** with character faces framed cleanly in the upper 30–45% safe zone.
