#!/usr/bin/env node
/**
 * Exporta el árbol narrativo completo (story.js) y los 8 escenarios (engine.js)
 * a JSON en unity/Assets/StreamingAssets/ con coordenadas nativas de Unity (Y-up, metros, mano izquierda).
 *
 * Conversión exacta Three.js (Y-up, metros, mano derecha) -> Unity (Y-up, metros, mano izquierda)
 * compatible con Blender FBX exportado con axis_forward='-Z', axis_up='Y':
 *   unityX = -tx, unityY = ty, unityZ = tz
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT_DIR = path.join(ROOT, 'unity', 'Assets', 'StreamingAssets');
fs.mkdirSync(OUT_DIR, { recursive: true });

// 1) Cargar story.js
const storySrc = fs.readFileSync(path.join(ROOT, 'story.js'), 'utf8');
const storyMod = { exports: {} };
new Function('module', 'exports', `${storySrc}\nmodule.exports = { START_STATS, STAT_META, STORY, computeEnding };`)(storyMod, storyMod.exports);
const { START_STATS, STORY, computeEnding } = storyMod.exports;

const toUnity = ([x, y, z]) => ({
  x: Number((-x).toFixed(3)),
  y: Number(y.toFixed(3)),
  z: Number(z.toFixed(3)),
});

const hexToColor = hex => ({
  r: Number((((hex >> 16) & 255) / 255).toFixed(4)),
  g: Number((((hex >> 8) & 255) / 255).toFixed(4)),
  b: Number(((hex & 255) / 255).toFixed(4)),
  a: 1.0,
});

const convertCine = cine => cine ? {
  tone: cine.tone,
  stamp: cine.stamp,
  subtitle: cine.subtitle,
  camFrom: toUnity(cine.camFrom),
  camTo: toUnity(cine.camTo),
  targetFrom: toUnity(cine.targetFrom),
  targetTo: toUnity(cine.targetTo),
  fovFrom: cine.fovFrom || 52,
  fovTo: cine.fovTo || 40,
  dur: cine.dur || 4.0,
} : null;

// Usar arrays en vez de diccionarios para compatibilidad 100% nativa con Unity JsonUtility!
const nodes = Object.entries(STORY).map(([id, node]) => ({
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
    const fx = c.fx || {};
    return {
      text: c.text,
      dinero: fx.dinero || 0,
      prestigio: fx.prestigio || 0,
      sospecha: fx.sospecha || 0,
      aficion: fx.aficion || 0,
      setFlags: c.set || [],
      condition,
      next: c.next,
      cine: convertCine(c.cine),
    };
  }),
}));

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
  startNode: 'start',
  startDinero: START_STATS.dinero,
  startPrestigio: START_STATS.prestigio,
  startSospecha: START_STATS.sospecha,
  startAficion: START_STATS.aficion,
  nodes,
  endings,
};
fs.writeFileSync(path.join(OUT_DIR, 'story_data.json'), JSON.stringify(storyJson, null, 2), 'utf8');

// 2) Extraer PLACES y ERA_GRADES desde engine.js
const engineSrc = fs.readFileSync(path.join(ROOT, 'engine.js'), 'utf8');
const placesMatch = engineSrc.match(/const PLACES = (\{[\s\S]*?\n  \});/);
const gradesMatch = engineSrc.match(/const ERA_GRADES = (\{[\s\S]*?\n  \});/);
if (!placesMatch || !gradesMatch) {
  throw new Error('No se encontraron PLACES o ERA_GRADES en engine.js');
}
const PLACES = new Function(`return ${placesMatch[1]};`)();
const ERA_GRADES = new Function(`return ${gradesMatch[1]};`)();

const SCENE_NAMES = {
  cayzedo: 'S_Cayzedo',
  pascual: 'S_Pascual',
  bombonera: 'S_Bombonera',
  torre: 'S_TorreDeCali',
  fiscalia: 'S_Fiscalia',
  saopaulo: 'S_SaoPaulo',
  palmaseca: 'S_Palmaseca',
  carcel: 'S_Carcel',
};

const places = Object.entries(PLACES).map(([key, p]) => {
  const m = p.mood || {};
  const g = ERA_GRADES[key] || { hi: [1.08, 1.0, 0.86], lo: [0.9, 0.94, 0.96], sat: 1.0, contrast: 1.1, halation: 0.25 };
  const groundY = p.fp ? Math.max(0.22, p.fp.bounds.y - 1.75) : 0.25;
  return {
    key,
    name: p.name,
    sceneName: SCENE_NAMES[key] || `S_${key}`,
    fbxFile: `SM_${key}.fbx`,
    spawnPos: p.fp ? toUnity([p.fp.pos[0], groundY, p.fp.pos[2]]) : { x: 0, y: 0.25, z: 0 },
    spawnLookAt: p.fp ? toUnity(p.fp.lookAt) : { x: 0, y: 2, z: -10 },
    minX: p.fp ? Number((-p.fp.bounds.maxX).toFixed(2)) : -20,
    maxX: p.fp ? Number((-p.fp.bounds.minX).toFixed(2)) : 20,
    minZ: p.fp ? Number(p.fp.bounds.minZ.toFixed(2)) : -20,
    maxZ: p.fp ? Number(p.fp.bounds.maxZ.toFixed(2)) : 20,
    groundY: Number(groundY.toFixed(3)),
    aerialPos: toUnity(p.camPos),
    aerialTarget: toUnity(p.target),
    cams: (p.cams || []).map(c => ({ label: c.label, pos: toUnity(c.pos), target: toUnity(c.target) })),
    skyTop: hexToColor(m.skyTop ?? 0x090607),
    skyHorizon: hexToColor(m.skyHorizon ?? 0x3b1510),
    fogColor: hexToColor(m.fogColor ?? 0x160c0a),
    fogDensity: m.fogDensity ?? 0.006,
    keyColor: hexToColor(m.keyColor ?? 0xffa64d),
    keyIntensity: m.keyInt ?? 1.5,
    keyPos: m.keyPos ? toUnity(m.keyPos) : { x: 40, y: 48, z: 36 },
    rimColor: hexToColor(m.rimColor ?? 0xd92626),
    rimIntensity: m.rimInt ?? 0.6,
    weather: m.weather || 'dust',
    policeStrobe: Boolean(m.policeStrobe),
    searchlight: Boolean(m.searchlight),
    accents: (m.accents || []).map(a => ({
      color: hexToColor(a.color),
      intensity: a.intensity,
      range: a.distance || 40,
      pos: toUnity(a.pos),
      strobe: a.strobe || '',
    })),
    gradeSat: g.sat,
    gradeContrast: g.contrast,
    gradeHalation: g.halation,
  };
});

fs.writeFileSync(path.join(OUT_DIR, 'places_data.json'), JSON.stringify({ places }, null, 2), 'utf8');
console.log(`Unity StreamingAssets exportado: ${nodes.length} capítulos, ${endings.length} finales, ${places.length} escenarios.`);
