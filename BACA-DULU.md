# 🧊 Antigravity Cartoon 2D-in-3D World (`/cartoon-3d`) — Panduan Indonesia

> **Dibuat khusus untuk Google Antigravity (App · CLI · IDE)** oleh **[naufal-devs](https://github.com/naufal-devs)**  
> 🎬 Cari gaya animasi 2D editorial stick-figure? Cek juga **[antigravity-stick-figure](https://github.com/naufal-devs/antigravity-stick-figure)**!

Skill **`/cartoon-3d`** memandu Antigravity membuat video Shorts/Reels/TikTok bergaya **karakter kartun 2D "kepala bulat" di dalam dunia 3D stylized (Three.js WebGL)** lewat **5 tahap terukur dengan persetujuan user**:
1. **Tahap 1 — Ide Konten** (konsep tokoh, dunia 3D, konflik & *punchline*)
2. **Tahap 2 — Naskah Clean** (teks narasi bersih siap copy-paste tanpa label adegan)
3. **Tahap 3 — Voice Over & `timeline.json`** (Edge-TTS gratis Bahasa Indonesia + 30fps RMS *lip-sync* & *word timestamps*, atau opsional Gemini TTS / ElevenLabs)
4. **Tahap 4 — Storyboard Gabungan (`storyboard.png`)** (semua still frame adegan digabung jadi 1 gambar grid untuk dicek sebelum render)
5. **Tahap 5 — Render Video Final MP4** (deterministik 30 fps H.264 + verifikasi `ffprobe`)

---

## 1. Cara Download & Instal (1 Klik)
1. **Download ZIP** (klik `<> Code → Download ZIP` lalu ekstrak) **atau** clone lewat Git:
   ```bash
   git clone https://github.com/naufal-devs/antigravity-cartoon-3d.git
   ```
2. Klik dua kali **`INSTAL.bat`** dan tunggu sampai muncul tulisan **SELESAI!**.
3. Aktifkan di Google Antigravity:
   - **Antigravity CLI (`agy`):** ketik `/skills reload`
   - **Antigravity App / IDE:** buka percakapan baru.

---

## 2. Cara Pakai
Ketik di Antigravity:
```text
/cartoon-3d Cerita lucu tukang bangunan polos vs saingan sombong saat membangun menara
```
Antigravity akan memandu langkah demi langkah dari Ide → Naskah → Voice Over → `storyboard.png` → MP4 final di folder `reels/<topik>/`.

---

## 3. Cara Aman Pasang API Key (Opsional: Gemini TTS / ElevenLabs)
Default-nya pakai **Edge-TTS gratis** tanpa API key. Jika ingin memakai Google AI Studio atau ElevenLabs:
- **JANGAN PERNAH kirim API key di kolom chat!**
- Salin `.env.example` menjadi `.env` lalu isi key-nya secara lokal, **atau** jalankan sekali di PowerShell:
  ```powershell
  setx ELEVENLABS_API_KEY "sk_api_key_kamu"
  ```
  *(atau `setx GEMINI_API_KEY "AIza_api_key_kamu"`)* lalu restart Antigravity.
