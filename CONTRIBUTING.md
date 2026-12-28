# Contribuir a *Verde y Plomo*

¡Toda mejora es bienvenida! Este proyecto es de código abierto bajo licencia MIT.

## Cómo aportar

1. Haz un *fork* del repositorio y crea una rama (`git checkout -b feat/mi-aporte`).
2. Verifica que no haya errores de sintaxis en los archivos que edites:
   ```bash
   node --check app.js engine.js openworld.js story.js
   ```
3. Prueba tus cambios en un servidor local (`python3 -m http.server 8080`).
4. Envía un *Pull Request* describiendo qué agregaste y cómo probarlo.

## Qué es más fácil añadir ahora mismo

- **Nuevos distritos / POIs:** edita `WORLD_DISTRICTS` en `openworld.js`.
- **Nuevos diálogos de NPCs:** edita `NPC_DIALOGUES` en `app.js` y regenera los MP3 con `tools/gen_voices_kokoro.py`.
- **Nuevos capítulos o finales:** añade nodos en `story.js` y regenera la narración con `tools/gen_narration_epic.py`.
- **Nuevos escenarios 3D:** exporta en `.glb` dentro de `models/` y regístralo en `PLACES` (`engine.js`) y `WORLD_DISTRICTS` (`openworld.js`).
- **Seguridad:** nunca subas archivos `.env` ni claves de API al repositorio.
