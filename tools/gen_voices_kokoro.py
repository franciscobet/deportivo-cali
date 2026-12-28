#!/usr/bin/env python3
"""
Generador open-source de voces neuronales para Verde y Plomo con Kokoro-82M (ONNX).
100% gratis, sin API key, corre en CPU y mezcla voces base (voice blending) para
darle una identidad distinta a cada rol de NPC.

Uso:
    pip install kokoro-onnx soundfile
    python3 tools/gen_voices_kokoro.py
"""
import os
import shutil
import subprocess
import sys
import urllib.request

import numpy as np
import soundfile as sf

try:
    from kokoro_onnx import Kokoro
except ImportError:
    print("Falta 'kokoro-onnx'. Instálalo con: pip install kokoro-onnx soundfile")
    sys.exit(1)

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gen_voices import NPC_VOICES, OUT_DIR

MODEL_DIR = os.environ.get("KOKORO_MODEL_DIR", "/tmp/kokoro-models")
MODEL_URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx"
VOICES_URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin"

MODEL_PATH = os.path.join(MODEL_DIR, "kokoro-v1.0.onnx")
VOICES_PATH = os.path.join(MODEL_DIR, "voices-v1.0.bin")

# Mezclas de voces por rol para lograr timbres distintos y más naturales
# (en Kokoro v1.0: ef_dora, em_alex, em_santa, pm_alex, pm_santa)
ROLE_RECIPES = {
    "fan_cali":    {"blend": [("em_alex", 0.78), ("em_santa", 0.22)], "speed": 1.06, "lang": "es"},
    "fan_cali_w":  {"blend": [("ef_dora", 0.90), ("af_bella", 0.10)], "speed": 0.96, "lang": "es"},
    "fan_boca":    {"blend": [("em_alex", 0.55), ("em_santa", 0.45)], "speed": 1.04, "lang": "es"},
    "fan_palm":    {"blend": [("pm_alex", 0.80), ("pm_santa", 0.20)], "speed": 1.02, "lang": "pt-br"},
    "suit":        {"blend": [("em_santa", 0.75), ("em_alex", 0.25)], "speed": 0.90, "lang": "es"},
    "suit_brown":  {"blend": [("em_santa", 0.60), ("am_adam", 0.40)], "speed": 0.93, "lang": "es"},
    "police":      {"blend": [("em_santa", 0.85), ("em_alex", 0.15)], "speed": 0.94, "lang": "es"},
    "guard":       {"blend": [("em_santa", 0.70), ("bm_george", 0.30)], "speed": 0.88, "lang": "es"},
    "inmate":      {"blend": [("em_alex", 0.40), ("em_santa", 0.60)], "speed": 0.86, "lang": "es"},
    "press":       {"blend": [("ef_dora", 0.78), ("af_heart", 0.22)], "speed": 1.08, "lang": "es"},
    "player_cali": {"blend": [("em_alex", 0.85), ("am_michael", 0.15)], "speed": 1.02, "lang": "es"},
    "player_opp":  {"blend": [("em_alex", 0.65), ("em_santa", 0.35)], "speed": 1.00, "lang": "es"},
}


def ensure_models() -> None:
    os.makedirs(MODEL_DIR, exist_ok=True)
    for url, path in [(MODEL_URL, MODEL_PATH), (VOICES_URL, VOICES_PATH)]:
        if os.path.exists(path) and os.path.getsize(path) > 1_000_000:
            continue
        print(f"Descargando {os.path.basename(path)} ...")
        urllib.request.urlretrieve(url, path)


def build_voice(kokoro: Kokoro, recipe: list):
    mixed = None
    for name, weight in recipe:
        style = kokoro.get_voice_style(name)
        term = style * float(weight)
        mixed = term if mixed is None else mixed + term
    return mixed.astype(np.float32)


def main() -> None:
    ensure_models()
    os.makedirs(OUT_DIR, exist_ok=True)
    has_ffmpeg = shutil.which("ffmpeg") is not None
    if not has_ffmpeg:
        print("Aviso: ffmpeg no está instalado; se guardarán .wav en lugar de .mp3.")

    kokoro = Kokoro(MODEL_PATH, VOICES_PATH)
    total = sum(len(cfg["lines"]) for cfg in NPC_VOICES.values())
    done = 0

    for role, cfg in NPC_VOICES.items():
        r = ROLE_RECIPES.get(role, {"blend": [("em_alex", 1.0)], "speed": 1.0, "lang": "es"})
        voice_style = build_voice(kokoro, r["blend"])
        for idx, text in enumerate(cfg["lines"]):
            # Kokoro pronuncia mejor la segunda línea del torcedor si la marcamos en español
            lang = "es" if (role == "fan_palm" and idx == 1) else r["lang"]
            samples, sample_rate = kokoro.create(text, voice=voice_style, speed=r["speed"], lang=lang)
            wav_path = os.path.join(MODEL_DIR, f"{role}_{idx}.wav")
            sf.write(wav_path, samples, sample_rate)
            out_path = os.path.join(OUT_DIR, f"{role}_{idx}.mp3")
            if has_ffmpeg:
                subprocess.run(
                    ["ffmpeg", "-y", "-loglevel", "error", "-i", wav_path, "-b:a", "96k", out_path],
                    check=True,
                )
            else:
                shutil.copy2(wav_path, out_path.replace(".mp3", ".wav"))
            done += 1
            print(f"[{done}/{total}] {out_path} (Kokoro-82M blend={r['blend']})")

    print(f"\nListo: {done} voces open-source Kokoro-82M guardadas en {OUT_DIR}")


if __name__ == "__main__":
    main()
