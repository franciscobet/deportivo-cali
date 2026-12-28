#!/usr/bin/env python3
"""
Clonador open-source de voz del narrador para Verde y Plomo (Coqui XTTS-v2 + ffmpeg).
Toma una sola muestra de tu voz (15–60 seg, clara y sin ruido) y genera los 40 MP3
de narración del juego (6 prólogo azteca + 9 capítulos + 25 frases de cinemáticas)
en audio/narration/ con masterización épica de tráiler.

Uso:
    pip install TTS
    python3 tools/clone_narrator_voice.py audio/mi_voz.wav
"""
import json
import os
import shutil
import subprocess
import sys

if len(sys.argv) < 2:
    print("Uso: python3 tools/clone_narrator_voice.py <ruta_a_tu_audio.wav|.mp3|.m4a>")
    sys.exit(1)

REF_AUDIO = os.path.abspath(sys.argv[1])
if not os.path.exists(REF_AUDIO):
    print(f"No se encontró el archivo de muestra: {REF_AUDIO}")
    sys.exit(1)

try:
    from TTS.api import TTS
except ImportError:
    print("Falta la librería open-source 'TTS' (Coqui XTTS-v2). Instálala con:")
    print("    pip install TTS")
    sys.exit(1)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "audio", "narration")
TMP_DIR = "/tmp/verdeyplomo-xtts"
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(TMP_DIR, exist_ok=True)

# Masterización épica sutil (conserva tu timbre natural con cuerpo de cine)
EPIC_AF = (
    "highpass=f=70,"
    "bass=g=3:f=120,treble=g=1.5:f=4500,"
    "acompressor=threshold=-18dB:ratio=2.8:attack=15:release=180,"
    "aecho=0.8:0.6:40:0.12,"
    "loudnorm=I=-15:TP=-1.5:LRA=9"
)

PROLOGUE_LINES = [
    "Hace más de tres mil años, mucho antes del fútbol moderno, en América ya se jugaba con el destino.",
    "Los mexicas lo llamaron Ollamaliztli. Una cancha de piedra sagrada, en forma de I, donde chocaban el sol y la noche.",
    "Sin manos ni pies. Solo la cadera contra una pelota maciza de hule... y un aro vertical de serpiente como gloria eterna.",
    "En los códices antiguos no era solo un deporte: movía tributos, apuestas de nobles, guerras y pactos con los dioses.",
    "En los muros tallados quedó escrito el precio de la victoria... y el peso de la sangre en la cancha.",
    "Cambian los siglos. Cambian los imperios. Pero en Santiago de Cali, en mil novecientos doce, la pelota vuelve a encender el mismo fuego.",
]


def load_all_items():
    items = [
        {"name": f"prologue_{i}.mp3", "text": t}
        for i, t in enumerate(PROLOGUE_LINES)
    ]
    js = r"""
const fs = require('fs');
const code = fs.readFileSync('story.js', 'utf8');
const { STORY } = new Function(code + '\nreturn { STORY };')();
const out = [];
for (const [key, node] of Object.entries(STORY)) {
  out.push({
    name: `story_${key}.mp3`,
    text: `${node.year}. ${node.title}. ${(node.text || []).join(' ')}`,
  });
  (node.choices || []).forEach((c, ci) => {
    if (!c.cine) return;
    if (Array.isArray(c.cine.shots) && c.cine.shots.length) {
      c.cine.shots.forEach((s, si) => {
        if (s.subtitle) out.push({ name: `cine_${key}_${ci}_${si}.mp3`, text: s.subtitle });
      });
    } else if (c.cine.subtitle) {
      out.push({ name: `cine_${key}_${ci}_0.mp3`, text: c.cine.subtitle });
    }
  });
}
console.log(JSON.stringify(out));
"""
    raw = subprocess.check_output(["node", "-e", js], cwd=ROOT, text=True)
    items.extend(json.loads(raw))
    return items


def main():
    has_ffmpeg = shutil.which("ffmpeg") is not None
    # Convertir muestra a WAV mono 22050Hz limpio para mejor clonación
    clean_ref = os.path.join(TMP_DIR, "ref_clean.wav")
    if has_ffmpeg:
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", REF_AUDIO, "-ac", "1", "-ar", "22050", clean_ref],
            check=True,
        )
    else:
        clean_ref = REF_AUDIO

    print("Cargando modelo open-source XTTS-v2 (la primera vez descarga ~1.8 GB)...")
    tts = TTS("tts_models/multilingual/multi-dataset/xtts_v2")
    items = load_all_items()
    total = len(items)

    for idx, item in enumerate(items, 1):
        wav_path = os.path.join(TMP_DIR, f"_clone_{idx}.wav")
        out_path = os.path.join(OUT_DIR, item["name"])
        tts.tts_to_file(
            text=item["text"],
            speaker_wav=clean_ref,
            language="es",
            file_path=wav_path,
        )
        if has_ffmpeg:
            subprocess.run(
                ["ffmpeg", "-y", "-loglevel", "error", "-i", wav_path, "-af", EPIC_AF, "-b:a", "80k", out_path],
                check=True,
            )
        else:
            shutil.copy2(wav_path, out_path.replace(".mp3", ".wav"))
        print(f"[{idx}/{total}] {item['name']}")

    print(f"\nListo: {total} narraciones clonadas con tu voz en {OUT_DIR}")


if __name__ == "__main__":
    main()
