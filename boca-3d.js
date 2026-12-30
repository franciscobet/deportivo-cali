/* boca-3d.js — Motor 3D en Three.js para los campeonatos históricos de Boca Juniors (1931 / 1919)
 * Estadio histórico de tablones (Brandsen y Del Crucero 1931 / Ministro Brin y Sengüel 1919)
 * 22 jugadores articulados (11 vs 11), balón de cuero cosido, cámara Broadcast/Dinámica/Táctica,
 * soporte Xbox Gamepad, controles táctiles y 4K UHD para TV.
 */
(() => {
  'use strict';

  const PITCH_L = 88; // eje X (-44..44)
  const PITCH_W = 58; // eje Z (-29..29)
  const HALF_L = PITCH_L / 2;
  const HALF_W = PITCH_W / 2;
  const GOAL_W = 8.4;
  const GOAL_H = 2.8;
  const GOAL_D = 2.4;
  const MATCH_REAL_SEC = 105; // ~1:45 real para los 90' de juego

  // Colores de camiseta históricos por rival
  const KIT_COLORS = {
    'River Plate':        { shirt: 0xf4f2ee, stripe: 0xc81f2a, shorts: 0x161618, socks: 0xf4f2ee, sash: true },
    'Independiente':      { shirt: 0xc41e2a, stripe: 0x9b121c, shorts: 0x18254d, socks: 0xc41e2a },
    'Racing Club':        { shirt: 0x74b9e6, stripe: 0xf4f6f8, shorts: 0x162447, socks: 0x74b9e6 },
    'San Lorenzo':        { shirt: 0x1c2f63, stripe: 0xb9222b, shorts: 0x132042, socks: 0x1c2f63 },
    'Huracán':            { shirt: 0xf4f2ee, stripe: 0xc81f2a, shorts: 0x1b1b1d, socks: 0xf4f2ee },
    'Estudiantes (LP)':   { shirt: 0xc81e2a, stripe: 0xf4f2ee, shorts: 0x141416, socks: 0xc81e2a },
    'Gimnasia y Esgrima': { shirt: 0xf4f4f6, stripe: 0x1f3a6e, shorts: 0x1f3a6e, socks: 0xf4f4f6 },
    'Chacarita Juniors':  { shirt: 0xc81e2a, stripe: 0x161618, shorts: 0x161618, socks: 0xc81e2a },
    'Vélez Sarsfield':    { shirt: 0xf4f6f8, stripe: 0x1e4a8c, shorts: 0xf4f6f8, socks: 0x1e4a8c },
    'Ferro Carril Oeste': { shirt: 0x1e7a44, stripe: 0xf4f4f4, shorts: 0x14532d, socks: 0x1e7a44 },
    'Argentinos Juniors': { shirt: 0xc9252d, stripe: 0xf4f4f4, shorts: 0xf4f4f4, socks: 0xc9252d },
    'Lanús':              { shirt: 0x6b1d2f, stripe: 0x8a283d, shorts: 0x4b1220, socks: 0x6b1d2f },
    'Platense':           { shirt: 0xf2ede4, stripe: 0x5c3c22, shorts: 0x4a2f1a, socks: 0xf2ede4 },
    'Quilmes':            { shirt: 0xf4f5f7, stripe: 0x1b3461, shorts: 0x1b3461, socks: 0xf4f5f7 },
    'Talleres (RdE)':     { shirt: 0xc81f2a, stripe: 0xf4f4f4, shorts: 0x18181a, socks: 0xc81f2a },
    'Tigre':              { shirt: 0x1b3878, stripe: 0xc42029, shorts: 0x122654, socks: 0x1b3878 },
    'Atlanta':            { shirt: 0x1d3f82, stripe: 0xf2c94c, shorts: 0x162e5e, socks: 0x1d3f82 },
    'Porteño':            { shirt: 0x1e3a8a, stripe: 0xf4f4f6, shorts: 0x1e3a8a, socks: 0x1e3a8a },
    'Eureka':             { shirt: 0x2d6a4f, stripe: 0xf4f1ea, shorts: 0x1b4332, socks: 0x2d6a4f },
    'Sportivo Almagro':   { shirt: 0x1d4ed8, stripe: 0x111827, shorts: 0x111827, socks: 0x1d4ed8 },
  };
  const BOCA_KIT = { shirt: 0x0b2a6d, stripe: 0xf5c230, shorts: 0x091f52, socks: 0x0b2a6d, band: true };

  function compute4KPixelRatio(w, h) {
    const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || Math.min(w, h) < 620;
    if (isMobile) return Math.min(window.devicePixelRatio || 1, 1.5);
    const params = new URLSearchParams(window.location.search);
    if (params.get('tv') === '4k' || w >= 1920) {
      return Math.min(Math.max(window.devicePixelRatio || 1, 3840 / Math.max(w, 1)), 2.5);
    }
    return Math.min(window.devicePixelRatio || 1, 2);
  }

  function makePitchTexture() {
    const c = document.createElement('canvas');
    c.width = 2048; c.height = 1360;
    const ctx = c.getContext('2d');

    // Base césped histórico con franjas de corte
    const stripes = 14;
    const sw = c.width / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#2f6a34' : '#37773c';
      ctx.fillRect(i * sw, 0, sw + 1, c.height);
    }

    // Textura fina sutil / desgaste en el centro y áreas
    for (let i = 0; i < 6500; i++) {
      const x = Math.random() * c.width;
      const y = Math.random() * c.height;
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,250,220,0.035)' : 'rgba(15,35,15,0.05)';
      ctx.fillRect(x, y, 2 + Math.random() * 5, 2 + Math.random() * 4);
    }
    // Parche de tierra gastada frente a los arcos (muy típico de 1931/1919)
    const drawDirt = (x, y, rx, ry) => {
      const g = ctx.createRadialGradient(x, y, 8, x, y, rx);
      g.addColorStop(0, 'rgba(122, 96, 62, 0.34)');
      g.addColorStop(1, 'rgba(122, 96, 62, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    };
    drawDirt(110, c.height / 2, 130, 150);
    drawDirt(c.width - 110, c.height / 2, 130, 150);
    drawDirt(c.width / 2, c.height / 2, 95, 95);

    // Líneas de cal
    const padX = 76, padY = 64;
    const fw = c.width - padX * 2, fh = c.height - padY * 2;
    ctx.strokeStyle = 'rgba(246, 243, 232, 0.92)';
    ctx.lineWidth = 9;
    ctx.strokeRect(padX, padY, fw, fh);

    // Línea media y círculo central
    ctx.beginPath();
    ctx.moveTo(c.width / 2, padY);
    ctx.lineTo(c.width / 2, padY + fh);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(c.width / 2, c.height / 2, 145, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#f6f3e8';
    ctx.beginPath(); ctx.arc(c.width / 2, c.height / 2, 12, 0, Math.PI * 2); ctx.fill();

    // Áreas grandes y chicas
    const boxW = 290, boxH = 620;
    const smW = 104, smH = 290;
    ctx.strokeRect(padX, (c.height - boxH) / 2, boxW, boxH);
    ctx.strokeRect(c.width - padX - boxW, (c.height - boxH) / 2, boxW, boxH);
    ctx.strokeRect(padX, (c.height - smH) / 2, smW, smH);
    ctx.strokeRect(c.width - padX - smW, (c.height - smH) / 2, smW, smH);

    // Puntos de penal y medialunas
    ctx.beginPath(); ctx.arc(padX + 205, c.height / 2, 10, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(c.width - padX - 205, c.height / 2, 10, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(padX + 205, c.height / 2, 130, -0.78, 0.78); ctx.stroke();
    ctx.beginPath(); ctx.arc(c.width - padX - 205, c.height / 2, 130, Math.PI - 0.78, Math.PI + 0.78); ctx.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    return tex;
  }

  function makeBallTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#8b572a';
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = '#3b210e';
    ctx.lineWidth = 5;
    for (let x = 0; x <= 512; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke();
    }
    for (let y = 64; y < 256; y += 64) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
    }
    // Costura clara central (balón clásico de tiento de 1931)
    ctx.strokeStyle = '#e5cfa5';
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 7]);
    ctx.beginPath(); ctx.moveTo(0, 128); ctx.lineTo(512, 128); ctx.stroke();
    return new THREE.CanvasTexture(c);
  }

  function makeShirtTexture(kit) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#' + kit.shirt.toString(16).padStart(6, '0');
    ctx.fillRect(0, 0, 256, 256);
    const sc = '#' + kit.stripe.toString(16).padStart(6, '0');
    if (kit.band) {
      // Franja horizontal azul y oro clásica de Boca Juniors
      ctx.fillStyle = sc;
      ctx.fillRect(0, 96, 256, 68);
    } else if (kit.sash) {
      ctx.strokeStyle = sc;
      ctx.lineWidth = 46;
      ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(276, 256); ctx.stroke();
    } else {
      ctx.fillStyle = sc;
      for (let x = 16; x < 256; x += 64) {
        ctx.fillRect(x, 0, 28, 256);
      }
    }
    return new THREE.CanvasTexture(c);
  }

  function makeWoodTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#4e3724';
    ctx.fillRect(0, 0, 512, 256);
    for (let y = 0; y < 256; y += 16) {
      ctx.fillStyle = y % 32 === 0 ? '#5c412b' : '#46301f';
      ctx.fillRect(0, y, 512, 14);
      ctx.fillStyle = 'rgba(20,12,6,0.55)';
      ctx.fillRect(0, y + 14, 512, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 2);
    return tex;
  }

  function createBoca3D(container, callbacks = {}) {
    const state = {
      running: false,
      paused: false,
      eraYear: '1931',
      opponent: 'Chacarita Juniors',
      isHome: true,
      styleId: 'positional_play',
      bocaScore: 0,
      oppScore: 0,
      matchSec: 0,
      camMode: 0, // 0: Broadcast, 1: Dinámica, 2: Táctica Alta
      shake: 0,
      goalCooldown: 0,
      kickoffCooldown: 0,
      keys: {},
      touchMove: { x: 0, z: 0 },
      touchSprint: false,
      muted: false,
      lastTime: performance.now(),
      controlledIdx: 9, // delantero/10 controlado por el usuario
      ballOwner: null,
      audioCtx: null,
    };

    // Audio Web sintetizado (bombo, silbato, hinchada)
    function ensureAudio() {
      if (!state.audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) state.audioCtx = new AC();
      }
      if (state.audioCtx && state.audioCtx.state === 'suspended') state.audioCtx.resume();
    }
    function playWhistle(len = 0.28) {
      if (state.muted || !state.audioCtx) return;
      const now = state.audioCtx.currentTime;
      const osc = state.audioCtx.createOscillator();
      const lfo = state.audioCtx.createOscillator();
      const lfoG = state.audioCtx.createGain();
      const g = state.audioCtx.createGain();
      osc.type = 'sine'; osc.frequency.setValueAtTime(2850, now);
      lfo.frequency.setValueAtTime(34, now); lfoG.gain.setValueAtTime(140, now);
      lfo.connect(lfoG); lfoG.connect(osc.frequency);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.02);
      g.gain.setValueAtTime(0.1, now + len - 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, now + len);
      osc.connect(g); g.connect(state.audioCtx.destination);
      osc.start(now); lfo.start(now);
      osc.stop(now + len + 0.02); lfo.stop(now + len + 0.02);
    }
    function playBombo(pitch = 64, vol = 0.28) {
      if (state.muted || !state.audioCtx) return;
      const now = state.audioCtx.currentTime;
      const osc = state.audioCtx.createOscillator();
      const g = state.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(pitch * 1.45, now);
      osc.frequency.exponentialRampToValueAtTime(pitch, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(pitch * 0.55, now + 0.36);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc.connect(g); g.connect(state.audioCtx.destination);
      osc.start(now); osc.stop(now + 0.42);
    }
    function playKick() {
      if (state.muted || !state.audioCtx) return;
      const now = state.audioCtx.currentTime;
      const osc = state.audioCtx.createOscillator();
      const g = state.audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.09);
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(g); g.connect(state.audioCtx.destination);
      osc.start(now); osc.stop(now + 0.12);
    }
    function playCrowdRoar(dur = 1.6) {
      if (state.muted || !state.audioCtx) return;
      const len = Math.floor(state.audioCtx.sampleRate * dur);
      const buf = state.audioCtx.createBuffer(1, len, state.audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.5;
      const src = state.audioCtx.createBufferSource();
      src.buffer = buf;
      const filter = state.audioCtx.createBiquadFilter();
      filter.type = 'bandpass'; filter.frequency.value = 540; filter.Q.value = 0.7;
      const g = state.audioCtx.createGain();
      const now = state.audioCtx.currentTime;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.22, now + 0.18);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(filter); filter.connect(g); g.connect(state.audioCtx.destination);
      src.start(now);
    }

    // ---------- Escena Three.js ----------
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1f2838);
    scene.fog = new THREE.FogExp2(0x283142, 0.0068);

    const w0 = container.clientWidth || window.innerWidth;
    const h0 = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(44, w0 / h0, 0.5, 420);
    camera.position.set(0, 34, 48);

    const renderer = window.GfxUltra
      ? GfxUltra.createUltraRenderer({ width: w0, height: h0, exposure: 1.12 }).renderer
      : new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    if (!window.GfxUltra) {
      renderer.setPixelRatio(compute4KPixelRatio(w0, h0));
      renderer.setSize(w0, h0);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
    }
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const ultraPipe = window.GfxUltra
      ? GfxUltra.createUltraPipeline(renderer, scene, camera, {
          width: w0, height: h0,
          bloomStrength: 0.22, bloomRadius: 0.38, bloomThreshold: 0.85,
          contrast: 1.06, saturation: 1.14, warmth: 0.035, vignette: 0.22,
        })
      : null;

    // Reflejos IBL de atardecer dorado (aproximación ligera a iluminación global)
    if (window.GfxUltra) {
      const env = GfxUltra.createSkyEnvMap(renderer, { topColor: 0xffd58f, midColor: 0x2c4268, botColor: 0x1a2c1b });
      if (env) scene.environment = env;
    }

    // Iluminación atardecer dorado histórico (1931/1919)
    const hemi = new THREE.HemisphereLight(0xfde8bf, 0x263a28, 0.72);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xffe1a8, 1.45);
    sun.position.set(38, 62, 34);
    sun.castShadow = true;
    const shSize = window.GfxUltra ? GfxUltra.getShadowSize(renderer, w0, h0) : 2048;
    sun.shadow.mapSize.set(shSize, shSize);
    sun.shadow.camera.left = -58; sun.shadow.camera.right = 58;
    sun.shadow.camera.top = 44; sun.shadow.camera.bottom = -44;
    sun.shadow.camera.near = 10; sun.shadow.camera.far = 160;
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    const rim = new THREE.DirectionalLight(0x7aa4e6, 0.35);
    rim.position.set(-40, 28, -32);
    scene.add(rim);

    // Suelo exterior alrededor de la cancha
    const surround = new THREE.Mesh(
      new THREE.PlaneGeometry(240, 200),
      new THREE.MeshStandardMaterial({ color: 0x233322, roughness: 0.96 })
    );
    surround.rotation.x = -Math.PI / 2;
    surround.position.y = -0.04;
    surround.receiveShadow = true;
    scene.add(surround);

    // Cancha con textura de césped y cal
    const pitchTex = makePitchTexture();
    if (window.GfxUltra) GfxUltra.applyMaxAnisotropy(renderer, pitchTex);
    const pitch = new THREE.Mesh(
      new THREE.PlaneGeometry(PITCH_L + 8, PITCH_W + 7),
      new THREE.MeshStandardMaterial({ map: pitchTex, roughness: 0.86, metalness: 0.02 })
    );
    pitch.rotation.x = -Math.PI / 2;
    pitch.receiveShadow = true;
    scene.add(pitch);

    // ---------- Arcos con redes 3D ----------
    const postMat = new THREE.MeshStandardMaterial({ color: 0xf0ece0, roughness: 0.5, metalness: 0.15 });
    const netMat = new THREE.MeshBasicMaterial({ color: 0xe6e2d5, wireframe: true, transparent: true, opacity: 0.42 });
    function buildGoal(sign) {
      const g = new THREE.Group();
      const x = sign * HALF_L;
      const postGeo = new THREE.CylinderGeometry(0.11, 0.11, GOAL_H, 10);
      const p1 = new THREE.Mesh(postGeo, postMat); p1.position.set(x, GOAL_H / 2, -GOAL_W / 2); p1.castShadow = true; g.add(p1);
      const p2 = new THREE.Mesh(postGeo, postMat); p2.position.set(x, GOAL_H / 2, GOAL_W / 2); p2.castShadow = true; g.add(p2);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, GOAL_W + 0.2, 10), postMat);
      bar.rotation.x = Math.PI / 2; bar.position.set(x, GOAL_H, 0); bar.castShadow = true; g.add(bar);
      const backNet = new THREE.Mesh(new THREE.BoxGeometry(GOAL_D, GOAL_H, GOAL_W), netMat);
      backNet.position.set(x + sign * (GOAL_D / 2), GOAL_H / 2, 0);
      g.add(backNet);
      scene.add(g);
    }
    buildGoal(-1);
    buildGoal(1);

    // ---------- Estadio histórico de tablones de madera (Brandsen y Del Crucero) ----------
    const woodMat = new THREE.MeshStandardMaterial({ map: makeWoodTexture(), roughness: 0.9 });
    const blueBannerMat = new THREE.MeshStandardMaterial({ color: 0x0b2a6d, roughness: 0.8 });
    const goldBannerMat = new THREE.MeshStandardMaterial({ color: 0xf5c230, roughness: 0.65 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x2b2d30, roughness: 0.5, metalness: 0.65 });

    const crowdGroup = new THREE.Group();
    scene.add(crowdGroup);
    const spectatorColors = [0x0b2a6d, 0xf5c230, 0xd8d0c0, 0x2a2420, 0x5f4632, 0xc8a464, 0x16397d];

    function buildStand(side) {
      const tiers = 7;
      const isLong = side === 'N' || side === 'S';
      const len = isLong ? PITCH_L + 10 : PITCH_W + 10;
      const stand = new THREE.Group();

      for (let t = 0; t < tiers; t++) {
        const y = 0.7 + t * 1.15;
        const dist = (isLong ? HALF_W + 7.5 : HALF_L + 7.5) + t * 1.65;
        const step = new THREE.Mesh(
          new THREE.BoxGeometry(isLong ? len : 1.7, 1.1, isLong ? 1.7 : len),
          woodMat
        );
        step.receiveShadow = true;
        step.castShadow = true;
        if (side === 'N') step.position.set(0, y, -dist);
        if (side === 'S') step.position.set(0, y, dist);
        if (side === 'W') step.position.set(-dist, y, 0);
        if (side === 'E') step.position.set(dist, y, 0);
        stand.add(step);

        // Espectadores en los tablones
        const count = isLong ? 28 : 18;
        for (let i = 0; i < count; i++) {
          if (Math.random() < 0.22) continue;
          const u = -len / 2 + 2.2 + (i / (count - 1)) * (len - 4.4) + (Math.random() - 0.5) * 1.1;
          const mat = new THREE.MeshLambertMaterial({ color: spectatorColors[Math.floor(Math.random() * spectatorColors.length)] });
          const sp = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.05, 0.48), mat);
          if (side === 'N') sp.position.set(u, y + 0.95, -dist + 0.15);
          if (side === 'S') sp.position.set(u, y + 0.95, dist - 0.15);
          if (side === 'W') sp.position.set(-dist + 0.15, y + 0.95, u);
          if (side === 'E') sp.position.set(dist - 0.15, y + 0.95, u);
          sp.userData.baseY = sp.position.y;
          sp.userData.phase = Math.random() * Math.PI * 2;
          crowdGroup.add(sp);
        }
      }

      // Cartel/bandera azul y oro en el frente de cada tribuna
      const bDist = (isLong ? HALF_W + 6.5 : HALF_L + 6.5);
      const bTop = new THREE.Mesh(new THREE.BoxGeometry(isLong ? len : 0.25, 0.65, isLong ? 0.25 : len), blueBannerMat);
      const bMid = new THREE.Mesh(new THREE.BoxGeometry(isLong ? len : 0.28, 0.42, isLong ? 0.28 : len), goldBannerMat);
      if (side === 'N') { bTop.position.set(0, 0.85, -bDist); bMid.position.set(0, 0.85, -bDist + 0.02); }
      if (side === 'S') { bTop.position.set(0, 0.85, bDist); bMid.position.set(0, 0.85, bDist - 0.02); }
      if (side === 'W') { bTop.position.set(-bDist, 0.85, 0); bMid.position.set(-bDist + 0.02, 0.85, 0); }
      if (side === 'E') { bTop.position.set(bDist, 0.85, 0); bMid.position.set(bDist - 0.02, 0.85, 0); }
      stand.add(bTop, bMid);

      // Techo de chapa en la tribuna Norte (histórica oficial)
      if (side === 'N') {
        const roof = new THREE.Mesh(new THREE.BoxGeometry(len + 2, 0.35, 13), ironMat);
        roof.position.set(0, 11.4, -(HALF_W + 13.5));
        roof.rotation.x = 0.08;
        roof.castShadow = true;
        stand.add(roof);
        for (let x = -len / 2 + 4; x <= len / 2 - 4; x += 18) {
          const p = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 11.2, 6), ironMat);
          p.position.set(x, 5.6, -(HALF_W + 7.8));
          stand.add(p);
        }
      }

      scene.add(stand);
    }
    buildStand('N');
    buildStand('S');
    buildStand('W');
    buildStand('E');

    // Torres de iluminación vintage en las 4 esquinas
    const lampMat = new THREE.MeshBasicMaterial({ color: 0xffe8a3 });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.45, 24, 6), ironMat);
      pole.position.set(sx * (HALF_L + 16), 12, sz * (HALF_W + 16));
      scene.add(pole);
      const head = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.8, 0.8), lampMat);
      head.position.set(sx * (HALF_L + 15.6), 24, sz * (HALF_W + 15.6));
      head.lookAt(0, 0, 0);
      scene.add(head);
    });

    // ---------- Balón de cuero cosido 1931 ----------
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 20, 16),
      new THREE.MeshStandardMaterial({ map: makeBallTexture(), roughness: 0.65, metalness: 0.05 })
    );
    ball.castShadow = true;
    ball.position.set(0, 0.36, 0);
    scene.add(ball);
    const ballVel = new THREE.Vector3(0, 0, 0);

    // Aro selector dorado para el jugador que controlas
    const selectRing = new THREE.Mesh(
      new THREE.RingGeometry(0.92, 1.24, 32),
      new THREE.MeshBasicMaterial({ color: 0xf5c230, side: THREE.DoubleSide, transparent: true, opacity: 0.92 })
    );
    selectRing.rotation.x = -Math.PI / 2;
    selectRing.position.y = 0.06;
    scene.add(selectRing);

    // ---------- 22 Jugadores 3D articulados ----------
    const formations = [
      { role: 'GK', x: -39, z: 0 },
      { role: 'DF', x: -27, z: -15 }, { role: 'DF', x: -28, z: -5 }, { role: 'DF', x: -28, z: 5 }, { role: 'DF', x: -27, z: 15 },
      { role: 'MF', x: -14, z: -13 }, { role: 'MF', x: -16, z: 0 }, { role: 'MF', x: -14, z: 13 },
      { role: 'FW', x: -5, z: -11 }, { role: 'FW', x: -2.5, z: 0 }, { role: 'FW', x: -5, z: 11 },
    ];

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9a984, roughness: 0.75 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e1610, roughness: 0.9 });
    const bootMat = new THREE.MeshStandardMaterial({ color: 0x181310, roughness: 0.85 });

    const bocaPlayers = [];
    const oppPlayers = [];
    let oppShirtMat = null, oppShortsMat = null, oppSocksMat = null;

    const aoTex = window.GfxUltra ? GfxUltra.makeContactShadowTexture() : null;
    const aoMat = aoTex ? new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false }) : null;

    function createPlayerMesh(shirtMat, shortsMat, socksMat) {
      const g = new THREE.Group();
      if (aoMat) {
        const aoDisc = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.55), aoMat);
        aoDisc.rotation.x = -Math.PI / 2;
        aoDisc.position.y = 0.03;
        g.add(aoDisc);
      }
      const legGeo = new THREE.BoxGeometry(0.24, 0.72, 0.24);
      const legL = new THREE.Mesh(legGeo, socksMat); legL.position.set(-0.16, 0.42, 0); legL.castShadow = true;
      const legR = new THREE.Mesh(legGeo, socksMat); legR.position.set(0.16, 0.42, 0); legR.castShadow = true;
      const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.36), bootMat); bootL.position.set(0, -0.34, 0.06); legL.add(bootL);
      const bootR = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.36), bootMat); bootR.position.set(0, -0.34, 0.06); legR.add(bootR);
      const shorts = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.38, 0.38), shortsMat); shorts.position.y = 0.88; shorts.castShadow = true;
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.74, 0.36), shirtMat); torso.position.y = 1.38; torso.castShadow = true;
      const armGeo = new THREE.BoxGeometry(0.18, 0.62, 0.18);
      const armL = new THREE.Mesh(armGeo, shirtMat); armL.position.set(-0.44, 1.36, 0); armL.castShadow = true;
      const armR = new THREE.Mesh(armGeo, shirtMat); armR.position.set(0.44, 1.36, 0); armR.castShadow = true;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 10), skinMat); head.position.y = 1.98; head.castShadow = true;
      const hair = new THREE.Mesh(new THREE.SphereGeometry(0.235, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat); hair.position.y = 2.01;
      g.add(legL, legR, shorts, torso, armL, armR, head, hair);
      g.userData = { legL, legR, armL, armR, torso, shirtMesh: torso, shortsMesh: shorts, head, hair, bootL, bootR };
      scene.add(g);
      return g;
    }

    const bocaShirtMat = new THREE.MeshStandardMaterial({ map: makeShirtTexture(BOCA_KIT), roughness: 0.75 });
    const bocaShortsMat = new THREE.MeshStandardMaterial({ color: BOCA_KIT.shorts, roughness: 0.8 });
    const bocaSocksMat = new THREE.MeshStandardMaterial({ color: BOCA_KIT.socks, roughness: 0.85 });

    oppShirtMat = new THREE.MeshStandardMaterial({ map: makeShirtTexture(KIT_COLORS['Chacarita Juniors']), roughness: 0.75 });
    oppShortsMat = new THREE.MeshStandardMaterial({ color: 0x161618, roughness: 0.8 });
    oppSocksMat = new THREE.MeshStandardMaterial({ color: 0xc81e2a, roughness: 0.85 });

    formations.forEach((f, i) => {
      const bm = createPlayerMesh(bocaShirtMat, bocaShortsMat, bocaSocksMat);
      bocaPlayers.push({ mesh: bm, homeX: f.x, homeZ: f.z, role: f.role, idx: i, team: 'boca', stride: Math.random() * 6, vx: 0, vz: 0 });
      const om = createPlayerMesh(oppShirtMat, oppShortsMat, oppSocksMat);
      oppPlayers.push({ mesh: om, homeX: -f.x, homeZ: -f.z, role: f.role, idx: i, team: 'opp', stride: Math.random() * 6, vx: 0, vz: 0 });
    });

    // Aplicar skin personalizada guardada en creator.html (si existe)
    let customPaceMult = 1.0;
    try {
      const cp = JSON.parse(localStorage.getItem('dc_custom_player_v1') || 'null');
      const heroP = bocaPlayers[9];
      if (cp && heroP) {
        const hScale = (cp.height || 180) / 180;
        const wMap = { slim: 0.9, athletic: 1.0, power: 1.12, tank: 1.24 };
        const wScale = wMap[cp.build] || 1.0;
        heroP.mesh.scale.set(wScale, hScale, wScale);
        if (cp.skin) heroP.mesh.userData.head.material = new THREE.MeshStandardMaterial({ color: cp.skin, roughness: 0.65 });
        if (cp.hairColor) heroP.mesh.userData.hair.material = new THREE.MeshStandardMaterial({ color: cp.hairColor, roughness: 0.85 });
        if (cp.boots) {
          const bMat = new THREE.MeshStandardMaterial({ color: cp.boots, roughness: 0.45 });
          heroP.mesh.userData.bootL.material = bMat;
          heroP.mesh.userData.bootR.material = bMat;
        }
        if (cp.acc === 'headband') {
          const hb = new THREE.Mesh(new THREE.TorusGeometry(0.232, 0.024, 8, 24), new THREE.MeshStandardMaterial({ color: 0xf5c230 }));
          hb.rotation.x = Math.PI / 2; hb.position.y = 2.08;
          heroP.mesh.add(hb);
        }
        if (cp.acc === 'band') {
          const cb = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.2), new THREE.MeshStandardMaterial({ color: 0xf5c230 }));
          cb.position.set(-0.44, 1.48, 0);
          heroP.mesh.add(cb);
        }
        if (cp.stats && typeof cp.stats.pac === 'number') {
          customPaceMult = 0.9 + (cp.stats.pac - 70) * 0.008;
        }
      }
    } catch (_) {}

    function applyOpponentKit(name) {
      const kit = KIT_COLORS[name] || { shirt: 0xc81f2a, stripe: 0xf4f4f4, shorts: 0x18181a, socks: 0xc81f2a };
      if (oppShirtMat.map) oppShirtMat.map.dispose();
      oppShirtMat.map = makeShirtTexture(kit);
      oppShirtMat.needsUpdate = true;
      oppShortsMat.color.setHex(kit.shorts);
      oppSocksMat.color.setHex(kit.socks);
    }

    function resetPositions() {
      bocaPlayers.forEach(p => { p.mesh.position.set(p.homeX, 0, p.homeZ); p.mesh.rotation.y = Math.PI / 2; p.vx = 0; p.vz = 0; });
      oppPlayers.forEach(p => { p.mesh.position.set(p.homeX, 0, p.homeZ); p.mesh.rotation.y = -Math.PI / 2; p.vx = 0; p.vz = 0; });
      ball.position.set(0, 0.36, 0);
      ballVel.set(0, 0, 0);
      ballSpin.set(0, 0, 0);
      state.ballOwner = null;
      state.controlledIdx = 9;
      state.kickoffCooldown = 0.8;
    }

    // ---------- Acciones del jugador (pasar / tirar / cambiar) ----------
    function switchClosestToBall() {
      let best = state.controlledIdx, bestD = Infinity;
      for (let i = 1; i < bocaPlayers.length; i++) {
        const d = bocaPlayers[i].mesh.position.distanceTo(ball.position);
        if (d < bestD) { bestD = d; best = i; }
      }
      state.controlledIdx = best;
    }

    function doPass() {
      if (!state.running) return;
      ensureAudio();
      const ctrl = bocaPlayers[state.controlledIdx];
      if (ctrl.mesh.position.distanceTo(ball.position) > 3.6) {
        switchClosestToBall();
        return;
      }
      // Encuentra el compañero mejor adelantado hacia el arco rival (+X)
      let target = null, bestScore = -999;
      for (let i = 1; i < bocaPlayers.length; i++) {
        if (i === state.controlledIdx) continue;
        const p = bocaPlayers[i];
        const dist = p.mesh.position.distanceTo(ball.position);
        if (dist < 4 || dist > 38) continue;
        const score = (p.mesh.position.x - ctrl.mesh.position.x) * 1.15 - dist * 0.45;
        if (score > bestScore) { bestScore = score; target = p; }
      }
      if (!target) return;
      const dir = new THREE.Vector3().subVectors(target.mesh.position, ball.position);
      dir.y = 0;
      const len = Math.max(1, dir.length());
      if (window.BoocaPhysics) {
        const passType = len < 11 ? 'one_touch' : 'ground_pass';
        const powerScale = Math.min(1.25, 0.8 + len * 0.025);
        const k = BoocaPhysics.computeKickVelocity(passType, dir.x, dir.z, { powerScale });
        ballVel.set(k.vx, k.vy, k.vz);
        ballSpin.set(k.spinX, k.spinY, k.spinZ);
      } else {
        dir.normalize();
        const spd = Math.min(28, 12 + len * 0.65);
        ballVel.set(dir.x * spd, 1.4, dir.z * spd);
      }
      state.ballOwner = null;
      state.controlledIdx = target.idx;
      playKick();
    }

    function doShoot(overrideType = null) {
      if (!state.running) return;
      ensureAudio();
      const ctrl = bocaPlayers[state.controlledIdx];
      if (ctrl.mesh.position.distanceTo(ball.position) > 3.9) {
        switchClosestToBall();
        return;
      }
      const targetZ = (Math.random() - 0.5) * (GOAL_W * 0.78);
      const dx = HALF_L - ball.position.x;
      const dz = targetZ - ball.position.z;
      if (window.BoocaPhysics) {
        const movingSpd = Math.hypot(ctrl.vx || 0, ctrl.vz || 0);
        const kickType = overrideType || (ball.position.y > 0.75 ? 'volley' : (movingSpd > 6.5 ? 'running_shot' : 'power_shot'));
        const spinSide = ball.position.z >= 0 ? -1 : 1;
        const k = BoocaPhysics.computeKickVelocity(kickType, dx, dz, { spinSide });
        ballVel.set(k.vx, k.vy, k.vz);
        ballSpin.set(k.spinX, k.spinY, k.spinZ);
      } else {
        const dir = new THREE.Vector3(dx, 0, dz).normalize();
        const power = 24.3 + Math.random() * 2.5;
        ballVel.set(dir.x * power, 3.0 + Math.random() * 1.4, dir.z * power);
      }
      state.ballOwner = null;
      state.shake = Math.max(state.shake, overrideType === 'chip' ? 0.14 : 0.28);
      playKick();
    }

    // ---------- Entrada de teclado y Gamepad ----------
    const onKeyDown = (e) => {
      const k = e.key.toLowerCase();
      state.keys[k] = true;
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k) && state.running) e.preventDefault();
      if (k === ' ' || k === 'j') doPass();
      if (k === 'k' || k === 'e' || k === 'enter') {
        if (state.running) doShoot();
      }
      if (k === 'q') {
        if (state.running) doShoot('trivela');
      }
      if (k === 'l') {
        if (state.running) doShoot('chip');
      }
      if (k === 'c') state.camMode = (state.camMode + 1) % 3;
      if (k === 'r') switchClosestToBall();
    };
    const onKeyUp = (e) => { state.keys[e.key.toLowerCase()] = false; };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    function readMoveInput() {
      let mx = 0, mz = 0, sprint = false;
      if (state.keys['w'] || state.keys['arrowup']) mz -= 1;
      if (state.keys['s'] || state.keys['arrowdown']) mz += 1;
      if (state.keys['a'] || state.keys['arrowleft']) mx -= 1;
      if (state.keys['d'] || state.keys['arrowright']) mx += 1;
      if (state.keys['shift']) sprint = true;

      if (Math.abs(state.touchMove.x) > 0.08 || Math.abs(state.touchMove.z) > 0.08) {
        mx += state.touchMove.x;
        mz += state.touchMove.z;
      }
      if (state.touchSprint) sprint = true;

      // Xbox Gamepad si está conectado
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const gp = pads && pads[0];
      if (gp) {
        if (Math.abs(gp.axes[0]) > 0.16) mx += gp.axes[0];
        if (Math.abs(gp.axes[1]) > 0.16) mz += gp.axes[1];
        if (gp.buttons[7] && gp.buttons[7].pressed) sprint = true;
        if (gp.buttons[0] && gp.buttons[0].pressed && !state._gpA) doPass();
        if ((gp.buttons[1]?.pressed || gp.buttons[2]?.pressed) && !state._gpB) doShoot();
        if (gp.buttons[3]?.pressed && !state._gpY) state.camMode = (state.camMode + 1) % 3;
        state._gpA = !!gp.buttons[0]?.pressed;
        state._gpB = !!(gp.buttons[1]?.pressed || gp.buttons[2]?.pressed);
        state._gpY = !!gp.buttons[3]?.pressed;
      }

      const l = Math.hypot(mx, mz);
      if (l > 1) { mx /= l; mz /= l; }
      return { mx, mz, sprint };
    }

    // ---------- Simulación por frame ----------
    function animateLimbs(p, spd, dt) {
      if (spd > 0.6) {
        p.stride += dt * (4 + spd * 0.65);
        const s = Math.sin(p.stride) * 0.52;
        p.mesh.userData.legL.rotation.x = s;
        p.mesh.userData.legR.rotation.x = -s;
        p.mesh.userData.armL.rotation.x = -s * 0.7;
        p.mesh.userData.armR.rotation.x = s * 0.7;
      } else {
        p.mesh.userData.legL.rotation.x *= 0.85;
        p.mesh.userData.legR.rotation.x *= 0.85;
        p.mesh.userData.armL.rotation.x *= 0.85;
        p.mesh.userData.armR.rotation.x *= 0.85;
      }
    }

    function moveToward(p, tx, tz, maxSpd, dt) {
      const dx = tx - p.mesh.position.x;
      const dz = tz - p.mesh.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.25) {
        p.vx *= 0.82; p.vz *= 0.82;
        animateLimbs(p, 0, dt);
        return;
      }
      const nx = dx / dist, nz = dz / dist;
      const spd = Math.min(maxSpd, dist * 3.2);
      p.vx = nx * spd; p.vz = nz * spd;
      p.mesh.position.x = Math.max(-HALF_L + 1, Math.min(HALF_L - 1, p.mesh.position.x + p.vx * dt));
      p.mesh.position.z = Math.max(-HALF_W + 1, Math.min(HALF_W - 1, p.mesh.position.z + p.vz * dt));
      p.mesh.rotation.y = Math.atan2(nx, nz);
      animateLimbs(p, spd, dt);
    }

    function updateMatch(dt) {
      // Animar tribuna siempre (ambiente vivo incluso en previa)
      const nowS = performance.now() * 0.001;
      const bounceAmp = state.goalCooldown > 0 ? 0.45 : (state.running ? 0.06 : 0.02);
      for (let i = 0; i < crowdGroup.children.length; i++) {
        const sp = crowdGroup.children[i];
        sp.position.y = sp.userData.baseY + Math.abs(Math.sin(nowS * (state.goalCooldown > 0 ? 11 : 3.2) + sp.userData.phase)) * bounceAmp;
      }

      if (!state.running) {
        // Órbita cinematográfica suave en modo previa
        const a = nowS * 0.12;
        camera.position.set(Math.sin(a) * 56, 28 + Math.sin(a * 0.7) * 3, Math.cos(a) * 52);
        camera.lookAt(0, 2, 0);
        return;
      }

      if (state.goalCooldown > 0) {
        state.goalCooldown -= dt;
        if (state.goalCooldown <= 0) {
          resetPositions();
          playWhistle(0.24);
        }
        return;
      }
      if (state.kickoffCooldown > 0) state.kickoffCooldown -= dt;

      // Reloj de partido (0..90')
      state.matchSec += dt;
      const gameMin = Math.min(90, Math.floor((state.matchSec / MATCH_REAL_SEC) * 90));
      if (callbacks.onClock) callbacks.onClock(gameMin, state.bocaScore, state.oppScore);
      if (state.matchSec >= MATCH_REAL_SEC) {
        finishMatch();
        return;
      }

      // Modificador sutil según escuela táctica
      const pressBoost = state.styleId === 'bielsa_man_to_man' ? 1.15 : (state.styleId === 'positional_play' ? 1.04 : 1.0);

      // Movimiento del jugador controlado por el usuario
      const { mx, mz, sprint } = readMoveInput();
      const ctrl = bocaPlayers[state.controlledIdx];
      const uSpd = (sprint ? 14.2 : 10.2) * customPaceMult;
      if (Math.hypot(mx, mz) > 0.08) {
        ctrl.vx = mx * uSpd; ctrl.vz = mz * uSpd;
        ctrl.mesh.position.x = Math.max(-HALF_L + 1, Math.min(HALF_L - 1, ctrl.mesh.position.x + ctrl.vx * dt));
        ctrl.mesh.position.z = Math.max(-HALF_W + 1, Math.min(HALF_W - 1, ctrl.mesh.position.z + ctrl.vz * dt));
        ctrl.mesh.rotation.y = Math.atan2(mx, mz);
        animateLimbs(ctrl, uSpd, dt);
      } else {
        ctrl.vx *= 0.8; ctrl.vz *= 0.8;
        animateLimbs(ctrl, 0, dt);
      }
      selectRing.position.set(ctrl.mesh.position.x, 0.06, ctrl.mesh.position.z);

      // IA Compañeros Boca
      const chaserBocaIdx = bocaPlayers.reduce((bi, p, i) => {
        if (i === 0 || i === state.controlledIdx) return bi;
        return p.mesh.position.distanceTo(ball.position) < (bi < 0 ? 999 : bocaPlayers[bi].mesh.position.distanceTo(ball.position)) ? i : bi;
      }, -1);

      bocaPlayers.forEach((p, i) => {
        if (i === state.controlledIdx) return;
        if (p.role === 'GK') {
          moveToward(p, -HALF_L + 2.4, Math.max(-GOAL_W * 0.48, Math.min(GOAL_W * 0.48, ball.position.z * 0.55)), 9.5, dt);
        } else if (i === chaserBocaIdx && state.ballOwner?.team !== 'boca') {
          moveToward(p, ball.position.x, ball.position.z, 9.2 * pressBoost, dt);
        } else {
          const shiftX = ball.position.x * (p.role === 'FW' ? 0.55 : 0.35);
          const shiftZ = ball.position.z * 0.25;
          moveToward(p, p.homeX + shiftX, p.homeZ + shiftZ, 7.6, dt);
        }
      });

      // IA Rival
      const chaserOppIdx = oppPlayers.reduce((bi, p, i) => {
        if (i === 0) return bi;
        return p.mesh.position.distanceTo(ball.position) < (bi < 0 ? 999 : oppPlayers[bi].mesh.position.distanceTo(ball.position)) ? i : bi;
      }, -1);

      oppPlayers.forEach((p, i) => {
        if (p.role === 'GK') {
          moveToward(p, HALF_L - 2.4, Math.max(-GOAL_W * 0.48, Math.min(GOAL_W * 0.48, ball.position.z * 0.55)), 8.8, dt);
        } else if (i === chaserOppIdx) {
          moveToward(p, ball.position.x, ball.position.z, 8.6, dt);
        } else {
          const shiftX = ball.position.x * (p.role === 'FW' ? 0.5 : 0.32);
          moveToward(p, p.homeX + shiftX, p.homeZ + ball.position.z * 0.22, 7.2, dt);
        }
      });

      // Física y posesión del balón
      if (state.ballOwner) {
        const op = state.ballOwner;
        const fx = Math.sin(op.mesh.rotation.y);
        const fz = Math.cos(op.mesh.rotation.y);
        ball.position.set(op.mesh.position.x + fx * 0.85, 0.36, op.mesh.position.z + fz * 0.85);
        ballVel.set(op.vx, 0, op.vz);

        // Si el rival tiene la pelota, intenta avanzar hacia -X y patear
        if (op.team === 'opp') {
          moveToward(op, -HALF_L + 6, (Math.sin(nowS) * 4), 8.2, dt);
          if (op.mesh.position.x < -HALF_L + 21 && Math.random() < dt * 1.45) {
            const tz = (Math.random() - 0.5) * (GOAL_W * 0.72);
            const d = new THREE.Vector3(-HALF_L - ball.position.x, 0, tz - ball.position.z).normalize();
            ballVel.set(d.x * 26, 3.2, d.z * 26);
            state.ballOwner = null;
            playKick();
          }
        }
      } else {
        if (window.BoocaPhysics) {
          BoocaPhysics.stepBall(ball.position, ballVel, ballSpin, dt, { visualRadius: 0.36 });
        } else {
          ball.position.addScaledVector(ballVel, dt);
          ballVel.y -= 9.81 * dt;
          if (ball.position.y < 0.36) {
            ball.position.y = 0.36;
            if (Math.abs(ballVel.y) > 0.95) ballVel.y = -ballVel.y * 0.56;
            else ballVel.y = 0;
            ballVel.x *= 0.965;
            ballVel.z *= 0.965;
          }
        }
        ball.rotation.x += ballVel.z * dt * 0.9 + ballSpin.x * dt * 0.15;
        ball.rotation.z -= ballVel.x * dt * 0.9 + ballSpin.z * dt * 0.15;

        // Comprobar captura de balón
        if (state.kickoffCooldown <= 0) {
          const tryClaim = (list) => {
            for (const p of list) {
              if (ball.position.y < 1.5 && p.mesh.position.distanceTo(ball.position) < 1.25) {
                state.ballOwner = p;
                ballSpin.set(0, 0, 0);
                if (p.team === 'boca' && p.idx !== 0) state.controlledIdx = p.idx;
                return true;
              }
            }
            return false;
          };
          if (!tryClaim(bocaPlayers)) tryClaim(oppPlayers);
        }
      }

      // Robo de balón usando impulso cuerpo a cuerpo (masa real 84 kg de Booca)
      if (state.ballOwner && state.kickoffCooldown <= 0) {
        const owner = state.ballOwner;
        const ownerSpd = Math.hypot(owner.vx || 0, owner.vz || 0);
        const oppList = owner.team === 'boca' ? oppPlayers : bocaPlayers;
        for (const p of oppList) {
          if (p.mesh.position.distanceTo(ball.position) < 1.1) {
            const challengerSpd = Math.hypot(p.vx || 0, p.vz || 0);
            const adv = window.BoocaPhysics ? BoocaPhysics.resolveBodyDuel(challengerSpd, ownerSpd) : 0.5;
            if (Math.random() < dt * (1.2 + adv * 2.4)) {
              state.ballOwner = p;
              ballSpin.set(0, 0, 0);
              if (p.team === 'boca' && p.idx !== 0) state.controlledIdx = p.idx;
              playKick();
              break;
            }
          }
        }
      }

      // Detección de GOL
      if (Math.abs(ball.position.z) < GOAL_W / 2 - 0.15 && ball.position.y < GOAL_H) {
        if (ball.position.x > HALF_L + 0.35) {
          state.bocaScore++;
          state.goalCooldown = 2.4;
          state.shake = 0.65;
          playCrowdRoar(2.0);
          playBombo(58, 0.36);
          if (callbacks.onGoal) callbacks.onGoal('boca', state.bocaScore, state.oppScore, gameMin);
          return;
        }
        if (ball.position.x < -HALF_L - 0.35) {
          state.oppScore++;
          state.goalCooldown = 2.2;
          state.shake = 0.45;
          playWhistle(0.32);
          if (callbacks.onGoal) callbacks.onGoal('opp', state.bocaScore, state.oppScore, gameMin);
          return;
        }
      }

      // Rebote en líneas laterales y fondo
      if (ball.position.z > HALF_W - 0.35) { ball.position.z = HALF_W - 0.35; ballVel.z *= -0.55; }
      if (ball.position.z < -HALF_W + 0.35) { ball.position.z = -HALF_W + 0.35; ballVel.z *= -0.55; }
      if (ball.position.x > HALF_L - 0.35 && Math.abs(ball.position.z) >= GOAL_W / 2) { ball.position.x = HALF_L - 0.35; ballVel.x *= -0.55; }
      if (ball.position.x < -HALF_L + 0.35 && Math.abs(ball.position.z) >= GOAL_W / 2) { ball.position.x = -HALF_L + 0.35; ballVel.x *= -0.55; }

      // Seguimiento de cámara (3 modos)
      let desiredPos, desiredLook;
      if (state.camMode === 0) {
        // Broadcast TV 1931
        desiredPos = new THREE.Vector3(ball.position.x * 0.62, 26, ball.position.z * 0.35 + 38);
        desiredLook = new THREE.Vector3(ball.position.x * 0.8, 0.8, ball.position.z * 0.65);
      } else if (state.camMode === 1) {
        // Dinámica detrás del jugador
        desiredPos = new THREE.Vector3(ball.position.x - 20, 12.5, ball.position.z * 0.72 + 12);
        desiredLook = new THREE.Vector3(ball.position.x + 8, 1.0, ball.position.z * 0.6);
      } else {
        // Táctica alta (pizarra 3D)
        desiredPos = new THREE.Vector3(ball.position.x * 0.35, 52, 22);
        desiredLook = new THREE.Vector3(ball.position.x * 0.35, 0, 0);
      }
      camera.position.lerp(desiredPos, Math.min(1, dt * 4.5));
      if (state.shake > 0.01) {
        camera.position.x += (Math.random() - 0.5) * state.shake;
        camera.position.y += (Math.random() - 0.5) * state.shake * 0.6;
        state.shake *= 0.88;
      }
      camera.lookAt(desiredLook);
    }

    function finishMatch() {
      if (!state.running) return;
      state.running = false;
      playWhistle(0.55);
      playCrowdRoar(1.4);
      if (callbacks.onFinish) callbacks.onFinish(state.bocaScore, state.oppScore);
    }

    function startMatch({ opponent, isHome, eraYear, styleId }) {
      ensureAudio();
      state.opponent = opponent || 'Chacarita Juniors';
      state.isHome = !!isHome;
      state.eraYear = eraYear || '1931';
      state.styleId = styleId || 'positional_play';
      state.bocaScore = 0;
      state.oppScore = 0;
      state.matchSec = 0;
      state.goalCooldown = 0;
      state.running = true;
      applyOpponentKit(state.opponent);
      resetPositions();
      playWhistle(0.35);
      playBombo(66, 0.32);
    }

    function loop() {
      requestAnimationFrame(loop);
      const now = performance.now();
      const dt = Math.min(0.05, (now - state.lastTime) / 1000);
      state.lastTime = now;
      updateMatch(dt);
      if (ultraPipe) ultraPipe.render();
      else renderer.render(scene, camera);
    }

    function onResize() {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (ultraPipe) ultraPipe.resize(w, h);
      else {
        renderer.setPixelRatio(compute4KPixelRatio(w, h));
        renderer.setSize(w, h);
      }
    }
    window.addEventListener('resize', onResize);

    resetPositions();
    loop();

    return {
      startMatch,
      finishMatch,
      setStyle: (s) => { state.styleId = s; },
      setOpponent: (name) => { state.opponent = name; applyOpponentKit(name); },
      toggleCam: () => { state.camMode = (state.camMode + 1) % 3; return state.camMode; },
      setMuted: (m) => { state.muted = m; },
      pass: doPass,
      shoot: doShoot,
      setTouchMove: (x, z) => { state.touchMove.x = x; state.touchMove.z = z; },
      setTouchSprint: (v) => { state.touchSprint = v; },
      isRunning: () => state.running,
    };
  }

  window.Boca3D = { create: createBoca3D };
})();
