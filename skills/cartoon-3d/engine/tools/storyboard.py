"""Combine rendered scene stills (stills/*.png or stills/*.jpg) into a single visual review sheet: stills/storyboard.png.
Antigravity Edition by github.com/naufal-devs

Run from a project folder:
  python <engine>/tools/storyboard.py [cols]
"""
import glob
import math
import os
import subprocess
import sys


def main():
    os.makedirs("stills", exist_ok=True)
    imgs = sorted(
        [p for p in glob.glob("stills/*.png") + glob.glob("stills/*.jpg")
         if os.path.basename(p).lower() != "storyboard.png"]
    )
    if not imgs:
        sys.exit("No scene stills found in stills/ — render still frames first.")

    n = len(imgs)
    cols = int(sys.argv[1]) if len(sys.argv) > 1 else min(4, max(2, math.ceil(math.sqrt(n))))
    rows = math.ceil(n / cols)

    inputs = []
    filters = []
    for i, img in enumerate(imgs):
        inputs.extend(["-i", img])
        filters.append(f"[{i}:v]scale=360:640:force_original_aspect_ratio=decrease,pad=360:640:(ow-iw)/2:(oh-ih)/2:color=#0f172a[v{i}]")

    total_slots = cols * rows
    concat_inputs = "".join(f"[v{i}]" for i in range(n))
    for j in range(n, total_slots):
        filters.append(f"color=c=#0f172a:s=360x640:d=1[pad{j}]")
        concat_inputs += f"[pad{j}]"

    filters.append(
        f"{concat_inputs}xstack=inputs={total_slots}:layout="
        + "|".join(f"{(k % cols) * 360}_{(k // cols) * 640}" for k in range(total_slots))
        + "[grid]"
    )

    out_path = "stills/storyboard.png"
    cmd = [
        "ffmpeg", "-v", "error", "-y",
        *inputs,
        "-filter_complex", ";".join(filters),
        "-map", "[grid]",
        "-frames:v", "1",
        out_path,
    ]
    subprocess.run(cmd, check=True)
    print(f"storyboard ready: {out_path} ({n} stills in {cols}x{rows} grid)")


if __name__ == "__main__":
    main()
