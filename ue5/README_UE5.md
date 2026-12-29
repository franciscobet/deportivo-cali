# Guía rápida — Abrir *El Nexo de las Eras* en Unreal Engine 5

Todo lo que construimos en la versión web ya está sincronizado y listo dentro de `ue5/`.

## 1. Requisitos en tu PC
- **Unreal Engine 5.4 o 5.5** (gratis en Epic Games Launcher).
- GPU compatible con **DirectX 12 / SM6** (idealmente RTX para *Lumen Hardware Ray Tracing*).

## 2. Abrir el proyecto
1. Haz `git pull` (o descarga el ZIP de GitHub).
2. Abre **`ue5/VerdeYPlomo.uproject`**.
3. Si tu GPU no soporta *Hardware Ray Tracing*, cambia `r.Lumen.HardwareRayTracing=True` a `False` en `ue5/Config/DefaultEngine.ini` (seguirás teniendo **Lumen por software + Nanite + Virtual Shadow Maps**).

## 3. Importar todos los modelos 3D automáticamente
Dentro de Unreal Engine:
1. Ve a **Tools → Execute Python Script…**
2. Selecciona **`ue5/Scripts/import_all_assets.py`**.
3. Esto importa los **12 modelos `.glb`** de `models/` en `/Game/VerdeYPlomo/Models/`:
   - `tlachtli.glb`, `npc_azteca_hero.glb`, `npc_azteca_jade.glb`, `npc_azteca_obsidiana.glb`
   - `bombonera.glb`, `torre.glb`, `cayzedo.glb`, `pascual.glb`, `palmaseca.glb`, `saopaulo.glb`, `fiscalia.glb`, `carcel.glb`

## 4. Datos ya exportados en `ue5/Content/Data/`
- `nexo_eras.json`: las 5 eras conectadas (`1325` → `ORIGEN` → `1867` → `1931` → `1912`).
- `boca_historic_seasons.json`: fixture real completo de **Boca 1931 (34 fechas, 2 pts/G)** y **1919 (8 fechas invicto, 2 pts/G)**.
- `warriors_creator.json`: presets de guerreros (**Jade**, **Obsidiana**, **Jaguar**) y opciones del creador 3D.
- `tactics_schools.json`: las 6 escuelas tácticas (*JB Fútbol, La Pizarra del Profe, Coach Academy, Guardiola, Bielsa, Relacional/Diniz*).
- `story_data.json` y `places_data.json`: historia y ubicaciones de Deportivo Cali.

## 5. Siguiente nivel visual en tu PC (opcional)
- **MetaHuman:** activa el plugin **MetaHuman** en *Edit → Plugins* para reemplazar los avatares por humanos fotorrealistas.
- **Chaos Cloth / Niagara:** agrega física de telas en camisetas/banderas y partículas volumétricas en los estadios.
