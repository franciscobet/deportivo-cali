# Audio real para *Verde y Plomo* (Howler.js)

El juego carga **Howler.js** (`2.2.4`) y reproduce automáticamente cualquier archivo `.mp3` o `.ogg` que coloques en esta carpeta. Si un archivo aún no existe, el motor usa de respaldo la síntesis Web Audio sin mostrar errores.

## Archivos esperados

| Archivo | Uso en el juego |
|---|---|
| `rain.mp3` | Lluvia nocturna en `torre`, `fiscalia`, `carcel` (loop) |
| `stadium.mp3` | Rugido de estadio en `palmaseca`, `pascual`, `bombonera`, `saopaulo` (loop) |
| `siren.mp3` | Sirena policial lejana en `fiscalia`, `carcel` y cinemáticas de redada (loop) |
| `noir_theme.mp3` | Música de fondo oscura estilo *Mafia III* (loop) |
| `whistle.mp3` | Silbato de árbitro en cinemáticas de gloria |

## Dónde descargarlos gratis (CC0 / sin regalías)

- **Mixkit** (gratis sin atribución): https://mixkit.co/free-sound-effects/ambience/
- **Pixabay Audio**: https://pixabay.com/sound-effects/
- **Freesound** (filtrar por licencia `CC0`): https://freesound.org/
- **FreePD / Incompetech** (música *noir* / tensión): https://freepd.com/ y https://incompetech.com/

## Voces neuronales colombianas y caribeñas (`audio/voices/`)

### Opción 1: Gratis con `edge-tts`
```bash
pip install edge-tts
python3 tools/gen_voices.py
```

### Opción 2: Calidad cinematográfica con ElevenLabs
```bash
export ELEVENLABS_API_KEY="tu_clave"
python3 tools/gen_voices_elevenlabs.py
```
Puedes reemplazar los `VOICE_IDS` en `tools/gen_voices_elevenlabs.py` por voces colombianas o caribeñas de tu librería de ElevenLabs.

### Opción 3: Open source local con Kokoro-82M (Apache 2.0 / MIT, sin API key)
```bash
pip install kokoro-onnx soundfile
python3 tools/gen_voices_kokoro.py
```
Descarga el modelo en `/tmp/kokoro-models/` (fuera del repositorio) y genera los 27 MP3 con mezcla de timbres por rol.

Mientras los archivos `audio/voices/<rol>_<indice>.mp3` no existan, el juego usa automáticamente `speechSynthesis` como respaldo sin mostrar errores.


