"""
Generador 3D en Blender 4.0 — Verde y Plomo (Estética Mafia III + Estadios detalle Football Life)
Modela y exporta los 8 escenarios .glb en ../models/ y guarda archivos .blend editables.

Uso:
  blender --background --python blender/build_scenes.py
"""
import math
import os
import random
import bpy
import bmesh

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(SCRIPT_DIR)
MODELS_DIR = os.path.join(ROOT_DIR, "models")
os.makedirs(MODELS_DIR, exist_ok=True)


# ---------------------------------------------------------------------------
# Utilidades base de Blender 4.0
# ---------------------------------------------------------------------------
def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    for mesh in list(bpy.data.meshes):
        bpy.data.meshes.remove(mesh, do_unlink=True)
    for mat in list(bpy.data.materials):
        bpy.data.materials.remove(mat, do_unlink=True)


TEX_DIR = os.path.join(SCRIPT_DIR, "textures")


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


def make_mat(name, color=(0.5, 0.5, 0.5), roughness=0.7, metallic=0.0,
             emission=None, emission_strength=0.0, alpha=1.0,
             albedo_tex=None, rough_tex=None, emission_tex=None,
             normal_tex=None, normal_strength=1.0):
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

    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        mat.blend_method = 'BLEND'

    em_input = bsdf.inputs.get("Emission Color") or bsdf.inputs.get("Emission")
    if emission_tex and em_input is not None:
        img = load_tex(emission_tex, non_color=False)
        if img:
            tex = nt.nodes.new("ShaderNodeTexImage")
            tex.image = img
            nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
            nt.links.new(tex.outputs["Color"], em_input)
            if "Emission Strength" in bsdf.inputs:
                bsdf.inputs["Emission Strength"].default_value = max(emission_strength, 1.8)
    elif emission is not None and emission_strength > 0.0 and em_input is not None:
        em_input.default_value = (emission[0], emission[1], emission[2], 1.0)
        if "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def build_palette():
    """Paleta PBR fotorrealista Mafia III + Football Life (Albedo + Roughness + Normal Maps + AO)."""
    return {
        "asphalt":      make_mat("M3_Asphalt",      (0.05, 0.05, 0.055), roughness=0.22, metallic=0.10, albedo_tex="asphalt_albedo.png", rough_tex="asphalt_rough.png", normal_tex="asphalt_normal.png", normal_strength=1.1),
        "sidewalk":     make_mat("M3_Sidewalk",     (0.16, 0.145, 0.125), roughness=0.78, albedo_tex="concrete_albedo.png", rough_tex="concrete_rough.png", normal_tex="concrete_normal.png", normal_strength=0.9),
        "cobble":       make_mat("M3_Cobble",       (0.14, 0.12, 0.095),  roughness=0.45, albedo_tex="cobble_albedo.png", rough_tex="asphalt_rough.png", normal_tex="cobble_normal.png", normal_strength=1.25),
        "concrete":     make_mat("M3_Concrete",     (0.26, 0.24, 0.21),   roughness=0.84, albedo_tex="concrete_albedo.png", rough_tex="concrete_rough.png", normal_tex="concrete_normal.png", normal_strength=1.05),
        "concrete_dk":  make_mat("M3_ConcreteDk",   (0.14, 0.135, 0.125), roughness=0.86, albedo_tex="concrete_dk_albedo.png", rough_tex="concrete_rough.png", normal_tex="concrete_normal.png", normal_strength=1.0),
        "concrete_lt":  make_mat("M3_ConcreteLt",   (0.42, 0.38, 0.32),   roughness=0.76, albedo_tex="concrete_albedo.png", rough_tex="concrete_rough.png", normal_tex="concrete_normal.png", normal_strength=0.95),
        "aisle":        make_mat("M3_Aisle",        (0.32, 0.29, 0.25),   roughness=0.84),
        "vomitory":     make_mat("M3_Vomitory",     (0.02, 0.02, 0.02),   roughness=0.95),
        "stucco":       make_mat("M3_Stucco",       (0.48, 0.40, 0.29),   roughness=0.80, albedo_tex="stucco_albedo.png", rough_tex="concrete_rough.png", normal_tex="concrete_normal.png", normal_strength=0.75),
        "stucco_warm":  make_mat("M3_StuccoWarm",   (0.42, 0.29, 0.19),   roughness=0.82, albedo_tex="stucco_albedo.png", normal_tex="concrete_normal.png", normal_strength=0.75),
        "steel":        make_mat("M3_Steel",        (0.11, 0.115, 0.125), roughness=0.34, metallic=0.88),
        "steel_lt":     make_mat("M3_SteelLt",      (0.48, 0.46, 0.44),   roughness=0.28, metallic=0.84),
        "chrome":       make_mat("M3_Chrome",       (0.80, 0.79, 0.76),   roughness=0.10, metallic=0.98),
        "brass":        make_mat("M3_Brass",        (0.62, 0.44, 0.16),   roughness=0.28, metallic=0.88),
        "glass_dark":   make_mat("M3_GlassDark",    (0.025, 0.038, 0.048), roughness=0.08, metallic=0.78),
        "water":        make_mat("M3_Water",        (0.02, 0.038, 0.042), roughness=0.05, metallic=0.45),
        "grass_a":      make_mat("M3_GrassA",       (0.052, 0.23, 0.078), roughness=0.88, albedo_tex="grass_a_albedo.png", normal_tex="grass_normal.png", normal_strength=0.65),
        "grass_b":      make_mat("M3_GrassB",       (0.076, 0.29, 0.098), roughness=0.88, albedo_tex="grass_b_albedo.png", normal_tex="grass_normal.png", normal_strength=0.65),
        "grass_apron":  make_mat("M3_GrassApron",   (0.042, 0.16, 0.058), roughness=0.92),
        "cane_field":   make_mat("M3_CaneField",    (0.055, 0.105, 0.042), roughness=0.94),
        "mountain":     make_mat("M3_Mountain",     (0.052, 0.056, 0.062), roughness=0.95),
        "track":        make_mat("M3_Track",        (0.35, 0.105, 0.072), roughness=0.84),
        "white_line":   make_mat("M3_WhiteLine",    (0.88, 0.86, 0.80),   roughness=0.65),
        "net_white":    make_mat("M3_NetWhite",     (0.76, 0.76, 0.74),   roughness=0.62),
        "cali_green":   make_mat("M3_CaliGreen",    (0.045, 0.34, 0.135), roughness=0.56),
        "cali_green_d": make_mat("M3_CaliGreenDk",  (0.028, 0.22, 0.09),  roughness=0.64),
        "cali_white":   make_mat("M3_CaliWhite",    (0.78, 0.75, 0.69),   roughness=0.62),
        "seats_cali":   make_mat("M3_SeatsCali",    (0.10, 0.40, 0.18),   roughness=0.72, albedo_tex="seats_cali.png", normal_tex="seats_normal.png", normal_strength=0.9),
        "seats_pascual": make_mat("M3_SeatsPascual", (0.12, 0.36, 0.20),  roughness=0.72, albedo_tex="seats_pascual.png", normal_tex="seats_normal.png", normal_strength=0.9),
        "seats_boca":   make_mat("M3_SeatsBoca",    (0.08, 0.16, 0.38),   roughness=0.72, albedo_tex="seats_boca.png", normal_tex="seats_normal.png", normal_strength=0.9),
        "seats_palmeiras": make_mat("M3_SeatsPalmeiras", (0.08, 0.34, 0.16), roughness=0.72, albedo_tex="seats_palmeiras.png", normal_tex="seats_normal.png", normal_strength=0.9),
        "seat_red":     make_mat("M3_SeatRed",      (0.45, 0.07, 0.065),  roughness=0.58),
        "seat_gold":    make_mat("M3_SeatGold",     (0.68, 0.47, 0.09),   roughness=0.56),
        "boca_blue":    make_mat("M3_BocaBlue",     (0.045, 0.11, 0.29),  roughness=0.62),
        "boca_gold":    make_mat("M3_BocaGold",     (0.72, 0.50, 0.07),   roughness=0.52),
        "palmeiras":    make_mat("M3_Palmeiras",    (0.038, 0.29, 0.115), roughness=0.60),
        "ad_board":     make_mat("M3_AdBoard",      (0.11, 0.10, 0.09),   roughness=0.45),
        "ad_vintage":   make_mat("M3_AdVintage",    (1.0, 1.0, 1.0),      roughness=0.35, emission_tex="adboard_vintage.png", emission_strength=1.15),
        "trunk":        make_mat("M3_Trunk",        (0.18, 0.13, 0.085),  roughness=0.92),
        "palm_leaf":    make_mat("M3_PalmLeaf",     (0.055, 0.17, 0.06),  roughness=0.80),
        "tire":         make_mat("M3_Tire",         (0.025, 0.025, 0.028), roughness=0.85),
        "car_black":    make_mat("M3_CarBlack",     (0.03, 0.03, 0.035),  roughness=0.14, metallic=0.65),
        "car_burgundy": make_mat("M3_CarBurgundy",  (0.24, 0.035, 0.04),  roughness=0.16, metallic=0.55),
        "car_cream":    make_mat("M3_CarCream",     (0.55, 0.48, 0.36),   roughness=0.20, metallic=0.42),
        "car_green":    make_mat("M3_CarGreen",     (0.04, 0.18, 0.09),   roughness=0.16, metallic=0.55),
        "car_police":   make_mat("M3_CarPolice",    (0.06, 0.10, 0.14),   roughness=0.18, metallic=0.48),
        # Marcadores LED reales y letreros de neón Mafia III (texturas emisivas)
        "sb_palmaseca": make_mat("M3_SBPalmaseca",  (1, 1, 1), roughness=0.2, emission_tex="sb_palmaseca.png", emission_strength=2.2),
        "sb_pascual":   make_mat("M3_SBPascual",    (1, 1, 1), roughness=0.2, emission_tex="sb_pascual.png",   emission_strength=2.2),
        "sb_bombonera": make_mat("M3_SBBombonera",  (1, 1, 1), roughness=0.2, emission_tex="sb_bombonera.png", emission_strength=2.2),
        "sb_saopaulo":  make_mat("M3_SBSaoPaulo",   (1, 1, 1), roughness=0.2, emission_tex="sb_saopaulo.png",  emission_strength=2.2),
        "sign_torre":   make_mat("M3_SignTorre",    (1, 1, 1), roughness=0.2, emission_tex="neon_torre.png",   emission_strength=2.8),
        "sign_hotel":   make_mat("M3_SignHotel",    (1, 1, 1), roughness=0.2, emission_tex="neon_hotel.png",   emission_strength=2.6),
        "sign_club":    make_mat("M3_SignClub",     (1, 1, 1), roughness=0.2, emission_tex="neon_club.png",    emission_strength=2.6),
        # Materiales emisivos (calibrados para UnrealBloomPass!)
        "glow_amber":   make_mat("M3_GlowAmber",    (1.0, 0.66, 0.22), roughness=0.2, emission=(1.0, 0.62, 0.18), emission_strength=3.4),
        "glow_window":  make_mat("M3_GlowWindow",   (0.98, 0.74, 0.38), roughness=0.2, emission=(0.98, 0.70, 0.30), emission_strength=2.1),
        "glow_cool":    make_mat("M3_GlowCool",     (0.75, 0.88, 1.0), roughness=0.2, emission=(0.72, 0.86, 1.0), emission_strength=2.1),
        "glow_flood":   make_mat("M3_GlowFlood",    (1.0, 0.94, 0.80), roughness=0.1, emission=(1.0, 0.93, 0.78), emission_strength=5.2),
        "neon_red":     make_mat("M3_NeonRed",      (1.0, 0.14, 0.10), roughness=0.15, emission=(1.0, 0.12, 0.08), emission_strength=4.2),
        "neon_green":   make_mat("M3_NeonGreen",    (0.12, 0.95, 0.42), roughness=0.15, emission=(0.12, 0.92, 0.40), emission_strength=3.5),
        "neon_gold":    make_mat("M3_NeonGold",     (1.0, 0.74, 0.16), roughness=0.15, emission=(1.0, 0.70, 0.12), emission_strength=3.8),
        "police_blue":  make_mat("M3_PoliceBlue",   (0.10, 0.42, 1.0), roughness=0.1, emission=(0.10, 0.42, 1.0), emission_strength=4.5),
        "headlight":    make_mat("M3_Headlight",    (1.0, 0.92, 0.68), roughness=0.1, emission=(1.0, 0.90, 0.62), emission_strength=4.0),
        "taillight":    make_mat("M3_Taillight",    (0.95, 0.08, 0.05), roughness=0.1, emission=(0.95, 0.06, 0.04), emission_strength=3.6),
    }


def apply_box_uv(bm, scale=0.08):
    """Proyección UV triplanar automática para que las texturas PBR nunca se estiren."""
    uv_layer = bm.loops.layers.uv.verify()
    bm.faces.ensure_lookup_table()
    for f in bm.faces:
        nx, ny, nz = abs(f.normal.x), abs(f.normal.y), abs(f.normal.z)
        for loop in f.loops:
            co = loop.vert.co
            if nz >= nx and nz >= ny:
                loop[uv_layer].uv = (co.x * scale, co.y * scale)
            elif nx >= ny:
                loop[uv_layer].uv = (co.y * scale, co.z * scale)
            else:
                loop[uv_layer].uv = (co.x * scale, co.z * scale)


def link_mesh(name, bm, mat, loc=(0, 0, 0), rot=(0, 0, 0), uv_scale=0.08, auto_uv=True):
    if auto_uv:
        apply_box_uv(bm, scale=uv_scale)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = rot
    if mat is not None:
        obj.data.materials.append(mat)
    return obj


def add_sign_plane(name, width, height, loc, mat, rot=(0, 0, 0)):
    """Crea un panel vertical mirando hacia -Y con UV exacto 0..1 para texto legible (marcadores, vallas, neones)."""
    bm = bmesh.new()
    hw, hh = width * 0.5, height * 0.5
    v0 = bm.verts.new((-hw, 0, -hh))
    v1 = bm.verts.new((hw, 0, -hh))
    v2 = bm.verts.new((hw, 0, hh))
    v3 = bm.verts.new((-hw, 0, hh))
    f = bm.faces.new((v0, v1, v2, v3))
    uv_layer = bm.loops.layers.uv.verify()
    uvs = [(0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0)]
    for loop, uv in zip(f.loops, uvs):
        loop[uv_layer].uv = uv
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return link_mesh(name, bm, mat, loc=loc, rot=rot, auto_uv=False)


def add_box(name, size, loc, mat, rot=(0, 0, 0), uv_scale=0.08, bevel=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    if bevel > 0.0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=2,
                        affect='EDGES', clamp_overlap=True)
    return link_mesh(name, bm, mat, loc=loc, rot=rot, uv_scale=uv_scale)


def add_cyl(name, r1, r2, depth, segs, loc, mat, rot=(0, 0, 0), uv_scale=0.06):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segs,
                          radius1=r1, radius2=r2, depth=depth)
    return link_mesh(name, bm, mat, loc=loc, rot=rot, uv_scale=uv_scale)


def add_ring_segment(name, r_inner, r_outer, h_inner, h_outer, base_z,
                     a0, a1, steps, mat, loc=(0, 0, 0), scale=(1.0, 1.0, 1.0)):
    bm = bmesh.new()
    rings = []
    for i in range(steps + 1):
        ang = a0 + (a1 - a0) * (i / steps)
        ca, sa = math.cos(ang), math.sin(ang)
        v0 = bm.verts.new((ca * r_inner * scale[0], sa * r_inner * scale[1], base_z))
        v1 = bm.verts.new((ca * r_outer * scale[0], sa * r_outer * scale[1], base_z))
        v2 = bm.verts.new((ca * r_outer * scale[0], sa * r_outer * scale[1], base_z + h_outer))
        v3 = bm.verts.new((ca * r_inner * scale[0], sa * r_inner * scale[1], base_z + h_inner))
        rings.append((v0, v1, v2, v3))

    for i in range(steps):
        a, b = rings[i], rings[i + 1]
        bm.faces.new((a[0], b[0], b[1], a[1]))
        bm.faces.new((a[1], b[1], b[2], a[2]))
        bm.faces.new((a[2], b[2], b[3], a[3]))
        bm.faces.new((a[3], b[3], b[0], a[0]))

    if abs((a1 - a0) - 2 * math.pi) > 1e-3:
        s0, s1 = rings[0], rings[-1]
        bm.faces.new((s0[0], s0[1], s0[2], s0[3]))
        bm.faces.new((s1[3], s1[2], s1[1], s1[0]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return link_mesh(name, bm, mat, loc=loc)


def add_flat_arc_line(name, cx, cy, z, radius, a0, a1, thickness, segs, mat):
    """Dibuja un círculo o arco de línea blanca sobre la cancha (círculo central, medias lunas, córners)."""
    bm = bmesh.new()
    r_in = max(0.05, radius - thickness * 0.5)
    r_out = radius + thickness * 0.5
    pts = []
    for i in range(segs + 1):
        ang = a0 + (a1 - a0) * (i / segs)
        ca, sa = math.cos(ang), math.sin(ang)
        v0 = bm.verts.new((cx + ca * r_in, cy + sa * r_in, z))
        v1 = bm.verts.new((cx + ca * r_out, cy + sa * r_out, z))
        pts.append((v0, v1))
    for i in range(segs):
        a, b = pts[i], pts[i + 1]
        bm.faces.new((a[0], a[1], b[1], b[0]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return link_mesh(name, bm, mat)


# ---------------------------------------------------------------------------
# Sub-ensamblajes Football Life de alto detalle
# ---------------------------------------------------------------------------
def add_stepped_tribune(P, name, r_inner, r_outer, z_bot, z_top, a0, a1,
                        arc_steps=44, num_rows=8, scale=(1.22, 0.92),
                        seat_mat=None, seat_alt_mat=None, fascia_mat=None,
                        aisle_count=12, with_vomitories=True):
    """Construye una bandeja de estadio estilo Football Life:
    - Gradas escalonadas reales (num_rows escalones discretos con silletería por franjas)
    - Muro exterior y fascia frontal
    - Escaleras radiales de concreto + bocas de vomitorios oscuros"""
    sx, sy = scale
    seat_mat = seat_mat or P["cali_green"]
    seat_alt_mat = seat_alt_mat or seat_mat
    fascia_mat = fascia_mat or P["concrete_lt"]

    # Estructura base de concreto bajo la bandeja
    add_ring_segment(f"{name}_Base", r_inner, r_outer + 0.5,
                     max(0.6, z_bot + 0.8), z_top - 0.6, 0.15,
                     a0, a1, arc_steps, P["concrete_dk"], scale=(sx, sy, 1.0))

    # Muro frontal (fascia / parapeto)
    add_ring_segment(f"{name}_Fascia", r_inner - 0.45, r_inner + 0.15,
                     1.35, 1.35, z_bot, a0, a1, arc_steps, fascia_mat, scale=(sx, sy, 1.0))

    # Escalones reales de gradería (agrupados en 2 materiales alternados para bajo draw-call!)
    bm_a = bmesh.new()
    bm_b = bmesh.new()
    dr = (r_outer - r_inner) / num_rows
    dz = (z_top - z_bot) / num_rows

    for row in range(num_rows):
        ri = r_inner + row * dr
        ro = ri + dr * 0.96
        zb = z_bot + row * dz
        zt = zb + dz * 0.92
        bm = bm_a if (row % 3 != 1) else bm_b
        rings = []
        for i in range(arc_steps + 1):
            ang = a0 + (a1 - a0) * (i / arc_steps)
            ca, sa = math.cos(ang), math.sin(ang)
            v0 = bm.verts.new((ca * ri * sx, sa * ri * sy, zb))
            v1 = bm.verts.new((ca * ro * sx, sa * ro * sy, zb))
            v2 = bm.verts.new((ca * ro * sx, sa * ro * sy, zt))
            v3 = bm.verts.new((ca * ri * sx, sa * ri * sy, zt))
            rings.append((v0, v1, v2, v3))
        for i in range(arc_steps):
            a, b = rings[i], rings[i + 1]
            bm.faces.new((a[3], a[2], b[2], b[3]))  # asiento superior
            bm.faces.new((a[0], a[3], b[3], b[0]))  # contrahuella frontal

    bmesh.ops.recalc_face_normals(bm_a, faces=bm_a.faces)
    link_mesh(f"{name}_SeatsA", bm_a, seat_mat)
    if len(bm_b.verts):
        bmesh.ops.recalc_face_normals(bm_b, faces=bm_b.faces)
        link_mesh(f"{name}_SeatsB", bm_b, seat_alt_mat)
    else:
        bm_b.free()

    # Escaleras radiales y vomitorios
    if aisle_count > 0:
        bm_aisle = bmesh.new()
        bm_vom = bmesh.new()
        span = a1 - a0
        full = abs(span - 2 * math.pi) < 1e-3
        for k in range(aisle_count):
            t = (k / aisle_count) if full else ((k + 0.5) / aisle_count)
            ang = a0 + span * t
            ca, sa = math.cos(ang), math.sin(ang)
            # Vector tangente perpendicular en el plano
            tx, ty = -sa * 0.55, ca * 0.55
            p0 = (ca * (r_inner + 0.3) * sx, sa * (r_inner + 0.3) * sy, z_bot + 0.25)
            p1 = (ca * (r_outer - 0.2) * sx, sa * (r_outer - 0.2) * sy, z_top + 0.25)
            v0 = bm_aisle.verts.new((p0[0] - tx, p0[1] - ty, p0[2]))
            v1 = bm_aisle.verts.new((p0[0] + tx, p0[1] + ty, p0[2]))
            v2 = bm_aisle.verts.new((p1[0] + tx, p1[1] + ty, p1[2]))
            v3 = bm_aisle.verts.new((p1[0] - tx, p1[1] - ty, p1[2]))
            bm_aisle.faces.new((v0, v1, v2, v3))

            # Vomitorio (boca de acceso oscura a media altura)
            if with_vomitories:
                rm = r_inner + (r_outer - r_inner) * 0.42
                zm = z_bot + (z_top - z_bot) * 0.42
                mx, my = ca * rm * sx, sa * rm * sy
                vx, vy = -sa * 1.15, ca * 1.15
                w0 = bm_vom.verts.new((mx - vx, my - vy, zm))
                w1 = bm_vom.verts.new((mx + vx, my + vy, zm))
                w2 = bm_vom.verts.new((mx + vx, my + vy, zm + 2.1))
                w3 = bm_vom.verts.new((mx - vx, my - vy, zm + 2.1))
                bm_vom.faces.new((w0, w1, w2, w3))

        bmesh.ops.recalc_face_normals(bm_aisle, faces=bm_aisle.faces)
        link_mesh(f"{name}_Aisles", bm_aisle, P["aisle"])
        if len(bm_vom.verts):
            bmesh.ops.recalc_face_normals(bm_vom, faces=bm_vom.faces)
            link_mesh(f"{name}_Vomitories", bm_vom, P["vomitory"])
        else:
            bm_vom.free()


def add_roof_with_trusses(P, name, r_inner, r_outer, z_inner, z_outer, a0, a1,
                          arc_steps=26, rib_count=11, scale=(1.22, 0.92),
                          roof_mat=None, truss_mat=None):
    """Cubierta curva de estadio con cerchas estructurales metálicas visibles estilo Football Life."""
    sx, sy = scale
    roof_mat = roof_mat or P["cali_white"]
    truss_mat = truss_mat or P["steel_lt"]

    # Membrana / losa superior
    add_ring_segment(f"{name}_Deck", r_inner, r_outer,
                     0.55, 0.75, z_outer, a0, a1, arc_steps, roof_mat, scale=(sx, sy, 1.0))

    # Cerchas / costillas estructurales radiales bajo el techo
    bm_truss = bmesh.new()
    span = a1 - a0
    for k in range(rib_count):
        t = k / max(1, rib_count - 1)
        ang = a0 + span * t
        ca, sa = math.cos(ang), math.sin(ang)
        tx, ty = -sa * 0.32, ca * 0.32
        x0, y0 = ca * r_inner * sx, sa * r_inner * sy
        x1, y1 = ca * (r_outer + 0.8) * sx, sa * (r_outer + 0.8) * sy
        # Viga voladiza trapezoidal
        v0 = bm_truss.verts.new((x0 - tx, y0 - ty, z_inner - 0.5))
        v1 = bm_truss.verts.new((x0 + tx, y0 + ty, z_inner - 0.5))
        v2 = bm_truss.verts.new((x1 + tx, y1 + ty, z_outer - 1.9))
        v3 = bm_truss.verts.new((x1 - tx, y1 - ty, z_outer - 1.9))
        v4 = bm_truss.verts.new((x0 - tx, y0 - ty, z_inner + 0.75))
        v5 = bm_truss.verts.new((x0 + tx, y0 + ty, z_inner + 0.75))
        v6 = bm_truss.verts.new((x1 + tx, y1 + ty, z_outer + 0.95))
        v7 = bm_truss.verts.new((x1 - tx, y1 - ty, z_outer + 0.95))
        bm_truss.faces.new((v0, v1, v2, v3))
        bm_truss.faces.new((v7, v6, v5, v4))
        bm_truss.faces.new((v0, v4, v7, v3))
        bm_truss.faces.new((v1, v2, v6, v5))
        bm_truss.faces.new((v0, v1, v5, v4))
        bm_truss.faces.new((v2, v3, v7, v6))
        # Columna trasera vertical de soporte exterior
        c_top = z_outer + 0.3
        for ox, oy in ((-0.45, -0.45),):
            cx, cy = ca * (r_outer + 0.4) * sx, sa * (r_outer + 0.4) * sy
            add_box(f"{name}_Col_{k}", (0.95, 0.95, c_top), (cx, cy, c_top * 0.5), P["concrete_lt"], rot=(0, 0, ang))

    bmesh.ops.recalc_face_normals(bm_truss, faces=bm_truss.faces)
    link_mesh(f"{name}_Trusses", bm_truss, truss_mat)


def add_exterior_buttresses(P, name, radius, height, count=28, scale=(1.22, 0.92),
                            a0=0.0, a1=2 * math.pi, mat=None):
    """Costillas / contrafuertes arquitectónicos exteriores alrededor del anillo del estadio."""
    sx, sy = scale
    mat = mat or P["concrete_lt"]
    span = a1 - a0
    full = abs(span - 2 * math.pi) < 1e-3
    for i in range(count):
        t = (i / count) if full else (i / max(1, count - 1))
        ang = a0 + span * t
        x = math.cos(ang) * radius * sx
        y = math.sin(ang) * radius * sy
        add_box(f"{name}_Rib_{i}", (1.35, 0.85, height), (x, y, height * 0.5), mat, rot=(0, 0, ang))


def add_scoreboard(P, loc, rot_z=0.0, screen_key="sb_palmaseca", accent_key="cali_green"):
    """Marcador electrónico LED real con textura emisiva legible."""
    parent = bpy.data.objects.new("Scoreboard", None)
    bpy.context.collection.objects.link(parent)
    parent.location = loc
    parent.rotation_euler = (0, 0, rot_z)

    def part(obj):
        obj.parent = parent
        return obj

    part(add_box("SBPoleL", (0.85, 0.85, 7.5), (-6.2, 0, 3.75), P["steel"]))
    part(add_box("SBPoleR", (0.85, 0.85, 7.5), (6.2, 0, 3.75), P["steel"]))
    part(add_box("SBFrame", (16.8, 1.4, 7.6), (0, 0, 9.8), P["steel"]))
    part(add_box("SBHeader", (16.2, 1.5, 0.6), (0, 0, 13.7), P[accent_key]))
    part(add_sign_plane("SBScreen", 15.6, 6.8, (0, -0.76, 9.7), P[screen_key]))
    return parent


def add_lattice_floodlight_tower(P, loc, rot_z=0.0, height=31.0):
    """Torre de iluminación en celosía metálica de 4 patas estilo estadio real de Football Life."""
    parent = bpy.data.objects.new("LatticeFloodTower", None)
    bpy.context.collection.objects.link(parent)
    parent.location = loc
    parent.rotation_euler = (0, 0, rot_z)

    def part(obj):
        obj.parent = parent
        return obj

    # Pedestal de concreto
    part(add_box("TowerFoot", (3.2, 3.2, 2.6), (0, 0, 1.3), P["concrete_dk"]))

    # 4 Patas metálicas inclinadas hacia arriba + anillos horizontales de celosía
    levels = 6
    b_half = 1.25
    t_half = 0.48
    for sx in (-1, 1):
        for sy in (-1, 1):
            p_bot = (sx * b_half, sy * b_half, 2.4)
            p_top = (sx * t_half, sy * t_half, height + 1.5)
            mx = (p_bot[0] + p_top[0]) * 0.5
            my = (p_bot[1] + p_top[1]) * 0.5
            mz = (p_bot[2] + p_top[2]) * 0.5
            dx, dy, dz = p_top[0] - p_bot[0], p_top[1] - p_bot[1], p_top[2] - p_bot[2]
            length = math.sqrt(dx * dx + dy * dy + dz * dz)
            part(add_cyl("Leg", 0.16, 0.11, length, 6, (mx, my, mz), P["steel_lt"],
                         rot=(-math.atan2(dy, dz), math.atan2(dx, dz), 0)))

    for lv in range(1, levels + 1):
        f = lv / levels
        z = 2.4 + (height - 0.9) * f
        w = (b_half + (t_half - b_half) * f) * 2.0
        part(add_box("CrossRing", (w + 0.15, w + 0.15, 0.24), (0, 0, z), P["steel"]))

    # Plataforma superior + parrilla de reflectores inclinada (+X hacia la cancha)
    head_z = height + 3.0
    part(add_box("Catwalk", (2.4, 8.6, 0.35), (0.3, 0, height + 1.2), P["steel"]))
    part(add_box("LampFrame", (0.75, 8.8, 4.8), (0.7, 0, head_z), P["steel"], rot=(0, 0.42, 0)))

    # 4x6 = 24 reflectores individuales emisivos
    for row in (-1.55, -0.52, 0.52, 1.55):
        for col in (-3.3, -2.0, -0.68, 0.68, 2.0, 3.3):
            part(add_box("FloodLamp", (0.28, 0.92, 0.68),
                         (1.15 + row * 0.38, col, head_z + row * 0.92),
                         P["glow_flood"], rot=(0, 0.42, 0)))

    # Baliza aérea roja en la punta
    part(add_cyl("BeaconRod", 0.05, 0.04, 2.2, 6, (0, 0, head_z + 3.2), P["steel"]))
    part(add_cyl("BeaconTip", 0.26, 0.26, 0.36, 8, (0, 0, head_z + 4.4), P["neon_red"]))
    return parent


def add_pro_pitch(P, center=(0, 0, 0.18), length=50.0, width=32.0,
                  with_track=False, accent_key="cali_green"):
    """Cancha profesional estilo Football Life:
    12 franjas segadas, círculo central, medias lunas, áreas chicas y grandes,
    arcos 3D con malla reticular, banderines de córner, banquillos y vallas publicitarias."""
    cx, cy, cz = center

    # Delantal de césped exterior
    add_box("PitchApron", (length + 8.0, width + 7.5, 0.08), (cx, cy, cz - 0.04), P["grass_apron"])

    if with_track:
        # Pista atlética de arcilla roja con carriles blancos
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=56, radius1=1.0, radius2=1.0, depth=0.12)
        bmesh.ops.scale(bm, vec=(length * 0.68, width * 0.74, 1.0), verts=bm.verts)
        link_mesh("AthleticsTrack", bm, P["track"], loc=(cx, cy, cz - 0.06))
        # Líneas de carriles atléticos
        for frac in (0.90, 0.95):
            bm_l = bmesh.new()
            segs = 56
            r_in_x, r_in_y = length * 0.68 * frac, width * 0.74 * frac
            r_out_x, r_out_y = r_in_x + 0.18, r_in_y + 0.18
            pts = []
            for i in range(segs + 1):
                ang = (i / segs) * 2 * math.pi
                ca, sa = math.cos(ang), math.sin(ang)
                pts.append((
                    bm_l.verts.new((cx + ca * r_in_x, cy + sa * r_in_y, cz + 0.02)),
                    bm_l.verts.new((cx + ca * r_out_x, cy + sa * r_out_y, cz + 0.02)),
                ))
            for i in range(segs):
                bm_l.faces.new((pts[i][0], pts[i][1], pts[i + 1][1], pts[i + 1][0]))
            bmesh.ops.recalc_face_normals(bm_l, faces=bm_l.faces)
            link_mesh(f"TrackLane_{frac}", bm_l, P["white_line"])

    # 12 Franjas de césped segado alternado
    stripes = 12
    sw = length / stripes
    for i in range(stripes):
        sx = cx - length * 0.5 + sw * (i + 0.5)
        add_box(f"Grass_{i}", (sw + 0.02, width, 0.10), (sx, cy, cz), P["grass_a"] if i % 2 == 0 else P["grass_b"])

    # Demarcación reglamentaria blanca
    lz = cz + 0.07
    t = 0.24
    hx = length * 0.5 - 0.7
    hy = width * 0.5 - 0.7
    add_box("LineN", (hx * 2, t, 0.025), (cx, cy + hy, lz), P["white_line"])
    add_box("LineS", (hx * 2, t, 0.025), (cx, cy - hy, lz), P["white_line"])
    add_box("LineE", (t, hy * 2, 0.025), (cx + hx, cy, lz), P["white_line"])
    add_box("LineW", (t, hy * 2, 0.025), (cx - hx, cy, lz), P["white_line"])
    add_box("LineMid", (t, hy * 2, 0.025), (cx, cy, lz), P["white_line"])

    # Círculo central + punto de saque
    add_flat_arc_line("CenterCircle", cx, cy, lz + 0.01, 4.8, 0, 2 * math.pi, 0.24, 36, P["white_line"])
    add_cyl("CenterSpot", 0.32, 0.32, 0.03, 12, (cx, cy, lz + 0.01), P["white_line"])

    # 4 Banderines de córner + arcos de esquina
    for sx in (-1, 1):
        for sy in (-1, 1):
            px, py = cx + sx * hx, cy + sy * hy
            add_cyl("CornerPole", 0.05, 0.04, 1.45, 6, (px, py, lz + 0.72), P["cali_white"])
            add_box("CornerFlag", (0.55, 0.05, 0.36), (px - sx * 0.28, py, lz + 1.25), P[accent_key])

    # Áreas grande, chica, media luna, punto penal y ARCOS 3D CON MALLA
    for side in (-1, 1):
        gx = cx + side * hx
        # Área grande
        add_box("Area18F", (t, 16.4, 0.025), (gx - side * 8.0, cy, lz), P["white_line"])
        add_box("Area18T", (8.0, t, 0.025), (gx - side * 4.0, cy + 8.2, lz), P["white_line"])
        add_box("Area18B", (8.0, t, 0.025), (gx - side * 4.0, cy - 8.2, lz), P["white_line"])
        # Área chica
        add_box("Area6F", (t, 8.2, 0.025), (gx - side * 2.8, cy, lz), P["white_line"])
        add_box("Area6T", (2.8, t, 0.025), (gx - side * 1.4, cy + 4.1, lz), P["white_line"])
        add_box("Area6B", (2.8, t, 0.025), (gx - side * 1.4, cy - 4.1, lz), P["white_line"])
        # Punto penal + media luna
        pen_x = gx - side * 5.6
        add_cyl("PenSpot", 0.25, 0.25, 0.03, 10, (pen_x, cy, lz + 0.01), P["white_line"])
        a_start = math.pi * 0.72 if side > 0 else -math.pi * 0.28
        a_end = math.pi * 1.28 if side > 0 else math.pi * 0.28
        add_flat_arc_line(f"PenArc_{side}", pen_x, cy, lz + 0.01, 4.1, a_start, a_end, 0.22, 16, P["white_line"])

        # Arco 3D reglamentario + soportes traseros + malla reticular
        gw = 3.35
        gh = 2.45
        gd = 1.95
        add_cyl("PostL", 0.09, 0.09, gh, 8, (gx, cy - gw, lz + gh * 0.5), P["cali_white"])
        add_cyl("PostR", 0.09, 0.09, gh, 8, (gx, cy + gw, lz + gh * 0.5), P["cali_white"])
        add_cyl("Crossbar", 0.09, 0.09, gw * 2 + 0.14, 8, (gx, cy, lz + gh), P["cali_white"], rot=(math.pi * 0.5, 0, 0))
        # Soportes traseros del arco
        bx = gx + side * gd
        add_cyl("BackPostL", 0.06, 0.06, gh * 0.88, 6, (bx, cy - gw, lz + gh * 0.44), P["steel_lt"])
        add_cyl("BackPostR", 0.06, 0.06, gh * 0.88, 6, (bx, cy + gw, lz + gh * 0.44), P["steel_lt"])
        add_cyl("BackBarTop", 0.05, 0.05, gw * 2, 6, (bx, cy, lz + gh * 0.88), P["steel_lt"], rot=(math.pi * 0.5, 0, 0))
        # Red reticular 3D (hilos horizontales y verticales finos)
        for ni in range(7):
            ny = cy - gw + (2 * gw) * (ni / 6)
            add_box("NetBackV", (0.04, 0.04, gh * 0.88), (bx, ny, lz + gh * 0.44), P["net_white"])
            add_box("NetTopV", (gd, 0.04, 0.04), (gx + side * gd * 0.5, ny, lz + gh * 0.94), P["net_white"])
        for nj in range(1, 5):
            nz = lz + gh * (nj / 5)
            add_box("NetBackH", (0.04, gw * 2, 0.04), (bx, cy, nz), P["net_white"])
            for sy in (-gw, gw):
                add_box("NetSideH", (gd, 0.04, 0.04), (gx + side * gd * 0.5, cy + sy, nz), P["net_white"])

    # Banquillos de suplentes (lado Occidental / Sur -Y)
    for bx in (-7.2, 7.2):
        add_box("DugoutBack", (5.4, 0.22, 1.55), (cx + bx, cy - hy - 2.6, lz + 0.78), P["glass_dark"])
        add_box("DugoutRoof", (5.6, 1.35, 0.16), (cx + bx, cy - hy - 2.05, lz + 1.62), P[accent_key])
        add_box("DugoutBench", (5.0, 0.48, 0.45), (cx + bx, cy - hy - 2.25, lz + 0.25), P["brass"])

    # Vallas publicitarias vintage con texto real (Deportivo Cali · Libertadores · Radio Cali)
    ad_y = cy + hy + 2.3
    for i in range(6):
        ax = cx - length * 0.42 + i * (length * 0.84 / 5)
        add_box(f"AdN_{i}", (7.6, 0.24, 1.15), (ax, ad_y, lz + 0.58), P["ad_board"])
        add_sign_plane(f"AdFaceN_{i}", 7.4, 1.05, (ax, ad_y - 0.14, lz + 0.58), P["ad_vintage"])
    for side in (-1, 1):
        for j in range(3):
            ay = cy - width * 0.34 + j * (width * 0.68 / 2)
            add_box(f"AdEnd_{side}_{j}", (0.24, 7.4, 1.15), (cx + side * (hx + 2.7), ay, lz + 0.58), P["ad_board"])
            add_sign_plane(
                f"AdEndFace_{side}_{j}", 7.2, 1.05,
                (cx + side * (hx + 2.55), ay, lz + 0.58),
                P["ad_vintage"], rot=(0, 0, math.pi * 0.5 if side > 0 else -math.pi * 0.5)
            )


# ---------------------------------------------------------------------------
# Sub-ensamblajes urbanos Mafia III (autos, postes, palmas, edificios)
# ---------------------------------------------------------------------------
def add_vintage_car(P, loc, rot_z=0.0, body_key="car_black", police=False):
    """Sedán clásico esculpido estilo Mafia III (1968–1985):
    carrocería biselada, parabrisas y luneta inclinados, parrilla cromada y faros dobles redondos."""
    parent = bpy.data.objects.new("VintageCar", None)
    bpy.context.collection.objects.link(parent)
    parent.location = loc
    parent.rotation_euler = (0, 0, rot_z)

    def part(obj):
        obj.parent = parent
        return obj

    body_mat = P["car_police"] if police else P[body_key]
    roof_mat = P["cali_white"] if police else body_mat

    # Carrocería principal con biseles suaves
    part(add_box("CarBody", (4.55, 1.88, 0.64), (0, 0, 0.56), body_mat, bevel=0.10))
    # Capó delantero ligeramente elevado y perfilado
    part(add_box("CarHood", (1.65, 1.56, 0.14), (1.35, 0, 0.88), body_mat, bevel=0.05))
    # Baúl trasero esculpido
    part(add_box("CarTrunk", (1.15, 1.62, 0.12), (-1.62, 0, 0.87), body_mat, bevel=0.05))

    # Cabina trapezoidal con parabrisas y luneta inclinados (perfil fastback)
    bm_cab = bmesh.new()
    # Base cabina (z=0.84) más larga que el techo (z=1.42)
    b0 = bm_cab.verts.new((-1.25, -0.78, 0.84))
    b1 = bm_cab.verts.new((0.92, -0.78, 0.84))
    b2 = bm_cab.verts.new((0.92, 0.78, 0.84))
    b3 = bm_cab.verts.new((-1.25, 0.78, 0.84))
    t0 = bm_cab.verts.new((-0.82, -0.66, 1.42))
    t1 = bm_cab.verts.new((0.46, -0.66, 1.42))
    t2 = bm_cab.verts.new((0.46, 0.66, 1.42))
    t3 = bm_cab.verts.new((-0.82, 0.66, 1.42))
    bm_cab.faces.new((b0, b1, t1, t0))
    bm_cab.faces.new((b1, b2, t2, t1))
    bm_cab.faces.new((b2, b3, t3, t2))
    bm_cab.faces.new((b3, b0, t0, t3))
    bm_cab.faces.new((t0, t1, t2, t3))
    bmesh.ops.recalc_face_normals(bm_cab, faces=bm_cab.faces)
    part(link_mesh("CarCabinGlass", bm_cab, P["glass_dark"]))

    # Techo biselado y pilares cromados sutiles
    part(add_box("CarRoof", (1.34, 1.38, 0.10), (-0.18, 0, 1.44), roof_mat, bevel=0.04))
    # Espejos laterales cromados
    for sy in (-0.98, 0.98):
        part(add_box("Mirror", (0.14, 0.18, 0.10), (0.62, sy, 0.96), P["chrome"]))

    # Parrilla frontal cromada + parachoques biselados
    part(add_box("Grille", (0.10, 1.18, 0.28), (2.26, 0, 0.64), P["chrome"]))
    part(add_box("GrilleDark", (0.12, 1.08, 0.20), (2.27, 0, 0.64), P["steel"]))
    part(add_box("BumperF", (0.24, 1.98, 0.22), (2.30, 0, 0.40), P["chrome"], bevel=0.04))
    part(add_box("BumperR", (0.24, 1.98, 0.22), (-2.30, 0, 0.40), P["chrome"], bevel=0.04))

    # 4 Faros delanteros redondos dobles (clásico años 70/80) y luces traseras
    for sy in (-0.76, -0.54, 0.54, 0.76):
        part(add_cyl("Headlight", 0.095, 0.095, 0.12, 10, (2.26, sy, 0.67), P["headlight"], rot=(0, math.pi * 0.5, 0)))
    for sy in (-0.66, 0.66):
        part(add_box("Taillight", (0.12, 0.44, 0.16), (-2.26, sy, 0.66), P["taillight"]))

    # Ruedas con llantas anchas y rines cromados
    for sx in (-1.38, 1.38):
        for sy in (-0.90, 0.90):
            part(add_cyl("Tire", 0.35, 0.35, 0.26, 12, (sx, sy, 0.35), P["tire"], rot=(math.pi / 2, 0, 0)))
            part(add_cyl("Rim", 0.20, 0.20, 0.28, 10, (sx, sy, 0.35), P["chrome"], rot=(math.pi / 2, 0, 0)))

    if police:
        part(add_box("LightbarBase", (0.26, 1.15, 0.08), (-0.18, 0, 1.53), P["steel"]))
        part(add_box("SirenRed", (0.24, 0.44, 0.16), (-0.18, -0.32, 1.63), P["neon_red"]))
        part(add_box("SirenBlue", (0.24, 0.44, 0.16), (-0.18, 0.32, 1.63), P["police_blue"]))
    return parent


def add_streetlamp(P, loc, rot_z=0.0, height=5.8):
    parent = bpy.data.objects.new("StreetLamp", None)
    bpy.context.collection.objects.link(parent)
    parent.location = loc
    parent.rotation_euler = (0, 0, rot_z)

    def part(obj):
        obj.parent = parent
        return obj

    part(add_cyl("PoleBase", 0.24, 0.14, 0.9, 8, (0, 0, 0.45), P["steel"]))
    part(add_cyl("PoleShaft", 0.095, 0.06, height, 8, (0, 0, height * 0.5 + 0.45), P["steel"]))
    part(add_box("PoleArm", (1.42, 0.09, 0.09), (0.68, 0, height + 0.40), P["steel"]))
    part(add_box("PoleBrace", (0.90, 0.05, 0.05), (0.42, 0, height + 0.12), P["steel"], rot=(0, -0.55, 0)))
    part(add_box("LampHood", (0.56, 0.30, 0.14), (1.32, 0, height + 0.32), P["steel"], bevel=0.03))
    part(add_box("LampBulb", (0.44, 0.22, 0.10), (1.32, 0, height + 0.21), P["glow_amber"]))
    return parent


def add_power_wire(P, p0, p1, sag=0.72, segs=8):
    """Cable eléctrico colgante (catenaria 3D tubular) entre postes callejeros estilo Mafia III / Cali 1985."""
    bm = bmesh.new()
    r = 0.036
    rings = []
    for i in range(segs + 1):
        t = i / segs
        x = p0[0] + (p1[0] - p0[0]) * t
        y = p0[1] + (p1[1] - p0[1]) * t
        z = p0[2] + (p1[2] - p0[2]) * t - 4.0 * sag * t * (1.0 - t)
        v0 = bm.verts.new((x, y, z + r))
        v1 = bm.verts.new((x + r * 0.86, y + r * 0.86, z - r * 0.5))
        v2 = bm.verts.new((x - r * 0.86, y - r * 0.86, z - r * 0.5))
        rings.append((v0, v1, v2))
    for i in range(segs):
        a, b = rings[i], rings[i + 1]
        bm.faces.new((a[0], a[1], b[1], b[0]))
        bm.faces.new((a[1], a[2], b[2], b[1]))
        bm.faces.new((a[2], a[0], b[0], b[2]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return link_mesh("PowerWire", bm, P["steel"], auto_uv=False)


def add_palm_tree(P, loc, height=8.2, seed=1):
    """Palma real caleña orgánica: tronco curvo segmentado, capitel verde y 12 pencas arqueadas en 2 niveles."""
    rng = random.Random(seed)
    parent = bpy.data.objects.new("PalmTree", None)
    bpy.context.collection.objects.link(parent)
    parent.location = loc

    lean_x = rng.uniform(-0.15, 0.15)
    lean_y = rng.uniform(-0.15, 0.15)
    segs = 6
    seg_h = height / segs
    top_x, top_y = 0.0, 0.0
    for i in range(segs):
        t0, t1 = i / segs, (i + 1) / segs
        # Curvatura parabólica suave en el tronco
        c0, c1 = t0 * t0, t1 * t1
        cx = lean_x * height * (c0 + c1) * 0.5
        cy = lean_y * height * (c0 + c1) * 0.5
        r1 = 0.32 * (1.0 - 0.52 * t0)
        r2 = 0.32 * (1.0 - 0.52 * t1)
        o = add_cyl("PalmSeg", r1, r2, seg_h * 1.08, 8,
                    (cx, cy, (i + 0.5) * seg_h), P["trunk"],
                    rot=(-lean_y * t1 * 0.9, lean_x * t1 * 0.9, 0))
        o.parent = parent
        top_x, top_y = lean_x * height * c1, lean_y * height * c1

    # Capitel verde en la cima del tronco
    crown = add_cyl("PalmCrown", 0.22, 0.16, 0.9, 8, (top_x, top_y, height + 0.25), P["palm_leaf"])
    crown.parent = parent

    # 12 Pencas arqueadas multi-segmento en 2 pisos (inferior caído + superior erguido)
    bm_leaves = bmesh.new()
    for tier, count, z_off, droop_z, flen_mul in ((0, 7, 0.2, -1.15, 1.05), (1, 5, 0.55, -0.35, 0.85)):
        for i in range(count):
            ang = (i / count) * 2 * math.pi + tier * 0.45 + rng.uniform(-0.14, 0.14)
            ca, sa = math.cos(ang), math.sin(ang)
            tx, ty = -sa, ca
            flen = rng.uniform(2.8, 3.8) * flen_mul
            # 4 secciones a lo largo de la penca con arco natural
            prof = [
                (0.00, 0.10, 0.00),
                (0.32, 0.46, 0.55 + tier * 0.32),
                (0.68, 0.38, 0.20 + droop_z * 0.45),
                (1.00, 0.03, droop_z),
            ]
            ring_verts = []
            for frac, hw, dz in prof:
                px = top_x + ca * (flen * frac)
                py = top_y + sa * (flen * frac)
                pz = height + z_off + dz
                # Ligeramente doblada en V para capturar luz realista
                vl = bm_leaves.verts.new((px - tx * hw, py - ty * hw, pz - hw * 0.25))
                vm = bm_leaves.verts.new((px, py, pz + 0.06))
                vr = bm_leaves.verts.new((px + tx * hw, py + ty * hw, pz - hw * 0.25))
                ring_verts.append((vl, vm, vr))
            for k in range(len(ring_verts) - 1):
                a, b = ring_verts[k], ring_verts[k + 1]
                bm_leaves.faces.new((a[0], a[1], b[1], b[0]))
                bm_leaves.faces.new((a[1], a[2], b[2], b[1]))
    bmesh.ops.recalc_face_normals(bm_leaves, faces=bm_leaves.faces)
    canopy = link_mesh("PalmCanopy", bm_leaves, P["palm_leaf"], auto_uv=False)
    canopy.parent = parent
    return parent


def add_noir_building(P, loc, size, rot_z=0.0, mat_key="concrete_dk",
                      lit_ratio=0.35, neon_key=None, seed=0):
    rng = random.Random(seed)
    w, d, h = size
    parent = bpy.data.objects.new("NoirBldg", None)
    bpy.context.collection.objects.link(parent)
    parent.location = loc
    parent.rotation_euler = (0, 0, rot_z)

    def part(obj):
        obj.parent = parent
        return obj

    # Cuerpo principal con ligero bisel + cornisa biselada y parapeto
    part(add_box("BldgBody", (w, d, h), (0, 0, h * 0.5), P[mat_key], bevel=0.14))
    part(add_box("BldgCornice", (w + 0.65, d + 0.65, 0.62), (0, 0, h + 0.22), P["concrete_lt"], bevel=0.08))
    if h > 10:
        part(add_box("RoofBox", (w * 0.34, d * 0.34, 1.9), (w * 0.1, -d * 0.1, h + 1.2), P["steel"], bevel=0.08))
        part(add_cyl("WaterTank", 0.9, 0.9, 2.2, 10, (-w * 0.22, d * 0.16, h + 1.6), P["concrete_dk"]))

    # Ventanas con marco oscuro hundido + repisa de concreto (combinadas para rendimiento!)
    floors = max(2, int(h // 3.4))
    cols = max(2, int(w // 2.8))
    for f in range(1, floors):
        wz = f * (h / floors)
        for c in range(cols):
            if rng.random() > lit_ratio:
                continue
            wx = -w * 0.40 + (c + 0.5) * (w * 0.80 / cols)
            wmat = P["glow_window"] if rng.random() < 0.82 else P["glow_cool"]
            # Marco + repisa + vidrio frontal (separados limpiamente para cero z-fighting)
            part(add_box("WinFrameF", (1.42, 0.14, 1.62), (wx, -d * 0.5 - 0.01, wz), P["steel"]))
            part(add_box("WinSillF", (1.58, 0.28, 0.16), (wx, -d * 0.5 - 0.09, wz - 0.82), P["concrete_lt"]))
            part(add_box("WinF", (1.14, 0.06, 1.34), (wx, -d * 0.5 - 0.13, wz), wmat))
            if rng.random() < 0.45:
                part(add_box("WinB", (1.16, 0.08, 1.36), (wx, d * 0.5 + 0.07, wz), wmat))

    if neon_key is not None:
        nw = min(w * 0.65, 7.5)
        part(add_box("NeonBacking", (nw + 0.6, 0.25, 1.8), (0, -d * 0.5 - 0.22, min(h - 1.2, 5.2)), P["steel"], bevel=0.05))
        part(add_box("NeonTube1", (nw, 0.16, 0.36), (0, -d * 0.5 - 0.36, min(h - 0.9, 5.55)), P[neon_key]))
        part(add_box("NeonTube2", (nw * 0.72, 0.16, 0.28), (0, -d * 0.5 - 0.36, min(h - 1.5, 4.85)), P[neon_key]))
    return parent


def add_city_ring(P, inner_r, outer_r, count=22, min_h=7, max_h=22, seed=42, neon_chance=0.25):
    rng = random.Random(seed)
    mats = ["concrete_dk", "concrete", "stucco", "stucco_warm"]
    neons = ["neon_red", "neon_gold", "neon_green"]
    for i in range(count):
        ang = (i / count) * 2 * math.pi + rng.uniform(-0.1, 0.1)
        r = rng.uniform(inner_r, outer_r)
        w = rng.uniform(7.5, 15.0)
        d = rng.uniform(7.5, 14.0)
        h = rng.uniform(min_h, max_h)
        nk = rng.choice(neons) if rng.random() < neon_chance else None
        add_noir_building(
            P, (math.cos(ang) * r, math.sin(ang) * r, 0), (w, d, h),
            rot_z=ang + math.pi * 0.5, mat_key=rng.choice(mats),
            lit_ratio=0.38, neon_key=nk, seed=seed + i * 17,
        )


def export_glb(filename):
    path = os.path.join(MODELS_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format='GLB',
        use_selection=False,
        export_materials='EXPORT',
        export_normals=True,
        export_yup=True,
    )
    size_kb = os.path.getsize(path) / 1024.0
    print(f"[Blender] Exportado {filename} ({size_kb:.1f} KB)")


# ---------------------------------------------------------------------------
# ESTADIO 1 (Football Life Detail): Estadio Olímpico Pascual Guerrero · Cali
# ---------------------------------------------------------------------------
def build_pascual():
    clear_scene()
    P = build_palette()
    add_cyl("BaseGround", 96, 96, 0.5, 64, (0, 0, -0.25), P["asphalt"])
    add_cyl("StadiumPlaza", 60, 60, 0.35, 56, (0, 0, 0.12), P["sidewalk"])

    # Cancha profesional + pista atlética roja con carriles
    add_pro_pitch(P, center=(0, 0, 0.24), length=46, width=28, with_track=True, accent_key="cali_green")

    sc = (1.24, 0.93)
    # Bandeja inferior escalonada completa con escaleras y vomitorios
    add_stepped_tribune(
        P, "PascualLower", 28.5, 38.5, 1.2, 9.2, 0, 2 * math.pi,
        arc_steps=48, num_rows=9, scale=sc,
        seat_mat=P["seats_pascual"], seat_alt_mat=P["cali_white"],
        fascia_mat=P["concrete_lt"], aisle_count=16, with_vomitories=True,
    )
    # Anillo intermedio con cinta luminosa verde/ámbar
    add_ring_segment("PascualMidBand", 37.8, 38.7, 1.2, 1.2, 9.2, 0, 2 * math.pi, 48, P["neon_green"], scale=(sc[0], sc[1], 1.0))

    # Bandeja superior escalonada completa
    add_stepped_tribune(
        P, "PascualUpper", 37.5, 47.0, 10.2, 18.8, 0, 2 * math.pi,
        arc_steps=48, num_rows=8, scale=sc,
        seat_mat=P["seats_pascual"], seat_alt_mat=P["seat_red"],
        fascia_mat=P["cali_white"], aisle_count=16, with_vomitories=True,
    )

    # Contrafuertes exteriores del Pascual Guerrero + fachada
    add_exterior_buttresses(P, "PascualExt", 47.6, 19.2, count=32, scale=sc, mat=P["concrete_lt"])

    # Icónica cubierta curva voladiza de Tribuna Occidental (-Y) y Oriental (+Y) con cerchas metálicas
    add_roof_with_trusses(
        P, "PascualRoofOcc", 31.0, 48.2, 22.8, 20.6,
        -math.pi * 0.78, -math.pi * 0.22, arc_steps=26, rib_count=11,
        scale=sc, roof_mat=P["cali_white"], truss_mat=P["steel_lt"],
    )
    add_roof_with_trusses(
        P, "PascualRoofOri", 34.5, 48.0, 21.8, 20.2,
        math.pi * 0.26, math.pi * 0.74, arc_steps=22, rib_count=9,
        scale=sc, roof_mat=P["cali_white"], truss_mat=P["steel_lt"],
    )

    # Palcos y cabina de transmisión en Occidental
    add_box("PressBox", (22, 4.8, 3.6), (0, -40.2, 19.6), P["concrete_lt"])
    add_box("PressGlass", (20.2, 0.4, 1.8), (0, -37.7, 19.8), P["glow_window"])

    # Marcador electrónico luminoso en tribuna Norte (-X)
    add_scoreboard(P, (-55.0, 0, 14.5), rot_z=math.pi * 0.5, screen_key="sb_pascual", accent_key="cali_green")

    # 4 Torres de iluminación en celosía metálica real
    for cx, cy, rz in ((48, 34, -2.45), (-48, 34, -0.68), (-48, -34, 0.68), (48, -34, 2.45)):
        add_lattice_floodlight_tower(P, (cx, cy, 0.2), rot_z=rz, height=31.0)

    # Entorno San Fernando: postes de sodio, palmas, autos clásicos 70s/80s y barrio
    for i in range(12):
        ang = (i / 12) * 2 * math.pi
        add_streetlamp(P, (math.cos(ang) * 62, math.sin(ang) * 49, 0), rot_z=ang + math.pi, height=6.0)
    for i in range(10):
        ang = (i / 10) * 2 * math.pi + 0.2
        add_palm_tree(P, (math.cos(ang) * 67, math.sin(ang) * 53, 0), height=8.8, seed=200 + i)

    add_vintage_car(P, (-14, -55, 0), rot_z=0.08, body_key="car_green")
    add_vintage_car(P, (-4, -56, 0), rot_z=-0.05, body_key="car_black")
    add_vintage_car(P, (9, -55.5, 0), rot_z=0.06, body_key="car_burgundy")
    add_vintage_car(P, (22, -54, 0), rot_z=0.22, body_key="car_cream")
    add_city_ring(P, inner_r=72, outer_r=90, count=20, min_h=6, max_h=16, seed=210, neon_chance=0.30)
    export_glb("pascual.glb")


# ---------------------------------------------------------------------------
# ESTADIO 2 (Football Life Detail): La Bombonera · Buenos Aires (1978)
# ---------------------------------------------------------------------------
def build_bombonera():
    clear_scene()
    P = build_palette()
    add_cyl("BaseGround", 92, 92, 0.5, 64, (0, 0, -0.25), P["asphalt"])
    add_pro_pitch(P, center=(0, 0, 0.18), length=48, width=30, with_track=False, accent_key="boca_gold")

    sc = (1.28, 0.96)
    a0, a1 = math.pi * 0.29, math.pi * 1.71

    # 3 Bandejas empinadas escalonadas en herradura (azul y oro)
    add_stepped_tribune(
        P, "BocaTier1", 21.0, 29.0, 1.4, 9.2, a0, a1,
        arc_steps=38, num_rows=8, scale=sc,
        seat_mat=P["seats_boca"], seat_alt_mat=P["boca_blue"],
        fascia_mat=P["boca_gold"], aisle_count=12, with_vomitories=True,
    )
    add_stepped_tribune(
        P, "BocaTier2", 26.2, 34.4, 9.6, 18.2, a0, a1,
        arc_steps=38, num_rows=8, scale=sc,
        seat_mat=P["boca_gold"], seat_alt_mat=P["seats_boca"],
        fascia_mat=P["boca_blue"], aisle_count=12, with_vomitories=True,
    )
    add_stepped_tribune(
        P, "BocaTier3", 31.2, 39.8, 18.6, 27.6, a0, a1,
        arc_steps=38, num_rows=8, scale=sc,
        seat_mat=P["seats_boca"], seat_alt_mat=P["boca_gold"],
        fascia_mat=P["boca_gold"], aisle_count=12, with_vomitories=True,
    )
    # Contrafuertes exteriores de concreto
    add_exterior_buttresses(P, "BocaExt", 40.3, 28.0, count=24, scale=sc, a0=a0, a1=a1, mat=P["concrete"])

    # Icónica Torre de Palcos vertical en el costado Este (+X)
    add_box("PalcosCore", (8.2, 54.0, 29.5), (29.2, 0, 14.75), P["concrete"])
    add_box("PalcosGoldBand", (8.6, 54.4, 4.4), (29.2, 0, 15.0), P["boca_gold"])
    add_box("PalcosBlueTop", (8.6, 54.4, 3.8), (29.2, 0, 27.2), P["boca_blue"])
    # Pilastras verticales y balcones voladizos de cada nivel de palcos VIP
    for wy in range(-24, 26, 6):
        add_box(f"PalcoPilaster_{wy}", (1.4, 0.8, 29.5), (24.9, wy, 14.75), P["concrete_lt"])
    for floor_z in (6.5, 11.2, 16.5, 21.5, 25.4):
        add_box(f"PalcoBalcony_{floor_z}", (2.4, 52.0, 0.45), (24.5, 0, floor_z - 1.1), P["concrete_lt"])
        for wy in range(-21, 22, 3):
            add_box("PalcoWin", (0.55, 2.3, 1.9), (24.9, wy, floor_z), P["glow_window"])

    # Parrillas de iluminación sobre los palcos + 2 torres en celosía en la herradura
    for wy in (-22, -7.5, 7.5, 22):
        add_box("RoofLightPost", (0.85, 0.85, 7.8), (27.8, wy, 32.8), P["steel_lt"])
        add_box("RoofLightHead", (1.2, 5.4, 2.5), (26.9, wy, 36.8), P["glow_flood"], rot=(0, 0.38, 0))
    add_lattice_floodlight_tower(P, (-49, 27, 0), rot_z=-0.55, height=34.0)
    add_lattice_floodlight_tower(P, (-49, -27, 0), rot_z=0.55, height=34.0)

    # Marcador electrónico clásico en la cabecera Sur
    add_scoreboard(P, (-2, -37.5, 23.0), rot_z=math.pi, screen_key="sb_bombonera", accent_key="boca_blue")

    for i in range(10):
        ang = (i / 10) * 2 * math.pi
        add_streetlamp(P, (math.cos(ang) * 54, math.sin(ang) * 46, 0), rot_z=ang + math.pi, height=5.5)
    add_vintage_car(P, (39, -14, 0), rot_z=math.pi * 0.5, body_key="car_black")
    add_vintage_car(P, (39, 8, 0), rot_z=math.pi * 0.5, body_key="car_cream")
    add_city_ring(P, inner_r=60, outer_r=84, count=24, min_h=5, max_h=14, seed=310, neon_chance=0.35)
    export_glb("bombonera.glb")


# ---------------------------------------------------------------------------
# ESTADIO 3 (Football Life Detail): Estádio Palestra Itália · São Paulo (1999)
# ---------------------------------------------------------------------------
def build_saopaulo():
    clear_scene()
    P = build_palette()
    add_cyl("SPBase", 96, 96, 0.5, 64, (0, 0, -0.25), P["asphalt"])
    add_pro_pitch(P, center=(0, 0, 0.20), length=48, width=30, with_track=False, accent_key="palmeiras")

    sc = (1.22, 0.92)
    add_stepped_tribune(
        P, "SPLower", 24.5, 34.5, 1.3, 10.6, 0, 2 * math.pi,
        arc_steps=46, num_rows=9, scale=sc,
        seat_mat=P["seats_palmeiras"], seat_alt_mat=P["cali_white"],
        fascia_mat=P["cali_white"], aisle_count=16, with_vomitories=True,
    )
    add_stepped_tribune(
        P, "SPUpper", 33.5, 43.2, 11.2, 20.6, 0, 2 * math.pi,
        arc_steps=46, num_rows=9, scale=sc,
        seat_mat=P["seats_palmeiras"], seat_alt_mat=P["palmeiras"],
        fascia_mat=P["palmeiras"], aisle_count=16, with_vomitories=True,
    )
    add_exterior_buttresses(P, "SPExt", 43.8, 21.0, count=28, scale=sc, mat=P["concrete"])
    add_ring_segment("SPNeonRing", 43.5, 44.3, 1.1, 1.1, 19.6, 0, 2 * math.pi, 46, P["neon_green"], scale=(sc[0], sc[1], 1.0))

    # Cubierta con cerchas metálicas en tribuna principal
    add_roof_with_trusses(
        P, "SPRoof", 28.5, 44.5, 24.0, 22.0,
        -math.pi * 0.74, -math.pi * 0.26, arc_steps=24, rib_count=10,
        scale=sc, roof_mat=P["cali_white"], truss_mat=P["steel_lt"],
    )
    add_scoreboard(P, (-51.5, 0, 16.0), rot_z=math.pi * 0.5, screen_key="sb_saopaulo", accent_key="palmeiras")

    # 4 Torres paulistas en celosía metálica
    for cx, cy, rz in ((46, 32, -2.5), (-46, 32, -0.65), (-46, -32, 0.65), (46, -32, 2.5)):
        add_lattice_floodlight_tower(P, (cx, cy, 0.1), rot_z=rz, height=34.0)

    # Denso skyline vertical de São Paulo (Barra Funda)
    add_city_ring(P, inner_r=58, outer_r=88, count=28, min_h=18, max_h=46, seed=1999, neon_chance=0.38)
    add_vintage_car(P, (-10, -49, 0), rot_z=0.05, body_key="car_green")
    add_vintage_car(P, (8, -49, 0), rot_z=-0.08, body_key="car_black")
    export_glb("saopaulo.glb")


# ---------------------------------------------------------------------------
# ESTADIO 4 (Football Life Detail): Estadio Deportivo Cali · Palmaseca (2008/2021)
# ---------------------------------------------------------------------------
def build_palmaseca():
    clear_scene()
    P = build_palette()
    # Llanura cañera del Valle del Cauca + parqueadero asfaltado + avenida iluminada
    add_cyl("ValleyPlain", 130, 130, 0.6, 64, (0, 0, -0.3), P["cane_field"])
    add_cyl("StadiumLot", 66, 66, 0.35, 56, (0, 0, 0.08), P["asphalt"])
    add_box("AccessRoad", (14, 72, 0.38), (0, -84, 0.09), P["asphalt"])

    # Cancha profesional de Palmaseca (sin pista atlética, tribunas pegadas al campo)
    add_pro_pitch(P, center=(0, 0, 0.25), length=50, width=32, with_track=False, accent_key="cali_green")

    sc = (1.24, 0.94)
    # Bandeja inferior escalonada (verde azucarero y blanco con textura densa de público/asientos)
    add_stepped_tribune(
        P, "PalmaLower", 25.0, 35.5, 1.4, 10.6, 0, 2 * math.pi,
        arc_steps=52, num_rows=10, scale=sc,
        seat_mat=P["seats_cali"], seat_alt_mat=P["cali_white"],
        fascia_mat=P["cali_white"], aisle_count=18, with_vomitories=True,
    )
    # Cinturón LED perimetral verde Deportivo Cali entre bandejas
    add_ring_segment("PalmaMidLED", 35.0, 35.8, 1.0, 1.0, 10.8, 0, 2 * math.pi, 52, P["neon_green"], scale=(sc[0], sc[1], 1.0))

    # Bandeja superior monumental escalonada
    add_stepped_tribune(
        P, "PalmaUpper", 34.5, 46.2, 11.8, 22.8, 0, 2 * math.pi,
        arc_steps=52, num_rows=10, scale=sc,
        seat_mat=P["seats_cali"], seat_alt_mat=P["cali_green_d"],
        fascia_mat=P["cali_green"], aisle_count=18, with_vomitories=True,
    )

    # Exoesqueleto estructural blanco exterior (icónicas costillas de Palmaseca) + aro neón verde
    add_exterior_buttresses(P, "PalmaRibs", 46.8, 23.4, count=36, scale=sc, mat=P["cali_white"])
    add_ring_segment("PalmaGlow", 47.0, 47.7, 1.3, 1.3, 21.4, 0, 2 * math.pi, 52, P["neon_green"], scale=(sc[0], sc[1], 1.0))

    # Icónico edificio central de Palcos y Suites del Deportivo Cali (costado Occidental -Y)
    add_box("SuitesCore", (36, 11.5, 30.5), (0, -46.8, 15.25), P["cali_white"])
    add_box("SuitesCrown", (38.5, 13.5, 2.4), (0, -46.8, 31.2), P["cali_green"])
    add_box("SuitesNeon", (34.0, 0.4, 0.8), (0, -53.6, 31.2), P["neon_green"])
    # Pilastras y balcones de los 5 niveles de suites mirando a la cancha y al exterior
    for sx in range(-15, 16, 5):
        add_box(f"SuiteColF_{sx}", (0.85, 1.0, 30.5), (sx, -40.8, 15.25), P["concrete_lt"])
        add_box(f"SuiteColB_{sx}", (0.85, 1.0, 30.5), (sx, -52.8, 15.25), P["concrete_lt"])
    for fz in (11.5, 15.8, 20.1, 24.4, 28.0):
        add_box(f"SuiteGlassF_{fz}", (32.5, 0.5, 2.1), (0, -41.0, fz), P["glow_window"])
        add_box(f"SuiteGlassB_{fz}", (32.5, 0.5, 2.1), (0, -52.6, fz), P["glow_amber"])
        add_box(f"SuiteLedge_{fz}", (35.5, 1.4, 0.35), (0, -40.5, fz - 1.25), P["cali_white"])

    # Cubiertas modernas con cerchas en Oriental (+Y) y alas de Occidental (-Y)
    add_roof_with_trusses(
        P, "PalmaRoofOri", 31.5, 48.2, 26.2, 24.4,
        math.pi * 0.20, math.pi * 0.80, arc_steps=26, rib_count=12,
        scale=sc, roof_mat=P["cali_white"], truss_mat=P["steel_lt"],
    )
    add_roof_with_trusses(
        P, "PalmaRoofOccL", 31.5, 48.2, 26.2, 24.4,
        -math.pi * 0.82, -math.pi * 0.62, arc_steps=10, rib_count=5,
        scale=sc, roof_mat=P["cali_white"], truss_mat=P["steel_lt"],
    )
    add_roof_with_trusses(
        P, "PalmaRoofOccR", 31.5, 48.2, 26.2, 24.4,
        -math.pi * 0.38, -math.pi * 0.18, arc_steps=10, rib_count=5,
        scale=sc, roof_mat=P["cali_white"], truss_mat=P["steel_lt"],
    )

    # Marcador electrónico gigante en cabecera Norte (-X)
    add_scoreboard(P, (-56.5, 0, 18.5), rot_z=math.pi * 0.5, screen_key="sb_palmaseca", accent_key="cali_green")

    # 4 Torres de iluminación modernas en celosía metálica
    for cx, cy, rz in ((50, 35, -2.48), (-50, 35, -0.66), (-50, -35, 0.66), (50, -35, 2.48)):
        add_lattice_floodlight_tower(P, (cx, cy, 0.2), rot_z=rz, height=35.0)

    # Cordillera de los Farallones de Cali al fondo (+Y)
    peaks = [(-82, 90, 38, 34), (-44, 96, 48, 40), (0, 100, 54, 46), (46, 95, 46, 38), (84, 88, 36, 32)]
    for idx, (px, py, rad, ph) in enumerate(peaks):
        add_cyl(f"Farallon_{idx}", rad, 2.8, ph, 7, (px, py, ph * 0.45), P["mountain"], rot=(0, 0, idx * 0.7))

    # Vía de acceso con palmas, postes de sodio y autos llegando a la décima estrella
    for sy in (-60, -72, -84, -96):
        add_streetlamp(P, (-9.5, sy, 0), rot_z=0, height=6.2)
        add_streetlamp(P, (9.5, sy, 0), rot_z=math.pi, height=6.2)
        add_palm_tree(P, (-14.5, sy, 0), height=9.0, seed=2021 + abs(sy))
        add_palm_tree(P, (14.5, sy, 0), height=9.2, seed=2080 + abs(sy))
    add_vintage_car(P, (-3.2, -66, 0.2), rot_z=math.pi * 0.5, body_key="car_green")
    add_vintage_car(P, (-3.2, -78, 0.2), rot_z=math.pi * 0.5, body_key="car_black")
    add_vintage_car(P, (3.2, -72, 0.2), rot_z=-math.pi * 0.5, body_key="car_cream")
    export_glb("palmaseca.glb")


# ---------------------------------------------------------------------------
# ESCENAS URBANAS NOIR (Cayzedo, Torre de Cali, Fiscalía, Cárcel)
# ---------------------------------------------------------------------------
def build_cayzedo():
    clear_scene()
    P = build_palette()
    add_cyl("BaseRoad", 56, 56, 0.4, 48, (0, 0, -0.2), P["asphalt"])
    add_box("PlazaDeck", (42, 42, 0.45), (0, 0, 0.22), P["cobble"])
    for sx in (-1, 1):
        for sy in (-1, 1):
            add_box("Garden", (13.5, 13.5, 0.22), (sx * 10.5, sy * 10.5, 0.48), P["grass_a"])
            add_box("GardenRim", (14.1, 14.1, 0.14), (sx * 10.5, sy * 10.5, 0.46), P["concrete_lt"])
    add_cyl("MonBase1", 5.2, 4.8, 0.5, 8, (0, 0, 0.65), P["concrete_lt"])
    add_cyl("MonBase2", 3.2, 2.7, 1.2, 8, (0, 0, 1.45), P["concrete"])
    add_box("MonPedestal", (1.9, 1.9, 3.6), (0, 0, 3.8), P["concrete_lt"])
    add_cyl("MonStatueBody", 0.55, 0.42, 2.3, 10, (0, 0, 6.7), P["brass"])
    add_cyl("MonStatueHead", 0.30, 0.26, 0.55, 10, (0, 0, 8.1), P["brass"])
    for i in range(12):
        ang = (i / 12) * 2 * math.pi + 0.15
        add_palm_tree(P, (math.cos(ang) * 16.5, math.sin(ang) * 16.5, 0.45), height=9.2 + (i % 3) * 1.1, seed=100 + i)
    for sx in (-18, 0, 18):
        for sy in (-18, 18):
            add_streetlamp(P, (sx, sy, 0.4), rot_z=math.pi * 0.5 if sy < 0 else -math.pi * 0.5, height=5.2)
    for sy in (-18, 18):
        add_power_wire(P, (-18, sy, 5.7), (0, sy, 5.7), sag=0.65)
        add_power_wire(P, (0, sy, 5.7), (18, sy, 5.7), sag=0.65)
    add_box("CathedralMain", (16, 26, 13), (32, 0, 6.5), P["stucco"], bevel=0.16)
    add_box("CathedralPediment", (2.5, 16, 4.2), (24.5, 0, 14.5), P["concrete_lt"], bevel=0.12)
    for sy in (-8.5, 8.5):
        add_box("BellTower", (5.5, 5.5, 22), (26.5, sy, 11), P["stucco"], bevel=0.12)
        add_cyl("BellDome", 2.4, 0.4, 3.6, 12, (26.5, sy, 23.6), P["brass"])
        add_box("BellArch", (0.6, 2.2, 3.4), (23.7, sy, 17.5), P["glow_window"])
    for side in (-1, 1):
        add_noir_building(P, (0, side * 32, 0), (34, 12, 11.5),
                          rot_z=0 if side > 0 else math.pi,
                          mat_key="stucco_warm", lit_ratio=0.55, neon_key="neon_gold" if side < 0 else None, seed=20 + side)
        for x in range(-12, 15, 4):
            add_box("ColArcade", (0.8, 0.8, 4.2), (x, side * 25.5, 2.1), P["concrete_lt"], bevel=0.06)
    add_noir_building(P, (-32, -8, 0), (12, 18, 12), rot_z=-math.pi * 0.5, mat_key="stucco", lit_ratio=0.45, seed=31)
    add_noir_building(P, (-32, 11, 0), (12, 15, 14), rot_z=-math.pi * 0.5, mat_key="concrete", lit_ratio=0.45, neon_key="neon_green", seed=32)
    add_vintage_car(P, (-14, -22.5, 0), rot_z=0.04, body_key="car_black")
    add_vintage_car(P, (8, -22.8, 0), rot_z=-0.03, body_key="car_cream")
    add_vintage_car(P, (-22.5, 6, 0), rot_z=math.pi * 0.5, body_key="car_green")
    export_glb("cayzedo.glb")


def build_torre():
    clear_scene()
    P = build_palette()
    add_cyl("CityBase", 85, 85, 0.5, 64, (0, 0, -0.25), P["asphalt"])
    add_box("RiverCali", (140, 14, 0.35), (0, -24, -0.05), P["water"])
    add_box("RiverBankN", (140, 2.5, 0.85), (0, -16.5, 0.35), P["concrete_dk"], bevel=0.08)
    add_box("RiverBankS", (140, 2.5, 0.85), (0, -31.5, 0.35), P["concrete_dk"], bevel=0.08)
    add_box("BridgeDeck", (16, 19, 0.9), (0, -24, 0.65), P["asphalt"])
    add_box("BridgeRailL", (0.6, 19, 1.3), (-7.8, -24, 1.4), P["concrete_lt"], bevel=0.08)
    add_box("BridgeRailR", (0.6, 19, 1.3), (7.8, -24, 1.4), P["concrete_lt"], bevel=0.08)
    add_box("TorrePodium", (30, 22, 6.5), (0, 6, 3.25), P["concrete"], bevel=0.16)
    add_box("TorreLobby", (22, 1.0, 4.2), (0, -5.2, 2.5), P["glow_window"])
    add_box("TorreCanopy", (18, 5.5, 0.6), (0, -7.2, 4.8), P["steel"], bevel=0.06)
    tw, td, th = 22.0, 13.5, 56.0
    add_box("TorreCore", (tw - 0.8, td - 0.8, th), (0, 6, 6.5 + th * 0.5), P["glass_dark"])
    for i in range(9):
        rx = -tw * 0.48 + i * (tw * 0.96 / 8)
        add_box(f"RibF_{i}", (0.75, 1.1, th + 1.0), (rx, 6 - td * 0.5, 6.5 + th * 0.5), P["concrete_lt"], bevel=0.06)
        add_box(f"RibB_{i}", (0.75, 1.1, th + 1.0), (rx, 6 + td * 0.5, 6.5 + th * 0.5), P["concrete_lt"], bevel=0.06)
    for fz in range(10, 62, 5):
        add_box(f"Slab_{fz}", (tw + 0.4, td + 0.4, 0.55), (0, 6, fz), P["concrete"], bevel=0.05)
    rng = random.Random(1985)
    for fz in range(11, 61, 2):
        for col in range(8):
            if rng.random() < 0.42 or fz >= 57:
                wx = -tw * 0.42 + (col + 0.5) * (tw * 0.84 / 8)
                wmat = P["glow_amber"] if fz >= 57 else (P["glow_window"] if rng.random() < 0.8 else P["glow_cool"])
                add_box("TorreWin", (1.6, 0.25, 1.15), (wx, 6 - td * 0.5 - 0.15, fz), wmat)
                if rng.random() < 0.5:
                    add_box("TorreWinB", (1.6, 0.25, 1.15), (wx, 6 + td * 0.5 + 0.15, fz), wmat)
    add_box("TorreCrown", (tw + 0.6, td + 0.6, 3.2), (0, 6, 63.5), P["concrete_dk"], bevel=0.14)
    add_sign_plane("TorreNeonSign", 15.5, 3.6, (0, 6 - td * 0.5 - 0.5, 63.8), P["sign_torre"])
    add_sign_plane("TorreLobbySign", 12.0, 2.8, (0, -7.2, 6.2), P["sign_torre"])
    add_cyl("TorreMast", 0.35, 0.08, 15.0, 8, (0, 6, 72.5), P["steel"])
    add_cyl("TorreBeacon", 0.48, 0.48, 0.6, 10, (0, 6, 80.2), P["neon_red"])
    add_noir_building(P, (-29, 10, 0), (16, 16, 28), mat_key="concrete_dk", lit_ratio=0.48, neon_key="neon_gold", seed=851)
    add_sign_plane("HotelNeon", 11.5, 2.8, (-29, 1.5, 11.5), P["sign_hotel"])
    add_noir_building(P, (30, 8, 0), (17, 15, 24), mat_key="stucco_warm", lit_ratio=0.45, neon_key="neon_red", seed=852)
    add_sign_plane("ClubNeon", 11.5, 2.8, (30, 0.1, 10.5), P["sign_club"])
    add_noir_building(P, (-32, -11, 0), (14, 11, 16), mat_key="concrete", lit_ratio=0.50, neon_key="neon_green", seed=853)
    add_noir_building(P, (32, -10, 0), (15, 12, 18), mat_key="concrete_dk", lit_ratio=0.45, neon_key="neon_gold", seed=854)
    add_city_ring(P, inner_r=46, outer_r=76, count=18, min_h=10, max_h=30, seed=855, neon_chance=0.45)
    add_vintage_car(P, (-7.5, -10.5, 0), rot_z=0.18, body_key="car_black")
    add_vintage_car(P, (0.0, -11.2, 0), rot_z=-0.06, body_key="car_black")
    add_vintage_car(P, (8.2, -10.4, 0), rot_z=-0.22, body_key="car_burgundy")
    add_vintage_car(P, (-2.8, -24.0, 0.72), rot_z=math.pi * 0.5, body_key="car_black")
    add_vintage_car(P, (3.2, -26.5, 0.72), rot_z=-math.pi * 0.5, body_key="car_cream")
    poles_x = (-28, -14, 14, 28)
    for sx in poles_x:
        add_streetlamp(P, (sx, -15.2, 0), rot_z=-math.pi * 0.5, height=6.0)
        add_streetlamp(P, (sx, -32.8, 0), rot_z=math.pi * 0.5, height=6.0)
        add_palm_tree(P, (sx + 4, -14.8, 0), height=9.0, seed=860 + sx)
    # Cables eléctricos colgantes a lo largo del bulevar del Río Cali
    for i in range(len(poles_x) - 1):
        for py in (-15.2, -32.8):
            add_power_wire(P, (poles_x[i], py, 6.2), (poles_x[i + 1], py, 6.2), sag=0.82)
            add_power_wire(P, (poles_x[i], py, 5.7), (poles_x[i + 1], py, 5.7), sag=0.95)
    export_glb("torre.glb")


def build_fiscalia():
    clear_scene()
    P = build_palette()
    add_cyl("CourtGround", 78, 78, 0.5, 64, (0, 0, -0.25), P["asphalt"])
    add_box("CourtPlaza", (54, 42, 0.35), (0, -2, 0.15), P["sidewalk"])
    for i in range(6):
        add_box(f"Step_{i}", (32 - i * 0.5, 10 - i * 1.1, 0.45), (0, 4 + i * 0.55, 0.35 + i * 0.42), P["concrete_lt"], bevel=0.05)
    add_box("CourtMain", (36, 18, 22), (0, 17, 13.5), P["concrete"], bevel=0.14)
    add_box("CourtWingL", (16, 14, 16), (-25, 16, 8.2), P["concrete_dk"], bevel=0.12)
    add_box("CourtWingR", (16, 14, 16), (25, 16, 8.2), P["concrete_dk"], bevel=0.12)
    add_box("CourtEntablature", (38, 6.5, 3.2), (0, 9.2, 23.2), P["concrete_lt"], bevel=0.12)
    add_box("CourtRoofBand", (39, 19, 1.4), (0, 17, 25.0), P["concrete_dk"], bevel=0.08)
    for i in range(8):
        cx = -14 + i * 4.0
        add_cyl(f"Column_{i}", 0.82, 0.72, 18.5, 14, (cx, 7.6, 12.2), P["concrete_lt"])
        add_box(f"ColCap_{i}", (2.0, 2.0, 0.8), (cx, 7.6, 21.6), P["concrete_lt"], bevel=0.06)
    for fz in (7.0, 12.5, 18.0):
        for cx in range(-12, 15, 4):
            wmat = P["glow_cool"] if (fz == 12.5 and cx in (-4, 0, 4)) else P["glow_window"]
            add_box("CourtWin", (2.1, 0.3, 3.2), (cx, 8.0, fz), wmat)
        for wing_x in (-28, -22, 22, 28):
            add_box("WingWin", (2.4, 0.3, 2.6), (wing_x, 8.9, fz - 1.0), P["glow_window"])
    add_vintage_car(P, (-12, -9.5, 0.25), rot_z=0.55, police=True)
    add_vintage_car(P, (12.5, -9.0, 0.25), rot_z=2.55, police=True)
    add_vintage_car(P, (-4.5, -15.5, 0.25), rot_z=1.15, police=True)
    add_vintage_car(P, (6.5, -16.0, 0.25), rot_z=2.05, police=True)
    add_vintage_car(P, (-22, -16.5, 0.25), rot_z=0.25, body_key="car_black")
    court_poles = (-24, -12, 12, 24)
    for sx in court_poles:
        add_streetlamp(P, (sx, -22, 0), rot_z=math.pi * 0.5, height=6.0)
    for i in range(len(court_poles) - 1):
        add_power_wire(P, (court_poles[i], -22, 6.2), (court_poles[i + 1], -22, 6.2), sag=0.75)
    add_city_ring(P, inner_r=48, outer_r=72, count=16, min_h=9, max_h=22, seed=950, neon_chance=0.20)
    export_glb("fiscalia.glb")


def build_carcel():
    clear_scene()
    P = build_palette()
    add_cyl("PrisonBase", 76, 76, 0.5, 48, (0, 0, -0.25), P["asphalt"])
    add_box("PrisonYard", (48, 48, 0.25), (0, 0, 0.12), P["concrete_dk"])
    wall_h = 8.5
    add_box("WallN", (50, 1.6, wall_h), (0, 25, wall_h * 0.5), P["concrete"])
    add_box("WallE", (1.6, 50, wall_h), (25, 0, wall_h * 0.5), P["concrete"])
    add_box("WallW", (1.6, 50, wall_h), (-25, 0, wall_h * 0.5), P["concrete"])
    add_box("WallSL", (19, 1.6, wall_h), (-15.5, -25, wall_h * 0.5), P["concrete"])
    add_box("WallSR", (19, 1.6, wall_h), (15.5, -25, wall_h * 0.5), P["concrete"])
    add_box("GateFrame", (12, 1.8, 1.5), (0, -25, wall_h - 0.5), P["steel"])
    for gx in range(-5, 6):
        add_cyl(f"Bar_{gx}", 0.12, 0.12, wall_h - 1.2, 6, (gx * 1.05, -25, (wall_h - 1.2) * 0.5), P["steel"])
    for i in range(-22, 24, 4):
        add_cyl("WireN", 0.55, 0.55, 1.6, 8, (i, 25, wall_h + 0.5), P["steel"], rot=(0, math.pi * 0.5, 0))
        add_cyl("WireW", 0.55, 0.55, 1.6, 8, (-25, i, wall_h + 0.5), P["steel"], rot=(math.pi * 0.5, 0, 0))
        add_cyl("WireE", 0.55, 0.55, 1.6, 8, (25, i, wall_h + 0.5), P["steel"], rot=(math.pi * 0.5, 0, 0))
    add_box("CellBlockN", (36, 10, 14), (0, 12, 7), P["concrete_dk"])
    add_box("CellBlockW", (9, 24, 12), (-14, -1, 6), P["concrete_dk"])
    add_box("CellBlockE", (9, 24, 12), (14, -1, 6), P["concrete_dk"])
    for fz in (4.0, 8.2, 11.8):
        for cx in range(-14, 16, 4):
            wmat = P["glow_amber"] if (cx + int(fz)) % 3 == 0 else P["glass_dark"]
            add_box("CellWin", (1.6, 0.3, 1.1), (cx, 6.9, fz), wmat)
            for bx in (-0.45, 0.0, 0.45):
                add_box("CellBar", (0.08, 0.35, 1.15), (cx + bx, 6.85, fz), P["steel"])
    add_cyl("WatchBase", 2.6, 2.0, 16.5, 8, (-22, -22, 8.25), P["concrete"])
    add_cyl("WatchCab", 3.2, 3.2, 3.4, 8, (-22, -22, 18.0), P["steel"])
    add_cyl("WatchGlass", 2.9, 2.9, 1.6, 8, (-22, -22, 18.1), P["glow_window"])
    add_cyl("WatchRoof", 3.8, 0.6, 1.8, 8, (-22, -22, 20.5), P["concrete_dk"])
    add_box("Searchlight", (1.2, 1.2, 1.0), (-19.4, -19.4, 18.6), P["glow_flood"], rot=(0, 0.3, 0.78))
    add_cyl("WatchBase2", 2.4, 1.9, 15.0, 8, (22, 22, 7.5), P["concrete"])
    add_cyl("WatchCab2", 3.0, 3.0, 3.2, 8, (22, 22, 16.5), P["steel"])
    add_cyl("WatchRoof2", 3.5, 0.5, 1.6, 8, (22, 22, 18.8), P["concrete_dk"])
    add_vintage_car(P, (-7, -33, 0), rot_z=0.35, police=True)
    add_vintage_car(P, (8, -34, 0), rot_z=2.75, police=True)
    for sx in (-16, 16):
        add_streetlamp(P, (sx, -29, 0), rot_z=math.pi * 0.5, height=6.0)
    export_glb("carcel.glb")


def main():
    import sys
    only_stadiums = "--stadiums" in sys.argv
    preview_pair = "--preview-pair" in sys.argv
    stadium_builders = [
        ("Estadio Pascual Guerrero · Football Life Detail", build_pascual),
        ("La Bombonera · Football Life Detail", build_bombonera),
        ("Estádio Palestra Itália · Football Life Detail", build_saopaulo),
        ("Estadio Deportivo Cali · Palmaseca · Football Life Detail", build_palmaseca),
    ]
    urban_builders = [
        ("Plaza de Cayzedo (1912)", build_cayzedo),
        ("Torre de Cali · Cartel (1985)", build_torre),
        ("Palacio de Justicia · Lista Clinton (1995)", build_fiscalia),
        ("Cárcel de Villahermosa (Prisión)", build_carcel),
    ]
    if preview_pair:
        targets = [
            ("Torre de Cali · Cartel (1985) [Normal Maps]", build_torre),
            ("Estadio Deportivo Cali · Palmaseca [Normal Maps]", build_palmaseca),
        ]
    elif only_stadiums:
        targets = stadium_builders
    else:
        targets = stadium_builders + urban_builders
    for label, fn in targets:
        print(f"=== Construyendo en Blender: {label} ===")
        fn()
    if not preview_pair:
        build_palmaseca()
        blend_path = os.path.join(SCRIPT_DIR, "estadio_palmaseca_mafia3.blend")
        bpy.ops.wm.save_as_mainfile(filepath=blend_path)
        print(f"[Blender] Archivo fuente guardado: {blend_path}")


if __name__ == "__main__":
    main()
