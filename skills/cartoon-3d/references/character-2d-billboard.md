# 2D Round-Head Billboard Characters & Lip-Sync (`/cartoon-3d`)
> **Antigravity Edition** by [naufal-devs](https://github.com/naufal-devs)

## 1. Anatomy & Proportions
- **Head:** Large round/oval white head (`#FFFFFF`, subtle soft grey underside shading) with crisp uniform dark outline (`#1A1A1A`, `4–6px`).
- **Body:** Capsule/bean-shaped torso in a clear solid role color (red, yellow, blue, purple, green, orange) with simple iconic details (buttons, vest, badge, apron, armor dots).
- **Limbs:** Clean dark stick arms and legs with rounded caps; feet always firmly grounded on the 3D floor plane (`y = 0`).
- **Minimalist Face:** Crisp dot/oval eyes (or big wide circles when shocked), bold expressive eyebrows, clean line mouth. No rosy blush clutter; no nose (or tiny minimal line).
- **Identity Accessories:** Distinct headwear or hair so every character is recognizable in wide shots (baseball cap, helmet with crest, hair bun, bangs, glasses, headset).

## 2. Mandatory 7-Expression Set (Swap per Keyword / Beat)
1. `neutral` — balanced oval eyes, relaxed brows, calm smile/line.
2. `smug` — half-lidded eyes, raised eyebrow, crooked smirk.
3. `shocked` — big wide circular eyes, small pupils, open `"O"` mouth.
4. `laugh` — `> <` squinted eyes, open grin with visible teeth.
5. `angry` — sharply angled downward brows, tense mouth.
6. `anxious` — worried brows, glossy blue sweat drop beside head.
7. `happy` — cheerful curved arc eyes (`^ ^`), wide open smile.

## 3. RMS Amplitude Lip-Sync & Micro-Animation
- Drive speaking/reacting mouths from the **30fps RMS envelope** in `timeline.json` across 6 mouth shapes: `closed`, `small_open`, `mid_open`, `wide_open`, `round_o`, `smile_e`.
- Layer continuous living micro-motion: gentle breathing bob, periodic eye blinks, subtle squash & stretch on jumps/shocks, and purposeful arm gestures (pointing, pushing button, waving, slamming prop).

## 4. 3D Billboard Integration Rules
- Mount each 2D character texture onto a Three.js `PlaneGeometry` configured as a **Y-axis billboard** (always faces camera horizontally without tilting unnaturally).
- Enable `alphaTest: 0.5` + `castShadow = true` so the 2D character casts a **real 3D silhouette shadow** onto the stylized 3D ground and occludes properly behind 3D props.
- Add a subtle light outer rim stroke when standing in dark 3D interiors so characters always stay crisp.
- **Background Crowds:** Reuse cached character texture variants with different shirt colors/hats and slightly offset animation phases.
- **Performance:** Bake/cache character canvas textures per `(characterId, expression, mouthShape)` combination — never redraw unchanged textures every frame.
