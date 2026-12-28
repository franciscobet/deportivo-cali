"""
Generador 3D en Blender 4.0 — Cancha Azteca (Tlachtli) y Guerreros NPCs
Modela y exporta:
  - ../models/tlachtli.glb            (Cancha en Doble T con taludes, aros y braseros)
  - ../models/npc_azteca_hero.glb     (Protagonista con penacho dorado de quetzal)
  - ../models/npc_azteca_jade.glb     (NPC aliado — Guerrero Jade)
  - ../models/npc_azteca_obsidiana.glb (NPC rival — Guerrero Obsidiana)
Y guarda el archivo editable:
  - tlachtli_azteca.blend

Uso:
  blender --background --python blender/build_azteca.py
"""
import math
import os
import bpy
import bmesh

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(SCRIPT_DIR)
MODELS_DIR = os.path.join(ROOT_DIR, "models")
os.makedirs(MODELS_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


TEX_DIR = os.path.join(SCRIPT_DIR, "textures", "azteca")


def load_tex(filename, non_color=False):
    path = os.path.join(TEX_DIR, filename)
    if not os.path.exists(path):
        return None
    img = bpy.data.images.load(path, check_existing=True)
    if non_color:
        img.colorspace_settings.name = 'Non-Color'
    try:
        img.pack()
    except Exception:
        pass
    return img


def make_mat(name, color=(0.5, 0.5, 0.5), roughness=0.75, metallic=0.0,
             emission=None, emission_strength=0.0,
             albedo_tex=None, normal_tex=None, rough_tex=None, normal_strength=1.2):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (color[0], color[1], color[2], 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic

    if albedo_tex:
        img = load_tex(albedo_tex, non_color=False)
        if img:
            tex = nt.nodes.new("ShaderNodeTexImage")
            tex.image = img
            nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])

    if rough_tex:
        img = load_tex(rough_tex, non_color=True)
        if img:
            tex = nt.nodes.new("ShaderNodeTexImage")
            tex.image = img
            nt.links.new(tex.outputs["Color"], bsdf.inputs["Roughness"])

    if normal_tex:
        img = load_tex(normal_tex, non_color=True)
        if img:
            tex = nt.nodes.new("ShaderNodeTexImage")
            tex.image = img
            nmap = nt.nodes.new("ShaderNodeNormalMap")
            nmap.inputs["Strength"].default_value = normal_strength
            nt.links.new(tex.outputs["Color"], nmap.inputs["Color"])
            nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])

    if emission is not None and emission_strength > 0:
        em = bsdf.inputs.get("Emission Color") or bsdf.inputs.get("Emission")
        if em is not None:
            em.default_value = (emission[0], emission[1], emission[2], 1.0)
        if "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def link_obj(obj):
    bpy.context.scene.collection.objects.link(obj)
    return obj


def add_box(name, size, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, bevel=0.0):
    mesh = bpy.data.meshes.new(name + "_mesh")
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= size[0]
        v.co.y *= size[1]
        v.co.z *= size[2]
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=2, affect='EDGES', clamp_overlap=True)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    obj.rotation_euler = rot
    if mat:
        obj.data.materials.append(mat)
    return link_obj(obj)


def set_smooth(obj):
    if obj.type != 'MESH' or not obj.data.polygons:
        return obj
    vals = [True] * len(obj.data.polygons)
    obj.data.polygons.foreach_set("use_smooth", vals)
    obj.data.update()
    return obj


def add_cyl(name, radius, depth, loc=(0, 0, 0), rot=(0, 0, 0), segs=24, mat=None):
    mesh = bpy.data.meshes.new(name + "_mesh")
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm, cap_ends=True, cap_tris=False, segments=segs,
        radius1=radius, radius2=radius, depth=depth
    )
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    obj.rotation_euler = rot
    if mat:
        obj.data.materials.append(mat)
    return set_smooth(link_obj(obj))


def add_cone(name, r1, r2, depth, loc=(0, 0, 0), rot=(0, 0, 0), segs=22, mat=None):
    mesh = bpy.data.meshes.new(name + "_mesh")
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm, cap_ends=True, cap_tris=False, segments=segs,
        radius1=r1, radius2=r2, depth=depth
    )
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    obj.rotation_euler = rot
    if mat:
        obj.data.materials.append(mat)
    return set_smooth(link_obj(obj))


def add_sphere(name, radius, loc=(0, 0, 0), scale=(1, 1, 1), segs=22, rings=16, mat=None):
    mesh = bpy.data.meshes.new(name + "_mesh")
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=radius)
    for v in bm.verts:
        v.co.x *= scale[0]
        v.co.y *= scale[1]
        v.co.z *= scale[2]
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    if mat:
        obj.data.materials.append(mat)
    return set_smooth(link_obj(obj))


def add_torus(name, major_r, minor_r, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, segs=48, r_segs=16):
    bpy.ops.mesh.primitive_torus_add(
        major_radius=major_r, minor_radius=minor_r,
        major_segments=segs, minor_segments=r_segs,
        location=loc, rotation=rot
    )
    obj = bpy.context.active_object
    obj.name = name
    if mat:
        obj.data.materials.append(mat)
    return set_smooth(obj)


def add_sloped_wall(name, length, y_inner, y_outer, z_bot, z_top, x_center=0.0, mat=None):
    """Muro inclinado estilo talud mesoamericano."""
    hx = length * 0.5
    mesh = bpy.data.meshes.new(name + "_mesh")
    bm = bmesh.new()
    sign = 1.0 if y_outer > y_inner else -1.0
    v0 = bm.verts.new((x_center - hx, y_inner, z_bot))
    v1 = bm.verts.new((x_center + hx, y_inner, z_bot))
    v2 = bm.verts.new((x_center + hx, y_outer, z_top))
    v3 = bm.verts.new((x_center - hx, y_outer, z_top))
    v4 = bm.verts.new((x_center - hx, y_outer + sign * 4.5, z_top))
    v5 = bm.verts.new((x_center + hx, y_outer + sign * 4.5, z_top))
    v6 = bm.verts.new((x_center + hx, y_outer + sign * 4.5, z_bot))
    v7 = bm.verts.new((x_center - hx, y_outer + sign * 4.5, z_bot))
    bm.faces.new((v0, v1, v2, v3))
    bm.faces.new((v3, v2, v5, v4))
    bm.faces.new((v4, v5, v6, v7))
    bm.faces.new((v0, v3, v4, v7))
    bm.faces.new((v1, v6, v5, v2))
    bm.faces.new((v0, v7, v6, v1))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    if mat:
        obj.data.materials.append(mat)
    return link_obj(obj)


def apply_box_uvs(scale=0.12):
    """Proyección cúbica rápida para que las texturas PBR tileen nítidas."""
    for obj in bpy.data.objects:
        if obj.type != 'MESH' or not obj.data.polygons:
            continue
        mesh = obj.data
        uv_layer = mesh.uv_layers.active or mesh.uv_layers.new(name="UVMap")
        uvs = uv_layer.data
        sx, sy, sz = obj.scale
        for poly in mesh.polygons:
            n = poly.normal
            ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
            for li in poly.loop_indices:
                v = mesh.vertices[mesh.loops[li].vertex_index].co
                px, py, pz = v.x * sx + obj.location.x, v.y * sy + obj.location.y, v.z * sz + obj.location.z
                if az >= ax and az >= ay:
                    uvs[li].uv = (px * scale, py * scale)
                elif ax >= ay:
                    uvs[li].uv = (py * scale, pz * scale)
                else:
                    uvs[li].uv = (px * scale, pz * scale)


def export_glb(filepath, uv_scale=0.12):
    apply_box_uvs(uv_scale)
    bpy.ops.export_scene.gltf(
        filepath=filepath,
        export_format='GLB',
        use_selection=False,
        export_apply=True,
        export_yup=True,
        export_materials='EXPORT',
    )
    print(f"[EXPORTED] {filepath}")


# ---------------------------------------------------------------------------
# 1. Cancha Azteca (Tlachtli en forma de Doble T)
# ---------------------------------------------------------------------------
def build_tlachtli():
    clear_scene()

    m_floor = make_mat(
        "StoneFloor", (0.29, 0.27, 0.22), roughness=0.82,
        albedo_tex="talud_albedo.png", normal_tex="talud_normal.png", rough_tex="talud_rough.png", normal_strength=1.4
    )
    m_moss = make_mat(
        "MossStone", (0.19, 0.26, 0.18), roughness=0.86,
        albedo_tex="stone_moss_albedo.png", normal_tex="stone_moss_normal.png", rough_tex="stone_moss_rough.png", normal_strength=1.6
    )
    m_talud = make_mat(
        "TaludWall", (0.37, 0.31, 0.23), roughness=0.84,
        albedo_tex="talud_albedo.png", normal_tex="talud_normal.png", rough_tex="talud_rough.png", normal_strength=1.8
    )
    m_trim = make_mat(
        "GoldTrim", (0.76, 0.58, 0.22), roughness=0.34, metallic=0.82,
        albedo_tex="gold_albedo.png", normal_tex="gold_normal.png", rough_tex="gold_rough.png", normal_strength=1.2
    )
    m_dark = make_mat(
        "Basalt", (0.11, 0.10, 0.09), roughness=0.72,
        albedo_tex="basalt_albedo.png", normal_tex="basalt_normal.png", rough_tex="basalt_rough.png", normal_strength=1.5
    )
    m_jade_glow = make_mat(
        "JadeRing", (0.16, 0.78, 0.48), roughness=0.28, metallic=0.15,
        albedo_tex="jade_albedo.png", normal_tex="jade_normal.png",
        emission=(0.18, 0.88, 0.52), emission_strength=2.6
    )
    m_crim_glow = make_mat(
        "ObsidianRing", (0.75, 0.18, 0.18), roughness=0.28, metallic=0.15,
        albedo_tex="obsidian_albedo.png", normal_tex="obsidian_normal.png",
        emission=(0.95, 0.26, 0.20), emission_strength=2.6
    )
    m_fire = make_mat("FireEmber", (1.0, 0.56, 0.12), roughness=0.4, emission=(1.0, 0.54, 0.12), emission_strength=6.5)

    L = 105.0
    W = 68.0
    hx = L * 0.5
    hy = W * 0.5

    # Basamento exterior de piedra volcánica
    add_box("BasePlatform", (142.0, 96.0, 2.0), (0, 0, -1.05), mat=m_dark)

    # Piso principal de la cancha (caliza y musgo)
    add_box("CourtFloor", (L, W, 0.4), (0, 0, -0.2), mat=m_moss)

    # Franjas de losas grabadas
    for gx in range(-45, 46, 15):
        add_box(f"FloorStrip_{gx}", (0.35, W - 0.6, 0.04), (gx, 0, 0.01), mat=m_floor)

    # Línea central ceremonial y disco del Sol Azteca
    add_box("CenterLine", (0.9, W, 0.06), (0, 0, 0.02), mat=m_trim)
    add_torus("SunRingOuter", 9.0, 0.28, (0, 0, 0.04), mat=m_trim, segs=36)
    add_cyl("SunDiscCenter", 3.6, 0.08, (0, 0, 0.02), segs=24, mat=m_floor)

    # Cabezales en forma de T (extremos del Tlachtli)
    for sx in (-1, 1):
        add_box(f"EndZone_{sx}", (14.0, W + 16.0, 0.4), (sx * (hx + 6.5), 0, -0.2), mat=m_floor)
        # Muro trasero de cabezal
        add_box(f"EndWall_{sx}", (3.2, W + 22.0, 7.2), (sx * (hx + 14.5), 0, 3.6), mat=m_talud, bevel=0.25)
        add_box(f"EndCap_{sx}", (4.2, W + 23.0, 0.9), (sx * (hx + 14.5), 0, 7.5), mat=m_dark)
        # Gradas / escalinatas laterales en esquinas
        for sy in (-1, 1):
            for step in range(4):
                add_box(
                    f"PyramidStep_{sx}_{sy}_{step}",
                    (12.0 - step * 2.2, 12.0 - step * 2.2, 2.2),
                    (sx * (hx + 10.5), sy * (hy + 12.5), 1.1 + step * 2.2),
                    mat=m_talud
                )

    # Taludes inclinados laterales
    add_sloped_wall("TaludNorth", L + 1.0, hy, hy + 7.5, 0.0, 7.2, mat=m_talud)
    add_sloped_wall("TaludSouth", L + 1.0, -hy, -hy - 7.5, 0.0, 7.2, mat=m_talud)

    # Cornisas doradas sobre los taludes
    for sy in (-1, 1):
        add_box(f"TaludTrim_{sy}", (L + 2.0, 0.9, 0.6), (0, sy * (hy + 7.5), 7.35), mat=m_trim)
        add_box(f"Banqueta_{sy}", (L + 2.0, 3.8, 0.7), (0, sy * (hy + 9.2), 7.5), mat=m_dark)

    # Aros ceremoniales (Tlachtemalacatl) en ambos extremos
    for sx, ring_mat in ((-1, m_jade_glow), (1, m_crim_glow)):
        rx = sx * (hx + 0.6)
        add_box(f"RingPost_{sx}", (1.1, 1.4, 5.2), (rx + sx * 1.1, 0, 2.6), mat=m_dark, bevel=0.1)
        add_torus(f"StoneRing_{sx}", 2.8, 0.48, (rx, 0, 3.8), rot=(0, math.pi / 2, 0), mat=ring_mat, segs=32)
        add_box(f"RingMount_{sx}", (1.6, 1.6, 1.2), (rx + sx * 0.9, 0, 3.8), mat=m_trim)

    # 8 Braseros ceremoniales de fuego (tlecuil)
    brazier_positions = [
        (-36, hy + 6.2), (0, hy + 6.2), (36, hy + 6.2),
        (-36, -hy - 6.2), (0, -hy - 6.2), (36, -hy - 6.2),
        (-hx - 12.2, 18), (hx + 12.2, -18),
    ]
    for i, (bx, by) in enumerate(brazier_positions):
        add_cone(f"BrazierBase_{i}", 1.6, 1.0, 1.6, (bx, by, 8.2 if abs(by) > hy else 6.0), segs=10, mat=m_dark)
        add_sphere(f"BrazierFlame_{i}", 0.9, (bx, by, 9.4 if abs(by) > hy else 7.2), scale=(1, 1, 1.35), mat=m_fire)

    # Guardar archivo .blend editable
    blend_path = os.path.join(SCRIPT_DIR, "tlachtli_azteca.blend")
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)
    print(f"[SAVED] {blend_path}")

    # Exportar GLB
    export_glb(os.path.join(MODELS_DIR, "tlachtli.glb"))


# ---------------------------------------------------------------------------
# 2. Guerreros Aztecas (Protagonista + NPCs Jade y Obsidiana)
# ---------------------------------------------------------------------------
def build_aztec_warrior(filename, primary_rgb, accent_rgb, plume_rgb,
                        is_hero=False, glow_accent=False,
                        pri_albedo=None, pri_normal=None, acc_albedo=None, acc_normal=None):
    clear_scene()
    s = 1.08 if is_hero else 1.0

    m_skin = make_mat("Skin", (0.58, 0.37, 0.24), roughness=0.62)
    m_pri = make_mat(
        "PrimaryArmor", primary_rgb, roughness=0.38 if is_hero else 0.44, metallic=0.68 if is_hero else 0.22,
        albedo_tex=pri_albedo, normal_tex=pri_normal, normal_strength=1.3
    )
    m_acc = make_mat(
        "Accent", accent_rgb, roughness=0.28, metallic=0.72 if is_hero else 0.35,
        albedo_tex=acc_albedo, normal_tex=acc_normal, normal_strength=1.2,
        emission=accent_rgb if glow_accent else None,
        emission_strength=1.15 if glow_accent else 0.0
    )
    m_plume = make_mat("Plume", plume_rgb, roughness=0.50, emission=plume_rgb if is_hero else None, emission_strength=0.45 if is_hero else 0.0)
    m_leather = make_mat("Leather", (0.20, 0.13, 0.08), roughness=0.80, albedo_tex="basalt_albedo.png", normal_tex="basalt_normal.png", normal_strength=0.9)

    # Orientación: mirando hacia +X (coincide con Math.atan2(vz, vx) en Three.js)
    # Pies y sandalias (z=0)
    for sy in (-1, 1):
        add_box(f"Sandal_{sy}", (0.30 * s, 0.16 * s, 0.07 * s), (0.04 * s, sy * 0.14 * s, 0.035 * s), mat=m_leather, bevel=0.015)
        # Pantorrilla + espinillera ceremonial
        add_cyl(f"Shin_{sy}", 0.085 * s, 0.42 * s, (0, sy * 0.14 * s, 0.28 * s), segs=12, mat=m_skin)
        add_cyl(f"Greave_{sy}", 0.095 * s, 0.24 * s, (0, sy * 0.14 * s, 0.24 * s), segs=12, mat=m_pri)
        # Muslo
        add_cyl(f"Thigh_{sy}", 0.11 * s, 0.44 * s, (0, sy * 0.14 * s, 0.68 * s), segs=12, mat=m_skin)

    # Yugo ceremonial de cadera (cinturón de madera/piedra del juego de pelota)
    add_torus("Yugo", 0.26 * s, 0.075 * s, (0, 0, 0.96 * s), mat=m_acc, segs=20, r_segs=8)
    # Taparrabo ceremonial (maxtlatl)
    add_box("MaxtlatlF", (0.08 * s, 0.26 * s, 0.42 * s), (0.24 * s, 0, 0.72 * s), mat=m_pri, bevel=0.02)
    add_box("MaxtlatlB", (0.08 * s, 0.26 * s, 0.40 * s), (-0.24 * s, 0, 0.73 * s), mat=m_pri, bevel=0.02)

    # Torso atlético + pectoral ceremonial
    add_cone("Torso", 0.22 * s, 0.30 * s, 0.56 * s, (0, 0, 1.24 * s), segs=14, mat=m_skin)
    add_box("Pectoral", (0.28 * s, 0.44 * s, 0.26 * s), (0.10 * s, 0, 1.36 * s), mat=m_pri, bevel=0.03)
    add_cyl("Medallion", 0.095 * s, 0.05 * s, (0.24 * s, 0, 1.36 * s), rot=(0, math.pi / 2, 0), segs=14, mat=m_acc)

    # Brazos + brazaletes
    for sy in (-1, 1):
        add_sphere(f"Shoulder_{sy}", 0.115 * s, (0, sy * 0.32 * s, 1.44 * s), mat=m_pri)
        add_cyl(f"UpperArm_{sy}", 0.075 * s, 0.34 * s, (0, sy * 0.36 * s, 1.26 * s), rot=(sy * 0.15, 0, 0), segs=10, mat=m_skin)
        add_cyl(f"Bracer_{sy}", 0.082 * s, 0.20 * s, (0.06 * s, sy * 0.39 * s, 1.04 * s), rot=(0, 0.28, 0), segs=10, mat=m_acc)

    # Cabeza + banda ceremonial
    add_sphere("Head", 0.185 * s, (0, 0, 1.72 * s), scale=(1.0, 0.92, 1.08), mat=m_skin)
    add_torus("Headband", 0.185 * s, 0.035 * s, (0, 0, 1.79 * s), mat=m_acc, segs=18, r_segs=8)

    # Penacho de plumas (dramático en el protagonista)
    num_feathers = 11 if is_hero else 5
    fan_angle = math.radians(120 if is_hero else 70)
    f_len = 0.62 * s if is_hero else 0.36 * s
    for i in range(num_feathers):
        t = (i / (num_feathers - 1)) - 0.5 if num_feathers > 1 else 0.0
        ang = t * fan_angle
        fy = math.sin(ang) * 0.26 * s
        fz = 1.94 * s + math.cos(ang) * (0.22 if is_hero else 0.12) * s
        fx = -0.10 * s
        add_cone(
            f"Feather_{i}", 0.048 * s, 0.012 * s, f_len,
            (fx, fy, fz), rot=(ang, -0.32, 0), segs=8, mat=m_plume
        )

    # Capa ceremonial para el protagonista
    if is_hero:
        add_box("HeroCape", (0.06 * s, 0.56 * s, 0.92 * s), (-0.26 * s, 0, 1.02 * s), rot=(0, 0.18, 0), mat=m_pri, bevel=0.02)

    export_glb(os.path.join(MODELS_DIR, filename), uv_scale=1.6)


def main():
    build_tlachtli()
    build_aztec_warrior(
        "npc_azteca_hero.glb",
        primary_rgb=(0.86, 0.66, 0.22),
        accent_rgb=(0.98, 0.84, 0.36),
        plume_rgb=(0.14, 0.86, 0.56),
        is_hero=True,
        glow_accent=True,
        pri_albedo="gold_albedo.png",
        pri_normal="gold_normal.png",
        acc_albedo="gold_albedo.png",
        acc_normal="gold_normal.png",
    )
    build_aztec_warrior(
        "npc_azteca_jade.glb",
        primary_rgb=(0.12, 0.62, 0.40),
        accent_rgb=(0.78, 0.62, 0.26),
        plume_rgb=(0.22, 0.80, 0.52),
        is_hero=False,
        pri_albedo="jade_albedo.png",
        pri_normal="jade_normal.png",
        acc_albedo="gold_albedo.png",
        acc_normal="gold_normal.png",
    )
    build_aztec_warrior(
        "npc_azteca_obsidiana.glb",
        primary_rgb=(0.68, 0.18, 0.18),
        accent_rgb=(0.16, 0.15, 0.16),
        plume_rgb=(0.92, 0.28, 0.22),
        is_hero=False,
        pri_albedo="obsidian_albedo.png",
        pri_normal="obsidian_normal.png",
        acc_albedo="basalt_albedo.png",
        acc_normal="basalt_normal.png",
    )
    print("[DONE] Todos los modelos aztecas PBR generados en models/.")


if __name__ == "__main__":
    main()
