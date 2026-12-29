"""
blender/bake_cycles_ao.py — Hornea Ambient Occlusion (AO) con trazado de rayos real en Blender Cycles.
Uso:
  blender --background blender/tlachtli_azteca.blend --python blender/bake_cycles_ao.py -- blender/textures/azteca_baked_ao.png

Ventaja:
  Obtiene oclusión y sombras de contacto reales de ray tracing en Blender,
  y las exporta como textura lista para WebGL / GitHub Pages con 0 costo de FPS.
"""
import os
import sys
import bpy


def get_output_path():
    if "--" in sys.argv:
        args = sys.argv[sys.argv.index("--") + 1 :]
        if args:
            return os.path.abspath(args[0])
    return os.path.abspath("blender/textures/baked_cycles_ao.png")


def main():
    out_path = get_output_path()
    os.makedirs(os.path.dirname(out_path), exist_ok=True)

    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 32
    scene.cycles.use_denoising = False

    # Seleccionar todas las mallas visibles
    bpy.ops.object.select_all(action="DESELECT")
    meshes = [obj for obj in scene.objects if obj.type == "MESH" and not obj.hide_render]
    if not meshes:
        print("No se encontraron mallas visibles para hornear AO.")
        return

    for obj in meshes:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]

    # Crear imagen destino 2048x2048 para el bake AO
    img = bpy.data.images.new("CyclesAO", width=2048, height=2048, alpha=False)
    temp_nodes = []
    for obj in meshes:
        if not obj.data.materials:
            continue
        for mat in obj.data.materials:
            if not mat or not mat.use_nodes:
                continue
            nodes = mat.node_tree.nodes
            tex_node = nodes.new(type="ShaderNodeTexImage")
            tex_node.image = img
            nodes.active = tex_node
            temp_nodes.append((nodes, tex_node))

    print(f"Horneando Ambient Occlusion con Cycles en {out_path} ...")
    bpy.ops.object.bake(type="AO", margin=8, use_clear=True)

    img.filepath_raw = out_path
    img.file_format = "PNG"
    img.save()

    # Limpiar nodos temporales para dejar el .blend intacto
    for nodes, node in temp_nodes:
        nodes.remove(node)

    print("Bake Cycles AO completado:", out_path)


if __name__ == "__main__":
    main()
