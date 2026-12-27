"""
Exportador Blender 4.0 -> Unreal Engine 5 (.fbx + Texturas PBR)
Reutiliza los 8 constructores fotorrealistas de blender/build_scenes.py y exporta
mallas .fbx listas para Nanite/Lumen en ue5/Content/Models/ con:
  - Escala en centímetros UE5 (1m Blender -> 100cm UE5)
  - Orientación Z-up estándar UE5 (axis_forward='-Y', axis_up='Z')
  - Grupos de suavizado por cara (sin warnings de smoothing groups en UE5)
  - Espacio tangente (use_tspace=True) para Normal Maps PBR
  - Copia limpia de las 26 texturas PBR a ue5/Content/Textures/

Uso:
  blender --background --python blender/export_ue5_fbx.py
"""
import os
import shutil
import sys
import bpy
import bmesh

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(SCRIPT_DIR)
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

import build_scenes

UE5_MODELS_DIR = os.path.join(ROOT_DIR, "ue5", "Content", "Models")
UE5_TEX_DIR = os.path.join(ROOT_DIR, "ue5", "Content", "Textures")
os.makedirs(UE5_MODELS_DIR, exist_ok=True)
os.makedirs(UE5_TEX_DIR, exist_ok=True)


def triangulate_scene_meshes():
    """Triangula N-gons (tapas de cilindros, etc.) para espacio tangente MikkTSpace perfecto y Nanite en UE5."""
    for obj in bpy.data.objects:
        if obj.type != 'MESH' or not obj.data:
            continue
        bm = bmesh.new()
        bm.from_mesh(obj.data)
        bmesh.ops.triangulate(bm, faces=bm.faces[:])
        bm.to_mesh(obj.data)
        bm.free()
        obj.data.update()


def export_ue5_fbx_instead_of_glb(glb_filename):
    base = os.path.splitext(glb_filename)[0]
    out_path = os.path.join(UE5_MODELS_DIR, f"SM_{base}.fbx")

    triangulate_scene_meshes()

    # Configurar unidad métrica explícita (1.0m) para que el exportador FBX convierta 1m -> 100cm en UE5
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    scene.unit_settings.scale_length = 1.0

    bpy.ops.export_scene.fbx(
        filepath=out_path,
        use_selection=False,
        global_scale=1.0,
        apply_unit_scale=True,
        apply_scale_options='FBX_SCALE_NONE',
        use_space_transform=True,
        bake_space_transform=False,
        object_types={'MESH'},
        use_mesh_modifiers=True,
        mesh_smooth_type='FACE',
        use_tspace=True,
        add_leaf_bones=False,
        bake_anim=False,
        path_mode='AUTO',
        embed_textures=False,
        axis_forward='-Y',
        axis_up='Z',
    )
    size_kb = os.path.getsize(out_path) / 1024.0
    print(f"[UE5 FBX] Exportado {os.path.basename(out_path)} ({size_kb:.1f} KB)")


def copy_pbr_textures():
    src_dir = os.path.join(SCRIPT_DIR, "textures")
    count = 0
    for fn in sorted(os.listdir(src_dir)):
        if fn.lower().endswith((".png", ".jpg", ".jpeg")):
            shutil.copy2(os.path.join(src_dir, fn), os.path.join(UE5_TEX_DIR, fn))
            count += 1
    print(f"[UE5 PBR] Copiadas {count} texturas PBR en {UE5_TEX_DIR}")


def main():
    # Redirigir export_glb al exportador FBX de Unreal Engine 5 sin tocar los .glb web existentes
    build_scenes.export_glb = export_ue5_fbx_instead_of_glb

    builders = [
        ("Plaza de Cayzedo (1912)", build_scenes.build_cayzedo),
        ("Estadio Pascual Guerrero", build_scenes.build_pascual),
        ("La Bombonera", build_scenes.build_bombonera),
        ("Torre de Cali (1985)", build_scenes.build_torre),
        ("Palacio de Justicia (1995)", build_scenes.build_fiscalia),
        ("Estádio Palestra Itália", build_scenes.build_saopaulo),
        ("Estadio Deportivo Cali · Palmaseca", build_scenes.build_palmaseca),
        ("Cárcel de Villahermosa", build_scenes.build_carcel),
    ]
    for label, fn in builders:
        print(f"=== Exportando para Unreal Engine 5: {label} ===")
        fn()

    copy_pbr_textures()
    print("[UE5] Exportación de los 8 escenarios FBX y texturas PBR completada.")


if __name__ == "__main__":
    main()
