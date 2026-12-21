#!/usr/bin/env python3
"""
PREPARE MUSIC (v0.10 step 2, ADR-068): raw generated tracks -> game-ready files.

    python3 scripts/audio/prepare_music.py <raw folder> public/audio/music

For each track in TRACKS below:
  1. decode the raw MP3 (ffmpeg), remove the small DC offset,
  2. turn it down by `gain_db` so every track sits at about -18 LUFS with
     peaks under -1.5 dBTP (the generator delivers them at -14 LUFS, clipping),
  3. for a looping track, BAKE THE LOOP INTO THE FILE: just before `loop_end`
     the music cross-fades into what comes just before `loop_start`, and keeps
     playing that for half a second after `loop_end`. So when the game jumps
     from loop_end back to loop_start, both sides are the same audio: no click,
     no gap, even if a browser's decoder shifts the whole file by a few ms.
     Everything after that is cut (fade-outs, endings, silence).
  4. encode MP3 at 128 kbps (plays in every browser).

The loop points (seconds into the raw file) came from the audit: bar-aligned at
the measured tempo, cut near a zero crossing, best waveform match. The same
numbers go in MUSIC in src/config/audioConfig.ts; this script prints them.

Needs ffmpeg and numpy (a Python library for arrays of numbers; `pip install numpy`).
This script is a tool for preparing files, not part of the game: the game itself gains no dependency.
"""

import json
import subprocess
import sys
from pathlib import Path

import numpy as np

RATE = 48000

# name: gain (dB), loop (start, end) in seconds or None for a one-shot, cross-fade length (s).
TRACKS = {
    "title":        {"gain_db": -3.8, "loop": (19.281, 86.478), "xfade": 0.30},
    "studio-day":   {"gain_db": -3.8, "loop": (1.473, 105.109), "xfade": 0.30},
    # The weakest seam in the audit (the music doesn't repeat closely): a longer cross-fade hides it.
    "studio-night": {"gain_db": -3.8, "loop": (4.958, 104.170), "xfade": 1.00, "power": True},
    "town":         {"gain_db": -3.8, "loop": (2.331, 81.598), "xfade": 0.30},
    "event":        {"gain_db": -3.7, "loop": (4.378, 56.555), "xfade": 0.30},
    # The sting is a moment on its own: a little louder than the beds, silence after 4.7 s trimmed.
    "celebration":  {"gain_db": -3.6, "loop": None, "trim_end": 4.9},
}

GUARD = 0.10   # the cross-fade is finished this long before loop_end
TAIL = 0.50    # loop-start material kept after loop_end, for decoders that shift the file


def decode(path: Path) -> np.ndarray:
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "2", "-ar", str(RATE), "-"],
        check=True, capture_output=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)


def encode(audio: np.ndarray, path: Path) -> None:
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(RATE), "-i", "-",
         "-codec:a", "libmp3lame", "-b:a", "128k", "-map_metadata", "-1", str(path)],
        input=audio.astype(np.float32).tobytes(), check=True,
    )


def bake_loop(x: np.ndarray, start: float, end: float, xfade: float, power: bool = False) -> np.ndarray:
    s, e = round(start * RATE), round(end * RATE)
    length = e - s
    guard, tail, n = round(GUARD * RATE), round(TAIL * RATE), round(xfade * RATE)
    if s < n + guard:
        raise ValueError("loop_start is too close to the start for this cross-fade")
    if e + tail > len(x) or e - guard - n <= s:
        raise ValueError("loop_end is past the file, or the loop is shorter than the cross-fade")
    out = x[: e + tail].copy()
    # Cross-fade from the original into the audio one loop earlier. The two sides are usually
    # near-identical (a good seam): an equal-gain fade keeps the level flat. Where they differ
    # (power=True), an equal-power fade avoids a dip in the middle.
    a = e - guard - n
    ramp = np.linspace(0, 1, n)
    fade_in, fade_out = (np.sin(ramp * np.pi / 2), np.cos(ramp * np.pi / 2)) if power else (ramp, 1 - ramp)
    out[a : a + n] = x[a : a + n] * fade_out[:, None] + x[a - length : a - length + n] * fade_in[:, None]
    # From there on (through loop_end and the tail) it IS the audio one loop earlier.
    out[a + n :] = x[a + n - length : e + tail - length]
    return out


def main() -> None:
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    src, dst = Path(sys.argv[1]), Path(sys.argv[2])
    dst.mkdir(parents=True, exist_ok=True)
    summary = {}
    for name, t in TRACKS.items():
        x = decode(src / f"{name}.mp3")
        x = x - x.mean(axis=0)                     # DC offset
        x = x * 10 ** (t["gain_db"] / 20)          # level
        if t["loop"]:
            x = bake_loop(x, *t["loop"], t["xfade"], t.get("power", False))
        else:
            if t["trim_end"] * RATE > len(x):
                raise ValueError(f"{name}: trim_end is past the end of the file")
            x = x[: round(t["trim_end"] * RATE)]
            fade = round(0.05 * RATE)              # a clean end, never a click
            x[-fade:] *= np.linspace(1, 0, fade)[:, None]
        peak = float(np.abs(x).max())
        encode(x, dst / f"{name}.mp3")
        summary[name] = {"seconds": round(len(x) / RATE, 2), "peak_dbfs": round(20 * np.log10(peak), 2),
                         "loop": t["loop"], "kb": (dst / f"{name}.mp3").stat().st_size // 1024}
    print(json.dumps(summary, indent=1))


if __name__ == "__main__":
    main()
