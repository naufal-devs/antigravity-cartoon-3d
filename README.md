# 🧊 Antigravity Cartoon 3D (`/cartoon-3d` — InkBeat Engine v2)

[![Built for Google Antigravity](https://img.shields.io/badge/Built%20for-Google%20Antigravity-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://antigravity.google)
[![Remotion 4 + React Three Fiber](https://img.shields.io/badge/3D%20Engine-Remotion%204%20%2B%20R3F-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](https://remotion.dev)
[![Windows 1-Click Installer](https://img.shields.io/badge/Windows-1--Click%20INSTAL.bat-0078D6?style=for-the-badge&logo=windows&logoColor=white)](#quick-install-windows)
[![License: MIT](https://img.shields.io/badge/License-MIT-f2b52a?style=for-the-badge)](./LICENSE)

> **Built for Google Antigravity (App · CLI · IDE)** by **[naufal-devs](https://github.com/naufal-devs)**  
> 🇮🇩 **Panduan Bahasa Indonesia:** Baca **[BACA-DULU.md](./BACA-DULU.md)**  
> 🎬 Looking for pure 2D editorial stick-figure reels instead? Check out **[antigravity-stick-figure](https://github.com/naufal-devs/antigravity-stick-figure)**!

A studio-grade **5-stage Google Antigravity skill** for producing **9:16 vertical Shorts/Reels** and **calm 16:9 films** featuring **toon-shaded articulated 3D cartoon characters** with **hand-drawn post-process ink outlines** in **Remotion 4 + React Three Fiber (InkBeat Engine v2)**.

---

## 🎬 Live Engine v2 Previews (Rendered Directly on Windows GPU)

| Toon-Shaded 3D World + Post-Process Ink Outlines | Articulated 3D Character Family (Adult, Kid, Elder) |
| :---: | :---: |
| <img src="./assets/preview/demo_hero.jpg" width="270" alt="InkBeat 3D Hero Preview" /> | <img src="./assets/preview/demo_cast.jpg" width="520" alt="InkBeat 3D Cast Preview" /> |

---

## 🦵 Real Walk Rig & Layout Kit

One stride as six poses (side view): knee IK, heel-toe roll, planted feet, arm swing with hinge elbows.

![walk cycle](assets/preview/walk_after.jpg)

![walking along a path with a turn](assets/preview/walk_frames.jpg)

- **Real rig:** fixed bone lengths, two-bone leg IK (knees always bend forward), heel strike → flat → toe-off foot
  roll, a pelvis that rises and dips with the legs, pelvis twist + chest counter-twist, arms that swing opposite the
  legs with the elbow bending forward, stable hands (no more flipped / "sengklek" wrists).
- **Planted feet:** `walkAlong()` moves a character along a path and derives the walk phase from the distance, so
  the foot on the ground never slides (≤ 0.1 mm/frame, checked by `npm run test:rig`). Gaits: walk, stroll, brisk,
  jog, sneak.
- **Reach IK:** `reach()` / `holdInFront()` put a hand exactly on a target with natural elbows.
- **Layout kit:** a real-scale prop library (28 props), a `<Room>` builder (walls, skirting, ceiling, windows with a
  view, door) and `checkLayout()` that flags overlapping props and walk paths through furniture before you render a
  storyboard still.

**Anatomical arms (cartoon proportions):** shoulders at the side of the torso under a rounded deltoid, two straight
bones per limb with hinge elbows and knees:

![anatomical arms, front and side](assets/preview/arms_after.jpg)

- **Sitting:** `sitOn()` + `pose.sit` (hips on the cushion, knees at the front edge, feet on the floor).
- **Smooth camera, measured:** `cameraReport()` flags snaps, whip-speed drifts and zoom pumping per shot;
  `smoothed()` turns any follow camera into a soft, deterministic one.
- **House rules:** [`references/rules-do-and-dont.md`](skills/cartoon-3d/references/rules-do-and-dont.md), the DO / DON'T standard for
  characters, layout, camera angles, smooth moves and transitions, anti AI-slop, and a checklist before every approval.
- **No clipping, clean spins:** `row()` / `stack()` place objects from their real sizes, `<Spin>` turns an object
  about its own centre on one axis (no wobble), `checkScene()` finds anything passing through anything over the whole
  shot, and `frameCheck()` finds objects cut by the frame edge or banners sitting on the captions.
- **Variety gate:** `tools/variety.py` keeps a fingerprint of every video and refuses a new one that looks too much
  like the last five (same place, layout, mood, opening shot...).

<img src="assets/preview/room_layout.jpg" width="320" alt="a room built with the layout kit, a seated elder, a walking adult and a kid holding a mug" />

## ✨ Key Features (v2 Upgrade)

- **Real Articulated 3D Toon Characters (`Character3D.tsx`):** Expressive 3D heads with lit & colored shadow sides, 3/4 turns, stitched 3D outfits (jackets, vests, shirts, aprons, overalls, caps, beanies, glasses), heavier character ink, and **two-bone arm IK** so props are held cleanly in hand.
- **Custom Post-Process Ink Outline & Film Grading (`PostFX`):** Depth + normal + object-ID ink edges colored per mood (`day`, `dusk`, `night`, `cold`, `lamp`, `golden`), selective bloom on practical lamp cores, mild DOF, painted procedural materials, and anti-crawl PCF shadow patches.
- **Viral Shorts Camera Beat-Rig (~56 beats/min) + Calm 16:9 Grammar:** Word-anchored camera planner (`plan_src.py`), nonstop smooth camera drift, optional 4× shutter motion blur (`tmix`), and strict anti-AI-slop rules (zero sterile PowerPoint stages).
- **Automated Production QA Toolkit:** Built-in `gpu_lock.py` (prevents multi-render GL corruption on Windows), `flicker.py` (1-frame spike & broken-tab stride detector), and `analyze_pacing.py` (measures beats/min, % still, % fast, hard cuts, and mean `L*` brightness).
- **Free Multi-Language Voice + Lip-Sync:** Built-in `tts_edge.py` supports Indonesian (`id-ID-ArdiNeural` / `id-ID-GadisNeural`), English, and 100+ languages while automatically exporting `timeline.json` (word timestamps + 30fps RMS envelope).
- **1-Click Windows Installer:** Double-click `INSTAL.bat` to install dependencies once and deploy `/cartoon-3d` into `%USERPROFILE%\.gemini\config\skills\`.

---

## 📥 How to Download / Clone

### Option A — Download ZIP
1. Click **`<> Code`** → **`Download ZIP`**.
2. Extract to a permanent folder (e.g., `D:\antigravity-cartoon-3d`).

### Option B — Clone via Git
```bash
git clone https://github.com/naufal-devs/antigravity-cartoon-3d.git
cd antigravity-cartoon-3d
```

---

## ⚡ Quick Install (Windows)

1. Double-click **`INSTAL.bat`** (automatically installs Git, Python 3.12, ffmpeg, Node.js, shared Remotion 4 + React Three Fiber InkBeat starter, and Edge-TTS if missing).
2. Reload skills in Google Antigravity:
   - **Antigravity CLI (`agy`):** `/skills reload`
   - **Antigravity App / IDE:** start a new conversation.
3. Run your first story:
   ```text
   /cartoon-3d Why airplane cabin lights dim before landing at night
   ```

---

## 🔒 Optional API Keys (Gemini TTS / ElevenLabs)

Edge-TTS works **100% free with zero API key**. If you want to use Google AI Studio TTS or ElevenLabs:
- **NEVER paste API keys into AI chat!**
- Copy `.env.example` → `.env` and fill your key locally, **or** set a Windows User Environment Variable in PowerShell:
  ```powershell
  setx ELEVENLABS_API_KEY "sk_your_key_here"
  # or
  setx GEMINI_API_KEY "AIza_your_key_here"
  ```

---

## 📄 License & Credits

- **Skill & Wrapper:** MIT License — Copyright (c) 2026 **[naufal-devs](https://github.com/naufal-devs)**. See [LICENSE](./LICENSE).
- **Integrated InkBeat Engine & Third-Party Notices:** MIT / CC0 / SIL OFL 1.1 (Poppins fonts). See [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).
- **Remotion:** Free for individuals and companies of up to 3 people; larger organizations require a Remotion Company License (`remotion.dev/license`).
