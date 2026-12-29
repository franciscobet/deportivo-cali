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
  if (!el) return;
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

function runCutscene(cine, onFinish, cineKeyPrefix = '') {
  if (!cine) {
    if (onFinish) onFinish();
    return;
  }
  inCutscene = true;
  WorldEngine.setStreetView(false);
  $('hud').classList.add('hidden');
  if ($('ow-hud')) $('ow-hud').classList.add('hidden');
  if ($('gta-status')) $('gta-status').classList.add('hidden');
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
  const dlgBox = $('dialogue-box');
  if (dlgBox) dlgBox.classList.add('hidden');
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
      const line = shot.subtitle || cine.subtitle;
      if (line) {
        subEl.textContent = line;
        if (typeof VoiceSystem !== 'undefined' && NoirAudio.isEnabled()) {
          if (cineKeyPrefix) {
            VoiceSystem.playFile(`audio/narration/${cineKeyPrefix}_${idx}.mp3`, line, {
              requireAudio: true, pitch: 0.78, rate: 0.90, showWave: false,
            });
          } else {
            VoiceSystem.speak(line, { requireAudio: true, pitch: 0.78, rate: 0.90 });
          }
        }
      }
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
  if ($('ow-hud')) $('ow-hud').classList.remove('hidden');
  if ($('gta-status')) $('gta-status').classList.remove('hidden');
  $('story-panel').classList.remove('hidden');
  $('story-panel').classList.remove('collapsed');
  $('btn-toggle-story').textContent = '−';

  const currentMode = WorldEngine.getCameraMode();
  const targetMode = (currentMode === 'fp' || currentMode === 'tp') ? currentMode : 'tp';
  const place = WorldEngine.flyTo(n.place, { mode: targetMode });
  $('scene-select').value = n.place;
  NoirAudio.setSceneAmbience(n.place);
  if (typeof OpenWorld !== 'undefined') OpenWorld.enterDistrict(n.place);
  syncStreetViewButton(place);
  syncCameraUI();

  if (typeof syncOpenWorldHud === 'function') syncOpenWorldHud();
  if (changed) {
    if (changed.dinero && $('gta-cash')) {
      $('gta-cash').classList.remove('gta-flash');
      void $('gta-cash').offsetWidth;
      $('gta-cash').classList.add('gta-flash');
    }
    ['aficion', 'prestigio', 'sospecha'].forEach(k => {
      const bar = $(`gta-bar-${k}`);
      if (changed[k] && bar && bar.parentElement) {
        bar.parentElement.classList.remove('gta-flash');
        void bar.parentElement.offsetWidth;
        bar.parentElement.classList.add('gta-flash');
      }
    });
  }
  $('scene-year').textContent = n.year;
  $('scene-chapter').textContent = n.chapter;
  $('scene-title').textContent = n.title;
  $('scene-text').innerHTML = n.text.map(p => `<p>${p}</p>`).join('');

  if (typeof Story2K !== 'undefined') {
    const STATS_2K = {
      start:  { val: '1912',      lbl: 'Fundación · Cali FC' },
      y1965:  { val: '1.ª ★',     lbl: 'Primera estrella' },
      y1978:  { val: 'FINAL',     lbl: 'Copa Libertadores' },
      y1985:  { val: 'ALERTA',    lbl: 'Sombra en la junta' },
      derbi:  { val: 'CLÁSICO',   lbl: 'Pascual Guerrero' },
      y1995:  { val: 'CRISIS',    lbl: 'Intervención y presión' },
      y1999:  { val: 'FINAL',     lbl: 'Libertadores · São Paulo' },
      y2008:  { val: '42.000+',   lbl: 'Estadio Palmaseca' },
      y2021:  { val: '10.ª ★',    lbl: 'Campeón de Colombia' },
    };
    const st = STATS_2K[S.node] || { val: String(n.year), lbl: n.chapter || 'Deportivo Cali' };
    Story2K.triggerChapter({
      year: String(n.year),
      title: n.title,
      kicker: `DEPORTIVO CALI · ${n.chapter}`,
      ltKicker: n.chapter,
      meta: `Santiago de Cali · ${n.year}`,
      statVal: st.val,
      statLbl: st.lbl,
    });
  }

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
  const nodeKey = S.node;
  const n = STORY[nodeKey];
  const choiceIdx = (n.choices || []).indexOf(c);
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
    const prefix = choiceIdx >= 0 ? `cine_${nodeKey}_${choiceIdx}` : '';
    runCutscene(c.cine, () => renderNode(changed), prefix);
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
  if (typeof OpenWorld !== 'undefined') OpenWorld.enterDistrict(e.target.value);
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

// ---------- Sistema de Voz en Español (Web Speech API, suena directo en el navegador) ----------
const VoiceSystem = (() => {
  const synth = typeof window !== 'undefined' && 'speechSynthesis' in window
    ? window.speechSynthesis
    : null;
  let preferredVoice = null;

  function pickVoice() {
    if (!synth) return null;
    const voices = synth.getVoices() || [];
    if (!voices.length) return null;
    // Prioriza acentos caribeños/colombianos y voces neuronales ("Natural", "Neural", "Online", "Google")
    const localeScore = {
      'es-co': 100,
      'es-ve': 92,
      'es-do': 90,
      'es-pr': 90,
      'es-cu': 88,
      'es-pa': 86,
      'es-419': 75,
      'es-us': 72,
      'es-mx': 68,
      'es-ar': 60,
      'es-es': 45,
    };
    const qualityBonus = name => {
      const n = (name || '').toLowerCase();
      let s = 0;
      if (n.includes('natural') || n.includes('neural') || n.includes('online')) s += 45;
      if (n.includes('google')) s += 25;
      if (n.includes('salome') || n.includes('gonzalo') || n.includes('sebastian') ||
          n.includes('emilio') || n.includes('victor') || n.includes('manuel') ||
          n.includes('paola') || n.includes('karina') || n.includes('ramona')) s += 30;
      if (n.includes('espeak') || n.includes('compact')) s -= 40;
      return s;
    };
    const spanish = voices.filter(v => (v.lang || '').toLowerCase().startsWith('es'));
    if (!spanish.length) return voices[0];
    spanish.sort((a, b) => {
      const al = (a.lang || '').toLowerCase();
      const bl = (b.lang || '').toLowerCase();
      const scoreA = (localeScore[al] || 40) + qualityBonus(a.name);
      const scoreB = (localeScore[bl] || 40) + qualityBonus(b.name);
      return scoreB - scoreA;
    });
    return spanish[0];
  }

  if (synth) {
    preferredVoice = pickVoice();
    synth.onvoiceschanged = () => { preferredVoice = pickVoice(); };
  }

  function stop() {
    if (synth) {
      try { synth.cancel(); } catch (_) {}
    }
    const dlg = $('dialogue-box');
    if (dlg) dlg.classList.remove('speaking');
  }

  function speak(text, opts = {}) {
    if (!synth || !text) return;
    if (opts.requireAudio && !NoirAudio.isEnabled()) return;
    stop();
    const u = new SpeechSynthesisUtterance(text);
    const v = preferredVoice || pickVoice();
    if (v) {
      u.voice = v;
      u.lang = v.lang || 'es-CO';
    } else {
      u.lang = 'es-CO';
    }
    u.rate = opts.rate !== undefined ? opts.rate : 1.0;
    u.pitch = opts.pitch !== undefined ? opts.pitch : 1.0;
    u.volume = opts.volume !== undefined ? opts.volume : 1.0;

    const dlg = $('dialogue-box');
    u.onstart = () => { if (dlg && opts.showWave) dlg.classList.add('speaking'); };
    u.onend = () => {
      if (dlg) dlg.classList.remove('speaking');
      if (typeof opts.onEnd === 'function') opts.onEnd();
    };
    u.onerror = () => {
      if (dlg) dlg.classList.remove('speaking');
      if (typeof opts.onEnd === 'function') opts.onEnd();
    };

    try { synth.speak(u); } catch (_) {
      if (typeof opts.onEnd === 'function') opts.onEnd();
    }
  }

  let currentVoiceHowl = null;
  function stopAll() {
    if (currentVoiceHowl) {
      try { currentVoiceHowl.stop(); currentVoiceHowl.unload(); } catch (_) {}
      currentVoiceHowl = null;
    }
    stop();
  }

  function isPlaying() {
    if (currentVoiceHowl && currentVoiceHowl.playing()) return true;
    if (synth && synth.speaking) return true;
    return false;
  }

  function playFile(path, fallbackText, opts = {}) {
    stopAll();
    const dlg = $('dialogue-box');
    if (typeof Howl === 'undefined') {
      speak(fallbackText, opts);
      return;
    }
    const h = new Howl({
      src: [path],
      volume: 1.0,
      onload: () => {
        if (typeof opts.onLoad === 'function') {
          const ms = Math.round((h.duration() || 0) * 1000);
          if (ms > 0) opts.onLoad(ms);
        }
      },
      onloaderror: () => {
        if (currentVoiceHowl === h) currentVoiceHowl = null;
        speak(fallbackText, opts);
      },
      onplay: () => {
        if (dlg && opts.showWave) dlg.classList.add('speaking');
      },
      onend: () => {
        if (dlg) dlg.classList.remove('speaking');
        if (currentVoiceHowl === h) currentVoiceHowl = null;
        if (typeof opts.onEnd === 'function') opts.onEnd();
      },
      onplayerror: () => {
        if (currentVoiceHowl === h) currentVoiceHowl = null;
        speak(fallbackText, opts);
      },
    });
    currentVoiceHowl = h;
    h.play();
  }

  return { speak, playFile, stop: stopAll, isPlaying, supported: Boolean(synth) };
})();

// ---------- Diálogos con voz para los NPCs de las 8 escenas ----------
const NPC_DIALOGUES = {
  fan_cali: {
    name: 'Hincha Verdiblanco', role: 'TRIBUNA · CALI', pitch: 1.08, rate: 1.05,
    lines: [
      '¡Oíme, presi! ¡Vamos mi Cali! Esta verde es de la gente, parce... ¡no se vende ni a bala!',
      'Ve, desde la estrella del sesenta y cinco estamos firmes aquí, llueva o truene.',
      'Cuidado, jefe... que la hinchada tiene memoria, ¿oyó? Nunca olvida quién la defiende.',
    ],
  },
  fan_cali_w: {
    name: 'Socio Fundador', role: 'ASAMBLEA · DEPORTIVO CALI', pitch: 0.94, rate: 0.95,
    lines: [
      'Mire, presidente... este club nació en la Plaza de Cayzedo con las manos limpias. No manche el escudo.',
      'Yo prefiero un título menos... antes que cargar una vergüenza eterna en los periódicos.',
      'Cuando Palmaseca se llena, no hay cartel ni plata en el mundo que compre este orgullo caleño.',
    ],
  },
  fan_boca: {
    name: 'Hincha de Boca', role: 'LA BOMBONERA · 1978', pitch: 0.90, rate: 1.06,
    lines: [
      'Mirá, pibe... en La Bombonera late el cemento. Igual, su equipo tuvo huevos para llegar hasta acá.',
      'Bilardo vino a buscar la Copa, che... pero esta noche se queda en Buenos Aires.',
    ],
  },
  fan_palm: {
    name: 'Torcedor do Palmeiras', role: 'SÃO PAULO · 1999', pitch: 1.04, rate: 1.03,
    lines: [
      'O Deportivo Cali jogou demais, cara... mas o Palestra Itália é um verdadeiro caldeirão!',
      '¡Qué final en São Paulo, mano! En la Libertadores, un solo error te cuesta la vida.',
    ],
  },
  suit: {
    name: 'Directivo de Traje', role: 'JUNTA · OFICINA', pitch: 0.82, rate: 0.90,
    lines: [
      'Vea, presidente... los números no mienten. Si entra plata caliente o limpia, el marcador pregunta después.',
      'Aquí en Cali todo el mundo sabe quién manda en la Torre. Piénselo dos veces antes de firmar.',
      'La Asamblea pide copas... pero la Fiscalía ya le puso el ojo a los libros contables.',
    ],
  },
  suit_brown: {
    name: 'Asesor Financiero', role: 'EXPEDIENTE PRIVADO', pitch: 0.88, rate: 0.94,
    lines: [
      'Oye, hay inversionistas esperando con el cheque en blanco. Solo piden una cosa... silencio total en la junta.',
      'Esos contratos de los noventa todavía queman, hermano. Mejor no remover esa ceniza.',
    ],
  },
  police: {
    name: 'Agente Judicial', role: 'FISCALÍA · SEGURIDAD', pitch: 0.78, rate: 0.95,
    lines: [
      'Siga circulando, por favor... el expediente del fútbol vallecaucano sigue abierto.',
      'Óyeme bien... toda transferencia rara termina tarde o temprano en la Lista Clinton.',
    ],
  },
  guard: {
    name: 'Guardia de Patio', role: 'VILLAHERMOSA', pitch: 0.76, rate: 0.89,
    lines: [
      'Oye... aquí adentro las estrellas no valen nada. Lo único que suena es el radio cuando juega el Cali.',
      'Muchos peces gordos juraron que nunca pisarían este patio... y míralos ahora.',
    ],
  },
  inmate: {
    name: 'Interno de Villahermosa', role: 'PATIO CENTRAL', pitch: 0.84, rate: 0.87,
    lines: [
      '¿Tú también caíste por la plata fácil, compa? El estadio se ve bien lejos desde aquí.',
      'Cuando mete gol el Cali... hasta estos muros de concreto tiemblan un segundo.',
    ],
  },
  press: {
    name: 'Reportero Deportivo', role: 'PRENSA EN VIVO', pitch: 1.12, rate: 1.09,
    lines: [
      '¡Presidente, un segundo! ¿Es cierto que el Cali rechazó plata de origen dudoso?',
      'Cali entero está esperando su respuesta... una sola frase suya es portada mañana.',
    ],
  },
  player_cali: {
    name: 'Capitán del Cali', role: 'PLANTEL PROFESIONAL', pitch: 0.96, rate: 1.03,
    lines: [
      'En la cancha dejamos el alma por el escudo, profe. Usted solo cuide que el vestuario siga limpio.',
      '¡Escuche esa tribuna, presi! La gente nos empuja... hoy ganamos con fútbol.',
    ],
  },
  player_opp: {
    name: 'Rival en Cancha', role: 'EQUIPO VISITANTE', pitch: 0.92, rate: 1.01,
    lines: [
      'Al Cali se le respeta, hermano... pero en una final nadie regala ni un centímetro.',
      'Esta noche se juega al límite. Que gane el que aguante la presión.',
    ],
  },
};

let activeDialogue = { role: 'suit', lineIdx: 0 };

function openNpcDialogue(role, advance = false) {
  const data = NPC_DIALOGUES[role] || NPC_DIALOGUES.suit;
  if (advance && activeDialogue.role === role) {
    activeDialogue.lineIdx = (activeDialogue.lineIdx + 1) % data.lines.length;
  } else if (activeDialogue.role !== role) {
    activeDialogue = { role, lineIdx: Math.floor(Math.random() * data.lines.length) };
  }
  const idx = activeDialogue.lineIdx;
  const text = data.lines[idx];
  $('dlg-role').textContent = data.role;
  $('dlg-name').textContent = data.name;
  $('dlg-text').textContent = `“${text}”`;
  $('dialogue-box').classList.remove('hidden');

  if (!NoirAudio.isEnabled()) {
    syncAudioButton(NoirAudio.enable());
  }
  const voiceFile = `audio/voices/${role}_${idx}.mp3`;
  if (typeof OpenWorld !== 'undefined') OpenWorld.recordTalk(role);
  VoiceSystem.playFile(voiceFile, text, { pitch: data.pitch, rate: data.rate, showWave: true });
}

function talkToNearestNpc() {
  if (inCutscene) return;
  const near = WorldEngine.getNearestNpc ? WorldEngine.getNearestNpc() : null;
  const role = near ? near.role : 'suit';
  openNpcDialogue(role, activeDialogue.role === role && !$('dialogue-box').classList.contains('hidden'));
}

$('btn-talk').onclick = talkToNearestNpc;
$('btn-dlg-close').onclick = () => {
  VoiceSystem.stop();
  $('dialogue-box').classList.add('hidden');
};
$('btn-dlg-repeat').onclick = () => openNpcDialogue(activeDialogue.role, false);
$('btn-dlg-next').onclick = () => openNpcDialogue(activeDialogue.role, true);

$('btn-read-story').onclick = () => {
  if (!S || S.node === 'END') return;
  const nodeKey = S.node;
  const n = STORY[nodeKey];
  if (!n) return;
  if (!NoirAudio.isEnabled()) syncAudioButton(NoirAudio.enable());
  const full = `${n.year}. ${n.title}. ${(n.text || []).join(' ')}`;
  VoiceSystem.playFile(`audio/narration/story_${nodeKey}.mp3`, full, {
    pitch: 0.78, rate: 0.90, showWave: false,
  });
};

window.addEventListener('keydown', e => {
  if (inCutscene) return;
  const tag = (e.target && e.target.tagName) || '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (e.key === 'e' || e.key === 'E') {
    e.preventDefault();
    talkToNearestNpc();
  }
});

// Silenciar voz cuando se apaga el audio o se salta una cinemática
const origSkip = $('btn-skip-cine').onclick;
$('btn-skip-cine').onclick = () => { VoiceSystem.stop(); origSkip(); };
const origAudioClick = $('btn-audio').onclick;
$('btn-audio').onclick = () => {
  origAudioClick();
  if (!NoirAudio.isEnabled()) VoiceSystem.stop();
};

// ---------- Mapa Interactivo OpenStreetMap (Leaflet) ----------
const OsmMap = (() => {
  const COORDS = {
    cayzedo:   { lat: 3.4516,   lng: -76.5320, label: 'Plaza de Cayzedo (1912)', desc: 'Cuna del Cali Football Club y las primeras asambleas de socios.', pin: '1912', noir: false },
    pascual:   { lat: 3.4293,   lng: -76.5411, label: 'Estadio Pascual Guerrero', desc: 'Escenario de la primera estrella de 1965 y noches de gloria.', pin: '65', noir: false },
    bombonera: { lat: -34.6356, lng: -58.3648, label: 'La Bombonera · Buenos Aires', desc: 'Final de la Copa Libertadores 1978 frente a Boca Juniors.', pin: '78', noir: false },
    torre:     { lat: 3.4582,   lng: -76.5284, label: 'Torre de Cali · Centro del Cartel', desc: 'Símbolo del poder y la presión del narcotráfico en los 80 y 90.', pin: '85', noir: true },
    fiscalia:  { lat: 3.4476,   lng: -76.5304, label: 'Palacio de Justicia · Lista Clinton', desc: 'Investigaciones federales, allanamientos y expedientes abiertos.', pin: '95', noir: true },
    saopaulo:  { lat: -23.5275, lng: -46.6785, label: 'Estádio Palestra Itália · São Paulo', desc: 'Final de la Copa Libertadores 1999 contra Palmeiras.', pin: '99', noir: false },
    palmaseca: { lat: 3.5207,   lng: -76.4175, label: 'Estadio Deportivo Cali · Palmaseca', desc: 'La casa propia del club frente a los Farallones.', pin: 'DC', noir: false },
    carcel:    { lat: 3.4326,   lng: -76.5113, label: 'Cárcel de Villahermosa · Cali', desc: 'Final de prisión si la sospecha judicial rebasa el límite.', pin: '!', noir: true },
  };

  let map = null;
  let markers = {};
  let routeLine = null;

  function init() {
    if (map || typeof L === 'undefined') return;
    map = L.map('osm-map', { zoomControl: true }).setView([3.452, -76.515], 12);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    Object.entries(COORDS).forEach(([key, info]) => {
      const icon = L.divIcon({
        className: '',
        html: `<div class="osm-pin ${info.noir ? 'noir' : ''}" data-pin="${key}">${info.pin}</div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });
      const marker = L.marker([info.lat, info.lng], { icon }).addTo(map);
      marker.bindPopup(`
        <div class="osm-popup">
          <h4>${info.label}</h4>
          <p>${info.desc}</p>
          <button type="button" data-osm-go="${key}">Viajar en 3D</button>
        </div>
      `);
      markers[key] = marker;
    });

    map.on('popupopen', e => {
      const btn = e.popup.getElement().querySelector('[data-osm-go]');
      if (btn) {
        btn.onclick = () => {
          const target = btn.getAttribute('data-osm-go');
          close();
          const place = WorldEngine.flyTo(target);
          $('scene-select').value = target;
          NoirAudio.setSceneAmbience(target);
          if (typeof OpenWorld !== 'undefined') OpenWorld.enterDistrict(target);
          syncStreetViewButton(place);
          syncCameraUI();
        };
      }
    });
  }

  function refresh() {
    if (!map) return;
    const activeKey = WorldEngine.getCurrentPlace ? WorldEngine.getCurrentPlace() : 'torre';
    document.querySelectorAll('.osm-pin').forEach(el => {
      el.classList.toggle('active', el.getAttribute('data-pin') === activeKey);
    });
    // Trazar ruta del expediente si hay progreso
    if (routeLine) { map.removeLayer(routeLine); routeLine = null; }
    const pts = [];
    if (S && Array.isArray(S.path) && S.path.length) {
      pts.push([COORDS.cayzedo.lat, COORDS.cayzedo.lng]);
      S.path.forEach(step => {
        const matchKey = Object.keys(STORY).find(k => STORY[k].title === step.title);
        const placeKey = matchKey ? STORY[matchKey].place : null;
        if (placeKey && COORDS[placeKey]) pts.push([COORDS[placeKey].lat, COORDS[placeKey].lng]);
      });
    }
    if (pts.length >= 2) {
      routeLine = L.polyline(pts, { color: '#d69b3a', weight: 3, dashArray: '6, 8', opacity: 0.85 }).addTo(map);
    }
  }

  function focusRegion(region) {
    init();
    if (!map) return;
    if (region === 'cali') {
      map.setView([3.455, -76.505], 12);
    } else if (region === 'bombonera') {
      map.setView([COORDS.bombonera.lat, COORDS.bombonera.lng], 15);
    } else if (region === 'saopaulo') {
      map.setView([COORDS.saopaulo.lat, COORDS.saopaulo.lng], 15);
    } else {
      const bounds = L.latLngBounds(Object.values(COORDS).map(c => [c.lat, c.lng]));
      map.fitBounds(bounds.pad(0.18));
    }
  }

  function open() {
    $('osm-map-wrap').classList.remove('hidden');
    $('btn-osm').classList.add('active');
    init();
    setTimeout(() => {
      if (map) {
        map.invalidateSize();
        refresh();
        focusRegion('cali');
      }
    }, 60);
  }

  function close() {
    $('osm-map-wrap').classList.add('hidden');
    $('btn-osm').classList.remove('active');
  }

  function toggle() {
    if ($('osm-map-wrap').classList.contains('hidden')) open();
    else close();
  }

  return { open, close, toggle, focusRegion, refresh };
})();

$('btn-osm').onclick = OsmMap.toggle;
$('btn-osm-close').onclick = OsmMap.close;
document.querySelectorAll('[data-osm-region]').forEach(btn => {
  btn.onclick = () => OsmMap.focusRegion(btn.getAttribute('data-osm-region'));
});

// ---------- HUD Estilo GTA V (Radar + 3 Barras + Estrellas + Dinero + Banner) ----------
let gtaBannerTimer = null;
function showGtaBanner(kicker, title) {
  const el = $('gta-banner');
  if (!el) return;
  $('gta-banner-kicker').textContent = kicker;
  $('gta-banner-title').textContent = title;
  el.classList.add('active');
  if (gtaBannerTimer) clearTimeout(gtaBannerTimer);
  gtaBannerTimer = setTimeout(() => el.classList.remove('active'), 2600);
}

const BLIP_ANGLES = [
  { x: 26, y: 30 }, { x: 76, y: 34 }, { x: 24, y: 74 }, { x: 74, y: 74 },
  { x: 50, y: 24 }, { x: 18, y: 52 }, { x: 82, y: 54 },
];

function syncOpenWorldHud() {
  if (typeof OpenWorld === 'undefined' || !$('ow-hud')) return;
  const st = OpenWorld.getState();
  const prog = OpenWorld.getProgress();
  const d = OpenWorld.getDistrict(st.currentDistrict);
  const weatherIcons = { rain: '🌧', drizzle: '🌦', clear: '🌙' };
  const hh = String(st.hour ?? 22).padStart(2, '0');
  const totalRoles = typeof NPC_DIALOGUES === 'object' ? Object.keys(NPC_DIALOGUES).length : 12;
  const pct = Math.min(100, Math.round(
    ((prog.discovered / prog.total) * 0.65 + (Math.min(prog.talkedRoles, totalRoles) / totalRoles) * 0.35) * 100
  ));

  $('ow-district').textContent = d ? d.name : st.currentDistrict;
  $('ow-clock').textContent = `${hh}:00 · ${weatherIcons[st.weather] || '🌙'}`;
  $('ow-zones').textContent = `${prog.discovered}/${prog.total}`;
  $('ow-npcs').textContent = `${prog.talkedRoles}/${totalRoles}`;
  $('ow-bar-fill').style.width = `${pct}%`;

  // Radar blips estilo GTA: distritos vecinos alrededor del jugador
  const blipsEl = $('ow-blips');
  if (blipsEl && d) {
    const neighbors = OpenWorld.getNeighbors(d.id);
    blipsEl.innerHTML = neighbors.map((n, i) => {
      const pos = BLIP_ANGLES[i % BLIP_ANGLES.length];
      const cls = n.ambience === 'stadium' ? 'stadium' : (n.ambience === 'noir' ? 'noir' : 'city');
      const unvis = st.discovered.includes(n.id) ? '' : 'undiscovered';
      const shortName = n.name.replace('Estadio ', '').replace('Deportivo Cali · ', '').replace('Estádio ', '').split('·')[0].trim();
      return `<span class="gta-blip ${cls} ${unvis}" style="left:${pos.x}%;top:${pos.y}%"></span>` +
             `<span class="gta-blip-label" style="left:${pos.x}%;top:${pos.y}%">${shortName}</span>`;
    }).join('');
  }

  // Barras GTA V + Estrellas de Sospecha + Dinero
  const stats = (S && S.stats) ? S.stats : START_STATS;
  if ($('gta-bar-aficion')) $('gta-bar-aficion').style.width = `${stats.aficion || 0}%`;
  if ($('gta-bar-prestigio')) $('gta-bar-prestigio').style.width = `${stats.prestigio || 0}%`;
  if ($('gta-bar-sospecha')) $('gta-bar-sospecha').style.width = `${stats.sospecha || 0}%`;
  if ($('gta-cash')) $('gta-cash').textContent = `$${stats.dinero || 0}M`;
  if ($('gta-stars')) {
    const stars = Math.min(5, Math.max(0, Math.round((stats.sospecha || 0) / 18)));
    const spans = $('gta-stars').querySelectorAll('span');
    spans.forEach((sp, i) => sp.classList.toggle('on', i < stars));
    $('gta-stars').classList.toggle('wanted-high', stars >= 4);
  }
}

if (typeof OpenWorld !== 'undefined') {
  OpenWorld.on((evt, payload) => {
    syncOpenWorldHud();
    if (evt === 'district:discovered' && payload && !$('hud').classList.contains('hidden')) {
      showGtaBanner('ZONA DESCUBIERTA · +MAPA', payload.name);
    } else if (evt === 'npc:talked' && payload && !$('hud').classList.contains('hidden')) {
      showGtaBanner(`VOZ REGISTRADA (${payload.total}/12)`, payload.role.replace('_', ' ').toUpperCase());
    }
  });
  syncOpenWorldHud();
}

// Clic en el radar o tecla M abre el Mapa OpenStreetMap (igual que GTA)
const radarBtn = $('gta-radar-btn');
if (radarBtn) radarBtn.onclick = () => OsmMap.toggle();
window.addEventListener('keydown', e => {
  if (inCutscene) return;
  const tag = (e.target && e.target.tagName) || '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (e.key === 'm' || e.key === 'M') {
    e.preventDefault();
    OsmMap.toggle();
  }
});

// Sincronizar barras/estrellas GTA también cada vez que se renderizan las estadísticas
const _origRenderStats = renderStats;
renderStats = function(el, changed) {
  _origRenderStats(el, changed);
  syncOpenWorldHud();
};

// ---------- Prólogo Cinematográfico 2.39:1: Ōllamaliztli (Imágenes + Videos Reales) ----------
const PrologueCinema = (() => {
  const SLIDES = [
    {
      img: 'img/prologue/court.jpg',
      audioIdx: 0,
      stamp: 'c. 1400 a.C. · EL ORIGEN SAGRADO',
      text: 'Hace más de tres mil años, mucho antes del fútbol moderno, en América ya se jugaba con el destino.',
      credit: 'Foto real: Great Ballcourt · Wikimedia Commons (CC BY 2.0)',
      dur: 10000,
    },
    {
      img: 'img/prologue/codex2.jpg',
      audioIdx: 1,
      stamp: 'CÓDICE BORGIA · EL TLACHTLI',
      text: 'Los mexicas lo llamaron Ōllamaliztli. Una cancha de piedra sagrada, en forma de I, donde chocaban el sol y la noche.',
      credit: 'Códice Borgia (dominio público) · Wikimedia Commons',
      dur: 10000,
    },
    {
      img: 'img/prologue/ring.jpg',
      audioIdx: 2,
      stamp: 'TLACHTEMALÁCATL · XOCHIMILCO',
      text: 'Sin manos ni pies. Solo la cadera contra una pelota maciza de hule... y un aro vertical de serpiente como gloria eterna.',
      credit: 'Foto real: Museo Arqueológico de Xochimilco · CC BY-SA 4.0',
      dur: 10000,
    },
    {
      img: 'img/prologue/codex1.jpg',
      audioIdx: 3,
      stamp: 'CÓDICE MAGLIABECHIANO · FOLIO 80R',
      text: 'En los códices antiguos no era solo un deporte: movía tributos, apuestas de nobles, guerras y pactos con los dioses.',
      credit: 'Códice Magliabechiano (dominio público) · Wikimedia Commons',
      dur: 10000,
    },
    {
      img: 'img/prologue/relief.jpg',
      audioIdx: 4,
      stamp: 'RELIEVE RITUAL · SANGRE Y GLORIA',
      text: 'En los muros tallados quedó escrito el precio de la victoria... y el peso de la sangre en la cancha.',
      credit: 'Foto real: Relieve del Juego de Pelota · CC BY-SA 3.0',
      dur: 10000,
    },
    {
      img: 'img/prologue/palma.jpg',
      audioIdx: 5,
      stamp: 'HACIA SANTIAGO DE CALI · 1912',
      text: 'Cambian los siglos. Cambian los imperios. Pero en Santiago de Cali, en 1912, la pelota vuelve a encender el mismo fuego.',
      credit: 'Pieza real: Palma ritual clásica · Museo de América (CC BY-SA 3.0)',
      dur: 10000,
    },
  ];

  let idx = 0;
  let timer = null;
  let progTimer = null;
  let onDone = null;
  let active = false;
  let videoOpen = false;

  function clearTimers() {
    if (timer) { clearTimeout(timer); timer = null; }
    if (progTimer) { clearInterval(progTimer); progTimer = null; }
  }

  function showVideo(ytId = '7_ZTP9K83io') {
    videoOpen = true;
    clearTimers();
    if (typeof VoiceSystem !== 'undefined') VoiceSystem.stop();
    const wrap = $('prol-video-wrap');
    const iframe = $('prol-video');
    wrap.classList.remove('hidden');
    iframe.src = `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0`;
    document.querySelectorAll('[data-yt]').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-yt') === ytId);
    });
  }

  function hideVideo() {
    videoOpen = false;
    const wrap = $('prol-video-wrap');
    const iframe = $('prol-video');
    wrap.classList.add('hidden');
    iframe.src = '';
    renderSlide(idx);
  }

  function renderSlide(i) {
    clearTimers();
    idx = Math.max(0, Math.min(SLIDES.length - 1, i));
    const s = SLIDES[idx];
    const imgEl = $('prol-img');
    imgEl.src = s.img;
    imgEl.classList.remove('kb-a', 'kb-b');
    void imgEl.offsetWidth;
    imgEl.classList.add(idx % 2 === 0 ? 'kb-a' : 'kb-b');

    $('prol-reel').textContent = `PRÓLOGO · c. 1500 · PLANO ${idx + 1}/${SLIDES.length}`;
    $('prol-stamp').textContent = s.stamp;
    $('prol-subtitle').textContent = s.text;
    $('prol-credit').textContent = s.credit;
    $('btn-prol-prev').disabled = idx === 0;
    $('btn-prol-next').textContent = idx === SLIDES.length - 1 ? 'Ir a 1912 ▸' : 'Siguiente ▸';

    const fill = $('prol-progress-fill');
    fill.style.width = '0%';
    const start = performance.now();
    let expectedDur = s.dur;
    const mySlideIdx = idx;
    let advanced = false;

    const advanceSlide = () => {
      if (advanced || !active || videoOpen || idx !== mySlideIdx) return;
      advanced = true;
      clearTimers();
      fill.style.width = '100%';
      if (idx + 1 < SLIDES.length) renderSlide(idx + 1);
      else finish();
    };

    progTimer = setInterval(() => {
      const pct = Math.min(99, ((performance.now() - start) / expectedDur) * 100);
      fill.style.width = `${pct.toFixed(1)}%`;
    }, 60);

    if (typeof NoirAudio !== 'undefined' && NoirAudio.isEnabled() && typeof VoiceSystem !== 'undefined') {
      const aIdx = s.audioIdx !== undefined ? s.audioIdx : idx;
      VoiceSystem.playFile(`audio/narration/prologue_${aIdx}.mp3`, s.text, {
        requireAudio: true,
        pitch: 0.78,
        rate: 0.90,
        showWave: false,
        onLoad: ms => {
          // Ajusta la barra de progreso a la duración real del audio + breve respiro
          expectedDur = Math.max(s.dur * 0.7, ms + 600);
        },
        onEnd: () => {
          if (!active || videoOpen || idx !== mySlideIdx) return;
          if (timer) clearTimeout(timer);
          timer = setTimeout(advanceSlide, 550);
        },
      });
      // Límite de seguridad por si la red tarda o no hay audio disponible
      timer = setTimeout(advanceSlide, Math.max(16000, s.dur + 6000));
    } else {
      timer = setTimeout(advanceSlide, s.dur);
    }
  }

  function start(cb) {
    onDone = cb || null;
    active = true;
    videoOpen = false;
    $('screen-start').classList.remove('active');
    $('hud').classList.add('hidden');
    if ($('ow-hud')) $('ow-hud').classList.add('hidden');
    if ($('gta-status')) $('gta-status').classList.add('hidden');
    $('story-panel').classList.add('hidden');
    $('prol-video-wrap').classList.add('hidden');
    $('prol-video').src = '';
    $('prologue-cinema').classList.remove('hidden');

    if (typeof NoirAudio !== 'undefined' && !NoirAudio.isEnabled()) {
      syncAudioButton(NoirAudio.enable());
    }
    renderSlide(0);
  }

  function finish() {
    if (!active) return;
    active = false;
    videoOpen = false;
    clearTimers();
    if (typeof VoiceSystem !== 'undefined') VoiceSystem.stop();
    $('prol-video').src = '';
    $('prol-video-wrap').classList.add('hidden');
    $('prologue-cinema').classList.add('hidden');
    const cb = onDone;
    onDone = null;
    if (cb) cb();
  }

  return {
    start,
    finish,
    next: () => { if (idx + 1 < SLIDES.length) renderSlide(idx + 1); else finish(); },
    prev: () => { if (idx > 0) renderSlide(idx - 1); },
    showVideo,
    hideVideo,
    isActive: () => active,
  };
})();

if ($('btn-prologue')) {
  $('btn-prologue').onclick = () => {
    window.location.href = 'azteca-match.html?v=unificada';
  };
}
if ($('btn-new')) {
  $('btn-new').onclick = () => {
    window.location.href = 'azteca-match.html?next=game&v=unificada';
  };
}
if ($('btn-prol-skip')) $('btn-prol-skip').onclick = () => PrologueCinema.finish();
if ($('btn-prol-prev')) $('btn-prol-prev').onclick = () => PrologueCinema.prev();
if ($('btn-prol-next')) $('btn-prol-next').onclick = () => PrologueCinema.next();

if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('skipPrologue') === '1') {
  setTimeout(() => newGame(), 80);
}
if ($('btn-prol-video')) $('btn-prol-video').onclick = () => PrologueCinema.showVideo('7_ZTP9K83io');
if ($('btn-prol-back-slides')) $('btn-prol-back-slides').onclick = () => PrologueCinema.hideVideo();
document.querySelectorAll('[data-yt]').forEach(btn => {
  btn.onclick = () => PrologueCinema.showVideo(btn.getAttribute('data-yt'));
});
window.addEventListener('keydown', e => {
  if (!PrologueCinema.isActive()) return;
  if (e.key === 'Escape' || e.key === ' ') {
    e.preventDefault();
    PrologueCinema.finish();
  }
});




