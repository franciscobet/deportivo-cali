"""
ue5/Scripts/import_all_assets.py — Importador automático para Unreal Engine 5.4 / 5.5.

Uso dentro de Unreal Engine 5:
  1. Abre ue5/VerdeYPlomo.uproject
  2. Menú Tools -> Execute Python Script...
  3. Selecciona ue5/Scripts/import_all_assets.py

Qué hace:
  - Importa los 12 modelos .glb de ../../models/ en /Game/VerdeYPlomo/Models/
  - Verifica los 6 archivos JSON de datos en ue5/Content/Data/
  - Muestra un resumen en el Output Log de Unreal Engine.
"""
import os
import json

try:
    import unreal
except ImportError:
    unreal = None


PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
MODELS_DIR = os.path.join(PROJECT_ROOT, "models")
DATA_DIR = os.path.join(PROJECT_ROOT, "ue5", "Content", "Data")
DEST_PATH = "/Game/VerdeYPlomo/Models"


def list_models():
    if not os.path.isdir(MODELS_DIR):
        return []
    return sorted(f for f in os.listdir(MODELS_DIR) if f.lower().endswith(".glb"))


def check_data_files():
    results = []
    if not os.path.isdir(DATA_DIR):
        return results
    for fn in sorted(os.listdir(DATA_DIR)):
        if fn.lower().endswith(".json"):
            fp = os.path.join(DATA_DIR, fn)
            with open(fp, "r", encoding="utf-8") as f:
                json.load(f)
            results.append((fn, os.path.getsize(fp)))
    return results


def run_import():
    models = list_models()
    data_files = check_data_files()

    if unreal is None:
        print(f"[DRY-RUN fuera de UE5] Modelos .glb detectados ({len(models)}): {', '.join(models)}")
        print(f"[DRY-RUN fuera de UE5] JSONs válidos ({len(data_files)}): {', '.join(n for n, _ in data_files)}")
        return

    asset_tools = unreal.AssetToolsHelpers.get_asset_tools()
    tasks = []
    for filename in models:
        task = unreal.AssetImportTask()
        task.filename = os.path.join(MODELS_DIR, filename)
        task.destination_path = DEST_PATH
        task.automated = True
        task.save = True
        task.replace_existing = True
        tasks.append(task)

    if tasks:
        asset_tools.import_asset_tasks(tasks)
        unreal.log(f"[El Nexo UE5] Importados {len(tasks)} modelos .glb en {DEST_PATH}")
    else:
        unreal.log_warning(f"[El Nexo UE5] No se encontraron archivos .glb en {MODELS_DIR}")

    for name, size in data_files:
        unreal.log(f"[El Nexo UE5] Data JSON verificada: {name} ({size} bytes)")

    unreal.log("[El Nexo UE5] Listo. Activa Lumen + Nanite + Ray Tracing desde DefaultEngine.ini.")


if __name__ == "__main__":
    run_import()
