"""
Generador 3D en Blender 4.0 — Verde y Plomo (Estética Mafia III Noir)
Crea 8 escenas arquitectónicas .glb en ../models/ y guarda ../blender/escenas_mafia3.blend.

Uso:
  blender --background --python blender/build_scenes.py
"""
import math
import os
import random
import bpy
import bmesh
from mathutils import Vector, Euler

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


def make_mat(name, color=(0.5, 0.5, 0.5), roughness=0.7, metallic=0.0,
             emission=None, emission_strength=0.0, alpha=1.0):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    bsdf = nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (color[0], color[1], color[2], 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        mat.blend_method = 'BLEND'
    if emission is not None and emission_strength > 0.0:
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (emission[0], emission[1], emission[2], 1.0)
        elif "Emission" in bsdf.inputs:
            bsdf.inputs["Emission"].default_value = (emission[0], emission[1], emission[2], 1.0)
        if "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def build_palette():
    """Paleta Mafia III (New Bordeaux 1968 / Cali 1985 Neo-Noir):
    asfalto mojado, concreto envejecido, ámbar vapor de sodio, verde azucarero vintage, rojo plomo."""
    return {
        "asphalt":      make_mat("M3_Asphalt",      (0.045, 0.045, 0.048), roughness=0.22, metallic=0.08),
        "sidewalk":     make_mat("M3_Sidewalk",     (0.16, 0.145, 0.125),  roughness=0.82),
        "cobble":       make_mat("M3_Cobble",       (0.14, 0.12, 0.095),   roughness=0.58),
        "concrete":     make_mat("M3_Concrete",     (0.26, 0.24, 0.21),    roughness=0.85),
        "concrete_dk":  make_mat("M3_ConcreteDk",   (0.14, 0.135, 0.125),  roughness=0.88),
        "concrete_lt":  make_mat("M3_ConcreteLt",   (0.42, 0.38, 0.32),    roughness=0.78),
        "stucco":       make_mat("M3_Stucco",       (0.48, 0.40, 0.29),    roughness=0.82),
        "stucco_warm":  make_mat("M3_StuccoWarm",   (0.42, 0.29, 0.19),    roughness=0.84),
        "terracotta":   make_mat("M3_Terracotta",   (0.32, 0.12, 0.07),    roughness=0.78),
        "steel":        make_mat("M3_Steel",        (0.12, 0.12, 0.13),    roughness=0.42, metallic=0.82),
        "chrome":       make_mat("M3_Chrome",       (0.75, 0.74, 0.72),    roughness=0.14, metallic=0.95),
        "brass":        make_mat("M3_Brass",        (0.55, 0.40, 0.14),    roughness=0.35, metallic=0.85),
        "glass_dark":   make_mat("M3_GlassDark",    (0.03, 0.04, 0.05),    roughness=0.12, metallic=0.65),
        "water":        make_mat("M3_Water",        (0.025, 0.04, 0.045),  roughness=0.08, metallic=0.35),
        "grass_a":      make_mat("M3_GrassA",       (0.06, 0.24, 0.09),    roughness=0.90),
        "grass_b":      make_mat("M3_GrassB",       (0.085, 0.30, 0.11),   roughness=0.90),
        "cane_field":   make_mat("M3_CaneField",    (0.06, 0.11, 0.045),   roughness=0.94),
        "mountain":     make_mat("M3_Mountain",     (0.055, 0.06, 0.065),  roughness=0.95),
        "track":        make_mat("M3_Track",        (0.34, 0.11, 0.075),   roughness=0.86),
        "white_line":   make_mat("M3_WhiteLine",    (0.82, 0.80, 0.74),    roughness=0.70),
        "cali_green":   make_mat("M3_CaliGreen",    (0.05, 0.34, 0.14),    roughness=0.58),
        "cali_white":   make_mat("M3_CaliWhite",    (0.76, 0.74, 0.68),    roughness=0.65),
        "boca_blue":    make_mat("M3_BocaBlue",     (0.05, 0.11, 0.28),    roughness=0.65),
        "boca_gold":    make_mat("M3_BocaGold",     (0.68, 0.48, 0.07),    roughness=0.55),
        "palmeiras":    make_mat("M3_Palmeiras",    (0.04, 0.28, 0.12),    roughness=0.62),
        "trunk":        make_mat("M3_Trunk",        (0.18, 0.13, 0.085),   roughness=0.92),
        "palm_leaf":    make_mat("M3_PalmLeaf",     (0.055, 0.17, 0.06),   roughness=0.80),
        "tire":         make_mat("M3_Tire",         (0.025, 0.025, 0.028), roughness=0.85),
        "car_black":    make_mat("M3_CarBlack",     (0.03, 0.03, 0.035),   roughness=0.18, metallic=0.55),
        "car_burgundy": make_mat("M3_CarBurgundy",  (0.24, 0.035, 0.04),   roughness=0.20, metallic=0.45),
        "car_cream":    make_mat("M3_CarCream",     (0.55, 0.48, 0.36),    roughness=0.25, metallic=0.35),
        "car_green":    make_mat("M3_CarGreen",     (0.04, 0.18, 0.09),    roughness=0.20, metallic=0.45),
        "car_police":   make_mat("M3_CarPolice",    (0.06, 0.10, 0.14),    roughness=0.22, metallic=0.40),
        # Materiales emisivos (Mafia III vapor de sodio, neón, faros, reflectores)
        "glow_amber":   make_mat("M3_GlowAmber",    (1.0, 0.66, 0.22), roughness=0.2, emission=(1.0, 0.62, 0.18), emission_strength=3.2),
        "glow_window":  make_mat("M3_GlowWindow",   (0.98, 0.74, 0.38), roughness=0.2, emission=(0.98, 0.70, 0.30), emission_strength=2.1),
        "glow_cool":    make_mat("M3_GlowCool",     (0.75, 0.88, 1.0), roughness=0.2, emission=(0.72, 0.86, 1.0), emission_strength=2.2),
        "glow_flood":   make_mat("M3_GlowFlood",    (1.0, 0.94, 0.80), roughness=0.1, emission=(1.0, 0.93, 0.78), emission_strength=4.5),
        "neon_red":     make_mat("M3_NeonRed",      (1.0, 0.14, 0.10), roughness=0.15, emission=(1.0, 0.12, 0.08), emission_strength=4.0),
        "neon_green":   make_mat("M3_NeonGreen",    (0.12, 0.95, 0.42), roughness=0.15, emission=(0.12, 0.92, 0.40), emission_strength=3.6),
        "neon_gold":    make_mat("M3_NeonGold",     (1.0, 0.74, 0.16), roughness=0.15, emission=(1.0, 0.70, 0.12), emission_strength=3.8),
        "police_blue":  make_mat("M3_PoliceBlue",   (0.10, 0.42, 1.0), roughness=0.1, emission=(0.10, 0.42, 1.0), emission_strength=4.5),
        "headlight":    make_mat("M3_Headlight",    (1.0, 0.92, 0.68), roughness=0.1, emission=(1.0, 0.90, 0.62), emission_strength=3.8),
        "taillight":    make_mat("M3_Taillight",    (0.95, 0.08, 0.05), roughness=0.1, emission=(0.95, 0.06, 0.04), emission_strength=3.5),
    }


def link_mesh(name, bm, mat, loc=(0, 0, 0), rot=(0, 0, 0)):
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


def add_box(name, size, loc, mat, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    return link_mesh(name, bm, mat, loc=loc, rot=rot)


def add_cyl(name, r1, r2, depth, segs, loc, mat, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segs,
                          radius1=r1, radius2=r2, depth=depth)
    return link_mesh(name, bm, mat, loc=loc, rot=rot)


def add_ring_segment(name, r_inner, r_outer, h_inner, h_outer, base_z,
                     a0, a1, steps, mat, loc=(0, 0, 0)):
    """Crea una tribuna curva escalonada o anillo arquitectónico limpio con bmesh."""
    bm = bmesh.new()
    rings = []
    for i in range(steps + 1):
        t = i / steps
        ang = a0 + (a1 - a0) * t
        ca, sa = math.cos(ang), math.sin(ang)
        v0 = bm.verts.new((ca * r_inner, sa * r_inner, base_z))
        v1 = bm.verts.new((ca * r_outer, sa * r_outer, base_z))
        v2 = bm.verts.new((ca * r_outer, sa * r_outer, base_z + h_outer))
        v3 = bm.verts.new((ca * r_inner, sa * r_inner, base_z + h_inner))
        rings.append((v0, v1, v2, v3))

    for i in range(steps):
        a = rings[i]
        b = rings[i + 1]
        bm.faces.new((a[0], b[0], b[1], a[1]))  # bottom
        bm.faces.new((a[1], b[1], b[2], a[2]))  # outer wall
        bm.faces.new((a[2], b[2], b[3], a[3]))  # sloped seating top
        bm.faces.new((a[3], b[3], b[0], a[0]))  # inner wall

    if abs((a1 - a0) - 2 * math.pi) > 1e-3:
        s0 = rings[0]
        s1 = rings[-1]
        bm.faces.new((s0[0], s0[1], s0[2], s0[3]))
        bm.faces.new((s1[3], s1[2], s1[1], s1[0]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return link_mesh(name, bm, mat, loc=loc)


# ---------------------------------------------------------------------------
# Sub-ensamblajes reutilizables (Estética Mafia III)
# ---------------------------------------------------------------------------
def add_vintage_car(P, loc, rot_z=0.0, body_key="car_black", police=False):
    """Sedán / Muscle car clásico estilo Mafia III (1968-1985)."""
    parent = bpy.data.objects.new("VintageCar", None)
    bpy.context.collection.objects.link(parent)
    parent.location = loc
    parent.rotation_euler = (0, 0, rot_z)

    def part(obj):
        obj.parent = parent
        return obj

    body_mat = P["car_police"] if police else P[body_key]
    # Chasis inferior
    part(add_box("CarBody", (4.5, 1.85, 0.68), (0, 0, 0.56), body_mat))
    # Capó y baúl ligeramente más bajos/estilizados
    part(add_box("CarCabin", (2.1, 1.62, 0.58), (-0.15, 0, 1.16), P["glass_dark"]))
    part(add_box("CarRoof", (1.95, 1.66, 0.12), (-0.15, 0, 1.44), P["cali_white"] if police else body_mat))
    # Parachoques cromados
    part(add_box("BumperF", (0.20, 1.92, 0.22), (2.28, 0, 0.42), P["chrome"]))
    part(add_box("BumperR", (0.20, 1.92, 0.22), (-2.28, 0, 0.42), P["chrome"]))
    # Faros delanteros y traseros
    for sy in (-0.64, 0.64):
        part(add_box("Headlight", (0.12, 0.34, 0.18), (2.25, sy, 0.66), P["headlight"]))
        part(add_box("Taillight", (0.12, 0.38, 0.16), (-2.25, sy, 0.66), P["taillight"]))
    # Ruedas
    for sx in (-1.38, 1.38):
        for sy in (-0.90, 0.90):
            part(add_cyl("Tire", 0.34, 0.34, 0.24, 12, (sx, sy, 0.34), P["tire"], rot=(math.pi / 2, 0, 0)))
            part(add_cyl("Rim", 0.18, 0.18, 0.26, 10, (sx, sy, 0.34), P["chrome"], rot=(math.pi / 2, 0, 0)))
    # Sirena policía
    if police:
        part(add_box("LightbarBase", (0.26, 1.15, 0.08), (-0.15, 0, 1.54), P["steel"]))
        part(add_box("SirenRed", (0.24, 0.44, 0.16), (-0.15, -0.32, 1.64), P["neon_red"]))
        part(add_box("SirenBlue", (0.24, 0.44, 0.16), (-0.15, 0.32, 1.64), P["police_blue"]))
    return parent


def add_streetlamp(P, loc, rot_z=0.0, height=5.8):
    """Poste vintage de vapor de sodio (icónica luz ámbar Mafia III)."""
    parent = bpy.data.objects.new("StreetLamp", None)
    bpy.context.collection.objects.link(parent)
    parent.location = loc
    parent.rotation_euler = (0, 0, rot_z)

    def part(obj):
        obj.parent = parent
        return obj

    part(add_cyl("PoleBase", 0.22, 0.14, 0.8, 8, (0, 0, 0.4), P["steel"]))
    part(add_cyl("PoleShaft", 0.09, 0.06, height, 8, (0, 0, height * 0.5 + 0.4), P["steel"]))
    part(add_box("PoleArm", (1.35, 0.09, 0.09), (0.65, 0, height + 0.35), P["steel"]))
    part(add_box("LampHood", (0.52, 0.28, 0.12), (1.28, 0, height + 0.28), P["steel"]))
    part(add_box("LampBulb", (0.42, 0.22, 0.10), (1.28, 0, height + 0.18), P["glow_amber"]))
    return parent


def add_palm_tree(P, loc, height=8.2, seed=1):
    """Palma tropical caleña / New Bordeaux con tronco inclinado y 8 pencas arqueadas."""
    rng = random.Random(seed)
    parent = bpy.data.objects.new("PalmTree", None)
    bpy.context.collection.objects.link(parent)
    parent.location = loc

    lean_x = rng.uniform(-0.14, 0.14)
    lean_y = rng.uniform(-0.14, 0.14)
    segs = 5
    seg_h = height / segs
    top_x, top_y = 0.0, 0.0
    for i in range(segs):
        t0 = i / segs
        t1 = (i + 1) / segs
        cx = lean_x * height * (t0 + t1) * 0.5
        cy = lean_y * height * (t0 + t1) * 0.5
        r1 = 0.30 * (1.0 - 0.55 * t0)
        r2 = 0.30 * (1.0 - 0.55 * t1)
        o = add_cyl("PalmSeg", r1, r2, seg_h * 1.08, 7,
                    (cx, cy, (i + 0.5) * seg_h), P["trunk"],
                    rot=(-lean_y * 0.65, lean_x * 0.65, 0))
        o.parent = parent
        top_x = lean_x * height * t1
        top_y = lean_y * height * t1

    # Copa de hojas arqueadas
    num_fronds = 8
    for i in range(num_fronds):
        ang = (i / num_fronds) * 2 * math.pi + rng.uniform(-0.15, 0.15)
        flen = rng.uniform(2.6, 3.5)
        bm = bmesh.new()
        v0 = bm.verts.new((0, -0.14, 0))
        v1 = bm.verts.new((0, 0.14, 0))
        v2 = bm.verts.new((flen * 0.52, 0.42, 0.55))
        v3 = bm.verts.new((flen * 0.52, -0.42, 0.55))
        v4 = bm.verts.new((flen, 0.0, -0.55))
        bm.faces.new((v0, v1, v2, v3))
        bm.faces.new((v3, v2, v4))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        leaf = link_mesh("PalmFrond", bm, P["palm_leaf"],
                         loc=(top_x, top_y, height),
                         rot=(0, rng.uniform(-0.1, 0.18), ang))
        leaf.parent = parent
    return parent


def add_floodlight_tower(P, loc, rot_z=0.0, height=28.0):
    """Torre de iluminación de estadio con cabezal de reflectores emisivos."""
    parent = bpy.data.objects.new("FloodTower", None)
    bpy.context.collection.objects.link(parent)
    parent.location = loc
    parent.rotation_euler = (0, 0, rot_z)

    def part(obj):
        obj.parent = parent
        return obj

    # Base de concreto + mástil metálico
    part(add_box("TowerFoot", (2.4, 2.4, 2.2), (0, 0, 1.1), P["concrete_dk"]))
    part(add_cyl("TowerMast", 0.85, 0.38, height, 6, (0, 0, height * 0.5 + 1.5), P["steel"]))
    # Travesaños visuales
    for z in (height * 0.35, height * 0.65, height * 0.90):
        part(add_box("TowerRing", (1.6, 1.6, 0.35), (0, 0, z), P["steel"]))
    # Parrilla inclinada hacia el campo (+X)
    head_z = height + 2.4
    part(add_box("LampFrame", (0.7, 7.6, 4.2), (0.6, 0, head_z), P["steel"], rot=(0, 0.42, 0)))
    # Paneles luminosos
    for row in (-1.2, 0.0, 1.2):
        for col in (-2.6, -1.3, 0.0, 1.3, 2.6):
            part(add_box("FloodLamp", (0.3, 0.95, 0.72),
                         (1.0 + row * 0.38, col, head_z + row * 0.92),
                         P["glow_flood"], rot=(0, 0.42, 0)))
    return parent


def add_pitch(P, center=(0, 0, 0.08), length=50.0, width=32.0, with_track=False):
    """Cancha de fútbol profesional con franjas segadas, líneas blancas y arcos 3D."""
    cx, cy, cz = center
    if with_track:
        # Pista atlética ovalada de arcilla roja
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=48, radius1=1.0, radius2=1.0, depth=0.12)
        bmesh.ops.scale(bm, vec=(length * 0.66, width * 0.72, 1.0), verts=bm.verts)
        link_mesh("AthleticsTrack", bm, P["track"], loc=(cx, cy, cz - 0.04))

    # Franjas de césped alternadas
    stripes = 10
    sw = length / stripes
    for i in range(stripes):
        sx = cx - length * 0.5 + sw * (i + 0.5)
        mat = P["grass_a"] if i % 2 == 0 else P["grass_b"]
        add_box(f"Grass_{i}", (sw, width, 0.10), (sx, cy, cz), mat)

    # Líneas blancas
    lz = cz + 0.07
    t = 0.28
    add_box("LineN", (length - 1.2, t, 0.03), (cx, cy + width * 0.5 - 0.7, lz), P["white_line"])
    add_box("LineS", (length - 1.2, t, 0.03), (cx, cy - width * 0.5 + 0.7, lz), P["white_line"])
    add_box("LineE", (t, width - 1.2, 0.03), (cx + length * 0.5 - 0.7, cy, lz), P["white_line"])
    add_box("LineW", (t, width - 1.2, 0.03), (cx - length * 0.5 + 0.7, cy, lz), P["white_line"])
    add_box("LineMid", (t, width - 1.2, 0.03), (cx, cy, lz), P["white_line"])

    # Áreas y arcos 3D
    for side in (-1, 1):
        gx = cx + side * (length * 0.5 - 0.7)
        ax = gx - side * 7.2
        add_box("AreaFront", (t, 14.5, 0.03), (ax, cy, lz), P["white_line"])
        add_box("AreaTop", (7.2, t, 0.03), (gx - side * 3.6, cy + 7.25, lz), P["white_line"])
        add_box("AreaBot", (7.2, t, 0.03), (gx - side * 3.6, cy - 7.25, lz), P["white_line"])
        # Postes y travesaño del arco
        add_cyl("PostL", 0.09, 0.09, 2.4, 8, (gx, cy - 3.1, lz + 1.2), P["cali_white"])
        add_cyl("PostR", 0.09, 0.09, 2.4, 8, (gx, cy + 3.1, lz + 1.2), P["cali_white"])
        add_cyl("Crossbar", 0.09, 0.09, 6.3, 8, (gx, cy, lz + 2.4), P["cali_white"], rot=(math.pi / 2, 0, 0))
        # Red trasera sutil
        add_box("GoalNet", (1.6, 6.1, 2.25), (gx + side * 0.8, cy, lz + 1.15), P["glass_dark"])


def add_noir_building(P, loc, size, rot_z=0.0, mat_key="concrete_dk",
                      lit_ratio=0.35, neon_key=None, seed=0):
    """Edificio urbano noir con ventanas iluminadas estilo Mafia III y neón opcional."""
    rng = random.Random(seed)
    w, d, h = size
    parent = bpy.data.objects.new("NoirBldg", None)
    bpy.context.collection.objects.link(parent)
    parent.location = loc
    parent.rotation_euler = (0, 0, rot_z)

    def part(obj):
        obj.parent = parent
        return obj

    part(add_box("BldgBody", (w, d, h), (0, 0, h * 0.5), P[mat_key]))
    # Cornisa superior
    part(add_box("BldgCornice", (w + 0.5, d + 0.5, 0.55), (0, 0, h + 0.2), P["concrete"]))
    # Cuarto mecánico en azotea
    if h > 10:
        part(add_box("RoofBox", (w * 0.35, d * 0.35, 1.8), (w * 0.1, -d * 0.1, h + 1.1), P["steel"]))

    # Ventanas iluminadas cálidas
    floors = max(2, int(h // 3.4))
    cols = max(2, int(w // 2.8))
    for f in range(1, floors):
        wz = f * (h / floors)
        for c in range(cols):
            if rng.random() > lit_ratio:
                continue
            wx = -w * 0.40 + (c + 0.5) * (w * 0.80 / cols)
            wmat = P["glow_window"] if rng.random() < 0.82 else P["glow_cool"]
            part(add_box("WinF", (1.2, 0.14, 1.4), (wx, -d * 0.5 - 0.05, wz), wmat))
            if rng.random() < 0.5:
                part(add_box("WinB", (1.2, 0.14, 1.4), (wx, d * 0.5 + 0.05, wz), wmat))

    # Letrero de neón en fachada o techo
    if neon_key is not None:
        nw = min(w * 0.65, 7.5)
        part(add_box("NeonBacking", (nw + 0.6, 0.25, 1.8), (0, -d * 0.5 - 0.22, min(h - 1.2, 5.2)), P["steel"]))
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
            P,
            (math.cos(ang) * r, math.sin(ang) * r, 0),
            (w, d, h),
            rot_z=ang + math.pi * 0.5,
            mat_key=rng.choice(mats),
            lit_ratio=0.38,
            neon_key=nk,
            seed=seed + i * 17,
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
# ESCENA 1: Plaza de Cayzedo · Cali (1912)
# ---------------------------------------------------------------------------
def build_cayzedo():
    clear_scene()
    P = build_palette()
    # Base asfalto mojado + plaza adoquinada elevada
    add_cyl("BaseRoad", 56, 56, 0.4, 48, (0, 0, -0.2), P["asphalt"])
    add_box("PlazaDeck", (42, 42, 0.45), (0, 0, 0.22), P["cobble"])
    # Jardines en 4 cuadrantes (dejan cruz peatonal)
    for sx in (-1, 1):
        for sy in (-1, 1):
            add_box("Garden", (13.5, 13.5, 0.22), (sx * 10.5, sy * 10.5, 0.48), P["grass_a"])
            add_box("GardenRim", (14.1, 14.1, 0.14), (sx * 10.5, sy * 10.5, 0.46), P["concrete_lt"])
    # Monumento central a Joaquín de Cayzedo y Cuero
    add_cyl("MonBase1", 5.2, 4.8, 0.5, 8, (0, 0, 0.65), P["concrete_lt"])
    add_cyl("MonBase2", 3.2, 2.7, 1.2, 8, (0, 0, 1.45), P["concrete"])
    add_box("MonPedestal", (1.9, 1.9, 3.6), (0, 0, 3.8), P["concrete_lt"])
    add_cyl("MonStatueBody", 0.55, 0.42, 2.3, 10, (0, 0, 6.7), P["brass"])
    add_cyl("MonStatueHead", 0.30, 0.26, 0.55, 10, (0, 0, 8.1), P["brass"])
    # 12 Palmas reales caleñas rodeando la plaza
    for i in range(12):
        ang = (i / 12) * 2 * math.pi + 0.15
        add_palm_tree(P, (math.cos(ang) * 16.5, math.sin(ang) * 16.5, 0.45),
                      height=9.2 + (i % 3) * 1.1, seed=100 + i)
    # Faroles de hierro forjado
    for sx in (-18, 0, 18):
        for sy in (-18, 18):
            add_streetlamp(P, (sx, sy, 0.4), rot_z=math.pi * 0.5 if sy < 0 else -math.pi * 0.5, height=5.2)
    # Catedral Metropolitana de San Pedro (lado Este, neoclásica con dos torres)
    add_box("CathedralMain", (16, 26, 13), (32, 0, 6.5), P["stucco"])
    add_box("CathedralPediment", (2.5, 16, 4.2), (24.5, 0, 14.5), P["concrete_lt"])
    for sy in (-8.5, 8.5):
        add_box("BellTower", (5.5, 5.5, 22), (26.5, sy, 11), P["stucco"])
        add_cyl("BellDome", 2.4, 0.4, 3.6, 12, (26.5, sy, 23.6), P["brass"])
        add_box("BellArch", (0.6, 2.2, 3.4), (23.7, sy, 17.5), P["glow_window"])
    # Edificio Otero / arquitectura republicana al Norte y Sur
    for side in (-1, 1):
        add_noir_building(P, (0, side * 32, 0), (34, 12, 11.5),
                          rot_z=0 if side > 0 else math.pi,
                          mat_key="stucco_warm", lit_ratio=0.55, neon_key="neon_gold" if side < 0 else None, seed=20 + side)
        # Arcos portales en planta baja
        for x in range(-12, 15, 4):
            add_box("ColArcade", (0.8, 0.8, 4.2), (x, side * 25.5, 2.1), P["concrete_lt"])
    # Edificios coloniales al Oeste
    add_noir_building(P, (-32, -8, 0), (12, 18, 12), rot_z=-math.pi * 0.5, mat_key="stucco", lit_ratio=0.45, seed=31)
    add_noir_building(P, (-32, 11, 0), (12, 15, 14), rot_z=-math.pi * 0.5, mat_key="concrete", lit_ratio=0.45, neon_key="neon_green", seed=32)
    # Autos clásicos en el perímetro mojado
    add_vintage_car(P, (-14, -22.5, 0), rot_z=0.04, body_key="car_black")
    add_vintage_car(P, (8, -22.8, 0), rot_z=-0.03, body_key="car_cream")
    add_vintage_car(P, (-22.5, 6, 0), rot_z=math.pi * 0.5, body_key="car_green")
    export_glb("cayzedo.glb")


# ---------------------------------------------------------------------------
# ESCENA 2: Estadio Olímpico Pascual Guerrero · Cali (1965 / 1986)
# ---------------------------------------------------------------------------
def build_pascual():
    clear_scene()
    P = build_palette()
    add_cyl("BaseGround", 92, 92, 0.5, 64, (0, 0, -0.25), P["asphalt"])
    add_cyl("StadiumPlaza", 56, 56, 0.35, 48, (0, 0, 0.12), P["sidewalk"])

    # Cancha + pista atlética
    add_pitch(P, center=(0, 0, 0.22), length=46, width=28, with_track=True)

    # Tribunas ovaladas completas (anillo inferior + anillo superior)
    bowl_lower = add_ring_segment("PascualLower", 28, 39, 1.4, 9.5, 0.2, 0, 2 * math.pi, 48, P["concrete"])
    bowl_lower.scale = (1.22, 0.92, 1.0)
    bowl_upper = add_ring_segment("PascualUpper", 36, 46, 8.8, 17.5, 0.2, 0, 2 * math.pi, 48, P["concrete_dk"])
    bowl_upper.scale = (1.22, 0.92, 1.0)

    # Franja verde del Deportivo Cali en las gradas + escudo luminoso
    band = add_ring_segment("CaliBand", 35.4, 36.2, 8.6, 10.2, 0.2, 0, 2 * math.pi, 48, P["cali_green"])
    band.scale = (1.22, 0.92, 1.0)

    # Icónica cubierta curva de la Tribuna Occidental (lado Sur/Oeste en nuestra cámara)
    roof = add_ring_segment("OccidentalRoof", 30, 47.5, 20.5, 19.0, 0.2,
                            -math.pi * 0.78, -math.pi * 0.22, 24, P["cali_white"])
    roof.scale = (1.22, 0.92, 1.0)
    # Cabina de transmisión sobre Occidental
    add_box("PressBox", (18, 4.5, 3.2), (0, -37.5, 19.2), P["concrete_lt"])
    add_box("PressGlass", (16.5, 0.4, 1.6), (0, -35.2, 19.4), P["glow_window"])

    # 4 Torres de iluminación icónicas en las esquinas
    corners = [
        (46, 32, -2.45),
        (-46, 32, -0.68),
        (-46, -32, 0.68),
        (46, -32, 2.45),
    ]
    for cx, cy, rz in corners:
        add_floodlight_tower(P, (cx, cy, 0.2), rot_z=rz, height=30.0)

    # Avenida San Fernando: palmas, postes ámbar, autos clásicos 70s/80s y barrio
    for i in range(12):
        ang = (i / 12) * 2 * math.pi
        add_streetlamp(P, (math.cos(ang) * 58, math.sin(ang) * 46, 0), rot_z=ang + math.pi, height=6.0)
    for i in range(10):
        ang = (i / 10) * 2 * math.pi + 0.2
        add_palm_tree(P, (math.cos(ang) * 63, math.sin(ang) * 50, 0), height=8.5, seed=200 + i)

    add_vintage_car(P, (-14, -52, 0), rot_z=0.1, body_key="car_green")
    add_vintage_car(P, (-4, -53, 0), rot_z=-0.05, body_key="car_black")
    add_vintage_car(P, (9, -52.5, 0), rot_z=0.06, body_key="car_burgundy")
    add_vintage_car(P, (22, -51, 0), rot_z=0.22, body_key="car_cream")

    add_city_ring(P, inner_r=68, outer_r=86, count=20, min_h=6, max_h=16, seed=210, neon_chance=0.30)
    export_glb("pascual.glb")


# ---------------------------------------------------------------------------
# ESCENA 3: La Bombonera · Buenos Aires (1978)
# ---------------------------------------------------------------------------
def build_bombonera():
    clear_scene()
    P = build_palette()
    add_cyl("BaseGround", 88, 88, 0.5, 64, (0, 0, -0.25), P["asphalt"])
    add_pitch(P, center=(0, 0, 0.15), length=48, width=30, with_track=False)

    # Herradura ultra-empinada de 3 bandejas (Norte, Oeste, Sur)
    a0, a1 = math.pi * 0.30, math.pi * 1.70
    t1 = add_ring_segment("BocaTier1", 21, 29, 1.5, 9.0, 0.1, a0, a1, 36, P["boca_blue"])
    t1.scale = (1.28, 0.96, 1.0)
    t2 = add_ring_segment("BocaTier2", 26.5, 34.5, 9.2, 17.5, 0.1, a0, a1, 36, P["boca_gold"])
    t2.scale = (1.28, 0.96, 1.0)
    t3 = add_ring_segment("BocaTier3", 31.5, 39.5, 17.8, 26.8, 0.1, a0, a1, 36, P["boca_blue"])
    t3.scale = (1.28, 0.96, 1.0)
    # Fachada exterior concreta de la herradura
    ext = add_ring_segment("BocaWall", 38.8, 40.5, 26.8, 27.2, 0.1, a0, a1, 36, P["concrete_dk"])
    ext.scale = (1.28, 0.96, 1.0)

    # La icónica pared plana vertical de los Palcos (lado Este)
    add_box("PalcosWall", (7.5, 52, 28.5), (27.5, 0, 14.25), P["concrete"])
    add_box("PalcosStripe", (7.9, 52.4, 4.2), (27.5, 0, 14.5), P["boca_gold"])
    add_box("PalcosBlueTop", (7.9, 52.4, 3.6), (27.5, 0, 26.2), P["boca_blue"])
    # Ventanas iluminadas de los palcos VIP mirando al campo
    for floor_z in (7.5, 12.0, 18.5, 22.8):
        for wy in range(-20, 22, 4):
            add_box("PalcoWin", (0.5, 2.8, 1.8), (23.6, wy, floor_z), P["glow_window"])

    # Torres de luz sobre los palcos y la herradura
    for wy in (-22, 0, 22):
        add_box("RoofLightPost", (0.8, 0.8, 7.5), (26.5, wy, 31.5), P["steel"])
        add_box("RoofLightHead", (1.2, 5.2, 2.4), (25.8, wy, 35.2), P["glow_flood"], rot=(0, 0.35, 0))
    add_floodlight_tower(P, (-46, 26, 0), rot_z=-0.55, height=34.0)
    add_floodlight_tower(P, (-46, -26, 0), rot_z=0.55, height=34.0)

    # Barrio de La Boca: conventillos nocturnos, faroles ámbar y autos 70s
    for i in range(10):
        ang = (i / 10) * 2 * math.pi
        add_streetlamp(P, (math.cos(ang) * 52, math.sin(ang) * 44, 0), rot_z=ang + math.pi, height=5.5)
    add_vintage_car(P, (37, -14, 0), rot_z=math.pi * 0.5, body_key="car_black")
    add_vintage_car(P, (37, 8, 0), rot_z=math.pi * 0.5, body_key="car_cream")
    add_city_ring(P, inner_r=58, outer_r=80, count=24, min_h=5, max_h=14, seed=310, neon_chance=0.35)
    export_glb("bombonera.glb")


# ---------------------------------------------------------------------------
# ESCENA 4: Torre de Cali & Centro del Cartel (1985) — Puro Mafia III!
# ---------------------------------------------------------------------------
def build_torre():
    clear_scene()
    P = build_palette()
    # Base de avenida mojada + canal del Río Cali cruzando el frente
    add_cyl("CityBase", 85, 85, 0.5, 64, (0, 0, -0.25), P["asphalt"])
    add_box("RiverCali", (140, 14, 0.35), (0, -24, -0.05), P["water"])
    add_box("RiverBankN", (140, 2.5, 0.85), (0, -16.5, 0.35), P["concrete_dk"])
    add_box("RiverBankS", (140, 2.5, 0.85), (0, -31.5, 0.35), P["concrete_dk"])
    # Puente vehicular sobre el Río Cali
    add_box("BridgeDeck", (16, 19, 0.9), (0, -24, 0.65), P["asphalt"])
    add_box("BridgeRailL", (0.6, 19, 1.3), (-7.8, -24, 1.4), P["concrete_lt"])
    add_box("BridgeRailR", (0.6, 19, 1.3), (7.8, -24, 1.4), P["concrete_lt"])

    # Podio brutalista de la Torre de Cali
    add_box("TorrePodium", (30, 22, 6.5), (0, 6, 3.25), P["concrete"])
    add_box("TorreLobby", (22, 1.0, 4.2), (0, -5.2, 2.5), P["glow_window"])
    add_box("TorreCanopy", (18, 5.5, 0.6), (0, -7.2, 4.8), P["steel"])

    # Cuerpo principal de la Torre de Cali (44 pisos estilizados, 56m en escala diorama)
    tw, td, th = 22.0, 13.5, 56.0
    add_box("TorreCore", (tw - 0.8, td - 0.8, th), (0, 6, 6.5 + th * 0.5), P["glass_dark"])
    # Costillas verticales de concreto icónicas de la Torre de Cali
    for i in range(9):
        rx = -tw * 0.48 + i * (tw * 0.96 / 8)
        add_box(f"RibF_{i}", (0.75, 1.1, th + 1.0), (rx, 6 - td * 0.5, 6.5 + th * 0.5), P["concrete_lt"])
        add_box(f"RibB_{i}", (0.75, 1.1, th + 1.0), (rx, 6 + td * 0.5, 6.5 + th * 0.5), P["concrete_lt"])
    # Losas horizontales cada pocos pisos
    for fz in range(10, 62, 5):
        add_box(f"Slab_{fz}", (tw + 0.4, td + 0.4, 0.55), (0, 6, fz), P["concrete"])
    # Ventanas iluminadas de oficina/penthouse (ámbar cálido nocturno)
    rng = random.Random(1985)
    for fz in range(11, 61, 2):
        for col in range(8):
            if rng.random() < 0.42 or fz >= 57:  # Penthouse siempre iluminado!
                wx = -tw * 0.42 + (col + 0.5) * (tw * 0.84 / 8)
                wmat = P["glow_amber"] if fz >= 57 else (P["glow_window"] if rng.random() < 0.8 else P["glow_cool"])
                add_box("TorreWin", (1.6, 0.25, 1.15), (wx, 6 - td * 0.5 - 0.15, fz), wmat)
                if rng.random() < 0.5:
                    add_box("TorreWinB", (1.6, 0.25, 1.15), (wx, 6 + td * 0.5 + 0.15, fz), wmat)
    # Remate superior, helipuerto y antena con baliza roja
    add_box("TorreCrown", (tw + 0.6, td + 0.6, 3.2), (0, 6, 63.5), P["concrete_dk"])
    add_box("TorreNeonSign", (14, 0.4, 1.2), (0, 6 - td * 0.5 - 0.4, 63.8), P["neon_red"])
    add_cyl("TorreMast", 0.35, 0.08, 15.0, 8, (0, 6, 72.5), P["steel"])
    add_cyl("TorreBeacon", 0.48, 0.48, 0.6, 10, (0, 6, 80.2), P["neon_red"])

    # Edificios vecinos con neón rojo/ámbar/verde (atmósfera New Bordeaux / Cali 1985)
    add_noir_building(P, (-29, 10, 0), (16, 16, 28), mat_key="concrete_dk", lit_ratio=0.48, neon_key="neon_gold", seed=851)
    add_noir_building(P, (30, 8, 0), (17, 15, 24), mat_key="stucco_warm", lit_ratio=0.45, neon_key="neon_red", seed=852)
    add_noir_building(P, (-32, -11, 0), (14, 11, 16), mat_key="concrete", lit_ratio=0.50, neon_key="neon_green", seed=853)
    add_noir_building(P, (32, -10, 0), (15, 12, 18), mat_key="concrete_dk", lit_ratio=0.45, neon_key="neon_gold", seed=854)
    add_city_ring(P, inner_r=46, outer_r=76, count=18, min_h=10, max_h=30, seed=855, neon_chance=0.45)

    # Flota de autos del cartel estacionados frente a la Torre + cruzando el puente
    add_vintage_car(P, (-7.5, -10.5, 0), rot_z=0.18, body_key="car_black")
    add_vintage_car(P, (0.0, -11.2, 0), rot_z=-0.06, body_key="car_black")
    add_vintage_car(P, (8.2, -10.4, 0), rot_z=-0.22, body_key="car_burgundy")
    add_vintage_car(P, (-2.8, -24.0, 0.72), rot_z=math.pi * 0.5, body_key="car_black")
    add_vintage_car(P, (3.2, -26.5, 0.72), rot_z=-math.pi * 0.5, body_key="car_cream")

    # Postes de vapor de sodio y palmas a lo largo del bulevar del río
    for sx in (-28, -14, 14, 28):
        add_streetlamp(P, (sx, -15.2, 0), rot_z=-math.pi * 0.5, height=6.0)
        add_streetlamp(P, (sx, -32.8, 0), rot_z=math.pi * 0.5, height=6.0)
        add_palm_tree(P, (sx + 4, -14.8, 0), height=9.0, seed=860 + sx)
    export_glb("torre.glb")


# ---------------------------------------------------------------------------
# ESCENA 5: Palacio de Justicia · La Lista Clinton (1995)
# ---------------------------------------------------------------------------
def build_fiscalia():
    clear_scene()
    P = build_palette()
    add_cyl("CourtGround", 78, 78, 0.5, 64, (0, 0, -0.25), P["asphalt"])
    add_box("CourtPlaza", (54, 42, 0.35), (0, -2, 0.15), P["sidewalk"])

    # Escalinata monumental
    for i in range(6):
        add_box(f"Step_{i}", (32 - i * 0.5, 10 - i * 1.1, 0.45), (0, 4 + i * 0.55, 0.35 + i * 0.42), P["concrete_lt"])

    # Palacio de Justicia: pórtico monumental con columnas estriadas y alas simétricas
    add_box("CourtMain", (36, 18, 22), (0, 17, 13.5), P["concrete"])
    add_box("CourtWingL", (16, 14, 16), (-25, 16, 8.2), P["concrete_dk"])
    add_box("CourtWingR", (16, 14, 16), (25, 16, 8.2), P["concrete_dk"])
    add_box("CourtEntablature", (38, 6.5, 3.2), (0, 9.2, 23.2), P["concrete_lt"])
    add_box("CourtRoofBand", (39, 19, 1.4), (0, 17, 25.0), P["concrete_dk"])

    # 8 Columnas monumentales en la fachada
    for i in range(8):
        cx = -14 + i * 4.0
        add_cyl(f"Column_{i}", 0.82, 0.72, 18.5, 12, (cx, 7.6, 12.2), P["concrete_lt"])
        add_box(f"ColCap_{i}", (2.0, 2.0, 0.8), (cx, 7.6, 21.6), P["concrete_lt"])

    # Ventanales iluminados (operativo nocturno de la Fiscalía / DEA)
    for fz in (7.0, 12.5, 18.0):
        for cx in range(-12, 15, 4):
            wmat = P["glow_cool"] if (fz == 12.5 and cx in (-4, 0, 4)) else P["glow_window"]
            add_box("CourtWin", (2.1, 0.3, 3.2), (cx, 8.0, fz), wmat)
        for wing_x in (-28, -22, 22, 28):
            add_box("WingWin", (2.4, 0.3, 2.6), (wing_x, 8.9, fz - 1.0), P["glow_window"])

    # Patrullas de policía rodeando la entrada con sirenas rojo/azul
    add_vintage_car(P, (-12, -9.5, 0.25), rot_z=0.55, police=True)
    add_vintage_car(P, (12.5, -9.0, 0.25), rot_z=2.55, police=True)
    add_vintage_car(P, (-4.5, -15.5, 0.25), rot_z=1.15, police=True)
    add_vintage_car(P, (6.5, -16.0, 0.25), rot_z=2.05, police=True)
    add_vintage_car(P, (-22, -16.5, 0.25), rot_z=0.25, body_key="car_black")

    # Faroles y perímetro urbano
    for sx in (-24, -12, 12, 24):
        add_streetlamp(P, (sx, -22, 0), rot_z=math.pi * 0.5, height=6.0)
    add_city_ring(P, inner_r=48, outer_r=72, count=16, min_h=9, max_h=22, seed=950, neon_chance=0.20)
    export_glb("fiscalia.glb")


# ---------------------------------------------------------------------------
# ESCENA 6: Estádio Palestra Itália · São Paulo (1999)
# ---------------------------------------------------------------------------
def build_saopaulo():
    clear_scene()
    P = build_palette()
    add_cyl("SPBase", 92, 92, 0.5, 64, (0, 0, -0.25), P["asphalt"])
    add_pitch(P, center=(0, 0, 0.18), length=48, width=30, with_track=False)

    # Estadio clásico empinado verde y blanco
    t1 = add_ring_segment("SPTier1", 25, 35, 1.5, 10.5, 0.1, 0, 2 * math.pi, 44, P["palmeiras"])
    t1.scale = (1.22, 0.92, 1.0)
    t2 = add_ring_segment("SPTier2", 33, 42, 10.2, 19.2, 0.1, 0, 2 * math.pi, 44, P["concrete"])
    t2.scale = (1.22, 0.92, 1.0)
    # Techo de tribuna principal
    roof = add_ring_segment("SPRoof", 28, 43.5, 22.0, 20.8, 0.1,
                            -math.pi * 0.72, -math.pi * 0.28, 18, P["cali_white"])
    roof.scale = (1.22, 0.92, 1.0)
    # Franja luminosa verde
    add_ring_segment("SPNeonRing", 41.8, 42.4, 18.4, 19.4, 0.1, 0, 2 * math.pi, 44, P["neon_green"]).scale = (1.22, 0.92, 1.0)

    # 4 Torres esbeltas paulistas
    for cx, cy, rz in ((44, 30, -2.5), (-44, 30, -0.65), (-44, -30, 0.65), (44, -30, 2.5)):
        add_floodlight_tower(P, (cx, cy, 0.1), rot_z=rz, height=33.0)

    # Denso skyline vertical de São Paulo abrazando el estadio (Barra Funda)
    add_city_ring(P, inner_r=56, outer_r=84, count=28, min_h=18, max_h=44, seed=1999, neon_chance=0.35)
    add_vintage_car(P, (-10, -47, 0), rot_z=0.05, body_key="car_green")
    add_vintage_car(P, (8, -47, 0), rot_z=-0.08, body_key="car_black")
    export_glb("saopaulo.glb")


# ---------------------------------------------------------------------------
# ESCENA 7: Estadio Deportivo Cali · Palmaseca + Farallones (2008 / 2021)
# ---------------------------------------------------------------------------
def build_palmaseca():
    clear_scene()
    P = build_palette()
    # Llanura cañera del Valle del Cauca + vía de acceso asfaltada
    add_cyl("ValleyPlain", 125, 125, 0.6, 64, (0, 0, -0.3), P["cane_field"])
    add_cyl("StadiumLot", 64, 64, 0.35, 56, (0, 0, 0.08), P["asphalt"])
    add_box("AccessRoad", (14, 70, 0.38), (0, -82, 0.09), P["asphalt"])

    # Cancha profesional de Palmaseca
    add_pitch(P, center=(0, 0, 0.25), length=50, width=32, with_track=False)

    # Colosal estadio propio de dos bandejas en verde azucarero y blanco
    l1 = add_ring_segment("PalmaLower", 25, 36, 1.6, 10.5, 0.2, 0, 2 * math.pi, 52, P["cali_green"])
    l1.scale = (1.24, 0.94, 1.0)
    l2 = add_ring_segment("PalmaUpper", 34, 46, 10.5, 22.0, 0.2, 0, 2 * math.pi, 52, P["concrete_lt"])
    l2.scale = (1.24, 0.94, 1.0)
    # Fachada exterior monumental blanca con costillas verdes
    shell = add_ring_segment("PalmaShell", 45.2, 47.0, 21.5, 22.5, 0.2, 0, 2 * math.pi, 52, P["cali_white"])
    shell.scale = (1.24, 0.94, 1.0)
    glow_ring = add_ring_segment("PalmaGlow", 46.8, 47.4, 19.2, 20.6, 0.2, 0, 2 * math.pi, 52, P["neon_green"])
    glow_ring.scale = (1.24, 0.94, 1.0)

    # Icónica torre central de Palcos / Suites del Deportivo Cali (Occidental)
    add_box("SuitesTower", (34, 11, 29.5), (0, -45.5, 14.8), P["cali_white"])
    add_box("SuitesTop", (36, 13, 2.2), (0, -45.5, 30.2), P["cali_green"])
    for fz in (12, 16.5, 21, 25.5):
        add_box("SuiteGlassF", (30, 0.5, 2.2), (0, -39.9, fz), P["glow_window"])
        add_box("SuiteGlassB", (30, 0.5, 2.2), (0, -51.1, fz), P["glow_amber"])

    # Cubierta moderna en los dos costados largos
    for a0, a1 in ((-math.pi * 0.78, -math.pi * 0.22), (math.pi * 0.22, math.pi * 0.78)):
        rf = add_ring_segment("PalmaRoof", 31, 48.5, 24.5, 23.2, 0.2, a0, a1, 24, P["cali_white"])
        rf.scale = (1.24, 0.94, 1.0)

    # 4 Torres de iluminación modernas
    for cx, cy, rz in ((48, 34, -2.48), (-48, 34, -0.66), (-48, -34, 0.66), (48, -34, 2.48)):
        add_floodlight_tower(P, (cx, cy, 0.2), rot_z=rz, height=34.0)

    # Cordillera de los Farallones de Cali al fondo (silueta montañosa dramática)
    peaks = [(-78, 86, 36, 32), (-42, 92, 46, 38), (0, 96, 52, 44), (44, 91, 44, 36), (80, 84, 34, 30)]
    for idx, (px, py, rad, ph) in enumerate(peaks):
        add_cyl(f"Farallon_{idx}", rad, 2.5, ph, 7, (px, py, ph * 0.45), P["mountain"], rot=(0, 0, idx * 0.7))

    # Vía iluminada con faroles ámbar, palmas y caravana de autos hacia la décima estrella
    for sy in (-58, -70, -82, -94):
        add_streetlamp(P, (-9.5, sy, 0), rot_z=0, height=6.2)
        add_streetlamp(P, (9.5, sy, 0), rot_z=math.pi, height=6.2)
        add_palm_tree(P, (-14.5, sy, 0), height=9.0, seed=2021 + abs(sy))
        add_palm_tree(P, (14.5, sy, 0), height=9.2, seed=2080 + abs(sy))
    add_vintage_car(P, (-3.2, -64, 0.2), rot_z=math.pi * 0.5, body_key="car_green")
    add_vintage_car(P, (-3.2, -76, 0.2), rot_z=math.pi * 0.5, body_key="car_black")
    add_vintage_car(P, (3.2, -70, 0.2), rot_z=-math.pi * 0.5, body_key="car_cream")
    export_glb("palmaseca.glb")


# ---------------------------------------------------------------------------
# ESCENA 8: Cárcel de Villahermosa · Cali (Final Prisión)
# ---------------------------------------------------------------------------
def build_carcel():
    clear_scene()
    P = build_palette()
    add_cyl("PrisonBase", 76, 76, 0.5, 48, (0, 0, -0.25), P["asphalt"])
    add_box("PrisonYard", (48, 48, 0.25), (0, 0, 0.12), P["concrete_dk"])

    # Murallas perimetrales de concreto con alambre de púas
    wall_h = 8.5
    add_box("WallN", (50, 1.6, wall_h), (0, 25, wall_h * 0.5), P["concrete"])
    add_box("WallE", (1.6, 50, wall_h), (25, 0, wall_h * 0.5), P["concrete"])
    add_box("WallW", (1.6, 50, wall_h), (-25, 0, wall_h * 0.5), P["concrete"])
    add_box("WallSL", (19, 1.6, wall_h), (-15.5, -25, wall_h * 0.5), P["concrete"])
    add_box("WallSR", (19, 1.6, wall_h), (15.5, -25, wall_h * 0.5), P["concrete"])
    # Portón metálico de barrotes
    add_box("GateFrame", (12, 1.8, 1.5), (0, -25, wall_h - 0.5), P["steel"])
    for gx in range(-5, 6):
        add_cyl(f"Bar_{gx}", 0.12, 0.12, wall_h - 1.2, 6, (gx * 1.05, -25, (wall_h - 1.2) * 0.5), P["steel"])
    # Alambre de púas (bobinas metálicas sobre el muro)
    for i in range(-22, 24, 4):
        add_cyl("WireN", 0.55, 0.55, 1.6, 8, (i, 25, wall_h + 0.5), P["steel"], rot=(0, math.pi * 0.5, 0))
        add_cyl("WireW", 0.55, 0.55, 1.6, 8, (-25, i, wall_h + 0.5), P["steel"], rot=(math.pi * 0.5, 0, 0))
        add_cyl("WireE", 0.55, 0.55, 1.6, 8, (25, i, wall_h + 0.5), P["steel"], rot=(math.pi * 0.5, 0, 0))

    # Pabellones de celdas en forma de U con ventanas enrejadas
    add_box("CellBlockN", (36, 10, 14), (0, 12, 7), P["concrete_dk"])
    add_box("CellBlockW", (9, 24, 12), (-14, -1, 6), P["concrete_dk"])
    add_box("CellBlockE", (9, 24, 12), (14, -1, 6), P["concrete_dk"])
    for fz in (4.0, 8.2, 11.8):
        for cx in range(-14, 16, 4):
            wmat = P["glow_amber"] if (cx + int(fz)) % 3 == 0 else P["glass_dark"]
            add_box("CellWin", (1.6, 0.3, 1.1), (cx, 6.9, fz), wmat)
            # Rejas verticales
            for bx in (-0.45, 0.0, 0.45):
                add_box("CellBar", (0.08, 0.35, 1.15), (cx + bx, 6.85, fz), P["steel"])

    # Torre de vigilancia central con reflector potente
    add_cyl("WatchBase", 2.6, 2.0, 16.5, 8, (-22, -22, 8.25), P["concrete"])
    add_cyl("WatchCab", 3.2, 3.2, 3.4, 8, (-22, -22, 18.0), P["steel"])
    add_cyl("WatchGlass", 2.9, 2.9, 1.6, 8, (-22, -22, 18.1), P["glow_window"])
    add_cyl("WatchRoof", 3.8, 0.6, 1.8, 8, (-22, -22, 20.5), P["concrete_dk"])
    add_box("Searchlight", (1.2, 1.2, 1.0), (-19.4, -19.4, 18.6), P["glow_flood"], rot=(0, 0.3, 0.78))

    # Segunda torre diagonal
    add_cyl("WatchBase2", 2.4, 1.9, 15.0, 8, (22, 22, 7.5), P["concrete"])
    add_cyl("WatchCab2", 3.0, 3.0, 3.2, 8, (22, 22, 16.5), P["steel"])
    add_cyl("WatchRoof2", 3.5, 0.5, 1.6, 8, (22, 22, 18.8), P["concrete_dk"])

    # Patrullas afuera del portón + faroles fríos/ámbar
    add_vintage_car(P, (-7, -33, 0), rot_z=0.35, police=True)
    add_vintage_car(P, (8, -34, 0), rot_z=2.75, police=True)
    for sx in (-16, 16):
        add_streetlamp(P, (sx, -29, 0), rot_z=math.pi * 0.5, height=6.0)
    export_glb("carcel.glb")


def main():
    builders = [
        ("Plaza de Cayzedo (1912)", build_cayzedo),
        ("Estadio Pascual Guerrero (1965/1986)", build_pascual),
        ("La Bombonera (1978)", build_bombonera),
        ("Torre de Cali · Cartel (1985)", build_torre),
        ("Palacio de Justicia · Lista Clinton (1995)", build_fiscalia),
        ("Estádio Palestra Itália (1999)", build_saopaulo),
        ("Estadio Deportivo Cali · Palmaseca (2008/2021)", build_palmaseca),
        ("Cárcel de Villahermosa (Prisión)", build_carcel),
    ]
    for label, fn in builders:
        print(f"=== Construyendo en Blender: {label} ===")
        fn()
    # Guardar la escena emblemática Torre de Cali también como .blend editable en Blender
    build_torre()
    blend_path = os.path.join(SCRIPT_DIR, "torre_de_cali_mafia3.blend")
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)
    print(f"[Blender] Archivo fuente guardado: {blend_path}")


if __name__ == "__main__":
    main()
