"""
Generador de texturas PBR procedurales (Albedo + Roughness + Normal Maps + AO)
y señalética retro (Mafia III + Football Life) para incrustar en los .glb de Blender 4.0.
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

TEX_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "textures")
os.makedirs(TEX_DIR, exist_ok=True)

FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"


def load_font(path, size):
    try:
        return ImageFont.truetype(path, size)
    except Exception:
        return ImageFont.load_default()


def value_noise(w, h, grid, seed=0):
    rng = np.random.default_rng(seed)
    small = rng.random((grid + 1, grid + 1)).astype(np.float32)
    small[-1, :] = small[0, :]
    small[:, -1] = small[:, 0]
    img = Image.fromarray((small * 255).astype(np.uint8)).resize((w, h), Image.BILINEAR)
    return np.asarray(img, dtype=np.float32) / 255.0


def fbm(w, h, seed=0):
    acc = np.zeros((h, w), dtype=np.float32)
    amp = 0.55
    for idx, g in enumerate((6, 14, 32, 64)):
        acc += amp * value_noise(w, h, g, seed + idx * 31)
        amp *= 0.5
    acc = (acc - acc.min()) / max(1e-5, acc.max() - acc.min())
    return acc


def save_rgb(name, arr):
    arr = np.clip(arr, 0, 255).astype(np.uint8)
    Image.fromarray(arr, mode="RGB").save(os.path.join(TEX_DIR, name), optimize=True)


def save_gray(name, arr):
    arr = np.clip(arr, 0, 255).astype(np.uint8)
    Image.fromarray(arr, mode="L").save(os.path.join(TEX_DIR, name), optimize=True)


def height_to_normal(height, strength=3.0):
    """Convierte un mapa de altura [0..1] en Normal Map espacio tangente OpenGL (+Y) para glTF 2.0 / Three.js."""
    dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * 0.5 * strength
    dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * 0.5 * strength
    nx = -dx
    ny = dy
    nz = np.ones_like(height, dtype=np.float32)
    norm = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-6
    r = (nx / norm * 0.5 + 0.5) * 255.0
    g = (ny / norm * 0.5 + 0.5) * 255.0
    b = (nz / norm * 0.5 + 0.5) * 255.0
    return np.stack([r, g, b], axis=-1)


def gen_asphalt():
    w, h = 512, 512
    n = fbm(w, h, seed=11)
    fine = value_noise(w, h, 200, seed=19)
    puddles = fbm(w, h, seed=27)
    cracks = np.abs(fbm(w, h, seed=33) - 0.5)
    crack_mask = np.clip(1.0 - cracks * 22.0, 0.0, 1.0)

    # Asfalto oscuro mojado con charcos, grietas con oclusión ambiental (AO) y grano fino
    wet_mask = np.clip((puddles - 0.52) * 5.2, 0.0, 1.0)
    ao = 1.0 - 0.45 * crack_mask
    base = (24 + n * 16 + fine * 14) * ao
    dark_wet = base * (1.0 - 0.44 * wet_mask)

    rgb = np.stack([dark_wet * 1.02, dark_wet * 1.00, dark_wet * 1.04], axis=-1)
    save_rgb("asphalt_albedo.png", rgb)

    # Mapa de rugosidad: charcos espejo (0.05), asfalto húmedo granulado (0.60)
    rough = 0.60 - 0.54 * wet_mask + (fine - 0.5) * 0.14 + crack_mask * 0.12
    save_gray("asphalt_rough.png", rough * 255.0)

    # Normal Map: grano + grietas en zonas secas, pero COMPLETAMENTE PLANO (espejo) en los charcos!
    height = (fine * 0.55 + n * 0.30 - crack_mask * 0.45) * (1.0 - wet_mask)
    save_rgb("asphalt_normal.png", height_to_normal(height, strength=3.6))


def gen_concrete():
    w, h = 512, 512
    n = fbm(w, h, seed=41)
    fine = value_noise(w, h, 180, seed=43)
    streaks = value_noise(w, h, 48, seed=49)
    streak_img = Image.fromarray((streaks * 255).astype(np.uint8)).resize((w, h // 6), Image.BILINEAR).resize((w, h), Image.BILINEAR)
    rain_stain = np.asarray(streak_img, dtype=np.float32) / 255.0

    # Juntas de paneles de concreto brutalista con oclusión (AO)
    y_idx = np.arange(h)[:, None]
    x_idx = np.arange(w)[None, :]
    seam = (((y_idx % 128) < 4) | ((x_idx % 128) < 3)).astype(np.float32)
    ao_seam = 1.0 - 0.36 * seam

    lum = (94 + n * 38 + fine * 10 - rain_stain * 26) * ao_seam
    rgb = np.stack([lum * 1.06, lum * 1.00, lum * 0.90], axis=-1)
    save_rgb("concrete_albedo.png", rgb)

    lum_dk = (48 + n * 24 + fine * 6 - rain_stain * 16) * ao_seam
    rgb_dk = np.stack([lum_dk * 1.03, lum_dk * 0.99, lum_dk * 0.94], axis=-1)
    save_rgb("concrete_dk_albedo.png", rgb_dk)

    lum_st = (138 + n * 40 + fine * 8 - rain_stain * 28) * (1.0 - 0.14 * seam)
    rgb_st = np.stack([lum_st * 1.12, lum_st * 0.96, lum_st * 0.74], axis=-1)
    save_rgb("stucco_albedo.png", rgb_st)

    rough = 0.76 + n * 0.18 - rain_stain * 0.22 + seam * 0.10
    save_gray("concrete_rough.png", rough * 255.0)

    # Normal Map de concreto: juntas hundidas + porosidad + desgaste superficial
    height = n * 0.45 + fine * 0.25 - seam * 0.65 - rain_stain * 0.12
    save_rgb("concrete_normal.png", height_to_normal(height, strength=3.4))


def gen_cobble():
    w, h = 512, 512
    img = Image.new("RGB", (w, h), (18, 15, 12))
    h_img = Image.new("L", (w, h), 20)
    draw = ImageDraw.Draw(img)
    hdraw = ImageDraw.Draw(h_img)
    rng = np.random.default_rng(77)
    rows, cols = 16, 12
    rh, cw = h // rows, w // cols
    for r in range(rows):
        off = (cw // 2) if (r % 2) else 0
        for c in range(-1, cols + 1):
            v = int(46 + rng.integers(-10, 18))
            col = (int(v * 1.12), int(v * 0.98), int(v * 0.80))
            x0, y0 = c * cw + off + 3, r * rh + 3
            draw.rectangle([x0, y0, x0 + cw - 6, y0 + rh - 6], fill=col)
            hdraw.rectangle([x0, y0, x0 + cw - 6, y0 + rh - 6], fill=int(200 + rng.integers(-25, 35)))
    img = img.filter(ImageFilter.GaussianBlur(radius=0.6))
    img.save(os.path.join(TEX_DIR, "cobble_albedo.png"), optimize=True)
    h_arr = np.asarray(h_img.filter(ImageFilter.GaussianBlur(radius=1.6)), dtype=np.float32) / 255.0
    save_rgb("cobble_normal.png", height_to_normal(h_arr, strength=4.2))


def gen_pitch_grass():
    w, h = 512, 512
    fine = value_noise(w, h, 240, seed=91)
    med = fbm(w, h, seed=97)
    g_a = np.stack([
        22 + fine * 14 + med * 10,
        74 + fine * 24 + med * 16,
        28 + fine * 12 + med * 8,
    ], axis=-1)
    save_rgb("grass_a_albedo.png", g_a)

    g_b = np.stack([
        30 + fine * 16 + med * 10,
        96 + fine * 26 + med * 18,
        36 + fine * 14 + med * 8,
    ], axis=-1)
    save_rgb("grass_b_albedo.png", g_b)

    # Micro-relieve de fibras de césped
    grass_h = fine * 0.72 + med * 0.28
    save_rgb("grass_normal.png", height_to_normal(grass_h, strength=2.6))


def gen_seats_texture(filename, primary, secondary, crowd_colors, seed=1, write_normal=False):
    w, h = 512, 256
    rng = np.random.default_rng(seed)
    arr = np.zeros((h, w, 3), dtype=np.float32)
    hmap = np.zeros((h, w), dtype=np.float32)
    rows = 16
    rh = h // rows
    for r in range(rows):
        y0, y1 = r * rh, (r + 1) * rh
        base = np.array(primary if (r % 4 != 2) else secondary, dtype=np.float32)
        arr[y0:y0 + 3, :] = base * 0.34
        hmap[y0:y0 + 3, :] = 0.12
        arr[y0 + 3:y1, :] = base
        hmap[y0 + 3:y1, :] = 0.65
        for x in range(0, w, 8):
            shade = float(rng.uniform(0.84, 1.14))
            arr[y0 + 3:y1 - 1, x:x + 6] = base * shade
            hmap[y0 + 4:y1 - 2, x + 1:x + 6] = 0.85
            if rng.random() < 0.34:
                cc = np.array(crowd_colors[int(rng.integers(0, len(crowd_colors)))], dtype=np.float32)
                arr[y0 + 4:y1 - 2, x + 1:x + 5] = cc * float(rng.uniform(0.75, 1.1))
                hmap[y0 + 4:y1 - 2, x + 1:x + 5] = 1.0
    save_rgb(filename, arr)
    if write_normal:
        save_rgb("seats_normal.png", height_to_normal(hmap, strength=3.2))


def gen_scoreboard(filename, title, score_line, sub_line, accent_rgb, digit_rgb):
    w, h = 512, 256
    img = Image.new("RGB", (w, h), (8, 10, 9))
    draw = ImageDraw.Draw(img)
    draw.rectangle([8, 8, w - 9, h - 9], outline=accent_rgb, width=4)
    draw.rectangle([12, 12, w - 13, 56], fill=accent_rgb)

    f_head = load_font(FONT_BOLD, 24)
    f_score = load_font(FONT_MONO, 54)
    f_sub = load_font(FONT_MONO, 20)

    draw.text((w // 2, 34), title, fill=(14, 14, 12), font=f_head, anchor="mm")
    draw.text((w // 2, 134), score_line, fill=digit_rgb, font=f_score, anchor="mm")
    draw.rectangle([24, 194, w - 24, 232], fill=(18, 22, 18))
    draw.text((w // 2, 213), sub_line, fill=(235, 195, 105), font=f_sub, anchor="mm")

    arr = np.asarray(img, dtype=np.float32)
    arr[::4, :, :] *= 0.72
    arr[:, ::4, :] *= 0.85
    save_rgb(filename, arr)


def gen_adboard():
    w, h = 512, 128
    img = Image.new("RGB", (w, h), (16, 14, 12))
    draw = ImageDraw.Draw(img)
    draw.rectangle([4, 6, 168, h - 7], fill=(18, 72, 36), outline=(214, 155, 58), width=3)
    draw.rectangle([174, 6, 338, h - 7], fill=(115, 22, 22), outline=(214, 155, 58), width=3)
    draw.rectangle([344, 6, 507, h - 7], fill=(26, 22, 18), outline=(214, 155, 58), width=3)

    f_big = load_font(FONT_BOLD, 22)
    f_sm = load_font(FONT_MONO, 14)
    draw.text((86, 48), "DEPORTIVO CALI", fill=(240, 234, 220), font=f_big, anchor="mm")
    draw.text((86, 84), "FUNDADO 1912", fill=(235, 190, 92), font=f_sm, anchor="mm")

    draw.text((256, 48), "LIBERTADORES", fill=(248, 238, 220), font=f_big, anchor="mm")
    draw.text((256, 84), "VALLE DEL CAUCA", fill=(240, 180, 72), font=f_sm, anchor="mm")

    draw.text((425, 48), "RADIO CALI", fill=(235, 178, 66), font=f_big, anchor="mm")
    draw.text((425, 84), "EN VIVO · AM", fill=(72, 220, 128), font=f_sm, anchor="mm")

    img.save(os.path.join(TEX_DIR, "adboard_vintage.png"), optimize=True)


def gen_neon_sign(filename, text, subtext, color_rgb):
    w, h = 512, 128
    img = Image.new("RGB", (w, h), (12, 10, 10))
    draw = ImageDraw.Draw(img)
    draw.rectangle([8, 8, w - 9, h - 9], outline=color_rgb, width=5)
    f_big = load_font(FONT_BOLD, 44)
    f_sm = load_font(FONT_MONO, 18)
    draw.text((w // 2, 50), text, fill=color_rgb, font=f_big, anchor="mm")
    draw.text((w // 2, 98), subtext, fill=(240, 220, 185), font=f_sm, anchor="mm")
    glow = img.filter(ImageFilter.GaussianBlur(radius=4))
    blended = np.clip(np.asarray(img, dtype=np.float32) + np.asarray(glow, dtype=np.float32) * 0.75, 0, 255)
    save_rgb(filename, blended)


def main():
    gen_asphalt()
    gen_concrete()
    gen_cobble()
    gen_pitch_grass()
    gen_seats_texture("seats_cali.png", (24, 112, 48), (195, 190, 176),
                      [(230, 230, 220), (42, 165, 76), (225, 180, 72), (35, 40, 38)], seed=10, write_normal=True)
    gen_seats_texture("seats_pascual.png", (32, 102, 54), (160, 152, 138),
                      [(230, 226, 214), (45, 160, 78), (185, 42, 38), (220, 175, 75)], seed=11)
    gen_seats_texture("seats_boca.png", (22, 46, 118), (212, 156, 28),
                      [(240, 190, 42), (38, 76, 168), (230, 228, 220), (42, 155, 75)], seed=12)
    gen_seats_texture("seats_palmeiras.png", (20, 96, 44), (206, 202, 190),
                      [(236, 236, 228), (38, 150, 72), (210, 175, 70)], seed=13)

    gen_scoreboard("sb_palmaseca.png", "ESTADIO DEPORTIVO CALI", "CALI 2 - 0 TOL", "LA DÉCIMA · PALMASECA · 89'", (32, 158, 78), (255, 206, 86))
    gen_scoreboard("sb_pascual.png", "ESTADIO PASCUAL GUERRERO", "CALI 2 - 1 AME", "CLÁSICO VALLECAUCANO · 84'", (32, 158, 78), (255, 198, 78))
    gen_scoreboard("sb_bombonera.png", "COPA LIBERTADORES 1978", "BOCA 0 - 0 CALI", "FINAL · LA BOMBONERA · 72'", (214, 158, 32), (255, 212, 92))
    gen_scoreboard("sb_saopaulo.png", "COPA LIBERTADORES 1999", "PAL 1 - 1 CALI", "FINAL · PALESTRA ITÁLIA · 86'", (28, 148, 68), (112, 255, 158))

    gen_adboard()
    gen_neon_sign("neon_torre.png", "TORRE DE CALI", "CENTRO FINANCIERO · 1985", (255, 62, 46))
    gen_neon_sign("neon_hotel.png", "HOTEL INTER", "BAR · CASINO · NOCTURNO", (255, 186, 54))
    gen_neon_sign("neon_club.png", "CLUB AZUCARERO", "SOCIOS · SANTIAGO DE CALI", (48, 242, 118))
    print(f"[Textures] Generadas {len(os.listdir(TEX_DIR))} texturas PBR (con Normal Maps y AO) en {TEX_DIR}")


if __name__ == "__main__":
    main()
