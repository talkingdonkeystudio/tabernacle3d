#!/usr/bin/env python3
"""T25: generate the guided-tour narration audio with KittenTTS.

Reads the spoken scripts from src/data/tourContent.js (the `narration`
field of each stop), synthesizes each stop with KittenTTS (voice: Leo),
and writes MP3s to public/audio/tour/stop-NN.mp3 (Vite copies public/
into dist/, so they ship with the app and deploy).

SYNC RULE: the narration text lives in tourContent.js. If `body` changes
there, update `narration` to match, then re-run this script and commit
the regenerated MP3s.

Run (from the project root, with the Python env that has kittentts +
soundfile installed, and ffmpeg on PATH):

    python scripts/generate-tour-narration.py

The narration text is extracted from the ES module via node (a tiny
inline --input-type=module script), so there is no second copy of the
text to drift.
"""

import json
import os
import shutil
import subprocess
import sys
import tempfile
import time

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOUR_CONTENT = os.path.join(PROJECT_ROOT, "src", "data", "tourContent.js")
OUT_DIR = os.path.join(PROJECT_ROOT, "public", "audio", "tour")

VOICE = "Leo"          # expr-voice-5-m (user choice, T25)
SPEED = 1.0            # model priors apply on top (Leo: x0.8, calm pace)
SAMPLE_RATE = 24000    # KittenTTS native rate
MP3_BITRATE = "96k"    # speech-sized mono MP3 for the web bundle


def load_stops():
    """Extract {index, title, narration} from tourContent.js via node."""
    node_script = (
        "import { TOUR_STOPS } from "
        + json.dumps("file:///" + TOUR_CONTENT.replace(os.sep, "/"))
        + "; console.log(JSON.stringify(TOUR_STOPS.map((s, i) => "
        + "({ index: i, title: s.title, narration: s.narration }))))"
        + ";"
    )
    r = subprocess.run(
        ["node", "--input-type=module", "-e", node_script],
        capture_output=True, text=True, timeout=120,
    )
    if r.returncode != 0:
        raise RuntimeError("node extraction failed:\n" + r.stderr)
    stops = json.loads(r.stdout)
    for s in stops:
        if not s.get("narration"):
            raise RuntimeError(f"stop {s['index'] + 1}: empty narration")
    return stops


_TTS_CACHE = None  # KittenTTS instance, loaded once for all stops


def synthesize(stop, wav_path):
    """One stop -> WAV via KittenTTS. Returns duration in seconds."""
    global _TTS_CACHE
    from kittentts import KittenTTS
    import soundfile as sf

    if _TTS_CACHE is None:
        _TTS_CACHE = KittenTTS()
    audio = _TTS_CACHE.generate(stop["narration"], voice=VOICE, speed=SPEED)
    sf.write(wav_path, audio, SAMPLE_RATE)
    return len(audio) / float(SAMPLE_RATE)


def wav_to_mp3(wav_path, mp3_path):
    r = subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", wav_path,
         "-ar", "44100", "-ac", "1", "-b:a", MP3_BITRATE, mp3_path],
        capture_output=True, text=True, timeout=120,
    )
    if r.returncode != 0:
        raise RuntimeError("ffmpeg failed: " + r.stderr)


def main():
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        sys.exit("ffmpeg not found on PATH")
    os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")
    os.makedirs(OUT_DIR, exist_ok=True)
    stops = load_stops()
    print(f"{len(stops)} stops, voice={VOICE}, out={OUT_DIR}")
    total_bytes = 0
    tmpdir = tempfile.mkdtemp(prefix="tour-narration-")
    try:
        for s in stops:
            t0 = time.time()
            nn = f"{s['index'] + 1:02d}"
            wav = os.path.join(tmpdir, f"stop-{nn}.wav")
            mp3 = os.path.join(OUT_DIR, f"stop-{nn}.mp3")
            dur = synthesize(s, wav)
            wav_to_mp3(wav, mp3)
            size = os.path.getsize(mp3)
            total_bytes += size
            print(f"stop {nn}: {s['title'][:44]!r:48} "
                  f"{dur:6.1f}s audio, {size / 1024:7.0f} kB mp3, "
                  f"{time.time() - t0:5.1f}s gen")
    finally:
        shutil.rmtree(tmpdir, ignore_errors=True)
    print(f"done: {len(stops)} files, {total_bytes / 1024 / 1024:.1f} MB total")


if __name__ == "__main__":
    main()