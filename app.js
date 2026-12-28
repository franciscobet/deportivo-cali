// Controlador del juego Verde y Plomo — Estética Mafia III + Blender 3D + Audio Noir
const SAVE_KEY = 'cali-mafia3-save';
let S = null;

const $ = id => document.getElementById(id);
const clamp = v => Math.max(0, Math.min(100, v));

// ---------- Sintetizador Ambiental Noir (Web Audio reactivo por escena) ----------
const NoirAudio = (() => {
  let ctx = null;
  let master = null;
  let rainGain = null;
  let crowdGain = null;
  let sirenGain = null;
  let currentPlace = 'torre';
  let enabled = false;

  const SCENE_AUDIO = {
    torre:     { rain: 0.22, crowd: 0.00, siren: 0.012 },
    fiscalia:  { rain: 0.20, crowd: 0.00, siren: 0.032 },
    carcel:    { rain: 0.24, crowd: 0.00, siren: 0.028 },
    cayzedo:   { rain: 0.12, crowd: 0.03, siren: 0.000 },
    pascual:   { rain: 0.06, crowd: 0.20, siren: 0.000 },
    palmaseca: { rain: 0.06, crowd: 0.24, siren: 0.000 },
    bombonera: { rain: 0.05, crowd: 0.26, siren: 0.000 },
    saopaulo:  { rain: 0.06, crowd: 0.22, siren: 0.000 },
  };

  function init() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.0;
    master.connect(ctx.destination);

    // 1. Ruido base compartido (lluvia / estática vinilo 35mm)
    const bufSize = ctx.sampleRate * 3;
    const noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufSize; i++) {
      const white = Math.random() * 2 - 1;
      // Ligeramente más cálido para lluvia y estadio
      last = (last + 0.06 * white) / 1.06;
      data[i] = (white * 0.35 + last * 0.65) * 0.5;
    }

    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = noiseBuf;
    rainSrc.loop = true;
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1050;
    rainFilter.Q.value = 0.65;
    rainGain = ctx.createGain();
    rainGain.gain.value = 0.14;
    rainSrc.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(master);
    rainSrc.start();

    // 2. Murmullo / rugido de estadio modulado por LFO lento
    const crowdSrc = ctx.createBufferSource();
    crowdSrc.buffer = noiseBuf;
    crowdSrc.loop = true;
    const crowdFilter = ctx.createBiquadFilter();
    crowdFilter.type = 'bandpass';
    crowdFilter.frequency.value = 390;
    crowdFilter.Q.value = 0.55;
    crowdGain = ctx.createGain();
    crowdGain.gain.value = 0.0;
    const crowdModGain = ctx.createGain();
    crowdModGain.gain.value = 1.0;
    const crowdLfo = ctx.createOscillator();
    crowdLfo.frequency.value = 0.16;
    const crowdLfoGain = ctx.createGain();
    crowdLfoGain.gain.value = 0.22;
    crowdLfo.connect(crowdLfoGain);
    crowdLfoGain.connect(crowdModGain.gain);
    crowdLfo.start();
    crowdSrc.connect(crowdFilter);
    crowdFilter.connect(crowdModGain);
    crowdModGain.connect(crowdGain);
    crowdGain.connect(master);
    crowdSrc.start();

    // 3. Sirena policial lejana (Fiscalía / Cárcel / redadas)
    const sirenOsc = ctx.createOscillator();
    sirenOsc.type = 'sine';
    sirenOsc.frequency.value = 690;
    const sirenLfo = ctx.createOscillator();
    sirenLfo.frequency.value = 0.42;
    const sirenLfoGain = ctx.createGain();
    sirenLfoGain.gain.value = 140;
    sirenLfo.connect(sirenLfoGain);
    sirenLfoGain.connect(sirenOsc.frequency);
    const sirenLp = ctx.createBiquadFilter();
    sirenLp.type = 'lowpass';
    sirenLp.frequency.value = 880;
    sirenGain = ctx.createGain();
    sirenGain.gain.value = 0.0;
    sirenOsc.connect(sirenLp);
    sirenLp.connect(sirenGain);
    sirenGain.connect(master);
    sirenOsc.start();
    sirenLfo.start();

    // 4. Drone grave cinematográfico (acorde menor oscuro estilo Mafia III)
    [55, 82.41, 130.81].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = i === 0 ? 0.15 : 0.038;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 240;
      osc.connect(lp);
      lp.connect(g);
      g.connect(master);
      osc.start();
    });

    applyPlaceMix(currentPlace);
    initHowlerTracks();
  }

  // ---------- Pistas reales vía Howler.js (carpeta audio/*.mp3 opcional) ----------
  const howlTracks = {};
  const howlReady = {};
  let howlerInitialized = false;

  function initHowlerTracks() {
    if (howlerInitialized || typeof Howl === 'undefined') return;
    howlerInitialized = true;
    const defs = {
      rain:       { src: ['audio/rain.mp3', 'audio/rain.ogg'], loop: true },
      stadium:    { src: ['audio/stadium.mp3', 'audio/stadium.ogg'], loop: true },
      siren:      { src: ['audio/siren.mp3', 'audio/siren.ogg'], loop: true },
      noir_theme: { src: ['audio/noir_theme.mp3', 'audio/noir_theme.ogg'], loop: true },
      whistle:    { src: ['audio/whistle.mp3', 'audio/whistle.ogg'], loop: false },
    };
    Object.entries(defs).forEach(([key, cfg]) => {
      howlTracks[key] = new Howl({
        src: cfg.src,
        loop: cfg.loop,
        volume: 0.0,
        preload: true,
        onload: () => {
          howlReady[key] = true;
          if (enabled && cfg.loop) applyPlaceMix(currentPlace);
        },
        onloaderror: () => {
          howlReady[key] = false;
        },
      });
    });
  }

  function fadeHowl(key, targetVol, ms = 600) {
    const h = howlTracks[key];
    if (!h || !howlReady[key]) return;
    if (targetVol > 0.005 && !h.playing()) h.play();
    h.fade(h.volume(), targetVol, ms);
    if (targetVol <= 0.005) {
      setTimeout(() => { if (h.volume() <= 0.01) h.pause(); }, ms + 80);
    }
  }

  function applyPlaceMix(placeKey) {
    if (!ctx || !rainGain) return;
    const mix = SCENE_AUDIO[placeKey] || SCENE_AUDIO.torre;
    const t = ctx.currentTime;
    // Si hay MP3 real cargado con Howler, atenúa la capa sintética equivalente
    rainGain.gain.setTargetAtTime(howlReady.rain ? 0.0 : mix.rain * 1.45, t, 0.4);
    crowdGain.gain.setTargetAtTime(howlReady.stadium ? 0.0 : mix.crowd * 1.55, t, 0.55);
    sirenGain.gain.setTargetAtTime(howlReady.siren ? 0.0 : mix.siren * 1.4, t, 0.5);

    if (enabled) {
      fadeHowl('rain', Math.min(0.65, mix.rain * 2.2), 650);
      fadeHowl('stadium', Math.min(0.75, mix.crowd * 2.4), 750);
      fadeHowl('siren', Math.min(0.45, mix.siren * 8.0), 650);
      fadeHowl('noir_theme', 0.34, 900);
    } else {
      ['rain', 'stadium', 'siren', 'noir_theme'].forEach(k => fadeHowl(k, 0, 350));
    }
  }

  function setSceneAmbience(placeKey) {
    currentPlace = placeKey || currentPlace;
    if (ctx) applyPlaceMix(currentPlace);
  }

  function enable() {
    init();
    if (typeof Howler !== 'undefined' && Howler.ctx && Howler.ctx.state === 'suspended') {
      Howler.ctx.resume();
    }
    if (!ctx) return false;
    if (ctx.state === 'suspended') ctx.resume();
    enabled = true;
    master.gain.setTargetAtTime(0.78, ctx.currentTime, 0.18);
    applyPlaceMix(currentPlace);
    return true;
  }

  function toggle() {
    init();
    if (typeof Howler !== 'undefined' && Howler.ctx && Howler.ctx.state === 'suspended') {
      Howler.ctx.resume();
    }
    if (!ctx) return false;
    if (ctx.state === 'suspended') ctx.resume();
    enabled = !enabled;
    master.gain.setTargetAtTime(enabled ? 0.78 : 0.0, ctx.currentTime, 0.18);
    applyPlaceMix(currentPlace);
    if (enabled) sting(false);
    return enabled;
  }

  function sting(dark = false) {
    if (!enabled || !ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(dark ? 98 : 146.83, now);
    osc.frequency.exponentialRampToValueAtTime(dark ? 65.4 : 110, now + 0.45);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 420;
    g.gain.setValueAtTime(0.085, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc.connect(lp);
    lp.connect(g);
    g.connect(master);
    osc.start(now);
    osc.stop(now + 0.6);
  }

  function playShotCut() {
    if (!enabled || !ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(g);
    g.connect(master);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  function playWhistle() {
    if (!enabled) return;
    if (howlReady.whistle && howlTracks.whistle) {
      howlTracks.whistle.volume(0.55);
      howlTracks.whistle.play();
      return;
    }
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoG = ctx.createGain();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2680, now);
    lfo.frequency.value = 34;
    lfoG.gain.value = 95;
    lfo.connect(lfoG);
    lfoG.connect(osc.frequency);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.032, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    osc.connect(g);
    g.connect(master);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.45);
    lfo.stop(now + 0.45);
  }

  function playCutsceneCue(tone = 'clean') {
    if (!enabled || !ctx) return;
    const now = ctx.currentTime;
    const palettes = {
      glory:    { notes: [146.83, 220.0, 293.66, 369.99], type: 'triangle', dur: 3.1, cutoff: 820 },
      clean:    { notes: [130.81, 196.0, 246.94],         type: 'triangle', dur: 2.6, cutoff: 580 },
      dark:     { notes: [55.0, 77.78, 103.83],           type: 'sawtooth', dur: 3.3, cutoff: 340 },
      raid:     { notes: [65.41, 92.50, 123.47],          type: 'sawtooth', dur: 3.0, cutoff: 520 },
      betrayal: { notes: [73.42, 110.0, 130.81],          type: 'sine',     dur: 3.2, cutoff: 390 },
    };
    const p = palettes[tone] || palettes.clean;
    p.notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : p.type;
      osc.frequency.setValueAtTime(freq, now);
      if (tone === 'dark' || tone === 'betrayal') {
        osc.frequency.exponentialRampToValueAtTime(freq * 0.94, now + p.dur);
      }
      lp.type = 'lowpass';
      lp.frequency.value = p.cutoff;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.15 : 0.06, now + 0.35);
      g.gain.exponentialRampToValueAtTime(0.001, now + p.dur);
      osc.connect(lp);
      lp.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + p.dur + 0.08);
    });
    if (tone === 'glory') {
      setTimeout(playWhistle, 180);
    } else if (tone === 'raid' && sirenGain) {
      sirenGain.gain.setTargetAtTime(0.055, now, 0.2);
      setTimeout(() => applyPlaceMix(currentPlace), 3200);
    } else if (tone === 'dark') {
      playShotCut();
    }
  }

  return { enable, toggle, sting, playCutsceneCue, playShotCut, playWhistle, setSceneAmbience, isEnabled: () => enabled };
})();

// ---------- Estado y renderizado ----------
let inCutscene = false;

function save() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(S));
}

function renderStats(el, changed = {}) {
  el.innerHTML = Object.entries(STAT_META).map(([k, m]) => `
    <div class="stat ${changed[k] ? 'flash' : ''}">
      <div class="stat-top"><span>${m.label}</span><b>${S.stats[k]}</b></div>
      <div class="bar"><i style="width:${S.stats[k]}%;background:${m.color}"></i></div>
    </div>`).join('');
}

function fxTags(fx = {}) {
  const short = { dinero: 'DIN', prestigio: 'PRE', sospecha: 'SOS', aficion: 'AFI' };
  return Object.entries(fx).map(([k, v]) => {
    const cls = k === 'sospecha' ? (v > 0 ? 'neg' : 'pos') : (v > 0 ? 'pos' : 'warn');
    return `<span class="tag ${cls}">${short[k]} ${v > 0 ? '+' : '−'}</span>`;
  }).join('');
}

function syncStreetViewButton(place) {
  const btn = $('btn-sv');
  btn.disabled = !place || !place.sv;
  btn.classList.toggle('active', WorldEngine.isStreetView());
  btn.textContent = WorldEngine.isStreetView()
    ? 'Escena 3D'
    : (place && place.sv ? 'Street View' : 'Sin Street View');
}

function syncCameraUI() {
  const mode = WorldEngine.getCameraMode();
  const isPlayer = mode === 'tp' || mode === 'fp';
  const label = WorldEngine.getCameraLabel();
  const btnCam = $('btn-reset-cam');
  const btnOrbit = $('btn-orbit');
  const shortLabel = label === '3ra Persona' ? '3ra P.' : (label === '1ra Persona' ? '1ra P.' : label);
  btnCam.textContent = `Cám: ${shortLabel}`;
  btnCam.classList.toggle('active', isPlayer);

  const inOverlay = inCutscene
    || $('screen-start').classList.contains('active')
    || $('screen-end').classList.contains('active')
    || WorldEngine.isStreetView();
  $('fp-reticle').classList.toggle('hidden', mode !== 'fp' || inOverlay);

  const showHint = isPlayer && !inOverlay && $('glb-bar').classList.contains('hidden');
  const hintEl = $('fp-hint');
  hintEl.classList.toggle('hidden', !showHint);
  if (showHint) {
    const badge = $('fp-hint-badge');
    const text = $('fp-hint-text');
    if (mode === 'tp') {
      badge.textContent = '3RA PERSONA';
      text.innerHTML = '<b>WASD</b> mover · <b>Arrastra</b> cámara 360° · <b>Shift</b> correr · <b>Rueda</b> zoom';
    } else {
      badge.textContent = '1RA PERSONA';
      text.innerHTML = '<b>WASD</b> / Flechas caminar · <b>Arrastra</b> mirar 360° · <b>Shift</b> correr';
    }
  }

  btnOrbit.disabled = isPlayer;
  btnOrbit.classList.toggle('active', !isPlayer && WorldEngine.isAutoOrbit());
  btnOrbit.textContent = WorldEngine.isAutoOrbit() ? 'Cine' : 'Libre';
}

function runCutscene(cine, onFinish) {
  if (!cine) {
    if (onFinish) onFinish();
    return;
  }
  inCutscene = true;
  WorldEngine.setStreetView(false);
  $('hud').classList.add('hidden');
  $('story-panel').classList.add('hidden');
  $('screen-end').classList.remove('active');
  $('fp-reticle').classList.add('hidden');
  $('fp-hint').classList.add('hidden');

  const ov = $('cinema-overlay');
  ov.className = `cinema-overlay active tone-${cine.tone || 'clean'}`;
  const reelEl = ov.querySelector('.cine-reel');
  const stampEl = $('cine-stamp');
  const subEl = $('cine-subtitle');
  const totalShots = Array.isArray(cine.shots) && cine.shots.length ? cine.shots.length : 1;

  if (reelEl) {
    reelEl.textContent = totalShots > 1
      ? `35MM · PLANO 1/${totalShots} · EXPEDIENTE EN CURSO`
      : '35MM · EXPEDIENTE EN CURSO';
  }
  stampEl.textContent = (cine.shots && cine.shots[0] && cine.shots[0].stamp) || cine.stamp || 'EXPEDIENTE · CALI';
  subEl.textContent = (cine.shots && cine.shots[0] && cine.shots[0].subtitle) || cine.subtitle || '';
  const progEl = $('cine-progress-fill');
  progEl.style.width = '0%';

  NoirAudio.playCutsceneCue(cine.tone);
  WorldEngine.playCutscene(
    cine,
    () => {
      inCutscene = false;
      ov.classList.remove('active', 'cut-flash');
      if (onFinish) onFinish();
    },
    pct => {
      progEl.style.width = `${Math.round(pct * 100)}%`;
    },
    (shot, idx, count) => {
      if (reelEl) {
        reelEl.textContent = count > 1
          ? `35MM · PLANO ${idx + 1}/${count} · EXPEDIENTE EN CURSO`
          : '35MM · EXPEDIENTE EN CURSO';
      }
      if (shot.stamp || cine.stamp) stampEl.textContent = shot.stamp || cine.stamp;
      if (shot.subtitle || cine.subtitle) subEl.textContent = shot.subtitle || cine.subtitle;
      if (idx > 0) {
        ov.classList.remove('cut-flash');
        void ov.offsetWidth;
        ov.classList.add('cut-flash');
        NoirAudio.playShotCut();
      }
    }
  );
}

function populateSceneSelector() {
  const sel = $('scene-select');
  sel.innerHTML = WorldEngine.listPlaces()
    .map(p => `<option value="${p.key}">${p.name}</option>`)
    .join('');
}

function renderNode(changed) {
  if (S.node === 'END') return renderEnd();
  const n = STORY[S.node];
  $('screen-start').classList.remove('active');
  $('screen-end').classList.remove('active');
  $('hud').classList.remove('hidden');
  $('story-panel').classList.remove('hidden');
  $('story-panel').classList.remove('collapsed');
  $('btn-toggle-story').textContent = '−';

  const currentMode = WorldEngine.getCameraMode();
  const targetMode = (currentMode === 'fp' || currentMode === 'tp') ? currentMode : 'tp';
  const place = WorldEngine.flyTo(n.place, { mode: targetMode });
  $('scene-select').value = n.place;
  NoirAudio.setSceneAmbience(n.place);
  syncStreetViewButton(place);
  syncCameraUI();

  renderStats($('stats'), changed);
  $('scene-year').textContent = n.year;
  $('scene-chapter').textContent = n.chapter;
  $('scene-title').textContent = n.title;
  $('scene-text').innerHTML = n.text.map(p => `<p>${p}</p>`).join('');

  const box = $('choices');
  box.innerHTML = '';
  n.choices.filter(c => !c.if || c.if(S)).forEach(c => {
    const b = document.createElement('button');
    b.className = 'choice';
    b.innerHTML = `<span>${c.text}</span><span class="tags">${fxTags(c.fx)}</span>`;
    b.onclick = () => choose(c);
    box.appendChild(b);
  });
}

function choose(c) {
  if (inCutscene) return;
  const n = STORY[S.node];
  S.path.push({ year: n.year, title: n.title, choice: c.text });
  const changed = {};
  Object.entries(c.fx || {}).forEach(([k, v]) => {
    S.stats[k] = clamp(S.stats[k] + v);
    changed[k] = true;
  });
  (c.set || []).forEach(f => { S.flags[f] = true; });
  NoirAudio.sting(Boolean(c.fx && c.fx.sospecha > 0));
  S.node = c.next;
  save();

  if (c.cine) {
    runCutscene(c.cine, () => renderNode(changed));
  } else {
    renderNode(changed);
  }
}

function renderEnd() {
  const e = computeEnding(S);
  WorldEngine.setStreetView(false);
  const place = WorldEngine.flyTo(e.place, { mode: 'orbit', instant: true });
  $('scene-select').value = e.place;
  NoirAudio.setSceneAmbience(e.place);
  syncStreetViewButton(place);
  localStorage.removeItem(SAVE_KEY);

  const showEndCard = () => {
    $('hud').classList.remove('hidden');
    $('story-panel').classList.add('hidden');
    $('screen-end').classList.add('active');
    WorldEngine.flyTo(e.place, { mode: 'orbit' });
    syncCameraUI();
    $('end-kicker').textContent = e.kicker.toUpperCase();
    $('end-title').textContent = e.title;
    $('end-text').textContent = e.text;
    renderStats($('end-stats'));
  };

  if (e.cine) {
    runCutscene(e.cine, showEndCard);
  } else {
    showEndCard();
  }
}

function openTree() {
  $('tree-list').innerHTML = S && S.path.length
    ? S.path.map(p => `<li><strong>${p.year} · ${p.title}</strong><small>${p.choice}</small></li>`).join('')
    : '<li>Aún no hay registros en el expediente.</li>';
  $('tree-dialog').showModal();
}

function syncAudioButton(on) {
  const btn = $('btn-audio');
  if (!btn) return;
  btn.classList.toggle('active', on);
  btn.textContent = on ? 'Audio On' : 'Audio';
}

function newGame() {
  if (inCutscene) WorldEngine.skipCutscene();
  WorldEngine.setStreetView(false);
  syncAudioButton(NoirAudio.enable());
  S = { node: 'start', stats: { ...START_STATS }, flags: {}, path: [] };
  save();
  renderNode();
}

// ---------- Eventos UI ----------
populateSceneSelector();

$('btn-new').onclick = newGame;
$('btn-continue').onclick = () => {
  syncAudioButton(NoirAudio.enable());
  S = JSON.parse(localStorage.getItem(SAVE_KEY));
  renderNode();
};
$('btn-restart').onclick = newGame;
$('btn-tree').onclick = openTree;
$('btn-end-tree').onclick = openTree;
$('btn-close-tree').onclick = () => $('tree-dialog').close();
$('btn-skip-cine').onclick = () => WorldEngine.skipCutscene();

window.addEventListener('keydown', e => {
  if (!inCutscene) return;
  if (e.key === 'Escape' || e.key === ' ') {
    e.preventDefault();
    WorldEngine.skipCutscene();
  }
});

$('btn-orbit').onclick = () => {
  WorldEngine.toggleAutoOrbit();
  syncCameraUI();
};
$('btn-reset-cam').onclick = () => {
  WorldEngine.cycleCamera();
  syncCameraUI();
};

$('btn-audio').onclick = () => {
  const on = NoirAudio.toggle();
  $('btn-audio').classList.toggle('active', on);
  $('btn-audio').textContent = on ? 'Audio On' : 'Audio';
};

$('btn-sv').onclick = () => {
  const isOpen = WorldEngine.setStreetView(!WorldEngine.isStreetView());
  $('btn-sv').classList.toggle('active', isOpen);
  $('btn-sv').textContent = isOpen ? 'Escena 3D' : 'Street View';
  syncCameraUI();
};

$('scene-select').onchange = e => {
  const place = WorldEngine.flyTo(e.target.value);
  NoirAudio.setSceneAmbience(e.target.value);
  syncStreetViewButton(place);
  syncCameraUI();
};

$('btn-toggle-story').onclick = () => {
  const panel = $('story-panel');
  const collapsed = panel.classList.toggle('collapsed');
  $('btn-toggle-story').textContent = collapsed ? '+' : '−';
};

// Cargador de modelos .glb personalizados (Blender / PES)
function handleGLB(file) {
  if (!file) return;
  WorldEngine.loadGLBFile(file, (err, name) => {
    if (err) { alert('No se pudo cargar el archivo .glb. Verifica que sea glTF 2.0 válido.'); return; }
    $('glb-name').textContent = name.toUpperCase();
    $('glb-scale').value = 1;
    $('glb-rot').value = 0;
    $('glb-alt').value = 0;
    $('glb-bar').classList.remove('hidden');
    syncCameraUI();
  });
}

$('btn-glb').onclick = () => $('input-glb').click();
$('input-glb').onchange = e => { handleGLB(e.target.files[0]); e.target.value = ''; };
$('glb-scale').oninput = e => WorldEngine.updateGLB({ scale: parseFloat(e.target.value) });
$('glb-rot').oninput = e => WorldEngine.updateGLB({ rotDeg: parseFloat(e.target.value) });
$('glb-alt').oninput = e => WorldEngine.updateGLB({ altOffset: parseFloat(e.target.value) });
$('btn-glb-clear').onclick = () => { WorldEngine.clearGLB(); $('glb-bar').classList.add('hidden'); syncCameraUI(); };

addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', e => {
  e.preventDefault();
  const f = [...(e.dataTransfer.files || [])].find(x => /\.(glb|gltf)$/i.test(x.name));
  if (f) handleGLB(f);
});

if (localStorage.getItem(SAVE_KEY)) $('btn-continue').hidden = false;
