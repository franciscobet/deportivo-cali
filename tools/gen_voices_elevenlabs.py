#!/usr/bin/env python3
"""
Generador de voces cinematográficas ultra-naturales para Verde y Plomo con ElevenLabs.
Usa la variable de entorno ELEVENLABS_API_KEY (nunca pegues tu clave en el código ni en el chat).

Uso:
    export ELEVENLABS_API_KEY="tu_clave_aqui"
    python3 tools/gen_voices_elevenlabs.py

Opcionalmente cambia VOICE_IDS abajo por IDs de voces colombianas/caribeñas
que agregues a tu cuenta en https://elevenlabs.io/voice-library
"""
import json
import os
import sys
import urllib.request
import urllib.error

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gen_voices import NPC_VOICES, OUT_DIR

API_KEY = os.environ.get("ELEVENLABS_API_KEY", "").strip()
MODEL_ID = os.environ.get("ELEVENLABS_MODEL", "eleven_multilingual_v2")

# Voces base multilingües de ElevenLabs (puedes reemplazarlas por voces colombianas/caribeñas de tu librería)
VOICE_IDS = {
    "fan_cali":    os.environ.get("EL_VOICE_MALE_YOUNG", "TX3LPaxmHKxFdv7VOQHJ"),  # Liam
    "fan_cali_w":  os.environ.get("EL_VOICE_FEMALE_WARM", "EXAVITQu4vr4xnSDxMaL"), # Sarah
    "fan_boca":    os.environ.get("EL_VOICE_MALE_ALT", "IKne3meq5aSn9XLyUdCD"),    # Charlie
    "fan_palm":    os.environ.get("EL_VOICE_MALE_ALT2", "bIHbv24MWmeRgasZH58o"),   # Will
    "suit":        os.environ.get("EL_VOICE_MALE_DEEP", "nPczCjzI2devNBz1zQrb"),   # Brian
    "suit_brown":  os.environ.get("EL_VOICE_MALE_DARK", "JBFqnCBsd6RMkjVDRZzb"),   # George
    "police":      os.environ.get("EL_VOICE_MALE_FIRM", "onwK4e9ZLuTAKqWW03F9"),   # Daniel
    "guard":       os.environ.get("EL_VOICE_MALE_DEEP", "nPczCjzI2devNBz1zQrb"),   # Brian
    "inmate":      os.environ.get("EL_VOICE_MALE_GRIT", "N2lVS1w4EtoT3dr4eOWO"),   # Callum
    "press":       os.environ.get("EL_VOICE_FEMALE_FAST", "XrExE9yKIg1WjnnlVkGX"), # Matilda
    "player_cali": os.environ.get("EL_VOICE_MALE_YOUNG", "TX3LPaxmHKxFdv7VOQHJ"),  # Liam
    "player_opp":  os.environ.get("EL_VOICE_MALE_ALT", "IKne3meq5aSn9XLyUdCD"),    # Charlie
}

STYLE_BY_ROLE = {
    "fan_cali":    {"stability": 0.34, "similarity_boost": 0.78, "style": 0.55},
    "fan_cali_w":  {"stability": 0.48, "similarity_boost": 0.80, "style": 0.35},
    "fan_boca":    {"stability": 0.36, "similarity_boost": 0.78, "style": 0.50},
    "fan_palm":    {"stability": 0.38, "similarity_boost": 0.78, "style": 0.48},
    "suit":        {"stability": 0.52, "similarity_boost": 0.82, "style": 0.42},
    "suit_brown":  {"stability": 0.46, "similarity_boost": 0.80, "style": 0.40},
    "police":      {"stability": 0.58, "similarity_boost": 0.82, "style": 0.35},
    "guard":       {"stability": 0.54, "similarity_boost": 0.82, "style": 0.38},
    "inmate":      {"stability": 0.40, "similarity_boost": 0.80, "style": 0.52},
    "press":       {"stability": 0.32, "similarity_boost": 0.78, "style": 0.60},
    "player_cali": {"stability": 0.36, "similarity_boost": 0.78, "style": 0.50},
    "player_opp":  {"stability": 0.42, "similarity_boost": 0.78, "style": 0.45},
}


def synthesize(voice_id: str, text: str, settings: dict, out_path: str) -> None:
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}"
    payload = json.dumps({
        "text": text,
        "model_id": MODEL_ID,
        "voice_settings": {
            "stability": settings["stability"],
            "similarity_boost": settings["similarity_boost"],
            "style": settings["style"],
            "use_speaker_boost": True,
        },
    }).encode("utf-8")

    req = urllib.request.Request(
        url,
        data=payload,
        method="POST",
        headers={
            "Accept": "audio/mpeg",
            "Content-Type": "application/json",
            "xi-api-key": API_KEY,
        },
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        with open(out_path, "wb") as f:
            f.write(resp.read())


def main() -> None:
    if not API_KEY:
        print("Falta ELEVENLABS_API_KEY en el entorno.")
        print('Ejecuta: export ELEVENLABS_API_KEY="tu_clave" && python3 tools/gen_voices_elevenlabs.py')
        sys.exit(1)

    os.makedirs(OUT_DIR, exist_ok=True)
    total = sum(len(cfg["lines"]) for cfg in NPC_VOICES.values())
    done = 0
    for role, cfg in NPC_VOICES.items():
        vid = VOICE_IDS.get(role, VOICE_IDS["suit"])
        settings = STYLE_BY_ROLE.get(role, {"stability": 0.45, "similarity_boost": 0.80, "style": 0.40})
        for idx, text in enumerate(cfg["lines"]):
            out_path = os.path.join(OUT_DIR, f"{role}_{idx}.mp3")
            try:
                synthesize(vid, text, settings, out_path)
                done += 1
                print(f"[{done}/{total}] {out_path} (ElevenLabs:{vid})")
            except urllib.error.HTTPError as e:
                print(f"Error HTTP {e.code} en {role}_{idx}: {e.read().decode('utf-8', errors='ignore')}")
                sys.exit(1)

    print(f"\nListo: {done} voces cinematográficas guardadas en {OUT_DIR}")


if __name__ == "__main__":
    main()
