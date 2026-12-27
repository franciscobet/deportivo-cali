#!/usr/bin/env node
/**
 * Exporta el árbol narrativo completo (story.js) y la configuración de los 8 escenarios
 * (engine.js) a archivos JSON listos para Unreal Engine 5 (coordenadas en centímetros Z-up).
 *
 * Conversión exacta Three.js (Y-up, metros) -> Unreal Engine 5 (Z-up, centímetros):
 *   Blender (bx, by, bz) -> Three.js (tx = bx, ty = bz, tz = -by)
 *   Por tanto Three.js (tx, ty, tz) -> Blender (tx, -tz, ty) -> UE5 FBX (-Y forward, Z up):
 *   ueX = tx * 100, ueY = tz * 100, ueZ = ty * 100
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT_DIR = path.join(ROOT, 'ue5', 'Content', 'Data');
fs.mkdirSync(OUT_DIR, { recursive: true });

// 1) Cargar story.js
const storySrc = fs.readFileSync(path.join(ROOT, 'story.js'), 'utf8');
const storyMod = { exports: {} };
new Function('module', 'exports', `${storySrc}\nmodule.exports = { START_STATS, STAT_META, STORY, computeEnding };`)(storyMod, storyMod.exports);
const { START_STATS, STAT_META, STORY, computeEnding } = storyMod.exports;

const toUE = ([x, y, z]) => [Math.round(x * 100), Math.round(z * 100), Math.round(y * 100)];
const hexToRgb = hex => [
  Number((((hex >> 16) & 255) / 255).toFixed(4)),
  Number((((hex >> 8) & 255) / 255).toFixed(4)),
  Number(((hex & 255) / 255).toFixed(4)),
];

const convertCine = cine => cine ? {
  tone: cine.tone,
  stamp: cine.stamp,
  subtitle: cine.subtitle,
  camFrom: toUE(cine.camFrom),
  camTo: toUE(cine.camTo),
  targetFrom: toUE(cine.targetFrom),
  targetTo: toUE(cine.targetTo),
  fovFrom: cine.fovFrom || 52,
  fovTo: cine.fovTo || 40,
  dur: cine.dur || 4.0,
} : null;

// Serializar condiciones conocidas de elecciones (y1995) como reglas declarativas para C++
const nodes = {};
for (const [id, node] of Object.entries(STORY)) {
  nodes[id] = {
    id,
    year: node.year,
    chapter: node.chapter,
    place: node.place,
    title: node.title,
    text: node.text,
    choices: node.choices.map((c, idx) => {
      let condition = 'always';
      if (id === 'y1995' && idx === 0) condition = 'has_narco_or_dinerosucio';
      if (id === 'y1995' && idx === 1) condition = 'no_narco_and_no_dinerosucio';
      return {
        text: c.text,
        fx: c.fx || {},
        set: c.set || [],
        condition,
        next: c.next,
        cine: convertCine(c.cine),
      };
    }),
  };
}

// Evaluar los 7 finales canónicos desde computeEnding
const endingSamples = [
  { id: 'prision',      s: { stats: { dinero: 40, prestigio: 30, sospecha: 75, aficion: 50 }, flags: {} } },
  { id: 'redencion',    s: { stats: { dinero: 30, prestigio: 40, sospecha: 20, aficion: 50 }, flags: { testigo: true } } },
  { id: 'traicion',     s: { stats: { dinero: 60, prestigio: 40, sospecha: 20, aficion: 30 }, flags: { vendido: true } } },
  { id: 'oscuro',       s: { stats: { dinero: 75, prestigio: 50, sospecha: 50, aficion: 50 }, flags: { narco: true } } },
  { id: 'olvido',       s: { stats: { dinero: 40, prestigio: 40, sospecha: 20, aficion: 20 }, flags: {} } },
  { id: 'leyenda',      s: { stats: { dinero: 40, prestigio: 65, sospecha: 10, aficion: 70 }, flags: { limpio: true } } },
  { id: 'supervivencia',s: { stats: { dinero: 40, prestigio: 40, sospecha: 20, aficion: 50 }, flags: {} } },
];

const endings = endingSamples.map(({ id, s }) => {
  const e = computeEnding(s);
  return {
    id,
    place: e.place,
    kicker: e.kicker,
    title: e.title,
    text: e.text,
    cine: convertCine(e.cine),
  };
});

const storyJson = {
  version: '1.0',
  startStats: START_STATS,
  statMeta: STAT_META,
  startNode: 'start',
  nodes,
  endings,
};
fs.writeFileSync(path.join(OUT_DIR, 'story_data.json'), JSON.stringify(storyJson, null, 2), 'utf8');

// 2) Extraer PLACES y ERA_GRADES desde engine.js sin ejecutar Three.js
const engineSrc = fs.readFileSync(path.join(ROOT, 'engine.js'), 'utf8');
const placesMatch = engineSrc.match(/const PLACES = (\{[\s\S]*?\n  \});/);
const gradesMatch = engineSrc.match(/const ERA_GRADES = (\{[\s\S]*?\n  \});/);
if (!placesMatch || !gradesMatch) {
  throw new Error('No se encontraron PLACES o ERA_GRADES en engine.js');
}
const PLACES = new Function(`return ${placesMatch[1]};`)();
const ERA_GRADES = new Function(`return ${gradesMatch[1]};`)();

const LEVEL_NAMES = {
  cayzedo: 'L_Cayzedo',
  pascual: 'L_Pascual',
  bombonera: 'L_Bombonera',
  torre: 'L_TorreDeCali',
  fiscalia: 'L_Fiscalia',
  saopaulo: 'L_SaoPaulo',
  palmaseca: 'L_Palmaseca',
  carcel: 'L_Carcel',
};

const placesJson = {};
for (const [key, p] of Object.entries(PLACES)) {
  const m = p.mood || {};
  placesJson[key] = {
    key,
    name: p.name,
    levelName: LEVEL_NAMES[key] || `L_${key}`,
    fbxFile: `SM_${key}.fbx`,
    spawnPos: p.fp ? toUE([p.fp.pos[0], Math.max(0.25, p.fp.pos[1] - 1.75), p.fp.pos[2]]) : [0, 0, 100],
    spawnLookAt: p.fp ? toUE(p.fp.lookAt) : [0, 0, 200],
    walkBounds: p.fp ? {
      minX: Math.round(p.fp.bounds.minX * 100),
      maxX: Math.round(p.fp.bounds.maxX * 100),
      minY: Math.round(p.fp.bounds.minZ * 100),
      maxY: Math.round(p.fp.bounds.maxZ * 100),
      groundZ: Math.round(Math.max(0.2, p.fp.bounds.y - 1.75) * 100),
    } : null,
    aerialCam: { pos: toUE(p.camPos), target: toUE(p.target) },
    cams: (p.cams || []).map(c => ({ label: c.label, pos: toUE(c.pos), target: toUE(c.target) })),
    mood: {
      skyTop: hexToRgb(m.skyTop ?? 0x090607),
      skyHorizon: hexToRgb(m.skyHorizon ?? 0x3b1510),
      fogColor: hexToRgb(m.fogColor ?? 0x160c0a),
      fogDensity: m.fogDensity ?? 0.006,
      keyColor: hexToRgb(m.keyColor ?? 0xffa64d),
      keyIntensity: m.keyInt ?? 1.5,
      keyPos: m.keyPos ? toUE(m.keyPos) : [-4000, 3500, 4800],
      rimColor: hexToRgb(m.rimColor ?? 0xd92626),
      rimIntensity: m.rimInt ?? 0.6,
      weather: m.weather || 'dust',
      policeStrobe: Boolean(m.policeStrobe),
      searchlight: Boolean(m.searchlight),
      accents: (m.accents || []).map(a => ({
        color: hexToRgb(a.color),
        intensity: a.intensity,
        radiusCm: Math.round((a.distance || 40) * 100),
        pos: toUE(a.pos),
        strobe: a.strobe || '',
      })),
    },
    grade: ERA_GRADES[key] || { hi: [1.08, 1.0, 0.86], lo: [0.9, 0.94, 0.96], sat: 1.0, contrast: 1.1, halation: 0.25 },
  };
}
fs.writeFileSync(path.join(OUT_DIR, 'places_data.json'), JSON.stringify(placesJson, null, 2), 'utf8');

console.log(`Exportado story_data.json (${Object.keys(nodes).length} capítulos, ${endings.length} finales) y places_data.json (${Object.keys(placesJson).length} escenarios UE5).`);
