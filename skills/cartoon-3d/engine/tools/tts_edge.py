"""Free multi-language Edge-TTS narrator + 30fps RMS lip-sync envelope + timeline.json.
Antigravity Edition by github.com/naufal-devs

Run from a project folder (reads script.json — list of clean sentences):
  python <engine>/tools/tts_edge.py [voice] [rate]

Writes:
  audio/vo.wav     (44.1 kHz mono WAV, silence-trimmed)
  timeline.json    (fps, duration, lines, words, rms30fps normalized 0..1 for lip-sync)
"""
import asyncio
import json
import math
import os
import subprocess
import sys
import numpy as np
import soundfile as sf
import edge_tts

VOICE = sys.argv[1] if len(sys.argv) > 1 else "id-ID-ArdiNeural"
RATE = sys.argv[2] if len(sys.argv) > 2 else "+8%"
SR = 44100
FPS = 30


async def synth_line(text: str, mp3_path: str):
    comm = edge_tts.Communicate(text, VOICE, rate=RATE, boundary="WordBoundary")
    word_events = []
    with open(mp3_path, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                word_events.append({
                    "w": chunk["text"],
                    "s": chunk["offset"] / 1e7,
                    "d": chunk["duration"] / 1e7,
                })
    return word_events


def mp3_to_wav_array(mp3_path: str, wav_path: str):
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", mp3_path, "-ac", "1", "-ar", str(SR), wav_path],
        check=True,
    )
    samples, sr = sf.read(wav_path, dtype="float32")
    if samples.ndim > 1:
        samples = samples.mean(1)
    return samples, sr


def compute_rms_30fps(samples: np.ndarray, sr: int, fps: int = 30):
    hop = sr / fps
    total_frames = int(math.ceil(len(samples) / hop))
    rms_vals = []
    for f in range(total_frames):
        i0 = int(f * hop)
        i1 = min(len(samples), int((f + 1) * hop))
        seg = samples[i0:i1]
        val = float(np.sqrt(np.mean(seg * seg))) if len(seg) > 0 else 0.0
        rms_vals.append(val)
    peak = max(rms_vals) if rms_vals else 1.0
    if peak < 1e-6:
        peak = 1.0
    return [round(min(1.0, v / peak), 3) for v in rms_vals]


async def main():
    os.makedirs("audio", exist_ok=True)
    lines = json.load(open("script.json", encoding="utf-8"))

    gap_base = 0.14
    out_chunks = []
    words_all = []
    lines_meta = []
    t_cursor = 0.0

    for li, raw_line in enumerate(lines):
        mp3_path = f"audio/line_{li:02d}.mp3"
        wav_path = f"audio/line_{li:02d}.wav"
        wev = await synth_line(raw_line, mp3_path)
        samples, sr = mp3_to_wav_array(mp3_path, wav_path)

        amp = np.abs(samples)
        idx = np.where(amp > 0.01)[0]
        if len(idx) > 0:
            i0 = max(0, int(idx[0]) - int(0.02 * sr))
            i1 = min(len(samples), int(idx[-1]) + int(0.05 * sr))
        else:
            i0, i1 = 0, len(samples)
        lead_trim = i0 / sr
        trimmed = samples[i0:i1]
        dur = len(trimmed) / sr

        if wev:
            for ev in wev:
                ws = max(0.0, ev["s"] - lead_trim)
                we = min(dur, ws + max(ev["d"], 0.08))
                words_all.append({
                    "w": ev["w"],
                    "s": round(t_cursor + ws, 3),
                    "e": round(t_cursor + we, 3),
                    "line": li,
                })
        else:
            toks = raw_line.split()
            step = dur / max(1, len(toks))
            for ti, tok in enumerate(toks):
                words_all.append({
                    "w": tok,
                    "s": round(t_cursor + ti * step, 3),
                    "e": round(t_cursor + (ti + 1) * step, 3),
                    "line": li,
                })

        lines_meta.append({
            "i": li,
            "text": raw_line,
            "start": round(t_cursor, 3),
            "end": round(t_cursor + dur, 3),
            "dur": round(dur, 3),
        })

        out_chunks.append(trimmed)
        gap = gap_base + (0.12 if li == 0 or raw_line.rstrip().endswith(("?", "!")) else 0.0)
        if li == len(lines) - 1:
            gap = 0.25
        out_chunks.append(np.zeros(int(gap * sr), dtype=np.float32))
        t_cursor += dur + gap

    vo = np.concatenate(out_chunks)
    total_dur = len(vo) / SR
    sf.write("audio/vo.wav", vo, SR)

    rms30 = compute_rms_30fps(vo, SR, FPS)
    timeline = {
        "voice": VOICE,
        "fps": FPS,
        "duration": round(total_dur, 3),
        "totalFrames": len(rms30),
        "lines": lines_meta,
        "words": words_all,
        "rms30fps": rms30,
    }
    with open("timeline.json", "w", encoding="utf-8") as f:
        json.dump(timeline, f, indent=2, ensure_ascii=False)

    print(f"{VOICE} total={total_dur:.2f}s frames={len(rms30)} words={len(words_all)}")
    for m in lines_meta:
        print(f"  L{m['i']:02d} [{m['start']:6.2f}-{m['end']:6.2f}] {m['text']}")


if __name__ == "__main__":
    asyncio.run(main())
