#!/usr/bin/env python3
"""
Generador automático de voces neuronales colombianas y caribeñas para Verde y Plomo.
Usa edge-tts (gratis, sin API key) para crear los MP3 reales en audio/voices/.

Uso:
    pip install edge-tts
    python3 tools/gen_voices.py
"""
import asyncio
import os
import sys

try:
    import edge_tts
except ImportError:
    print("Falta la librería 'edge-tts'. Instálala con:")
    print("    pip install edge-tts")
    sys.exit(1)

OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "audio", "voices")
os.makedirs(OUT_DIR, exist_ok=True)

# Mapa de voces neuronales colombianas, caribeñas y sudamericanas por rol
NPC_VOICES = {
    "fan_cali": {
        "voice": "es-CO-GonzaloNeural",
        "rate": "+6%",
        "pitch": "+2Hz",
        "lines": [
            "¡Vamos mi Cali! Esta camiseta es de los socios, no se vende.",
            "Desde la primera estrella del sesenta y cinco seguimos aquí, pase lo que pase.",
            "¡Cuidado presidente, la hinchada nunca olvida quién la defiende y quién la vende!",
        ],
    },
    "fan_cali_w": {
        "voice": "es-CO-SalomeNeural",
        "rate": "-2%",
        "pitch": "-1Hz",
        "lines": [
            "El club nació en la Plaza de Cayzedo con manos limpias. No manche nuestro escudo.",
            "Prefiero un título menos que una vergüenza eterna en la prensa.",
            "Cuando Palmaseca se llena, no hay cartel ni dinero que compre este orgullo.",
        ],
    },
    "fan_boca": {
        "voice": "es-AR-TomasNeural",
        "rate": "+4%",
        "pitch": "-2Hz",
        "lines": [
            "En La Bombonera late el cemento, pibe. Su equipo tuvo agallas para llegar hasta acá.",
            "Bilardo vino a buscar la Copa, pero esta noche la historia se queda en Buenos Aires.",
        ],
    },
    "fan_palm": {
        "voice": "pt-BR-AntonioNeural",
        "rate": "+2%",
        "pitch": "+0Hz",
        "lines": [
            "O Deportivo Cali jogou muito bem, mas o Palestra Itália é um caldeirão.",
            "Gran final en São Paulo! El fútbol sudamericano siempre cobra cada error.",
        ],
    },
    "suit": {
        "voice": "es-VE-SebastianNeural",
        "rate": "-6%",
        "pitch": "-4Hz",
        "lines": [
            "Los números no mienten, presidente. Si entra plata limpia o sucia, el marcador pregunta después.",
            "En Cali todos saben quién manda en la Torre. Piense bien antes de firmar.",
            "La Asamblea exige resultados, pero la Fiscalía ya está mirando los libros contables.",
        ],
    },
    "suit_brown": {
        "voice": "es-DO-EmilioNeural",
        "rate": "-4%",
        "pitch": "-2Hz",
        "lines": [
            "Hay inversionistas listos con el cheque en blanco. Solo piden silencio en la junta.",
            "Los contratos de los noventa todavía queman en los archivos de la ciudad.",
        ],
    },
    "police": {
        "voice": "es-PR-VictorNeural",
        "rate": "-2%",
        "pitch": "-5Hz",
        "lines": [
            "Circule, por favor. El expediente del fútbol vallecaucano sigue abierto.",
            "Cada transferencia sospechosa termina tarde o temprano en la Lista Clinton.",
        ],
    },
    "guard": {
        "voice": "es-CU-ManuelNeural",
        "rate": "-8%",
        "pitch": "-6Hz",
        "lines": [
            "Aquí adentro los títulos no sirven de nada. Solo suena la radio cuando juega el Cali.",
            "Muchos poderosos juraron que nunca pisarían este patio.",
        ],
    },
    "inmate": {
        "voice": "es-PA-RobertoNeural",
        "rate": "-10%",
        "pitch": "-3Hz",
        "lines": [
            "¿Usted también entró por confiar en la plata fácil? El estadio se ve lejos desde aquí.",
            "Cuando hace gol el Cali, hasta los muros de esta cárcel tiemblan un segundo.",
        ],
    },
    "press": {
        "voice": "es-CO-SalomeNeural",
        "rate": "+8%",
        "pitch": "+3Hz",
        "lines": [
            "¡Presidente! ¿Confirma que el Deportivo Cali rechazó fondos de origen dudoso?",
            "Cali entero espera su decisión. Una sola palabra suya es portada mañana.",
        ],
    },
    "player_cali": {
        "voice": "es-CO-GonzaloNeural",
        "rate": "+4%",
        "pitch": "-1Hz",
        "lines": [
            "En la cancha dejamos la vida por el escudo, profe. Solo mantenga el vestuario limpio.",
            "La gente nos empuja desde la tribuna. ¡Hoy ganamos con fútbol!",
        ],
    },
    "player_opp": {
        "voice": "es-VE-SebastianNeural",
        "rate": "+2%",
        "pitch": "-2Hz",
        "lines": [
            "Respetamos mucho al Cali, pero en una final nadie regala un centímetro.",
            "Esta noche se juega al límite. Que gane el que aguante la presión.",
        ],
    },
}


async def generate_all():
    total = sum(len(cfg["lines"]) for cfg in NPC_VOICES.values())
    done = 0
    for role, cfg in NPC_VOICES.items():
        for idx, text in enumerate(cfg["lines"]):
            out_path = os.path.join(OUT_DIR, f"{role}_{idx}.mp3")
            communicate = edge_tts.Communicate(
                text=text,
                voice=cfg["voice"],
                rate=cfg["rate"],
                pitch=cfg["pitch"],
            )
            await communicate.save(out_path)
            done += 1
            print(f"[{done}/{total}] {out_path} ({cfg['voice']})")


if __name__ == "__main__":
    asyncio.run(generate_all())
    print(f"\nListo: voces guardadas en {OUT_DIR}")
