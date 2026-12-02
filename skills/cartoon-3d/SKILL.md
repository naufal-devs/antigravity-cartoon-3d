---
name: cartoon-3d
description: >-
  Structured 5-stage workflow for creating 9:16 or 16:9 storytelling Shorts/Reels featuring
  2D round-head cartoon characters living inside stylized 3D Three.js (WebGL) worlds: nonstop
  cinematic 3D cameras (dolly, orbit, fly-through, whip-pan), facial expression swaps, RMS
  lip-sync, 3D lighting & VFX, narrative voiceover (Edge-TTS / Gemini TTS / ElevenLabs),
  1-2 word synced captions, combined storyboard.png review, and deterministic MP4 rendering.
  Use when the user runs /cartoon-3d or asks for a 2D-cartoon-in-3D-world story video.
  Built for Google Antigravity by github.com/naufal-devs.
---

# /cartoon-3d — 2D Cartoon in 3D World (Antigravity Edition)
> **Built for Google Antigravity** by **[naufal-devs](https://github.com/naufal-devs)**

Follow this **5-stage gated workflow** strictly in order.
**MANDATORY RULE:** Every stage **MUST be reviewed and approved by the user** before advancing to the next stage. Never jump to full video rendering before the user approves the combined `storyboard.png`.

## Design & Technical References (Read Before Building Stage 4!)
- **2D Round-Head Billboard Characters & Lip-Sync:** [references/character-2d-billboard.md](./references/character-2d-billboard.md)
- **3D Stylized World, Lighting, Cameras, VFX & Captions:** [references/world-3d-and-camera.md](./references/world-3d-and-camera.md)

## Environment Setup
`SKILL_DIR` is the directory containing this `SKILL.md` (globally installed at `%USERPROFILE%\.gemini\config\skills\cartoon-3d` in Antigravity).
```powershell
$SKILL_DIR = "<directory containing this SKILL.md>"
$ENGINE = Join-Path $SKILL_DIR "engine"
$KIT = (Get-Content (Join-Path $ENGINE "kitpath.txt") -Raw).Trim()
$PY = Join-Path $KIT ".venv\Scripts\python.exe"
$env:NODE_PATH = Join-Path $KIT "node_modules"
```
Output all generated projects inside `reels/cartoon-3d/<slug>/` in the active workspace.

---

## Stage 1: Concept & Scope (Concise)
If the user has not provided basic details, ask at most 4 short questions:
1. **Topic & core story** (history, surprising fact, "how X works", funny scenario)
2. **Aspect ratio** (`9:16` Vertical for Shorts/Reels/TikTok — default — or `16:9` Landscape)
3. **Target duration** (e.g., `45s` or `60s`)
4. **Lead characters & narrator tone** (e.g., curious rookie vs smug rival; witty / dramatic / playful)

Summarize the concept in 2–3 lines (characters, 3D locations, conflict + punchline) and **ask approval to proceed to Stage 2**.

---

## Stage 2: Clean Narrative Script
Write a tight, high-retention third-person storytelling script ready to be voiced:
- **Arc:** Frame-1 hook straight into conflict/oddity → character goal/problem → escalating attempts → unexpected twist → punchy closing payoff. Short active sentences rich with visualizable actions.
- **Clean Presentation Rule:** Display **ONLY the clean flowing narration text** inside a copyable ```` ```text ... ``` ```` code block — **NO** scene labels (`Adegan 1`, `Scene 1`), **NO** structural tags (`Hook:`, `Isi:`, `CTA:`), and **NO** inline `[expression tags]` inside the copy block. Keep tone/delivery notes briefly outside the code block.
- **Ask approval to proceed to Stage 3.**

---

## Stage 3: Voice Over & `timeline.json`
Offer **3 Voice Over options**:
1. **Edge-TTS (`edge-tts` — Free, Automatic, Multi-Language — Recommended):**
   Run `& $PY "$ENGINE\tools\tts_edge.py" "id-ID-ArdiNeural" "+8%"` (or `id-ID-GadisNeural`, `en-US-AndrewNeural`, etc.) from `reels\cartoon-3d\<slug>`. Automatically trims dead air and generates `audio/vo.wav` + **`timeline.json`** (duration, **30fps RMS envelope** for 5-mouth lip-sync, and exact **word timestamps** for auto-captions & camera triggers).
2. **Google AI Studio (`gemini-2.5-flash-preview-tts`)** or **ElevenLabs (`eleven_multilingual_v2`):**
   - **SECURITY RULE:** **NEVER ask the user to paste API keys into chat!**
   - Instead, create/point them to a local `.env` file (`GEMINI_API_KEY=...` or `ELEVENLABS_API_KEY=...`) in the project/repo folder (or tell them to run `setx GEMINI_API_KEY "..."` / `setx ELEVENLABS_API_KEY "..."` in PowerShell), save it locally, and confirm when ready. *(Users can also drop in their own pre-generated `.wav`/`.mp3` file!)*
3. Trim long silence (`silenceremove`), adjust pace (`atempo=1.12–1.20` if needed without changing pitch), ensure `timeline.json` is built, and **ask approval to proceed to Stage 4**.

---

## Stage 4: Combined Storyboard (`storyboard.png`)
1. Build a deterministic **Three.js (WebGL) + Playwright Chromium** renderer inside `reels\cartoon-3d\<slug>`:
   - Stylized 3D environments (procedural geometry + canvas textures, `PCFSoftShadowMap`, `ACESFilmic`, subtle `FogExp2` & bloom).
   - 2D round-head characters rendered as crisp SVG/Canvas textures on Y-axis billboards with `alphaTest` casting real 3D floor shadows.
   - Store all camera/shot cues in `shots.json` synced to `timeline.json` so revisions only edit data.
   - Load static local font from `$ENGINE\fonts\Poppins-Bold.ttf` (100% offline).
2. Export 1 representative still frame per shot (`stills/s_01.png`, ...) and stitch them into **1 overview grid (`stills/storyboard.png`)** via:
   `& $PY "$ENGINE\tools\storyboard.py"`
3. Visually inspect `stills/storyboard.png`, share it with the user, and **ask approval** (or revise `shots.json`) before Stage 5.

---

## Stage 5: Deterministic Final Render & Verification
1. Render every frame deterministically (`t = frame / 30` — no `requestAnimationFrame` or unseeded `Math.random()`; `preserveDrawingBuffer: true`) and pipe frames to FFmpeg (`libx264`, `yuv420p`, `30 fps`, `crf 17`, `aac 192k`, loudnorm `-14 LUFS`, `+faststart`).
2. Mix narration (`0 dB` lead) + synced SFX (`whoosh`, `pop`, `click`, `impact`) + light ducked background music (`-22 dB` under VO).
3. Verify the output MP4 via `ffprobe` (resolution, fps, duration, audio+video streams) and inspect random frames (zero black frames or missing textures).
4. Hand over `reels/cartoon-3d/<slug>/<slug>.mp4`.
