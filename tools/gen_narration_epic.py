#!/usr/bin/env python3
"""
Generador de narración ÉPICA estilo tráiler / Mafia III para Verde y Plomo.
Usa Kokoro-82M (open source, sin API key) + cadena de masterización cinematográfica
en ffmpeg (barítono profundo, compresión, calidez de graves y cola sutil de sala).

Lee directamente story.js usando Node.js para no duplicar textos.

Uso:
    python3 tools/gen_narration_epic.py
"""
import json
import os
import shutil
import subprocess
import sys

import numpy as np
import soundfile as sf

try:
    from kokoro_onnx import Kokoro
except ImportError:
    print("Falta 'kokoro-onnx'. Instálalo con: pip install kokoro-onnx soundfile")
    sys.exit(1)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "audio", "narration")
MODEL_DIR = os.environ.get("KOKORO_MODEL_DIR", "/tmp/kokoro-models")
MODEL_PATH = os.path.join(MODEL_DIR, "kokoro-v1.0.onnx")
VOICES_PATH = os.path.join(MODEL_DIR, "voices-v1.0.bin")

# Filtro de masterización épica de tráiler en ffmpeg
EPIC_AF = (
    "asetrate=24000*0.92,aresample=24000,atempo=1.06,"
    "bass=g=5:f=110,treble=g=2:f=4200,"
    "acompressor=threshold=-18dB:ratio=3:attack=15:release=180,"
    "aecho=0.8:0.65:48:0.16,"
    "loudnorm=I=-15:TP=-1.5:LRA=9"
)

# Mezcla barítona profunda y dramática para narrador épico
NARRATOR_BLEND = [
    ("em_santa", 0.55),
    ("bm_george", 0.25),
    ("am_adam", 0.20),
]


def load_story_items():
    js = r"""
const fs = require('fs');
const code = fs.readFileSync('story.js', 'utf8');
const { STORY } = new Function(code + '\nreturn { STORY };')();
const items = [];
for (const [key, node] of Object.entries(STORY)) {
  items.push({
    name: `story_${key}.mp3`,
    text: `${node.year}. ${node.title}. ${(node.text || []).join(' ')}`,
    speed: 0.90,
  });
  (node.choices || []).forEach((c, ci) => {
    if (!c.cine) return;
    if (Array.isArray(c.cine.shots) && c.cine.shots.length) {
      c.cine.shots.forEach((s, si) => {
        if (s.subtitle) {
          items.push({
            name: `cine_${key}_${ci}_${si}.mp3`,
            text: s.subtitle,
            speed: 0.88,
          });
        }
      });
    } else if (c.cine.subtitle) {
      items.push({
        name: `cine_${key}_${ci}_0.mp3`,
        text: c.cine.subtitle,
        speed: 0.88,
      });
    }
  });
}
console.log(JSON.stringify(items));
"""
    raw = subprocess.check_output(["node", "-e", js], cwd=ROOT, text=True)
    return json.loads(raw)


def build_voice(kokoro: Kokoro, recipe):
    mixed = None
    for name, weight in recipe:
        term = kokoro.get_voice_style(name) * float(weight)
        mixed = term if mixed is None else mixed + term
    return mixed.astype(np.float32)


def main():
    if not os.path.exists(MODEL_PATH) or not os.path.exists(VOICES_PATH):
        print("Faltan modelos Kokoro en", MODEL_DIR)
        print("Ejecuta primero: python3 tools/gen_voices_kokoro.py")
        sys.exit(1)
    if shutil.which("ffmpeg") is None:
        print("Falta ffmpeg para masterización épica.")
        sys.exit(1)

    os.makedirs(OUT_DIR, exist_ok=True)
    items = load_story_items()
    kokoro = Kokoro(MODEL_PATH, VOICES_PATH)
    voice = build_voice(kokoro, NARRATOR_BLEND)

    total = len(items)
    for idx, item in enumerate(items, 1):
        wav_path = os.path.join(MODEL_DIR, f"_narr_{idx}.wav")
        out_path = os.path.join(OUT_DIR, item["name"])
        samples, sr = kokoro.create(item["text"], voice=voice, speed=item["speed"], lang="es")
        sf.write(wav_path, samples, sr)
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error",
                "-i", wav_path,
                "-af", EPIC_AF,
                "-b:a", "80k",
                out_path,
            ],
            check=True,
        )
        print(f"[{idx}/{total}] {item['name']}")

    print(f"\nListo: {total} narraciones épicas guardadas en {OUT_DIR}")


if __name__ == "__main__":
    main()
