"""
Generador de texturas PBR tileables 1024x1024 (albedo, normal, roughness)
para la cancha azteca (Tlachtli) y guerreros NPCs — máxima nitidez web.
"""
import os
import numpy as np
from PIL import Image

OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "textures", "azteca")
os.makedirs(OUT_DIR, exist_ok=True)
SIZE = 1024  # 1K PBR con 5 octavas: nitidez real en Three.js / Blender sin exceder GitHub Pages


def tileable_fbm(seed, base_freq=8, octaves=4, size=SIZE):
    rng = np.random.default_rng(seed)
    acc = np.zeros((size, size), dtype=np.float32)
    amp = 1.0
    total = 0.0
    for o in range(octaves):
        f = base_freq * (2 ** o)
        grid = rng.random((f, f), dtype=np.float32)
        # Upsample con interpolación bilineal periódica
        y = np.linspace(0, f, size, endpoint=False)
        x = np.linspace(0, f, size, endpoint=False)
        y0 = np.floor(y).astype(int) % f
        x0 = np.floor(x).astype(int) % f
        y1 = (y0 + 1) % f
        x1 = (x0 + 1) % f
        fy = (y - np.floor(y)).astype(np.float32)[:, None]
        fx = (x - np.floor(x)).astype(np.float32)[None, :]
        # Smoothstep
        sy = fy * fy * (3 - 2 * fy)
        sx = fx * fx * (3 - 2 * fx)
        v00 = grid[np.ix_(y0, x0)]
        v01 = grid[np.ix_(y0, x1)]
        v10 = grid[np.ix_(y1, x0)]
        v11 = grid[np.ix_(y1, x1)]
        layer = (v00 * (1 - sx) + v01 * sx) * (1 - sy) + (v10 * (1 - sx) + v11 * sx) * sy
        acc += layer * amp
        total += amp
        amp *= 0.5
    return acc / total


def height_to_normal(h, strength=4.0):
    dx = (np.roll(h, -1, axis=1) - np.roll(h, 1, axis=1)) * strength
    dy = (np.roll(h, -1, axis=0) - np.roll(h, 1, axis=0)) * strength
    dz = np.ones_like(h)
    norm = np.sqrt(dx * dx + dy * dy + dz * dz) + 1e-6
    nx = (-dx / norm * 0.5 + 0.5)
    ny = (-dy / norm * 0.5 + 0.5)
    nz = (dz / norm * 0.5 + 0.5)
    rgb = np.stack([nx, ny, nz], axis=-1)
    return (np.clip(rgb, 0, 1) * 255).astype(np.uint8)


def save_rgb(name, arr):
    Image.fromarray(np.clip(arr * 255, 0, 255).astype(np.uint8), mode="RGB").save(
        os.path.join(OUT_DIR, name), optimize=True
    )


def save_gray(name, arr):
    Image.fromarray(np.clip(arr * 255, 0, 255).astype(np.uint8), mode="L").save(
        os.path.join(OUT_DIR, name), optimize=True
    )


def save_normal(name, h, strength=5.0):
    Image.fromarray(height_to_normal(h, strength), mode="RGB").save(
        os.path.join(OUT_DIR, name), optimize=True
    )


def block_mortar(rows=4, cols=4, size=SIZE):
    yy, xx = np.mgrid[0:size, 0:size]
    bh = size // rows
    bw = size // cols
    row_id = yy // bh
    shift = (row_id % 2) * (bw // 2)
    bx = (xx + shift) % bw
    by = yy % bh
    edge_x = np.minimum(bx, bw - 1 - bx)
    edge_y = np.minimum(by, bh - 1 - by)
    edge = np.minimum(edge_x, edge_y)
    return np.clip(edge / 5.0, 0, 1).astype(np.float32)


def make_all():
    # 1. Piedra caliza con musgo (piso Tlachtli)
    n1 = tileable_fbm(11, 6, 5)
    n2 = tileable_fbm(22, 14, 4)
    mortar = block_mortar(4, 4)
    moss = np.clip((n1 - 0.44) * 2.5, 0, 1)
    stone_col = np.stack([
        0.25 + n2 * 0.16,
        0.24 + n2 * 0.15,
        0.19 + n2 * 0.11,
    ], axis=-1)
    moss_col = np.array([0.11, 0.28, 0.13], dtype=np.float32)
    albedo = stone_col * (1 - moss[..., None] * 0.70) + moss_col * (moss[..., None] * 0.70)
    albedo *= (0.38 + 0.62 * mortar[..., None])
    h = mortar * 0.65 + n2 * 0.35
    rough = np.clip(0.46 + n1 * 0.32 + (1 - mortar) * 0.20 - moss * 0.14, 0.32, 0.96)
    save_rgb("stone_moss_albedo.png", albedo)
    save_normal("stone_moss_normal.png", h, 7.5)
    save_gray("stone_moss_rough.png", rough)

    # 2. Muros talud (arenisca tallada en sillares)
    na = tileable_fbm(33, 5, 5)
    nb = tileable_fbm(44, 16, 4)
    mt = block_mortar(6, 3)
    talud = np.stack([
        0.33 + na * 0.18 + nb * 0.07,
        0.27 + na * 0.14 + nb * 0.06,
        0.19 + na * 0.10 + nb * 0.04,
    ], axis=-1)
    talud *= (0.36 + 0.64 * mt[..., None])
    save_rgb("talud_albedo.png", talud)
    save_normal("talud_normal.png", mt * 0.70 + nb * 0.30, 8.5)
    save_gray("talud_rough.png", np.clip(0.44 + na * 0.34 + nb * 0.14 + (1 - mt) * 0.18, 0.38, 0.98))

    # 3. Basalto volcánico oscuro
    nv = tileable_fbm(55, 8, 4)
    nv2 = tileable_fbm(66, 22, 3)
    basalt = np.stack([
        0.09 + nv * 0.08 + nv2 * 0.04,
        0.085 + nv * 0.075 + nv2 * 0.035,
        0.08 + nv * 0.07 + nv2 * 0.03,
    ], axis=-1)
    save_rgb("basalt_albedo.png", basalt)
    save_normal("basalt_normal.png", nv * 0.5 + nv2 * 0.5, 5.5)
    save_gray("basalt_rough.png", np.clip(0.58 + nv2 * 0.32, 0.35, 0.94))

    # 4. Oro azteca martillado
    ng = tileable_fbm(77, 10, 4)
    gold = np.stack([
        0.74 + ng * 0.22,
        0.56 + ng * 0.18,
        0.18 + ng * 0.10,
    ], axis=-1)
    save_rgb("gold_albedo.png", gold)
    save_normal("gold_normal.png", ng, 3.6)
    save_gray("gold_rough.png", np.clip(0.24 + ng * 0.28, 0.18, 0.62))

    # 5. Jade tallado
    nj = tileable_fbm(88, 7, 4)
    nj2 = tileable_fbm(99, 18, 3)
    jade = np.stack([
        0.08 + nj * 0.10,
        0.46 + nj * 0.26 + nj2 * 0.08,
        0.30 + nj * 0.18,
    ], axis=-1)
    save_rgb("jade_albedo.png", jade)
    save_normal("jade_normal.png", nj2, 3.2)

    # 6. Armadura Obsidiana-Carmesí
    no = tileable_fbm(101, 9, 4)
    obs = np.stack([
        0.48 + no * 0.32,
        0.11 + no * 0.08,
        0.11 + no * 0.07,
    ], axis=-1)
    save_rgb("obsidian_albedo.png", obs)
    save_normal("obsidian_normal.png", no, 3.4)

    print(f"[OK] Texturas PBR aztecas generadas en {OUT_DIR}")


if __name__ == "__main__":
    make_all()
