# Verde y Plomo — Deportivo Cali 3D (Open Source)

Experiencia narrativa 3D de **fútbol y gestión deportiva** con estética *neo-noir* estilo *Mafia III*, ambientada en la historia del **Deportivo Cali (1912–2021)** y construida con bases modulares para evolucionar hacia un **mundo abierto**.

Demo en vivo (GitHub Pages): https://franciscobet.github.io/deportivo-cali/

---

## Características actuales

- **8 escenarios 3D** modelados en Blender (`models/*.glb`) y renderizados con **Three.js** + post-procesado cinematográfico (bloom, color grading 35mm, lluvia, reflejos y charcos).
- **Personaje jugable en 3ra y 1ra persona** (`WASD`, `Shift` correr, cámara orbital y aérea).
- **Cinemáticas multi-plano 2.39:1** con *dutch tilt*, poses animadas del protagonista, destello de corte y audio sincronizado.
- **NPCs articulados y vivos** en cada escenario (jugadores en cancha, hinchada con banderas, socios, directivos, policía, guardias, internos y prensa con flashes).
- **Diálogos y narración épica reales** en `audio/`:
  - 27 voces de NPCs generadas con **Kokoro-82M** (open source, Apache 2.0 / MIT).
  - 34 narraciones épicas estilo tráiler masterizadas con `ffmpeg`.
  - Reproducción con **Howler.js** y respaldo automático con `Web Speech API`.
- **Mapa real OpenStreetMap (Leaflet)** con los 8 puntos reales en Cali, Buenos Aires y São Paulo, ruta del expediente y viaje rápido a las escenas 3D.
- **Bases de mundo abierto (`openworld.js`)**: registro de distritos, conexiones/vecinos, puntos de interés (POIs), estado persistente del mundo (distritos descubiertos, reputación local, NPCs hablados, hora y clima) y hook de *streaming*.

---

## Controles

| Acción | Control |
|---|---|
| Moverse (3ra / 1ra persona) | `W` `A` `S` `D` o Flechas |
| Correr | `Shift` |
| Girar cámara 360° | Arrastrar con el mouse |
| Zoom | Rueda del mouse |
| Hablar con el NPC más cercano | `E` o botón **Hablar [E]** |
| Saltar cinemática | `Espacio` / `Esc` / botón **SALTAR** |
| Abrir mapa real | Botón **Mapa OSM** |

---

## Estructura del repositorio

```text
.
├── index.html         # Interfaz HUD, superposiciones, mapa OSM y carga de librerías
├── style.css          # Estética neo-noir Mafia III
├── engine.js          # Motor 3D Three.js, cámaras, clima, reflejos y NPCs
├── openworld.js       # Bases modulares de mundo abierto (distritos, POIs, estado persistente)
├── story.js           # Guion, decisiones, consecuencias y finales (1912–2021)
├── app.js             # Orquestador del juego, audio Howler.js, voces y mapa OSM
├── models/            # 8 escenarios 3D exportados desde Blender (.glb)
├── audio/
│   ├── voices/        # 27 MP3 de diálogos de personajes (Kokoro-82M)
│   └── narration/     # 34 MP3 de narración épica (Kokoro-82M + ffmpeg)
├── blender/           # Scripts Python, archivos .blend y texturas PBR
├── tools/             # Generadores de voces (Kokoro-82M, edge-tts, ElevenLabs)
└── ue5/               # Base de proyecto y assets FBX/PBR para Unreal Engine 5
```

---

## Ejecutar en local

Solo necesitas cualquier servidor HTTP estático:

```bash
python3 -m http.server 8080
```

Luego abre `http://localhost:8080` en tu navegador.

### Regenerar voces (opcional)

- **Kokoro-82M (open source, sin API key):**
  ```bash
  pip install kokoro-onnx soundfile
  python3 tools/gen_voices_kokoro.py
  python3 tools/gen_narration_epic.py
  ```
- **`edge-tts` (voces colombianas/caribeñas gratis):**
  ```bash
  pip install edge-tts
  python3 tools/gen_voices.py
  ```
- **ElevenLabs (requiere tu propia variable de entorno `ELEVENLABS_API_KEY`):**
  ```bash
  export ELEVENLABS_API_KEY="tu_clave"
  python3 tools/gen_voices_elevenlabs.py
  ```

---

## Hoja de ruta hacia Mundo Abierto

1. **Streaming continuo de distritos en Cali**: conectar `cayzedo`, `torre`, `fiscalia`, `pascual` y `carcel` mediante un plano urbano compartido usando las relaciones definidas en `openworld.js`.
2. **Interacción con POIs en mundo 3D**: marcadores interactivos físicos (oficina presidencial, vestuario, túnel, pizarra táctica, cabina de prensa).
3. **Ciclo día/noche y clima dinámico**: enlazar `OpenWorld.setTimeOfDay()` con la iluminación y gradación Kodak de `engine.js`.
4. **Misiones secundarias y reputación por distrito**: usar `OpenWorld.addReputation()` para desbloquear diálogos y consecuencias según el barrio.
5. **Multijugador / mods de la comunidad**: formato abierto JSON para nuevos escenarios `.glb`, NPCs y ramas narrativas.

---

## Créditos y licencias

- Código del proyecto bajo licencia **[MIT](LICENSE)**.
- Librerías externas: [Three.js](https://threejs.org/) (MIT), [Leaflet](https://leafletjs.com/) (BSD-2), [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL), [Howler.js](https://howlerjs.com/) (MIT), [Kokoro-82M](https://github.com/hexgrad/kokoro) (Apache 2.0 / MIT).
- Las marcas e historia referenciadas del Deportivo Cali se usan únicamente con fines educativos, narrativos y de homenaje sin ánimo de lucro.
