# 🇮🇩 Panduan Cepat: Antigravity Cartoon 3D (`/cartoon-3d` — Engine v2 InkBeat)

> Dibuat untuk **Google Antigravity (App · CLI · IDE)** oleh **[naufal-devs](https://github.com/naufal-devs)**

Skill `/cartoon-3d` versi **v2** sekarang menggunakan mesin **Remotion 4 + React Three Fiber (InkBeat Engine)** — menghasilkan animasi **karakter kartun 3D utuh** dengan **garis tinta (*post-process ink outline*)**, pencahayaan sinematik, IK lengan pegang properti, irama kamera Shorts viral (~56 beats/menit), auto-caption 1–2 kata, suara gratis Edge-TTS Bahasa Indonesia & 100+ bahasa, serta skrip QA otomatis (`flicker.py`, `analyze_pacing.py`, `gpu_lock.py`).

## Cara Instal di Windows (1 Kali Klik)
1. Ekstrak folder ini ke lokasi permanen (contoh: `D:\antigravity-cartoon-3d`).
2. **Klik ganda `INSTAL.bat`** dan tunggu proses selesai.
   - Otomatis memasang Git, Python 3.12, ffmpeg, Node.js, paket Remotion 4 + React Three Fiber bersama (di `kit\inkbeat_starter`), dan Edge-TTS.
   - Otomatis menyalin skill `/cartoon-3d` ke `%USERPROFILE%\.gemini\config\skills\cartoon-3d`.
3. Refresh skill di Google Antigravity:
   - **Antigravity CLI (`agy`):** ketik `/skills reload`
   - **Antigravity App / IDE:** buka percakapan baru.

## Cara Pakai
Ketik langsung di Google Antigravity:
```text
/cartoon-3d Kenapa lampu kabin pesawat diredupkan saat mendarat malam hari?
```

Alur kerjanya berjalan rapi dalam **5 tahap terverifikasi**:
1. **Konsep & Cast 3D** (lokasi unik, karakter 3D, alur)
2. **Naskah Narasi Bersih** (siap copy-paste tanpa tag berantakan)
3. **Voice Over + `timeline.json`** (Edge-TTS gratis / Gemini TTS / ElevenLabs)
4. **Storyboard Gabungan (`stills/storyboard.png`)** — wajib dicek sebelum render penuh
5. **Render Full MP4 + Audio Mix + QA Otomatis** (`flicker.py` & `analyze_pacing.py`)

## Keamanan API Key (Jika Pakai Gemini TTS / ElevenLabs)
Edge-TTS **gratis 100% tanpa API key**. Jika ingin memakai ElevenLabs atau Gemini TTS, **JANGAN pernah kirim API key di chat AI** — simpan di file `.env` lokal atau jalankan `setx ELEVENLABS_API_KEY "..."` di PowerShell.
