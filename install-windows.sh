#!/usr/bin/env bash
# ==============================================================================
# Antigravity Cartoon 3D (/cartoon-3d — InkBeat Engine v2) — Windows Installer
# Author : naufal-devs (https://github.com/naufal-devs)
# Target : Google Antigravity (App, CLI, IDE) -> ~/.gemini/config/skills
# ==============================================================================
set -uo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
KIT="$ROOT/kit"
INK_STARTER="$KIT/inkbeat_starter"
HOME_WIN="$(cygpath -u "$USERPROFILE")"
SKILLS_DEST="${ANTIGRAVITY_SKILLS_DIR:-$HOME_WIN/.gemini/config/skills}"
LOG="$ROOT/install-log.txt"
exec > >(tee "$LOG") 2>&1

say()  { printf '\n\033[1;36m== %s\033[0m\n' "$*"; }
ok()   { printf '   \033[32mOK\033[0m %s\n' "$*"; }
fail() { printf '\n\033[1;31mGAGAL: %s\033[0m\nCatatan lengkap ada di: %s\n' "$*" "$(cygpath -w "$LOG")"; read -rp "Tekan Enter untuk keluar..." _; exit 1; }
LA="$(cygpath -u "$LOCALAPPDATA")"

find_py312() {
  local cand
  for cand in \
    "$LA/Programs/Python/Python312/python.exe" \
    "/c/Program Files/Python312/python.exe" \
    "/c/Python312/python.exe"; do
    [ -x "$cand" ] && { printf '%s\n' "$cand"; return 0; }
  done
  if command -v py >/dev/null 2>&1; then
    cand="$(py -3.12 -c "import sys; print(sys.executable)" 2>/dev/null | tr -d '\r')"
    if [ -n "$cand" ]; then
      cand="$(cygpath -u "$cand")"
      [ -x "$cand" ] && { printf '%s\n' "$cand"; return 0; }
    fi
  fi
  return 1
}

# ---------- 1. tools ----------
say "1/4 Cek Python 3.12, ffmpeg, dan Node.js"
PYEXE="$(find_py312 || true)"
if [ -z "$PYEXE" ]; then
  command -v winget >/dev/null || fail "Python 3.12 belum terpasang dan winget tidak ditemukan."
  echo "   memasang Python 3.12 ..."
  winget install --id Python.Python.3.12 -e --scope user --silent --accept-package-agreements --accept-source-agreements --disable-interactivity
  PYEXE="$(find_py312 || true)"
fi
[ -n "$PYEXE" ] && [ -x "$PYEXE" ] || fail "Python 3.12 tidak terpasang."
ok "Python: $("$PYEXE" --version)"

FFBIN="$(ls -d "$LA"/Microsoft/WinGet/Packages/Gyan.FFmpeg*/ffmpeg-*/bin 2>/dev/null | head -1)"
if ! command -v ffmpeg >/dev/null && [ -z "$FFBIN" ]; then
  command -v winget >/dev/null || fail "ffmpeg belum terpasang dan winget tidak ditemukan."
  echo "   memasang ffmpeg ..."
  winget install --id Gyan.FFmpeg -e --silent --accept-package-agreements --accept-source-agreements --disable-interactivity
  FFBIN="$(ls -d "$LA"/Microsoft/WinGet/Packages/Gyan.FFmpeg*/ffmpeg-*/bin 2>/dev/null | head -1)"
fi
[ -n "$FFBIN" ] && export PATH="$FFBIN:$PATH"
command -v ffmpeg >/dev/null || fail "ffmpeg tidak terpasang."
ok "ffmpeg"

if ! command -v npm >/dev/null; then
  command -v winget >/dev/null || fail "Node.js belum terpasang dan winget tidak ditemukan."
  echo "   memasang Node.js LTS ..."
  winget install --id OpenJS.NodeJS.LTS -e --silent --accept-package-agreements --accept-source-agreements --disable-interactivity
  export PATH="/c/Program Files/nodejs:$PATH"
fi
command -v npm >/dev/null || fail "Node.js tidak terpasang."
ok "Node $(node -v)"

# ---------- 2. install skill to Antigravity ----------
say "2/4 Memasang skill /cartoon-3d (InkBeat Engine v2) ke Antigravity ($(cygpath -w "$SKILLS_DEST"))"
mkdir -p "$SKILLS_DEST"
for d in "$ROOT"/skills/*/; do
  name="$(basename "$d")"
  dest="$SKILLS_DEST/$name"
  dest_win="$(cygpath -w "$dest")"
  if [ -e "$dest" ]; then
    link_type="$(DEST_WIN="$dest_win" powershell -NoProfile -Command '(Get-Item -LiteralPath $env:DEST_WIN).LinkType' 2>/dev/null | tr -d '\r')"
    if [ "$link_type" = "Junction" ] || [ "$link_type" = "SymbolicLink" ]; then
      cmd //c rmdir "$dest_win" >/dev/null
    else
      rm -rf "$dest"
    fi
  fi
  cp -r "${d%/}" "$dest" || fail "gagal menyalin skill /$name"
  ok "/$name -> $dest_win"
done
KIT_WIN="$(cygpath -w "$KIT")"
INK_WIN="$(cygpath -w "$INK_STARTER")"
printf '%s\n' "$KIT_WIN" > "$SKILLS_DEST/cartoon-3d/engine/kitpath.txt"
printf '%s\n' "$INK_WIN" > "$SKILLS_DEST/cartoon-3d/engine/inkbeat_path.txt"

# ---------- 3. Shared InkBeat Remotion 4 + React Three Fiber Engine ----------
say "3/4 Memasang mesin 3D Remotion 4 + React Three Fiber (InkBeat Engine v2)"
mkdir -p "$KIT"
rm -rf "$INK_STARTER"
cp -r "$ROOT/skills/cartoon-3d/engine/inkbeat-template" "$INK_STARTER"
(cd "$INK_STARTER" && npm install --no-audit --no-fund --loglevel=error) || fail "npm install InkBeat (cek koneksi internet)"
(cd "$INK_STARTER" && npx tsc --noEmit) || fail "tsc typecheck gagal"
ok "InkBeat Remotion 4 + React Three Fiber siap di $(cygpath -w "$INK_STARTER")"

# ---------- 4. Python Edge-TTS, audio & QA libs ----------
say "4/4 Memasang Python Edge-TTS, audio & QA toolkit (numpy, scipy, soundfile)"
[ -x "$KIT/.venv/Scripts/python.exe" ] || "$PYEXE" -m venv "$KIT/.venv" || fail "membuat venv"
"$KIT/.venv/Scripts/python.exe" -m pip install -q --upgrade pip
"$KIT/.venv/Scripts/python.exe" -m pip install -q edge-tts numpy scipy soundfile || fail "pip install"
"$KIT/.venv/Scripts/python.exe" -c "import edge_tts, numpy, scipy, soundfile" || fail "tes paket audio"
ok "Edge-TTS, audio & QA toolkit siap"

printf '\n\033[1;32m================================================================\033[0m\n'
printf '\033[1;32m  SELESAI! Skill /cartoon-3d (InkBeat v2) terpasang di Antigravity.\033[0m\n'
printf '\033[1;32m  by naufal-devs (https://github.com/naufal-devs)\033[0m\n'
printf '\033[1;32m================================================================\033[0m\n'
printf 'Lokasi skill : %s\n' "$(cygpath -w "$SKILLS_DEST")"
printf '\nCara pakai di Google Antigravity (App / CLI / IDE):\n'
printf '  - Antigravity CLI (agy) : ketik /skills reload atau buka sesi baru.\n'
printf '  - Antigravity App / IDE : mulai percakapan baru (cek Customizations -> Skills).\n'
printf '\nContoh perintah:\n'
printf '  /cartoon-3d Kenapa lampu kabin pesawat diredupkan saat mendarat malam hari?\n\n'
read -rp "Tekan Enter untuk keluar..." _
