# Atribución de Terceros — Booca All Sports

Este proyecto utiliza constantes físicas y velocidades de contacto de balón derivadas de:

- **Repositorio:** https://github.com/marcohildebrandmh-ops/booca-all-sports
- **Autor / Proyecto:** **Booca** (https://booca.org) — Booca, Inc., USA
- **Licencia:** Apache License 2.0

## Archivos integrados en este proyecto
- `booca-physics.js`: constantes FIFA/Booca (`spieler_kg: 84`, `ball_kg: 0.43`, `ball_radius_m: 0.11`, `g: 9.81`), velocidades de contacto medidas desde `export/fussball.clips.json` (231 clips, 133 con velocidad de balón), arrastre aerodinámico cuadrático, efecto Magnus (comba real) e impulso en duelos cuerpo a cuerpo.
- `ue5/Content/Data/booca_physics.json`: misma tabla física exportada para Unreal Engine 5.
