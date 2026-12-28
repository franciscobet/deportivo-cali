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
            "¡Oíme, presi! ¡Vamos mi Cali! Esta verde es de la gente, parce... ¡no se vende ni a bala!",
            "Ve, desde la estrella del sesenta y cinco estamos firmes aquí, llueva o truene.",
            "Cuidado, jefe... que la hinchada tiene memoria, ¿oyó? Nunca olvida quién la defiende.",
        ],
    },
    "fan_cali_w": {
        "voice": "es-CO-SalomeNeural",
        "rate": "-2%",
        "pitch": "-1Hz",
        "lines": [
            "Mire, presidente... este club nació en la Plaza de Cayzedo con las manos limpias. No manche el escudo.",
            "Yo prefiero un título menos... antes que cargar una vergüenza eterna en los periódicos.",
            "Cuando Palmaseca se llena, no hay cartel ni plata en el mundo que compre este orgullo caleño.",
        ],
    },
    "fan_boca": {
        "voice": "es-AR-TomasNeural",
        "rate": "+4%",
        "pitch": "-2Hz",
        "lines": [
            "Mirá, pibe... en La Bombonera late el cemento. Igual, su equipo tuvo huevos para llegar hasta acá.",
            "Bilardo vino a buscar la Copa, che... pero esta noche se queda en Buenos Aires.",
        ],
    },
    "fan_palm": {
        "voice": "pt-BR-AntonioNeural",
        "rate": "+2%",
        "pitch": "+0Hz",
        "lines": [
            "O Deportivo Cali jogou demais, cara... mas o Palestra Itália é um verdadeiro caldeirão!",
            "¡Qué final en São Paulo, mano! En la Libertadores, un solo error te cuesta la vida.",
        ],
    },
    "suit": {
        "voice": "es-VE-SebastianNeural",
        "rate": "-6%",
        "pitch": "-4Hz",
        "lines": [
            "Vea, presidente... los números no mienten. Si entra plata caliente o limpia, el marcador pregunta después.",
            "Aquí en Cali todo el mundo sabe quién manda en la Torre. Piénselo dos veces antes de firmar.",
            "La Asamblea pide copas... pero la Fiscalía ya le puso el ojo a los libros contables.",
        ],
    },
    "suit_brown": {
        "voice": "es-DO-EmilioNeural",
        "rate": "-4%",
        "pitch": "-2Hz",
        "lines": [
            "Oye, hay inversionistas esperando con el cheque en blanco. Solo piden una cosa... silencio total en la junta.",
            "Esos contratos de los noventa todavía queman, hermano. Mejor no remover esa ceniza.",
        ],
    },
    "police": {
        "voice": "es-PR-VictorNeural",
        "rate": "-2%",
        "pitch": "-5Hz",
        "lines": [
            "Siga circulando, por favor... el expediente del fútbol vallecaucano sigue abierto.",
            "Óyeme bien... toda transferencia rara termina tarde o temprano en la Lista Clinton.",
        ],
    },
    "guard": {
        "voice": "es-CU-ManuelNeural",
        "rate": "-8%",
        "pitch": "-6Hz",
        "lines": [
            "Oye... aquí adentro las estrellas no valen nada. Lo único que suena es el radio cuando juega el Cali.",
            "Muchos peces gordos juraron que nunca pisarían este patio... y míralos ahora.",
        ],
    },
    "inmate": {
        "voice": "es-PA-RobertoNeural",
        "rate": "-10%",
        "pitch": "-3Hz",
        "lines": [
            "¿Tú también caíste por la plata fácil, compa? El estadio se ve bien lejos desde aquí.",
            "Cuando mete gol el Cali... hasta estos muros de concreto tiemblan un segundo.",
        ],
    },
    "press": {
        "voice": "es-CO-SalomeNeural",
        "rate": "+8%",
        "pitch": "+3Hz",
        "lines": [
            "¡Presidente, un segundo! ¿Es cierto que el Cali rechazó plata de origen dudoso?",
            "Cali entero está esperando su respuesta... una sola frase suya es portada mañana.",
        ],
    },
    "player_cali": {
        "voice": "es-CO-GonzaloNeural",
        "rate": "+4%",
        "pitch": "-1Hz",
        "lines": [
            "En la cancha dejamos el alma por el escudo, profe. Usted solo cuide que el vestuario siga limpio.",
            "¡Escuche esa tribuna, presi! La gente nos empuja... hoy ganamos con fútbol.",
        ],
    },
    "player_opp": {
        "voice": "es-VE-SebastianNeural",
        "rate": "+2%",
        "pitch": "-2Hz",
        "lines": [
            "Al Cali se le respeta, hermano... pero en una final nadie regala ni un centímetro.",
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
