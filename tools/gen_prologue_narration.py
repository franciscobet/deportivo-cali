#!/usr/bin/env python3
"""
Generador de los 6 MP3 de narración épica del Prólogo (Ōllamaliztli / Tlachtli).
Usa Kokoro-82M + masterización barítona de tráiler en ffmpeg.
"""
import os
import subprocess
import sys

import numpy as np
import soundfile as sf

from kokoro_onnx import Kokoro

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "audio", "narration")
MODEL_DIR = os.environ.get("KOKORO_MODEL_DIR", "/tmp/kokoro-models")
MODEL_PATH = os.path.join(MODEL_DIR, "kokoro-v1.0.onnx")
VOICES_PATH = os.path.join(MODEL_DIR, "voices-v1.0.bin")

EPIC_AF = (
    "asetrate=24000*0.92,aresample=24000,atempo=1.06,"
    "bass=g=5:f=110,treble=g=2:f=4200,"
    "acompressor=threshold=-18dB:ratio=3:attack=15:release=180,"
    "aecho=0.8:0.65:48:0.16,"
    "loudnorm=I=-15:TP=-1.5:LRA=9"
)

NARRATOR_BLEND = [
    ("em_santa", 0.55),
    ("bm_george", 0.25),
    ("am_adam", 0.20),
]

PROLOGUE_LINES = [
    "Hace más de tres mil años, mucho antes del fútbol moderno, en América ya se jugaba con el destino.",
    "Los mexicas lo llamaron Ollamaliztli. Una cancha de piedra sagrada, en forma de I, donde chocaban el sol y la noche.",
    "Sin manos ni pies. Solo la cadera contra una pelota maciza de hule... y un aro vertical de serpiente como gloria eterna.",
    "En los códices antiguos no era solo un deporte: movía tributos, apuestas de nobles, guerras y pactos con los dioses.",
    "En los muros tallados quedó escrito el precio de la victoria... y el peso de la sangre en la cancha.",
    "Cambian los siglos. Cambian los imperios. Pero en Santiago de Cali, en mil novecientos doce, la pelota vuelve a encender el mismo fuego.",
]


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    kokoro = Kokoro(MODEL_PATH, VOICES_PATH)
    mixed = None
    for name, weight in NARRATOR_BLEND:
        term = kokoro.get_voice_style(name) * float(weight)
        mixed = term if mixed is None else mixed + term
    voice = mixed.astype(np.float32)

    for idx, text in enumerate(PROLOGUE_LINES):
        wav_path = os.path.join(MODEL_DIR, f"_prol_{idx}.wav")
        out_path = os.path.join(OUT_DIR, f"prologue_{idx}.mp3")
        samples, sr = kokoro.create(text, voice=voice, speed=0.88, lang="es")
        sf.write(wav_path, samples, sr)
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", wav_path, "-af", EPIC_AF, "-b:a", "80k", out_path],
            check=True,
        )
        print(f"[{idx + 1}/{len(PROLOGUE_LINES)}] {out_path}")

    print("Listo: narración épica del prólogo generada.")


if __name__ == "__main__":
    main()
