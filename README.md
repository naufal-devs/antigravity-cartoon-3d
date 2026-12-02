# 🧊 Antigravity Cartoon 2D-in-3D World (`/cartoon-3d`)

[![Built for Google Antigravity](https://img.shields.io/badge/Built%20for-Google%20Antigravity-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://antigravity.google)
[![Three.js WebGL](https://img.shields.io/badge/3D%20Engine-Three.js%20WebGL-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org)
[![Windows 1-Click Installer](https://img.shields.io/badge/Windows-1--Click%20INSTAL.bat-0078D6?style=for-the-badge&logo=windows&logoColor=white)](#quick-install-windows)
[![License: MIT](https://img.shields.io/badge/License-MIT-f2b52a?style=for-the-badge)](./LICENSE)

> **Built for Google Antigravity (App · CLI · IDE)** by **[naufal-devs](https://github.com/naufal-devs)**  
> 🇮🇩 **Panduan Bahasa Indonesia:** Baca **[BACA-DULU.md](./BACA-DULU.md)**  
> 🎬 Looking for pure 2D editorial stick-figure reels instead? Check out **[antigravity-stick-figure](https://github.com/naufal-devs/antigravity-stick-figure)**!

A structured **5-stage Google Antigravity skill** for producing **9:16 (1080×1920) or 16:9** storytelling Shorts/Reels where expressive **2D round-head cartoon characters** live inside **stylized 3D Three.js worlds** — complete with nonstop cinematic 3D cameras (dolly, orbit, fly-through, whip-pan), 30fps RMS lip-sync, 3D lighting & shadows, combined `storyboard.png` review sheets, free multi-language Edge-TTS, and deterministic FFmpeg MP4 rendering.

---

## ✨ Key Features

- **5-Stage Approval Workflow:** Concept → Clean Copyable Narration → Voice Over + `timeline.json` → Combined `storyboard.png` Grid → Deterministic Final MP4 Render.
- **2D Characters in Real 3D Depth:** Crisp round-head cartoon billboards with 7 swappable expressions, 6-shape RMS amplitude lip-sync, and real 3D floor shadows (`alphaTest` + `PCFSoftShadowMap`).
- **Stylized 3D Cinematography:** Nonstop eased camera movement, `ACESFilmic` lighting, atmospheric fog, diegetic 3D screens/props, and 3D VFX bursts.
- **Free Multi-Language Voice + Lip-Sync:** Built-in `tts_edge.py` supports Indonesian (`id-ID-ArdiNeural` / `id-ID-GadisNeural`), English, and 100+ languages while automatically exporting `timeline.json` (word timestamps + 30fps RMS amplitude).
- **1-Click Windows Installer:** Double-click `INSTAL.bat` to install dependencies and deploy `/cartoon-3d` directly into `%USERPROFILE%\.gemini\config\skills\`.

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

1. Double-click **`INSTAL.bat`** (automatically installs Git, Python 3.12, ffmpeg, Node.js, Three.js, Playwright Chromium, and Edge-TTS if missing).
2. Reload skills in Google Antigravity:
   - **Antigravity CLI (`agy`):** `/skills reload`
   - **Antigravity App / IDE:** start a new conversation.
3. Run your first story:
   ```text
   /cartoon-3d Kisah lucu astronot baru yang salah pencet tombol di stasiun luar angkasa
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

## 📄 License

MIT License — Copyright (c) 2026 **[naufal-devs](https://github.com/naufal-devs)**. See [LICENSE](./LICENSE).
