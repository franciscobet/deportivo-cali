// Motor 3D Cinematográfico Mafia III — Three.js + Modelos Blender (.glb) + Street View
const WorldEngine = (() => {
  const PLACES = {
    cayzedo: {
      name: 'Plaza de Cayzedo · Cali (1912)',
      model: 'models/cayzedo.glb',
      camPos: [-36, 20, 38],
      target: [0, 5, 0],
      fp: {
        pos: [-11, 2.25, 11],
        lookAt: [8, 5.2, -3],
        bounds: { minX: -19, maxX: 16, minZ: -17, maxZ: 17, y: 2.25 },
      },
      mood: {
        skyTop: 0x160e0a,
        skyHorizon: 0x5c3318,
        fogColor: 0x26170e,
        fogDensity: 0.0072,
        hemiSky: 0xffb86b,
        hemiGround: 0x1d140e,
        hemiInt: 0.65,
        keyColor: 0xffa64d,
        keyInt: 1.55,
        keyPos: [-45, 38, -25],
        rimColor: 0x4b7a5e,
        rimInt: 0.45,
        weather: 'dust',
        accents: [
          { color: 0xff9436, intensity: 2.2, distance: 34, pos: [0, 7, 16] },
          { color: 0xff9436, intensity: 2.0, distance: 34, pos: [-18, 7, -18] },
          { color: 0xffaa44, intensity: 1.8, distance: 30, pos: [20, 12, 0] },
        ],
      },
      sv: 'https://www.google.com/maps/embed?pb=!4v1798333616466!6m8!1m7!1sPDlRxn56B8CXl_3Q-qii3Q!2m2!1d3.447624560811302!2d-76.53043137015733!3f337.1082!4f9.474973758876203!5f0.7820865974627469',
    },
    pascual: {
      name: 'Estadio Pascual Guerrero · Cali',
      model: 'models/pascual.glb',
      camPos: [22, 13, 18],
      target: [-14, 4, -2],
      fp: {
        pos: [15, 2.05, 9],
        lookAt: [-16, 4.8, -2],
        bounds: { minX: -21, maxX: 21, minZ: -13, maxZ: 13, y: 2.05 },
      },
      cams: [
        { label: 'Cancha',   pos: [22, 13, 18],   target: [-14, 4, -2] },
        { label: 'Aérea',    pos: [66, 64, 70],   target: [0, 5, 0] },
        { label: 'Exterior', pos: [-50, 22, 82],  target: [0, 10, 14] },
      ],
      mood: {
        skyTop: 0x070b09,
        skyHorizon: 0x241d15,
        fogColor: 0x101310,
        fogDensity: 0.0046,
        hemiSky: 0x99b8a4,
        hemiGround: 0x17120d,
        hemiInt: 0.62,
        keyColor: 0xffe4b8,
        keyInt: 1.75,
        keyPos: [30, 65, 35],
        rimColor: 0x2ecc71,
        rimInt: 0.55,
        weather: 'dust',
        floodCones: [
          { from: [47, 34, -33], to: [10, 0, -6], color: 0xfff0d0 },
          { from: [-47, 34, -33], to: [-10, 0, -6], color: 0xfff0d0 },
          { from: [-47, 34, 33], to: [-10, 0, 6], color: 0xfff0d0 },
          { from: [47, 34, 33], to: [10, 0, 6], color: 0xfff0d0 },
        ],
        accents: [
          { color: 0xfff0cc, intensity: 2.8, distance: 90, pos: [0, 26, 0] },
          { color: 0xff8c2b, intensity: 2.0, distance: 46, pos: [0, 9, 55] },
        ],
      },
      sv: 'https://www.google.com/maps/embed?pb=!4v1798333351816!6m8!1m7!1snDHPoHKQMxZR7srDemFsFA!2m2!1d3.429344430374075!2d-76.53974880202259!3f293.52!4f0!5f0.7820865974627469',
    },
    bombonera: {
      name: 'La Bombonera · Buenos Aires',
      model: 'models/bombonera.glb',
      camPos: [-18, 12, 16],
      target: [14, 7, -2],
      fp: {
        pos: [-12, 2.0, 9],
        lookAt: [22, 9.5, -2],
        bounds: { minX: -22, maxX: 21, minZ: -13.5, maxZ: 13.5, y: 2.0 },
      },
      cams: [
        { label: 'Cancha',   pos: [-18, 12, 16],  target: [14, 7, -2] },
        { label: 'Aérea',    pos: [-64, 68, 66],  target: [4, 8, 0] },
        { label: 'Exterior', pos: [66, 24, 38],   target: [18, 12, 0] },
      ],
      mood: {
        skyTop: 0x070a12,
        skyHorizon: 0x261d14,
        fogColor: 0x101218,
        fogDensity: 0.0056,
        hemiSky: 0x8aa4c8,
        hemiGround: 0x1a150f,
        hemiInt: 0.60,
        keyColor: 0xffdfa8,
        keyInt: 1.7,
        keyPos: [-35, 62, 28],
        rimColor: 0xf1b636,
        rimInt: 0.65,
        weather: 'dust',
        floodCones: [
          { from: [-47, 36, -26], to: [-6, 0, -5], color: 0xffeec8 },
          { from: [-47, 36, 26], to: [-6, 0, 5], color: 0xffeec8 },
          { from: [26, 36, 0], to: [0, 0, 0], color: 0xffe8b0 },
        ],
        accents: [
          { color: 0xffe9ba, intensity: 2.7, distance: 86, pos: [0, 24, 0] },
          { color: 0xff9f2e, intensity: 2.0, distance: 45, pos: [26, 14, 0] },
        ],
      },
      sv: null,
    },
    torre: {
      name: 'Torre de Cali · Centro del Cartel',
      model: 'models/torre.glb',
      camPos: [-48, 28, 66],
      target: [0, 22, -4],
      fp: {
        pos: [-11, 2.1, 16.5],
        lookAt: [1, 18.0, -4],
        bounds: { minX: -28, maxX: 28, minZ: 8.5, maxZ: 17.5, y: 2.1 },
      },
      cams: [
        { label: 'Aérea',    pos: [-48, 28, 66],  target: [0, 22, -4] },
        { label: 'Calle',    pos: [-24, 9.5, 45], target: [2, 11, 2] },
        { label: 'Cima',     pos: [36, 52, 42],   target: [0, 38, -6] },
      ],
      mood: {
        skyTop: 0x090607,
        skyHorizon: 0x3b1510,
        fogColor: 0x160c0a,
        fogDensity: 0.0068,
        hemiSky: 0xd9733b,
        hemiGround: 0x140c0a,
        hemiInt: 0.52,
        keyColor: 0xff9340,
        keyInt: 1.45,
        keyPos: [-40, 48, 36],
        rimColor: 0xd92626,
        rimInt: 0.85,
        weather: 'rain',
        flickerNeon: true,
        accents: [
          { color: 0xff7b1c, intensity: 2.8, distance: 46, pos: [0, 9, 18] },
          { color: 0xe62222, intensity: 2.4, distance: 45, pos: [26, 12, 8] },
          { color: 0xffaa2b, intensity: 2.2, distance: 42, pos: [-26, 14, 6] },
          { color: 0xff2929, intensity: 2.6, distance: 50, pos: [0, 66, -6] },
        ],
      },
      sv: 'https://www.google.com/maps/embed?pb=!4v1798333575145!6m8!1m7!1sSxBq2giYtFw1-Y70Vqw1Mw!2m2!1d3.458257812371453!2d-76.5283928276205!3f312.1917273894313!4f22.416877547442084!5f0.7820865974627469',
    },
    fiscalia: {
      name: 'Palacio de Justicia · La Lista Clinton',
      model: 'models/fiscalia.glb',
      camPos: [-34, 20, 48],
      target: [0, 9, -8],
      fp: {
        pos: [-2, 2.1, 21],
        lookAt: [0, 9.5, -10],
        bounds: { minX: -22, maxX: 22, minZ: 0, maxZ: 27, y: 2.1 },
      },
      mood: {
        skyTop: 0x05080f,
        skyHorizon: 0x1b2330,
        fogColor: 0x0c1118,
        fogDensity: 0.0074,
        hemiSky: 0x7b98bd,
        hemiGround: 0x12100e,
        hemiInt: 0.55,
        keyColor: 0xb8d0ee,
        keyInt: 1.25,
        keyPos: [30, 45, 35],
        rimColor: 0xff9b40,
        rimInt: 0.55,
        weather: 'rain',
        policeStrobe: true,
        accents: [
          { color: 0xff9636, intensity: 1.9, distance: 40, pos: [0, 12, -8] },
          { color: 0xff2222, intensity: 3.0, distance: 35, pos: [-10, 4, 12], strobe: 'red' },
          { color: 0x2266ff, intensity: 3.0, distance: 35, pos: [10, 4, 12], strobe: 'blue' },
        ],
      },
      sv: 'https://www.google.com/maps/embed?pb=!4v1798333616466!6m8!1m7!1sPDlRxn56B8CXl_3Q-qii3Q!2m2!1d3.447624560811302!2d-76.53043137015733!3f337.1082!4f9.474973758876203!5f0.7820865974627469',
    },
    saopaulo: {
      name: 'Estádio Palestra Itália · São Paulo',
      model: 'models/saopaulo.glb',
      camPos: [22, 13, 18],
      target: [-14, 4, -2],
      fp: {
        pos: [15, 2.05, 9],
        lookAt: [-16, 5.0, -2],
        bounds: { minX: -21, maxX: 21, minZ: -13, maxZ: 13, y: 2.05 },
      },
      cams: [
        { label: 'Cancha',   pos: [22, 13, 18],   target: [-14, 4, -2] },
        { label: 'Aérea',    pos: [66, 66, 70],   target: [0, 6, 0] },
        { label: 'Skyline',  pos: [-64, 52, 74],  target: [0, 14, 0] },
      ],
      mood: {
        skyTop: 0x070d09,
        skyHorizon: 0x22291c,
        fogColor: 0x0e1410,
        fogDensity: 0.0048,
        hemiSky: 0x90be9b,
        hemiGround: 0x14120d,
        hemiInt: 0.62,
        keyColor: 0xffecc8,
        keyInt: 1.75,
        keyPos: [-25, 68, 35],
        rimColor: 0x26b85a,
        rimInt: 0.65,
        weather: 'rain',
        floodCones: [
          { from: [45, 36, -31], to: [8, 0, -5], color: 0xeaffea },
          { from: [-45, 36, -31], to: [-8, 0, -5], color: 0xeaffea },
          { from: [-45, 36, 31], to: [-8, 0, 5], color: 0xeaffea },
          { from: [45, 36, 31], to: [8, 0, 5], color: 0xeaffea },
        ],
        accents: [
          { color: 0xeaffdf, intensity: 2.7, distance: 88, pos: [0, 26, 0] },
          { color: 0x25cc64, intensity: 2.2, distance: 55, pos: [0, 14, 42] },
        ],
      },
      sv: null,
    },
    palmaseca: {
      name: 'Estadio Deportivo Cali · Palmaseca',
      model: 'models/palmaseca.glb',
      camPos: [23, 13, 19],
      target: [-14, 4, -2],
      fp: {
        pos: [16, 2.1, 9],
        lookAt: [-24, 6.5, -3],
        bounds: { minX: -23, maxX: 23, minZ: -14, maxZ: 14, y: 2.1 },
      },
      cams: [
        { label: 'Cancha',   pos: [23, 13, 19],   target: [-14, 4, -2] },
        { label: 'Aérea',    pos: [70, 68, 74],   target: [0, 6, -6] },
        { label: 'Exterior', pos: [-50, 24, 92],  target: [0, 12, 16] },
      ],
      mood: {
        skyTop: 0x160f0d,
        skyHorizon: 0x7d3b16,
        fogColor: 0x2a180f,
        fogDensity: 0.0040,
        hemiSky: 0xffb366,
        hemiGround: 0x191811,
        hemiInt: 0.72,
        keyColor: 0xffa64d,
        keyInt: 1.9,
        keyPos: [-60, 42, -55],
        rimColor: 0x27c765,
        rimInt: 0.75,
        weather: 'dust',
        floodCones: [
          { from: [49, 37, -34], to: [10, 0, -6], color: 0xffe4b8 },
          { from: [-49, 37, -34], to: [-10, 0, -6], color: 0xffe4b8 },
          { from: [-49, 37, 34], to: [-10, 0, 6], color: 0xffe4b8 },
          { from: [49, 37, 34], to: [10, 0, 6], color: 0xffe4b8 },
        ],
        accents: [
          { color: 0xffe7bd, intensity: 2.8, distance: 92, pos: [0, 28, 0] },
          { color: 0x24d168, intensity: 2.2, distance: 60, pos: [0, 16, 48] },
          { color: 0xff8b2e, intensity: 2.0, distance: 55, pos: [0, 8, 76] },
        ],
      },
      sv: 'https://www.google.com/maps/embed?pb=!4v1798333713796!6m8!1m7!1sEuxj2Znnco-c6qdS055Qxw!2m2!1d3.520715257137027!2d-76.41748454779399!3f326.70772123040155!4f11.079624365811782!5f0.7820865974627469',
    },
    carcel: {
      name: 'Cárcel de Villahermosa · Cali',
      model: 'models/carcel.glb',
      camPos: [-42, 26, 48],
      target: [0, 6, 0],
      fp: {
        pos: [5, 2.05, 12],
        lookAt: [-8, 7.5, -10],
        bounds: { minX: -11, maxX: 11, minZ: -7, maxZ: 16, y: 2.05 },
      },
      mood: {
        skyTop: 0x050607,
        skyHorizon: 0x1b1917,
        fogColor: 0x0b0c0d,
        fogDensity: 0.0082,
        hemiSky: 0x6f7c8a,
        hemiGround: 0x100e0d,
        hemiInt: 0.45,
        keyColor: 0xc8d4e0,
        keyInt: 1.1,
        keyPos: [-35, 50, 30],
        rimColor: 0xd97324,
        rimInt: 0.5,
        weather: 'rain',
        searchlight: true,
        policeStrobe: true,
        accents: [
          { color: 0xff8826, intensity: 1.8, distance: 35, pos: [0, 9, 28] },
          { color: 0xff2424, intensity: 2.4, distance: 28, pos: [-7, 4, 33], strobe: 'red' },
          { color: 0x2266ff, intensity: 2.4, distance: 28, pos: [8, 4, 34], strobe: 'blue' },
        ],
      },
      sv: 'https://www.google.com/maps/embed?pb=!4v1798333829975!6m8!1m7!1sbcZQe9xloqruEONH3nQsqA!2m2!1d3.432599290164089!2d-76.51132752719731!3f231.71152623959728!4f0!5f0.7820865974627469',
    },
  };

  // ---------- Inicialización Three.js ----------
  const container = document.getElementById('viewport');
  const svEl = document.getElementById('sv');
  const loaderBadge = document.getElementById('scene-loader');

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x160c0a, 0.0065);

  const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.25, 600);
  camera.position.set(-48, 28, 62);

  const force4K = new URLSearchParams(window.location.search).get('tv') === '4k';
  function compute4KPixelRatio(w, h) {
    const dpr = window.devicePixelRatio || 1;
    const maxBy4K = Math.min(3840 / Math.max(1, w), 2160 / Math.max(1, h));
    if (force4K) return Math.max(1, maxBy4K);
    const isTV = w >= 1920 || (window.screen && window.screen.width >= 1920);
    const cap = isTV ? Math.max(2, maxBy4K) : 2;
    return Math.max(1, Math.min(dpr, cap, Math.max(1, maxBy4K)));
  }

  const initDpr = compute4KPixelRatio(window.innerWidth, window.innerHeight);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(initDpr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  container.appendChild(renderer.domElement);

  // ---------- Mapa de entorno IBL (PMREM) para reflejos reales en charcos, vidrio y metal ----------
  function buildNoirEnvMap() {
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader();
      const envScene = new THREE.Scene();
      envScene.background = new THREE.Color(0x120c09);
      const addPanel = (color, pos, scale) => {
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(1, 1),
          new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
        );
        m.position.set(...pos);
        m.scale.set(...scale);
        m.lookAt(0, 0, 0);
        envScene.add(m);
      };
      addPanel(0xff9d42, [-12, 8, 10], [18, 8, 1]);   // Atardecer / vapor de sodio cálido
      addPanel(0xffe7c0, [10, 14, -8], [16, 6, 1]);   // Reflectores de estadio
      addPanel(0xd93026, [12, 4, 12], [10, 5, 1]);    // Acento neón rojo Mafia III
      addPanel(0x28b862, [-10, 4, -12], [10, 5, 1]);  // Acento verde Deportivo Cali
      addPanel(0x4b6a88, [0, 18, 0], [22, 22, 1]);    // Cenit nocturno
      const envRT = pmrem.fromScene(envScene, 0.04);
      pmrem.dispose();
      return envRT.texture;
    } catch (e) {
      return null;
    }
  }
  const envTex = buildNoirEnvMap();
  if (envTex) scene.environment = envTex;

  // ---------- Post-procesado cinematográfico Kodak 2383 / Mafia III (UnrealBloom + Óptica 35mm) ----------
  const ERA_GRADES = {
    cayzedo:   { hi: [1.12, 1.00, 0.80], lo: [0.95, 0.90, 0.82], sat: 0.86, contrast: 1.08, halation: 0.22 },
    pascual:   { hi: [1.06, 1.01, 0.90], lo: [0.90, 0.97, 0.96], sat: 1.04, contrast: 1.10, halation: 0.25 },
    bombonera: { hi: [1.10, 1.02, 0.86], lo: [0.88, 0.93, 1.04], sat: 1.02, contrast: 1.12, halation: 0.26 },
    torre:     { hi: [1.10, 0.97, 0.84], lo: [0.88, 0.94, 0.97], sat: 1.06, contrast: 1.14, halation: 0.34 },
    fiscalia:  { hi: [0.96, 1.01, 1.08], lo: [0.86, 0.92, 1.04], sat: 0.90, contrast: 1.14, halation: 0.24 },
    saopaulo:  { hi: [1.04, 1.03, 0.90], lo: [0.90, 0.97, 0.93], sat: 1.04, contrast: 1.10, halation: 0.24 },
    palmaseca: { hi: [1.12, 1.01, 0.84], lo: [0.92, 0.95, 0.90], sat: 1.08, contrast: 1.10, halation: 0.28 },
    carcel:    { hi: [1.00, 0.98, 0.94], lo: [0.88, 0.90, 0.94], sat: 0.68, contrast: 1.16, halation: 0.18 },
  };

  let composer = null;
  let bloomPass = null;
  let gradingPass = null;
  const Mafia3GradingShader = {
    uniforms: {
      tDiffuse: { value: null },
      uTime: { value: 0 },
      uWarmHi: { value: new THREE.Vector3(1.10, 0.97, 0.84) },
      uCoolLo: { value: new THREE.Vector3(0.88, 0.94, 0.97) },
      uSat: { value: 1.06 },
      uContrast: { value: 1.14 },
      uHalation: { value: 0.34 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform float uTime;
      uniform vec3 uWarmHi;
      uniform vec3 uCoolLo;
      uniform float uSat;
      uniform float uContrast;
      uniform float uHalation;
      varying vec2 vUv;

      float hash12(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }

      void main() {
        vec2 dist = vUv - 0.5;
        float r2 = dot(dist, dist);

        // Óptica anamórfica: aberración cromática + suave desenfoque de lente en extremos
        vec2 ca = dist * r2 * 0.0052;
        float r = texture2D(tDiffuse, vUv + ca).r;
        float g = texture2D(tDiffuse, vUv).g;
        float b = texture2D(tDiffuse, vUv - ca).b;
        vec3 col = vec3(r, g, b);

        float edgeBlur = smoothstep(0.14, 0.48, r2);
        if (edgeBlur > 0.01) {
          vec2 off = vec2(0.0018, 0.0014) * edgeBlur;
          vec3 blurCol = (
            texture2D(tDiffuse, vUv + off).rgb +
            texture2D(tDiffuse, vUv - off).rgb +
            texture2D(tDiffuse, vUv + vec2(off.x, -off.y)).rgb +
            texture2D(tDiffuse, vUv + vec2(-off.x, off.y)).rgb
          ) * 0.25;
          col = mix(col, blurCol, edgeBlur * 0.42);
        }

        // Halation cálido 35mm (halo rojo-ámbar sutil alrededor de luces intensas)
        vec2 hOff = vec2(0.0032, 0.0024);
        vec3 hSample = (
          texture2D(tDiffuse, vUv + vec2(hOff.x, 0.0)).rgb +
          texture2D(tDiffuse, vUv - vec2(hOff.x, 0.0)).rgb +
          texture2D(tDiffuse, vUv + vec2(0.0, hOff.y)).rgb +
          texture2D(tDiffuse, vUv - vec2(0.0, hOff.y)).rgb
        ) * 0.25;
        float bright = max(0.0, dot(hSample, vec3(0.3, 0.59, 0.11)) - 0.68);
        col += vec3(1.0, 0.36, 0.14) * bright * uHalation;

        // Curva fílmica Kodak 2383: contraste S-curve + split-toning por época + saturación
        col = (col - 0.5) * uContrast + 0.5;
        col = clamp(col, 0.0, 1.0);
        float lum = dot(col, vec3(0.299, 0.587, 0.114));
        col = mix(vec3(lum), col, uSat);
        col *= mix(uCoolLo, uWarmHi, smoothstep(0.12, 0.86, lum));
        // Sombra profunda sin aplastar del todo los negros (toe de película)
        col = mix(col, col * col * (3.0 - 2.0 * col), 0.16);

        // Grano orgánico 35mm animado por GPU (más presente en sombras)
        float grain = (hash12(vUv * 540.0 + fract(uTime * 17.3)) - 0.5) * 0.032 * (1.15 - lum * 0.7);
        col += grain;

        gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
      }`,
  };

  if (THREE.EffectComposer && THREE.RenderPass && THREE.UnrealBloomPass && THREE.ShaderPass) {
    try {
      composer = new THREE.EffectComposer(renderer);
      if (typeof composer.setPixelRatio === 'function') composer.setPixelRatio(initDpr);
      composer.setSize(window.innerWidth, window.innerHeight);
      composer.addPass(new THREE.RenderPass(scene, camera));
      bloomPass = new THREE.UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        0.44,  // strength
        0.42,  // radius
        0.78   // threshold
      );
      composer.addPass(bloomPass);
      gradingPass = new THREE.ShaderPass(Mafia3GradingShader);
      composer.addPass(gradingPass);
    } catch (e) {
      composer = null;
    }
  }

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.055;
  controls.maxPolarAngle = Math.PI * 0.465;
  controls.minPolarAngle = 0.14;
  controls.minDistance = 16;
  controls.maxDistance = 155;
  controls.target.set(0, 10, 0);

  let autoOrbit = true;
  let userDragging = false;
  controls.addEventListener('start', () => { userDragging = true; });
  controls.addEventListener('end', () => { userDragging = false; });

  // ---------- Domo celeste degradado estilo Mafia III ----------
  const skyUniforms = {
    topColor: { value: new THREE.Color(0x090607) },
    horizonColor: { value: new THREE.Color(0x3b1510) },
    bottomColor: { value: new THREE.Color(0x090707) },
  };
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(280, 28, 18),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: skyUniforms,
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }`,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 horizonColor;
        uniform vec3 bottomColor;
        varying vec3 vWorldPos;
        void main() {
          float h = normalize(vWorldPos).y;
          vec3 col = h >= 0.0
            ? mix(horizonColor, topColor, pow(clamp(h, 0.0, 1.0), 0.55))
            : mix(horizonColor, bottomColor, clamp(-h * 4.0, 0.0, 1.0));
          gl_FragColor = vec4(col, 1.0);
        }`,
    })
  );
  scene.add(skyDome);

  // ---------- Luces base cinematográficas ----------
  const hemiLight = new THREE.HemisphereLight(0xffb366, 0x16110d, 0.6);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffa64d, 1.5);
  keyLight.position.set(-40, 50, 35);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(4096, 4096);
  keyLight.shadow.camera.near = 5;
  keyLight.shadow.camera.far = 220;
  const d = 80;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.0003;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xd92626, 0.6);
  rimLight.position.set(45, 25, -45);
  scene.add(rimLight);

  // Grupos dinámicos por escena
  const stageGroup = new THREE.Group();
  const fxGroup = new THREE.Group();
  scene.add(stageGroup);
  scene.add(fxGroup);

  // ---------- Partículas atmosféricas (Lluvia noir / Polvo húmedo) ----------
  const PARTICLE_COUNT = 900;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(PARTICLE_COUNT * 3);
  const pVel = new Float32Array(PARTICLE_COUNT);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 150;
    pPos[i * 3 + 1] = Math.random() * 68;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 150;
    pVel[i] = 0.6 + Math.random() * 0.9;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xffd29e,
    size: 0.42,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  let weatherMode = 'rain';
  let activeStrobs = [];
  let flickerLights = [];
  let searchlightPivot = null;
  let trafficCars = [];
  let crowdFlashes = [];

  // Textura suave para haces volumétricos de reflectores
  function createBeamTexture() {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 128;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, 'rgba(255,255,255,0.42)');
    grad.addColorStop(0.55, 'rgba(255,255,255,0.12)');
    grad.addColorStop(1, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }
  const beamTex = createBeamTexture();

  // Geometrías compartidas para autos de tráfico animados (silueta esculpida estilo Mafia III)
  const carBodyGeo = new THREE.BoxGeometry(4.45, 0.64, 1.84);
  const carTopGeo = new THREE.CylinderGeometry(0.74, 1.15, 0.56, 4);
  carTopGeo.rotateY(Math.PI * 0.25);
  carTopGeo.scale(1.18, 1.0, 0.92);
  const carRoofGeo = new THREE.BoxGeometry(1.32, 0.10, 1.32);
  const carBumperGeo = new THREE.BoxGeometry(0.22, 0.20, 1.92);
  const carLampGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.14, 8);
  carLampGeo.rotateZ(Math.PI * 0.5);
  const carTailGeo = new THREE.BoxGeometry(0.14, 0.18, 0.42);
  const carWheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 10);
  carWheelGeo.rotateX(Math.PI * 0.5);

  const carBodyMats = [0x141416, 0x3b1012, 0x102c18, 0x5c4f3d].map(c =>
    new THREE.MeshStandardMaterial({ color: c, roughness: 0.16, metalness: 0.62 })
  );
  const carGlassMat = new THREE.MeshStandardMaterial({ color: 0x0a1014, roughness: 0.08, metalness: 0.85 });
  const carChromeMat = new THREE.MeshStandardMaterial({ color: 0xc8c6c0, roughness: 0.12, metalness: 0.96 });
  const carTireMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0c, roughness: 0.88 });
  const carHeadMat = new THREE.MeshBasicMaterial({ color: 0xfff0c4 });
  const carTailMat = new THREE.MeshBasicMaterial({ color: 0xff241c });
  const flashGeo = new THREE.SphereGeometry(0.42, 6, 6);

  function spawnTrafficCar(axis, fixedCoord, y, minVal, maxVal, speed, dir, colorIdx) {
    const g = new THREE.Group();
    const bMat = carBodyMats[colorIdx % carBodyMats.length];
    const body = new THREE.Mesh(carBodyGeo, bMat);
    body.position.y = 0.58;
    const cabin = new THREE.Mesh(carTopGeo, carGlassMat);
    cabin.position.set(-0.18, 1.12, 0);
    const roof = new THREE.Mesh(carRoofGeo, bMat);
    roof.position.set(-0.18, 1.42, 0);
    const bf = new THREE.Mesh(carBumperGeo, carChromeMat); bf.position.set(2.26, 0.42, 0);
    const br = new THREE.Mesh(carBumperGeo, carChromeMat); br.position.set(-2.26, 0.42, 0);
    g.add(body, cabin, roof, bf, br);

    [-0.72, -0.50, 0.50, 0.72].forEach(z => {
      const hl = new THREE.Mesh(carLampGeo, carHeadMat);
      hl.position.set(2.23, 0.66, z);
      g.add(hl);
    });
    [-0.64, 0.64].forEach(z => {
      const tl = new THREE.Mesh(carTailGeo, carTailMat);
      tl.position.set(-2.23, 0.65, z);
      g.add(tl);
    });
    [-1.36, 1.36].forEach(x => [-0.88, 0.88].forEach(z => {
      const w = new THREE.Mesh(carWheelGeo, carTireMat);
      w.position.set(x, 0.34, z);
      g.add(w);
    }));
    const headLight = new THREE.PointLight(0xffdd99, 1.4, 14);
    headLight.position.set(3.2, 0.8, 0);
    g.add(headLight);

    const startVal = minVal + Math.random() * (maxVal - minVal);
    if (axis === 'x') {
      g.position.set(startVal, y, fixedCoord);
      g.rotation.y = dir > 0 ? 0 : Math.PI;
    } else {
      g.position.set(fixedCoord, y, startVal);
      g.rotation.y = dir > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
    }
    fxGroup.add(g);
    trafficCars.push({ mesh: g, axis, minVal, maxVal, speed, dir });
  }

  function spawnCrowdFlashes(rIn, rOut, sx, sz, yMin, yMax, count = 28, a0 = 0, a1 = Math.PI * 2) {
    for (let i = 0; i < count; i++) {
      const ang = a0 + Math.random() * (a1 - a0);
      const r = rIn + Math.random() * (rOut - rIn);
      const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 });
      const m = new THREE.Mesh(flashGeo, mat);
      m.position.set(Math.cos(ang) * r * sx, yMin + Math.random() * (yMax - yMin), Math.sin(ang) * r * sz);
      fxGroup.add(m);
      crowdFlashes.push({
        mesh: m,
        mat,
        nextPop: Math.random() * 4.5,
        life: 0,
      });
    }
  }

  function addWetReflector(geo, pos, tintHex = 0x3b3832, overlayOpacity = 0.34, res = 384) {
    if (!THREE.Reflector) return null;
    const mirror = new THREE.Reflector(geo, {
      clipBias: 0.004,
      textureWidth: res,
      textureHeight: res,
      color: tintHex,
    });
    mirror.rotation.x = -Math.PI * 0.5;
    mirror.position.set(...pos);
    fxGroup.add(mirror);

    // Película oscura translúcida encima para dar aspecto de agua nocturna / asfalto mojado (no espejo cromado)
    const sheen = new THREE.Mesh(
      geo.clone(),
      new THREE.MeshBasicMaterial({
        color: 0x0b0e10,
        transparent: true,
        opacity: overlayOpacity,
        depthWrite: false,
      })
    );
    sheen.rotation.x = -Math.PI * 0.5;
    sheen.position.set(pos[0], pos[1] + 0.015, pos[2]);
    fxGroup.add(sheen);
    return mirror;
  }

  function addRainPuddle(rx, rz, pos, tintHex = 0x453e36, overlayOpacity = 0.42) {
    const geo = new THREE.CircleGeometry(1.0, 24);
    geo.scale(rx, rz, 1);
    return addWetReflector(geo, pos, tintHex, overlayOpacity, 384);
  }

  // ---------- NPCs Articulados y Vivos por Escena ----------
  let sceneNpcs = [];
  const npcHeadGeo = new THREE.SphereGeometry(0.16, 10, 8);
  const npcTorsoGeo = new THREE.BoxGeometry(0.46, 0.62, 0.26);
  const npcLegGeo = new THREE.BoxGeometry(0.16, 0.72, 0.17);
  const npcArmGeo = new THREE.BoxGeometry(0.13, 0.54, 0.14);
  const npcHatGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.06, 10);
  const npcFlagPoleGeo = new THREE.CylinderGeometry(0.02, 0.02, 1.55, 6);
  const npcFlagGeo = new THREE.PlaneGeometry(0.68, 0.42);
  const npcSkinMat = new THREE.MeshStandardMaterial({ color: 0xc59a74, roughness: 0.75 });
  const npcDarkMat = new THREE.MeshStandardMaterial({ color: 0x16171a, roughness: 0.8 });
  const npcPoleMat = new THREE.MeshStandardMaterial({ color: 0x8f8a80, roughness: 0.5, metalness: 0.4 });
  const npcFlashMat = new THREE.MeshBasicMaterial({ color: 0xfff8dc, transparent: true, opacity: 0.0 });
  const npcSharedGeos = new Set([npcHeadGeo, npcTorsoGeo, npcLegGeo, npcArmGeo, npcHatGeo, npcFlagPoleGeo, npcFlagGeo]);
  const npcMatCache = new Map();
  const npcSharedMats = new Set([npcSkinMat, npcDarkMat, npcPoleMat, npcFlashMat]);

  function getNpcMat(hex, opts = {}) {
    const k = `${hex}_${opts.rough || 0.75}_${opts.double ? 1 : 0}`;
    if (!npcMatCache.has(k)) {
      const m = new THREE.MeshStandardMaterial({
        color: hex,
        roughness: opts.rough !== undefined ? opts.rough : 0.75,
        metalness: 0.05,
        side: opts.double ? THREE.DoubleSide : THREE.FrontSide,
      });
      npcMatCache.set(k, m);
      npcSharedMats.add(m);
    }
    return npcMatCache.get(k);
  }

  const NPC_ROLES = {
    fan_cali:    { coat: 0x1a7842, pants: 0x1e2422, hat: false, flag: 0x2eb866 },
    fan_cali_w:  { coat: 0xe6e0d2, pants: 0x185432, hat: false, flag: 0x1a7842 },
    fan_boca:    { coat: 0x19386b, pants: 0x161b29, hat: false, flag: 0xe8b423 },
    fan_palm:    { coat: 0x145a32, pants: 0xdfe4df, hat: false, flag: 0x27ae60 },
    suit:        { coat: 0x232220, pants: 0x17171a, hat: true,  hatColor: 0x1a1816 },
    suit_brown:  { coat: 0x453528, pants: 0x1f1b17, hat: true,  hatColor: 0x2d231b },
    police:      { coat: 0x1c2b45, pants: 0x141d2e, hat: true,  hatColor: 0x111a2b },
    guard:       { coat: 0x3b4233, pants: 0x22261e, hat: true,  hatColor: 0x282d22 },
    inmate:      { coat: 0x6e6a64, pants: 0x4c4a46, hat: false },
    press:       { coat: 0x5c5144, pants: 0x252422, hat: false, camera: true },
    player_cali: { coat: 0x1e8a4c, pants: 0xe8e4dc, hat: false },
    player_opp:  { coat: 0xc93b32, pants: 0x1b1c20, hat: false },
  };

  function spawnNpc(opts) {
    const role = NPC_ROLES[opts.role] || NPC_ROLES.suit;
    const root = new THREE.Group();
    const scale = opts.scale || (0.94 + Math.random() * 0.14);
    root.scale.setScalar(scale);

    const torso = new THREE.Mesh(npcTorsoGeo, getNpcMat(role.coat));
    torso.position.y = 1.03;
    torso.castShadow = true;
    root.add(torso);

    const head = new THREE.Mesh(npcHeadGeo, npcSkinMat);
    head.position.y = 1.50;
    head.castShadow = true;
    root.add(head);

    if (role.hat) {
      const hat = new THREE.Mesh(npcHatGeo, getNpcMat(role.hatColor || 0x1a1816));
      hat.position.y = 1.63;
      root.add(hat);
    }

    const legL = new THREE.Group();
    legL.position.set(-0.11, 0.72, 0);
    const legLMesh = new THREE.Mesh(npcLegGeo, getNpcMat(role.pants));
    legLMesh.position.y = -0.36;
    legL.add(legLMesh);
    root.add(legL);

    const legR = new THREE.Group();
    legR.position.set(0.11, 0.72, 0);
    const legRMesh = new THREE.Mesh(npcLegGeo, getNpcMat(role.pants));
    legRMesh.position.y = -0.36;
    legR.add(legRMesh);
    root.add(legR);

    const armL = new THREE.Group();
    armL.position.set(-0.29, 1.30, 0);
    const armLMesh = new THREE.Mesh(npcArmGeo, getNpcMat(role.coat));
    armLMesh.position.y = -0.25;
    armL.add(armLMesh);
    root.add(armL);

    const armR = new THREE.Group();
    armR.position.set(0.29, 1.30, 0);
    const armRMesh = new THREE.Mesh(npcArmGeo, getNpcMat(role.coat));
    armRMesh.position.y = -0.25;
    armR.add(armRMesh);
    root.add(armR);

    let flag = null;
    if (opts.withFlag && role.flag) {
      const pole = new THREE.Mesh(npcFlagPoleGeo, npcPoleMat);
      pole.position.set(0.05, 0.32, 0.08);
      flag = new THREE.Mesh(npcFlagGeo, getNpcMat(role.flag, { double: true, rough: 0.9 }));
      flag.position.set(0.38, 0.85, 0.08);
      pole.add(flag);
      armR.add(pole);
    }

    let flashMesh = null;
    if (role.camera) {
      flashMesh = new THREE.Mesh(flashGeo, npcFlashMat.clone());
      flashMesh.position.set(0, 1.32, 0.42);
      flashMesh.scale.setScalar(0.55);
      root.add(flashMesh);
    }

    const startX = opts.x || 0;
    const startY = opts.y || 0.14;
    const startZ = opts.z || 0;
    root.position.set(startX, startY, startZ);
    root.rotation.y = opts.yaw !== undefined ? opts.yaw : Math.random() * Math.PI * 2;
    fxGroup.add(root);

    sceneNpcs.push({
      root, torso, head, legL, legR, armL, armR, flag, flashMesh,
      role: opts.role || 'suit',
      behavior: opts.behavior || 'idle',
      phase: Math.random() * Math.PI * 2,
      speed: opts.speed || (1.6 + Math.random() * 1.1),
      ax: startX, az: startZ,
      bx: opts.bx !== undefined ? opts.bx : startX,
      bz: opts.bz !== undefined ? opts.bz : startZ,
      y: startY,
      baseYaw: root.rotation.y,
      t: Math.random(),
      dir: Math.random() > 0.5 ? 1 : -1,
      nextFlash: 1.5 + Math.random() * 4.5,
      flashLife: 0,
    });
  }

  function spawnNpcLine(role, count, x0, z0, x1, z1, y, behavior, lookYaw, flagEvery = 0) {
    for (let i = 0; i < count; i++) {
      const f = count === 1 ? 0.5 : i / (count - 1);
      const x = x0 + (x1 - x0) * f + (Math.random() - 0.5) * 0.9;
      const z = z0 + (z1 - z0) * f + (Math.random() - 0.5) * 0.9;
      spawnNpc({
        role: Array.isArray(role) ? role[i % role.length] : role,
        x, y, z,
        yaw: lookYaw !== undefined ? lookYaw + (Math.random() - 0.5) * 0.35 : undefined,
        behavior,
        withFlag: flagEvery > 0 && i % flagEvery === 0,
      });
    }
  }

  function spawnLivingWorld(key) {
    if (key === 'torre') {
      // Reflejo real en el Río Cali + charco lluvioso frente a la Torre de Cali
      addWetReflector(new THREE.PlaneGeometry(138, 13.5), [0, 0.145, 24], 0x344346, 0.30, 512);
      addRainPuddle(11.5, 4.2, [-14, 0.06, 36.5], 0x4b3f35, 0.40);
      // Tráfico nocturno cruzando la avenida frente a Torre de Cali y el Río Cali
      spawnTrafficCar('x', 36, 0.15, -62, 62, 13, 1, 0);
      spawnTrafficCar('x', 39.5, 0.15, -62, 62, 11, -1, 1);
      spawnTrafficCar('x', 13, 0.15, -56, 56, 9, 1, 2);
      spawnTrafficCar('z', 0, 0.9, -4, 48, 10, 1, 3);
      // Escoltas, ejecutivos y peatones nocturnos
      spawnNpc({ role: 'suit', x: -6, y: 0.15, z: 32, bx: 10, bz: 32, behavior: 'patrol', speed: 1.9 });
      spawnNpc({ role: 'suit_brown', x: 14, y: 0.15, z: 33, bx: -8, bz: 33, behavior: 'patrol', speed: 1.6 });
      spawnNpc({ role: 'suit', x: -16, y: 0.15, z: 16, bx: -16, bz: 29, behavior: 'patrol', speed: 1.8 });
      spawnNpc({ role: 'police', x: 18, y: 0.15, z: 34, bx: 30, bz: 34, behavior: 'patrol', speed: 1.5 });
      spawnNpcLine(['suit', 'suit_brown'], 4, -8, 15, 6, 15, 0.15, 'talk', Math.PI);
      spawnNpc({ role: 'press', x: 9, y: 0.15, z: 18, yaw: -2.4, behavior: 'idle' });
      spawnNpc({ role: 'press', x: 11, y: 0.15, z: 17, yaw: -2.1, behavior: 'idle' });
      spawnNpcLine(['fan_cali', 'suit'], 4, -22, 34, -12, 34, 0.15, 'idle', 0);
    } else if (key === 'fiscalia') {
      // Charco pluvial frente a las escalinatas reflejando sirenas rojas/azules y columnas
      addRainPuddle(14.5, 7.5, [0, 0.345, 13.0], 0x3e424a, 0.36);
      // Policía, prensa con flashes y abogados frente a la Fiscalía
      spawnNpc({ role: 'police', x: -11, y: 0.25, z: 14, bx: -2, bz: 14, behavior: 'patrol', speed: 1.7 });
      spawnNpc({ role: 'police', x: 11, y: 0.25, z: 14, bx: 2, bz: 14, behavior: 'patrol', speed: 1.6 });
      spawnNpc({ role: 'police', x: -6, y: 0.25, z: 8, yaw: 0, behavior: 'idle' });
      spawnNpc({ role: 'police', x: 6, y: 0.25, z: 8, yaw: 0, behavior: 'idle' });
      spawnNpcLine(['press', 'press', 'press'], 3, -4, 17, 4, 17, 0.25, 'idle', Math.PI);
      spawnNpcLine(['suit', 'suit_brown', 'suit'], 5, -9, 10, 9, 10, 0.25, 'talk', Math.PI * 0.1);
    } else if (key === 'palmaseca') {
      addRainPuddle(6.2, 22.0, [0, 0.30, 82.0], 0x4a3d30, 0.42);
      spawnTrafficCar('z', -3.2, 0.25, 58, 112, 11, -1, 2);
      spawnTrafficCar('z', 3.2, 0.25, 58, 112, 12, 1, 0);
      spawnCrowdFlashes(27, 44, 1.24, 0.94, 4, 21, 34);
      // Jugadores en cancha, hinchada con banderas y prensa
      spawnNpc({ role: 'player_cali', x: -10, y: 0.18, z: -6, bx: 8, bz: -4, behavior: 'patrol', speed: 3.1 });
      spawnNpc({ role: 'player_cali', x: 12, y: 0.18, z: 5, bx: -6, bz: 6, behavior: 'patrol', speed: 2.9 });
      spawnNpc({ role: 'player_opp', x: -4, y: 0.18, z: 1, bx: 10, bz: 3, behavior: 'patrol', speed: 3.2 });
      spawnNpc({ role: 'player_opp', x: 6, y: 0.18, z: -8, bx: -8, bz: -2, behavior: 'patrol', speed: 3.0 });
      spawnNpcLine(['fan_cali', 'fan_cali_w'], 8, -16, 15, 16, 15, 0.18, 'cheer', Math.PI, 2);
      spawnNpcLine(['fan_cali_w', 'fan_cali'], 6, -14, -15, 14, -15, 0.18, 'cheer', 0, 3);
      spawnNpc({ role: 'press', x: -18, y: 0.18, z: 8, yaw: 1.2, behavior: 'idle' });
      spawnNpc({ role: 'press', x: 18, y: 0.18, z: -6, yaw: -1.8, behavior: 'idle' });
    } else if (key === 'pascual') {
      addRainPuddle(18.0, 5.5, [0, 0.06, 57.5], 0x453e36, 0.42);
      spawnTrafficCar('x', 56, 0.15, -54, 54, 11, 1, 1);
      spawnTrafficCar('x', 60, 0.15, -54, 54, 10, -1, 0);
      spawnCrowdFlashes(30, 45, 1.24, 0.93, 3.5, 18, 32);
      // Plantel, prensa y socios celebrando
      spawnNpc({ role: 'player_cali', x: -12, y: 0.18, z: -4, bx: 6, bz: -2, behavior: 'patrol', speed: 3.0 });
      spawnNpc({ role: 'player_cali', x: 10, y: 0.18, z: 6, bx: -8, bz: 4, behavior: 'patrol', speed: 2.8 });
      spawnNpc({ role: 'player_opp', x: 0, y: 0.18, z: -7, bx: 12, bz: 0, behavior: 'patrol', speed: 3.1 });
      spawnNpc({ role: 'player_opp', x: -8, y: 0.18, z: 7, bx: 8, bz: -3, behavior: 'patrol', speed: 2.9 });
      spawnNpcLine(['fan_cali', 'fan_cali_w'], 8, -15, 14, 15, 14, 0.18, 'cheer', Math.PI, 2);
      spawnNpcLine(['suit', 'suit_brown'], 3, -4, 12, 4, 12, 0.18, 'talk', Math.PI);
      spawnNpc({ role: 'press', x: -16, y: 0.18, z: 9, yaw: 1.3, behavior: 'idle' });
      spawnNpc({ role: 'press', x: 16, y: 0.18, z: 9, yaw: -1.3, behavior: 'idle' });
    } else if (key === 'bombonera') {
      spawnTrafficCar('z', 41, 0.15, -36, 36, 9, 1, 0);
      spawnCrowdFlashes(22, 38, 1.28, 0.96, 4, 25, 36, Math.PI * 0.30, Math.PI * 1.70);
      spawnNpc({ role: 'player_cali', x: -8, y: 0.18, z: -3, bx: 9, bz: 2, behavior: 'patrol', speed: 3.1 });
      spawnNpc({ role: 'player_opp', x: 8, y: 0.18, z: 4, bx: -7, bz: -4, behavior: 'patrol', speed: 3.0 });
      spawnNpcLine(['fan_boca', 'fan_boca', 'fan_cali'], 8, -14, 13, 14, 13, 0.18, 'cheer', Math.PI, 2);
      spawnNpcLine(['fan_boca'], 5, -12, -13, 12, -13, 0.18, 'cheer', 0, 2);
      spawnNpc({ role: 'police', x: -16, y: 0.18, z: 6, bx: -16, bz: -6, behavior: 'patrol', speed: 1.6 });
      spawnNpc({ role: 'press', x: 15, y: 0.18, z: 6, yaw: -1.9, behavior: 'idle' });
    } else if (key === 'saopaulo') {
      spawnTrafficCar('x', 50, 0.15, -48, 48, 11, -1, 2);
      spawnCrowdFlashes(26, 42, 1.22, 0.92, 4, 19, 30);
      spawnNpc({ role: 'player_cali', x: -10, y: 0.18, z: -5, bx: 10, bz: 1, behavior: 'patrol', speed: 3.0 });
      spawnNpc({ role: 'player_opp', x: 9, y: 0.18, z: 5, bx: -9, bz: -2, behavior: 'patrol', speed: 3.2 });
      spawnNpcLine(['fan_palm', 'fan_cali_w', 'fan_palm'], 8, -14, 14, 14, 14, 0.18, 'cheer', Math.PI, 2);
      spawnNpcLine(['fan_cali', 'fan_palm'], 5, -12, -14, 12, -14, 0.18, 'cheer', 0, 2);
      spawnNpc({ role: 'press', x: -15, y: 0.18, z: 7, yaw: 1.4, behavior: 'idle' });
      spawnNpc({ role: 'press', x: 15, y: 0.18, z: 7, yaw: -1.4, behavior: 'idle' });
    } else if (key === 'cayzedo') {
      addRainPuddle(14.0, 4.2, [-4, 0.04, 24.0], 0x4b3d2d, 0.42);
      spawnTrafficCar('x', 24, 0.12, -44, 44, 8, 1, 3);
      spawnTrafficCar('z', -24, 0.12, -44, 44, 7.5, -1, 0);
      // Socios fundadores, transeúntes y asamblea en la Plaza de Cayzedo
      spawnNpcLine(['suit', 'suit_brown'], 5, -8, 6, 8, 6, 0.14, 'talk', Math.PI);
      spawnNpcLine(['fan_cali_w', 'suit', 'fan_cali'], 4, -7, -6, 7, -6, 0.14, 'talk', 0);
      spawnNpc({ role: 'suit', x: -14, y: 0.14, z: 14, bx: 14, bz: 14, behavior: 'patrol', speed: 1.5 });
      spawnNpc({ role: 'suit_brown', x: 14, y: 0.14, z: -12, bx: -14, bz: -12, behavior: 'patrol', speed: 1.4 });
      spawnNpc({ role: 'fan_cali', x: -15, y: 0.14, z: -8, bx: -15, bz: 12, behavior: 'patrol', speed: 1.6 });
      spawnNpc({ role: 'press', x: 10, y: 0.14, z: 12, yaw: -2.2, behavior: 'idle' });
    } else if (key === 'carcel') {
      addRainPuddle(11.0, 7.5, [0, 0.27, 4.0], 0x383a3e, 0.42);
      // Guardias patrullando y siluetas de internos en el patio
      spawnNpc({ role: 'guard', x: -12, y: 0.22, z: 10, bx: 12, bz: 10, behavior: 'patrol', speed: 1.7 });
      spawnNpc({ role: 'guard', x: 12, y: 0.22, z: -8, bx: -12, bz: -8, behavior: 'patrol', speed: 1.6 });
      spawnNpc({ role: 'police', x: -14, y: 0.22, z: -6, bx: -14, bz: 8, behavior: 'patrol', speed: 1.5 });
      spawnNpcLine(['inmate'], 5, -9, 2, 9, 2, 0.22, 'idle', Math.PI * 0.2);
      spawnNpc({ role: 'inmate', x: -5, y: 0.22, z: -4, yaw: 0.5, behavior: 'talk' });
      spawnNpc({ role: 'inmate', x: -3.5, y: 0.22, z: -3.8, yaw: -2.4, behavior: 'talk' });
    }
  }

  function addVolumetricCone(fromArr, toArr, colorHex, topR = 1.6, botR = 11.5, opacity = 0.30) {
    const from = new THREE.Vector3(...fromArr);
    const to = new THREE.Vector3(...toArr);
    const dir = new THREE.Vector3().subVectors(to, from);
    const len = dir.length();
    const geom = new THREE.CylinderGeometry(topR, botR, len, 18, 1, true);
    geom.translate(0, -len * 0.5, 0);
    geom.rotateX(Math.PI * 0.5);
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      map: beamTex,
      transparent: true,
      opacity,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const cone = new THREE.Mesh(geom, mat);
    cone.position.copy(from);
    cone.lookAt(to);
    fxGroup.add(cone);
    return cone;
  }

  function clearFx() {
    const sharedGeos = new Set([carBodyGeo, carTopGeo, carRoofGeo, carBumperGeo, carLampGeo, carTailGeo, carWheelGeo, flashGeo]);
    const sharedMats = new Set([...carBodyMats, carGlassMat, carChromeMat, carTireMat, carHeadMat, carTailMat]);
    while (fxGroup.children.length) {
      const ch = fxGroup.children[0];
      fxGroup.remove(ch);
      if (ch.getRenderTarget) {
        const rt = ch.getRenderTarget();
        if (rt) rt.dispose();
      }
      if (ch.geometry && !sharedGeos.has(ch.geometry)) {
        ch.geometry.dispose();
      }
      if (ch.material && !sharedMats.has(ch.material)) {
        ch.material.dispose();
      }
    }
    activeStrobs = [];
    flickerLights = [];
    trafficCars = [];
    crowdFlashes = [];
    searchlightPivot = null;
  }

  function applyMood(mood, placeKey) {
    clearFx();
    skyUniforms.topColor.value.setHex(mood.skyTop);
    skyUniforms.horizonColor.value.setHex(mood.skyHorizon);
    skyUniforms.bottomColor.value.setHex(mood.fogColor);
    scene.fog.color.setHex(mood.fogColor);
    scene.fog.density = mood.fogDensity;

    hemiLight.color.setHex(mood.hemiSky);
    hemiLight.groundColor.setHex(mood.hemiGround);
    hemiLight.intensity = mood.hemiInt;

    keyLight.color.setHex(mood.keyColor);
    keyLight.intensity = mood.keyInt;
    keyLight.position.set(...mood.keyPos);

    rimLight.color.setHex(mood.rimColor);
    rimLight.intensity = mood.rimInt;

    weatherMode = mood.weather || 'dust';
    if (weatherMode === 'rain') {
      pMat.color.setHex(0xb8c8d8);
      pMat.size = 0.34;
      pMat.opacity = 0.42;
    } else {
      pMat.color.setHex(0xffc985);
      pMat.size = 0.55;
      pMat.opacity = 0.46;
    }

    (mood.accents || []).forEach(a => {
      const pl = new THREE.PointLight(a.color, a.intensity, a.distance, 1.5);
      pl.position.set(...a.pos);
      fxGroup.add(pl);
      if (a.strobe) activeStrobs.push({ light: pl, phase: a.strobe, base: a.intensity });
      else if (mood.flickerNeon) flickerLights.push({ light: pl, base: a.intensity, offset: Math.random() * 10 });
    });

    (mood.floodCones || []).forEach(fc => {
      addVolumetricCone(fc.from, fc.to, fc.color, 2.2, 14.5, 0.22);
    });

    if (mood.searchlight) {
      const pivot = new THREE.Group();
      pivot.position.set(-20, 18.8, 20);
      const cone = addVolumetricCone([0, 0, 0], [26, -18.5, -24], 0xffeec8, 0.9, 9.5, 0.34);
      fxGroup.remove(cone);
      pivot.add(cone);
      const spot = new THREE.PointLight(0xfff0cc, 2.2, 42);
      spot.position.set(22, -16, -20);
      pivot.add(spot);
      fxGroup.add(pivot);
      searchlightPivot = pivot;
    }

    if (placeKey) {
      spawnLivingWorld(placeKey);
      if (gradingPass && ERA_GRADES[placeKey]) {
        const g = ERA_GRADES[placeKey];
        gradingPass.uniforms.uWarmHi.value.set(...g.hi);
        gradingPass.uniforms.uCoolLo.value.set(...g.lo);
        gradingPass.uniforms.uSat.value = g.sat;
        gradingPass.uniforms.uContrast.value = g.contrast;
        gradingPass.uniforms.uHalation.value = g.halation;
      }
    }
  }

  // ---------- Personaje 3D Articulado ("El Presidente" — Estilo Mafia III + Deportivo Cali) ----------
  function createProtagonist() {
    const root = new THREE.Group();
    const body = new THREE.Group();
    root.add(body);

    const coatMat = new THREE.MeshStandardMaterial({ color: 0x1a1917, roughness: 0.78, metalness: 0.08 });
    const coatTrimMat = new THREE.MeshStandardMaterial({ color: 0x242220, roughness: 0.70, metalness: 0.12 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.82, metalness: 0.05 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0xebe5d8, roughness: 0.62, metalness: 0.02 });
    const tieMat = new THREE.MeshStandardMaterial({ color: 0x1a8f4b, roughness: 0.42, metalness: 0.12 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd69b3a, roughness: 0.25, metalness: 0.88 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x0d0b0a, roughness: 0.26, metalness: 0.24 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xc9946e, roughness: 0.58, metalness: 0.02 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x17120e, roughness: 0.66, metalness: 0.06 });
    const shadesMat = new THREE.MeshStandardMaterial({ color: 0x090c10, roughness: 0.08, metalness: 0.90 });

    const addPart = (parent, geo, mat, pos, rot) => {
      const m = new THREE.Mesh(geo, mat);
      if (pos) m.position.set(...pos);
      if (rot) m.rotation.set(...rot);
      m.castShadow = true;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    };

    // Sombra de contacto suave bajo los zapatos
    const shCanvas = document.createElement('canvas');
    shCanvas.width = 64; shCanvas.height = 64;
    const sctx = shCanvas.getContext('2d');
    const sg = sctx.createRadialGradient(32, 32, 4, 32, 32, 30);
    sg.addColorStop(0, 'rgba(0,0,0,0.62)');
    sg.addColorStop(1, 'rgba(0,0,0,0.0)');
    sctx.fillStyle = sg;
    sctx.fillRect(0, 0, 64, 64);
    const shTex = new THREE.CanvasTexture(shCanvas);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.15, 1.15),
      new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI * 0.5;
    shadow.position.y = 0.025;
    root.add(shadow);

    // Piernas articuladas (cadera -> muslo -> rodilla -> pantorrilla -> zapato Oxford)
    function makeLeg(side) {
      const hip = new THREE.Group();
      hip.position.set(side * 0.115, 0.92, 0);
      body.add(hip);
      addPart(hip, new THREE.CylinderGeometry(0.088, 0.072, 0.45, 10), pantsMat, [0, -0.22, 0]);
      const knee = new THREE.Group();
      knee.position.set(0, -0.44, 0);
      hip.add(knee);
      addPart(knee, new THREE.CylinderGeometry(0.070, 0.056, 0.42, 10), pantsMat, [0, -0.21, 0]);
      // Zapato con puntera hacia -Z (frente del personaje)
      addPart(knee, new THREE.BoxGeometry(0.11, 0.08, 0.25), shoeMat, [0, -0.44, -0.045]);
      return { hip, knee };
    }
    const legL = makeLeg(-1);
    const legR = makeLeg(1);

    // Pelvis + cinturón con hebilla de latón
    addPart(body, new THREE.BoxGeometry(0.36, 0.16, 0.22), pantsMat, [0, 0.94, 0]);
    addPart(body, new THREE.BoxGeometry(0.375, 0.045, 0.232), shoeMat, [0, 0.99, 0]);
    addPart(body, new THREE.BoxGeometry(0.06, 0.052, 0.02), brassMat, [0, 0.99, -0.118]);

    // Torso (traje cruzado / gabardina noir con hombros marcados)
    const torso = new THREE.Group();
    torso.position.set(0, 1.01, 0);
    body.add(torso);

    // Chaqueta principal + espalda moldeada
    addPart(torso, new THREE.BoxGeometry(0.45, 0.50, 0.24), coatMat, [0, 0.25, 0.005]);
    // Hombros estructurados estilo traje 1970s/80s
    addPart(torso, new THREE.BoxGeometry(0.52, 0.11, 0.25), coatMat, [0, 0.46, 0.005]);
    // Camisa blanca y corbata verde esmeralda del Deportivo Cali (lado -Z = frente)
    addPart(torso, new THREE.BoxGeometry(0.15, 0.30, 0.04), shirtMat, [0, 0.35, -0.112]);
    addPart(torso, new THREE.BoxGeometry(0.052, 0.27, 0.022), tieMat, [0, 0.33, -0.128]);
    addPart(torso, new THREE.BoxGeometry(0.058, 0.014, 0.025), brassMat, [0, 0.33, -0.132]); // Pisacorbatas dorado
    // Solapas izquierda y derecha + escudo dorado-verde en solapa izquierda
    addPart(torso, new THREE.BoxGeometry(0.10, 0.30, 0.03), coatTrimMat, [-0.115, 0.35, -0.118], [0, 0, -0.14]);
    addPart(torso, new THREE.BoxGeometry(0.10, 0.30, 0.03), coatTrimMat, [0.115, 0.35, -0.118], [0, 0, 0.14]);
    addPart(torso, new THREE.BoxGeometry(0.042, 0.048, 0.015), tieMat, [0.125, 0.38, -0.134]);
    addPart(torso, new THREE.BoxGeometry(0.022, 0.022, 0.018), brassMat, [0.125, 0.38, -0.138]);
    // Botones de latón
    addPart(torso, new THREE.CylinderGeometry(0.013, 0.013, 0.016, 8), brassMat, [0, 0.17, -0.122], [Math.PI * 0.5, 0, 0]);
    addPart(torso, new THREE.CylinderGeometry(0.013, 0.013, 0.016, 8), brassMat, [0, 0.08, -0.122], [Math.PI * 0.5, 0, 0]);
    // Cuello levantado de gabardina (se ve genial desde la cámara trasera tipo Spider-Man!)
    addPart(torso, new THREE.BoxGeometry(0.24, 0.09, 0.19), coatTrimMat, [0, 0.52, 0.035]);

    // Faldones traseros de la gabardina (se agitan suavemente al correr)
    const coatTailL = new THREE.Group();
    coatTailL.position.set(-0.11, 0.04, 0.09);
    torso.add(coatTailL);
    addPart(coatTailL, new THREE.BoxGeometry(0.21, 0.36, 0.05), coatMat, [0, -0.18, 0.01]);

    const coatTailR = new THREE.Group();
    coatTailR.position.set(0.11, 0.04, 0.09);
    torso.add(coatTailR);
    addPart(coatTailR, new THREE.BoxGeometry(0.21, 0.36, 0.05), coatMat, [0, -0.18, 0.01]);

    // Brazos articulados (hombro -> brazo -> codo -> antebrazo -> puño camisa -> mano)
    function makeArm(side) {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.275, 0.44, 0);
      torso.add(shoulder);
      addPart(shoulder, new THREE.CylinderGeometry(0.068, 0.058, 0.31, 10), coatMat, [0, -0.15, 0]);
      const elbow = new THREE.Group();
      elbow.position.set(0, -0.30, 0);
      shoulder.add(elbow);
      addPart(elbow, new THREE.CylinderGeometry(0.056, 0.048, 0.27, 10), coatMat, [0, -0.135, 0]);
      addPart(elbow, new THREE.CylinderGeometry(0.046, 0.044, 0.035, 10), shirtMat, [0, -0.275, 0]);
      addPart(elbow, new THREE.SphereGeometry(0.046, 8, 8), skinMat, [0, -0.32, 0]);
      return { shoulder, elbow };
    }
    const armL = makeArm(-1);
    const armR = makeArm(1);

    // Cabeza esculpida + peinado clásico + gafas noir estilo Mafia III
    const head = new THREE.Group();
    head.position.set(0, 0.54, 0);
    torso.add(head);
    addPart(head, new THREE.CylinderGeometry(0.058, 0.066, 0.09, 10), skinMat, [0, 0.04, 0]);
    const cranium = addPart(head, new THREE.SphereGeometry(0.125, 14, 12), skinMat, [0, 0.175, -0.005]);
    cranium.scale.set(0.92, 1.12, 1.0);
    // Nariz y orejas
    addPart(head, new THREE.BoxGeometry(0.026, 0.045, 0.032), skinMat, [0, 0.165, -0.125]);
    addPart(head, new THREE.BoxGeometry(0.024, 0.048, 0.028), skinMat, [-0.115, 0.17, 0.0]);
    addPart(head, new THREE.BoxGeometry(0.024, 0.048, 0.028), skinMat, [0.115, 0.17, 0.0]);
    // Cabello peinado atrás / lado estilo ejecutivo caleño 70s-80s
    const hairTop = addPart(head, new THREE.SphereGeometry(0.128, 12, 10), hairMat, [0, 0.215, 0.012]);
    hairTop.scale.set(0.96, 0.85, 1.04);
    addPart(head, new THREE.BoxGeometry(0.22, 0.11, 0.11), hairMat, [0, 0.17, 0.068]);
    // Gafas oscuras aviador Mafia III
    addPart(head, new THREE.BoxGeometry(0.075, 0.042, 0.018), shadesMat, [-0.046, 0.19, -0.118]);
    addPart(head, new THREE.BoxGeometry(0.075, 0.042, 0.018), shadesMat, [0.046, 0.19, -0.118]);
    addPart(head, new THREE.BoxGeometry(0.175, 0.010, 0.016), brassMat, [0, 0.204, -0.118]);

    root.visible = false;
    scene.add(root);

    return { root, body, torso, head, armL, armR, legL, legR, coatTailL, coatTailR, shadow };
  }

  const playerRig = createProtagonist();

  function lerpAngle(a, b, t) {
    let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (d < -Math.PI) d += Math.PI * 2;
    return a + d * t;
  }

  function animateProtagonist(dt, elapsed, horizSpeed, isSprinting, cineAnim) {
    const k = Math.min(1, dt * 12);
    if (cineAnim && cineAnim !== 'idle') {
      if (cineAnim === 'walk') {
        horizSpeed = 4.2;
      } else if (cineAnim === 'celebrate') {
        const wave = Math.sin(elapsed * 5.2);
        playerRig.legL.hip.rotation.x += (0 - playerRig.legL.hip.rotation.x) * k;
        playerRig.legR.hip.rotation.x += (0 - playerRig.legR.hip.rotation.x) * k;
        playerRig.legL.knee.rotation.x += (0 - playerRig.legL.knee.rotation.x) * k;
        playerRig.legR.knee.rotation.x += (0 - playerRig.legR.knee.rotation.x) * k;
        playerRig.armL.shoulder.rotation.x += ((-2.45 + wave * 0.16) - playerRig.armL.shoulder.rotation.x) * k;
        playerRig.armR.shoulder.rotation.x += ((-2.45 - wave * 0.16) - playerRig.armR.shoulder.rotation.x) * k;
        playerRig.armL.shoulder.rotation.z += (-0.36 - playerRig.armL.shoulder.rotation.z) * k;
        playerRig.armR.shoulder.rotation.z += (0.36 - playerRig.armR.shoulder.rotation.z) * k;
        playerRig.armL.elbow.rotation.x += (-0.28 - playerRig.armL.elbow.rotation.x) * k;
        playerRig.armR.elbow.rotation.x += (-0.28 - playerRig.armR.elbow.rotation.x) * k;
        playerRig.torso.rotation.x += (0.09 - playerRig.torso.rotation.x) * k;
        playerRig.torso.rotation.y += (wave * 0.08 - playerRig.torso.rotation.y) * k;
        playerRig.body.position.y += (Math.abs(wave) * 0.055 - playerRig.body.position.y) * k;
        playerRig.head.rotation.y += (Math.sin(elapsed * 1.4) * 0.14 - playerRig.head.rotation.y) * k;
        playerRig.coatTailL.rotation.x += (0.14 - playerRig.coatTailL.rotation.x) * k;
        playerRig.coatTailR.rotation.x += (0.14 - playerRig.coatTailR.rotation.x) * k;
        return;
      } else if (cineAnim === 'command') {
        const gesture = Math.sin(elapsed * 2.8);
        playerRig.legL.hip.rotation.x += (-0.08 - playerRig.legL.hip.rotation.x) * k;
        playerRig.legR.hip.rotation.x += (0.08 - playerRig.legR.hip.rotation.x) * k;
        playerRig.armL.shoulder.rotation.x += (0.08 - playerRig.armL.shoulder.rotation.x) * k;
        playerRig.armR.shoulder.rotation.x += ((-1.05 + gesture * 0.18) - playerRig.armR.shoulder.rotation.x) * k;
        playerRig.armL.shoulder.rotation.z += (-0.08 - playerRig.armL.shoulder.rotation.z) * k;
        playerRig.armR.shoulder.rotation.z += (0.14 - playerRig.armR.shoulder.rotation.z) * k;
        playerRig.armR.elbow.rotation.x += (-0.35 - playerRig.armR.elbow.rotation.x) * k;
        playerRig.torso.rotation.x += (-0.04 - playerRig.torso.rotation.x) * k;
        playerRig.torso.rotation.y += (0.12 - playerRig.torso.rotation.y) * k;
        playerRig.head.rotation.y += (-0.08 + gesture * 0.08 - playerRig.head.rotation.y) * k;
        return;
      } else if (cineAnim === 'tense') {
        const scan = Math.sin(elapsed * 1.9);
        playerRig.legL.hip.rotation.x += (-0.10 - playerRig.legL.hip.rotation.x) * k;
        playerRig.legR.hip.rotation.x += (0.10 - playerRig.legR.hip.rotation.x) * k;
        playerRig.armL.shoulder.rotation.x += (-0.28 - playerRig.armL.shoulder.rotation.x) * k;
        playerRig.armR.shoulder.rotation.x += (-0.28 - playerRig.armR.shoulder.rotation.x) * k;
        playerRig.armL.elbow.rotation.x += (-0.52 - playerRig.armL.elbow.rotation.x) * k;
        playerRig.armR.elbow.rotation.x += (-0.52 - playerRig.armR.elbow.rotation.x) * k;
        playerRig.torso.rotation.x += (-0.08 - playerRig.torso.rotation.x) * k;
        playerRig.head.rotation.y += (scan * 0.32 - playerRig.head.rotation.y) * k;
        return;
      } else if (cineAnim === 'defeat') {
        playerRig.legL.hip.rotation.x += (0 - playerRig.legL.hip.rotation.x) * k;
        playerRig.legR.hip.rotation.x += (0 - playerRig.legR.hip.rotation.x) * k;
        playerRig.armL.shoulder.rotation.x += (0.14 - playerRig.armL.shoulder.rotation.x) * k;
        playerRig.armR.shoulder.rotation.x += (0.14 - playerRig.armR.shoulder.rotation.x) * k;
        playerRig.armL.elbow.rotation.x += (-0.08 - playerRig.armL.elbow.rotation.x) * k;
        playerRig.armR.elbow.rotation.x += (-0.08 - playerRig.armR.elbow.rotation.x) * k;
        playerRig.torso.rotation.x += (-0.22 - playerRig.torso.rotation.x) * k;
        playerRig.head.rotation.y += (Math.sin(elapsed * 0.6) * 0.06 - playerRig.head.rotation.y) * k;
        return;
      }
    }
    if (horizSpeed > 0.28) {
      const speedNorm = Math.min(1.45, horizSpeed / 7.2);
      fpState.bobPhase += dt * (isSprinting ? 13.0 : 8.6);
      const s = Math.sin(fpState.bobPhase);
      const c = Math.cos(fpState.bobPhase);
      const legAmp = (isSprinting ? 0.84 : 0.50) * Math.min(1, speedNorm);
      const armAmp = (isSprinting ? 0.78 : 0.42) * Math.min(1, speedNorm);

      playerRig.legL.hip.rotation.x += (s * legAmp - playerRig.legL.hip.rotation.x) * k;
      playerRig.legR.hip.rotation.x += (-s * legAmp - playerRig.legR.hip.rotation.x) * k;
      playerRig.legL.knee.rotation.x += (Math.max(0, -c) * (isSprinting ? 0.82 : 0.44) - playerRig.legL.knee.rotation.x) * k;
      playerRig.legR.knee.rotation.x += (Math.max(0, c) * (isSprinting ? 0.82 : 0.44) - playerRig.legR.knee.rotation.x) * k;

      playerRig.armL.shoulder.rotation.x += (-s * armAmp - playerRig.armL.shoulder.rotation.x) * k;
      playerRig.armR.shoulder.rotation.x += (s * armAmp - playerRig.armR.shoulder.rotation.x) * k;
      const elbowBend = isSprinting ? -0.82 : -0.32;
      playerRig.armL.elbow.rotation.x += ((elbowBend - Math.max(0, s) * 0.28) - playerRig.armL.elbow.rotation.x) * k;
      playerRig.armR.elbow.rotation.x += ((elbowBend - Math.max(0, -s) * 0.28) - playerRig.armR.elbow.rotation.x) * k;
      playerRig.armL.shoulder.rotation.z += (-0.08 - playerRig.armL.shoulder.rotation.z) * k;
      playerRig.armR.shoulder.rotation.z += (0.08 - playerRig.armR.shoulder.rotation.z) * k;

      const lean = isSprinting ? -0.17 : -0.06;
      playerRig.torso.rotation.x += (lean - playerRig.torso.rotation.x) * k;
      playerRig.torso.rotation.y += (s * 0.085 - playerRig.torso.rotation.y) * k;
      playerRig.body.position.y += (Math.abs(s) * (isSprinting ? 0.065 : 0.036) - playerRig.body.position.y) * k;
      playerRig.head.rotation.y += (-s * 0.05 - playerRig.head.rotation.y) * k;

      // Vuelo dinámico de los faldones de la gabardina
      const tailFlare = isSprinting ? 0.42 : 0.16;
      playerRig.coatTailL.rotation.x += ((tailFlare + s * 0.12) - playerRig.coatTailL.rotation.x) * k;
      playerRig.coatTailR.rotation.x += ((tailFlare - s * 0.12) - playerRig.coatTailR.rotation.x) * k;
    } else {
      const breath = Math.sin(elapsed * 1.85);
      playerRig.legL.hip.rotation.x += (0 - playerRig.legL.hip.rotation.x) * k;
      playerRig.legR.hip.rotation.x += (0 - playerRig.legR.hip.rotation.x) * k;
      playerRig.legL.knee.rotation.x += (0 - playerRig.legL.knee.rotation.x) * k;
      playerRig.legR.knee.rotation.x += (0 - playerRig.legR.knee.rotation.x) * k;

      playerRig.armL.shoulder.rotation.x += (0.04 - playerRig.armL.shoulder.rotation.x) * k;
      playerRig.armR.shoulder.rotation.x += (0.04 - playerRig.armR.shoulder.rotation.x) * k;
      playerRig.armL.shoulder.rotation.z += (-0.07 - playerRig.armL.shoulder.rotation.z) * k;
      playerRig.armR.shoulder.rotation.z += (0.07 - playerRig.armR.shoulder.rotation.z) * k;
      playerRig.armL.elbow.rotation.x += (-0.16 - playerRig.armL.elbow.rotation.x) * k;
      playerRig.armR.elbow.rotation.x += (-0.16 - playerRig.armR.elbow.rotation.x) * k;

      playerRig.torso.rotation.x += (0 - playerRig.torso.rotation.x) * k;
      playerRig.torso.rotation.y += (0 - playerRig.torso.rotation.y) * k;
      playerRig.body.position.y += (breath * 0.012 - playerRig.body.position.y) * k;
      playerRig.head.rotation.y += (Math.sin(elapsed * 0.55) * 0.08 - playerRig.head.rotation.y) * k;
      playerRig.coatTailL.rotation.x += (0.04 - playerRig.coatTailL.rotation.x) * k;
      playerRig.coatTailR.rotation.x += (0.04 - playerRig.coatTailR.rotation.x) * k;
    }
  }

  // ---------- Carga y caché de modelos .glb exportados en Blender ----------
  const gltfLoader = new THREE.GLTFLoader();
  const modelCache = new Map();
  let currentModel = null;
  let customModel = null;
  let customState = { scale: 1, rotDeg: 0, altOffset: 0 };
  let currentKey = 'torre';
  let camIndex = 0;
  let camLabel = 'Aérea';
  let svOpen = false;
  let loadToken = 0;

  // ---------- Estado de Cámara de Personaje (3ra Persona tipo Spider-Man + 1ra Persona) ----------
  let camMode = 'orbit'; // 'tp' (Spider-Man 3ra Persona) | 'fp' (1ra Persona) | 'orbit' (Aérea/Cancha)
  const fpState = {
    pos: new THREE.Vector3(),
    vel: new THREE.Vector3(),
    yaw: 0,
    pitch: 0,
    targetYaw: 0,
    targetPitch: 0,
    charYaw: 0,
    bobPhase: 0,
    bobAmp: 0,
    bounds: { minX: -20, maxX: 20, minZ: -20, maxZ: 20, y: 2.0 },
    dragging: false,
    lastX: 0,
    lastY: 0,
  };
  const tpState = {
    dist: 5.2,
    targetDist: 5.2,
    camPos: new THREE.Vector3(),
    lookPos: new THREE.Vector3(),
    initialized: false,
  };
  const fpKeys = { w: false, a: false, s: false, d: false, shift: false, q: false, e: false };
  const gpInput = { moveX: 0, moveY: 0, lookX: 0, lookY: 0, sprint: false };
  const FP_FOV = 56;
  const TP_FOV = 54;
  const TP_SPRINT_FOV = 63;
  const ORBIT_FOV = 44;

  function isPlayerMode() {
    return camMode === 'tp' || camMode === 'fp';
  }

  function computeYawPitch(fromArr, toArr) {
    const dx = toArr[0] - fromArr[0];
    const dy = toArr[1] - fromArr[1];
    const dz = toArr[2] - fromArr[2];
    const horiz = Math.hypot(dx, dz) || 1;
    return {
      yaw: Math.atan2(-dx, -dz),
      pitch: Math.max(-0.68, Math.min(0.78, Math.atan2(dy, horiz))),
    };
  }

  function computeThirdPersonFrame(posVec, yaw, pitch, dist) {
    const groundY = Math.max(0.20, posVec.y - 1.75);
    const cosP = Math.cos(pitch);
    const lookDirX = -Math.sin(yaw) * cosP;
    const lookDirY = Math.sin(pitch);
    const lookDirZ = -Math.cos(yaw) * cosP;
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);

    // Desplazamiento lateral hacia la izquierda de la cámara para que el personaje quede a la derecha del panel narrativo
    const shoulderOffset = -0.78;
    const pivotX = posVec.x + rightX * shoulderOffset;
    const pivotY = groundY + 1.56;
    const pivotZ = posVec.z + rightZ * shoulderOffset;

    const camX = pivotX - lookDirX * dist;
    const camY = Math.max(groundY + 0.58, pivotY - lookDirY * dist + 0.36);
    const camZ = pivotZ - lookDirZ * dist;

    const lookX = pivotX + lookDirX * 12;
    const lookY = pivotY + lookDirY * 12;
    const lookZ = pivotZ + lookDirZ * 12;

    return {
      cam: [camX, camY, camZ],
      look: [lookX, lookY, lookZ],
      groundY,
    };
  }

  function isOverlayBlockingInput() {
    if (svOpen || cutscene.active) return true;
    const startEl = document.getElementById('screen-start');
    const endEl = document.getElementById('screen-end');
    if (startEl && startEl.classList.contains('active')) return true;
    if (endEl && endEl.classList.contains('active')) return true;
    if (document.querySelector('dialog[open]')) return true;
    return false;
  }

  function syncPlayerVisibility() {
    const inTitle = document.getElementById('screen-start') && document.getElementById('screen-start').classList.contains('active');
    playerRig.root.visible = !customModel && !inTitle && camMode !== 'fp';
  }

  function interruptGlideIntoPlayer() {
    if (!camAnim.active || !isPlayerMode()) return;
    camAnim.active = false;
    if (camMode === 'fp') {
      const dir = new THREE.Vector3();
      camera.getWorldDirection(dir);
      const horiz = Math.hypot(dir.x, dir.z) || 1;
      fpState.yaw = fpState.targetYaw = Math.atan2(-dir.x, -dir.z);
      fpState.pitch = fpState.targetPitch = Math.max(-0.68, Math.min(0.78, Math.atan2(dir.y, horiz)));
      const b = fpState.bounds;
      fpState.pos.set(
        Math.max(b.minX, Math.min(b.maxX, camera.position.x)),
        b.y,
        Math.max(b.minZ, Math.min(b.maxZ, camera.position.z))
      );
      camera.rotation.order = 'YXZ';
    } else if (camMode === 'tp') {
      tpState.camPos.copy(camera.position);
      const f = computeThirdPersonFrame(fpState.pos, fpState.yaw, fpState.pitch, tpState.dist);
      tpState.lookPos.set(...f.look);
      tpState.initialized = true;
    }
  }

  // Controles de teclado para mover el personaje (3ra Persona tipo Spider-Man y 1ra Persona)
  window.addEventListener('keydown', e => {
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    const k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') fpKeys.w = true;
    else if (k === 's' || e.key === 'ArrowDown') fpKeys.s = true;
    else if (k === 'a' || e.key === 'ArrowLeft') fpKeys.a = true;
    else if (k === 'd' || e.key === 'ArrowRight') fpKeys.d = true;
    else if (k === 'q') fpKeys.q = true;
    else if (k === 'e') fpKeys.e = true;
    else if (e.key === 'Shift') fpKeys.shift = true;
    else return;
    if (isPlayerMode() && !isOverlayBlockingInput()) {
      interruptGlideIntoPlayer();
      if (e.key.startsWith('Arrow')) e.preventDefault();
    }
  });

  window.addEventListener('keyup', e => {
    const k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') fpKeys.w = false;
    else if (k === 's' || e.key === 'ArrowDown') fpKeys.s = false;
    else if (k === 'a' || e.key === 'ArrowLeft') fpKeys.a = false;
    else if (k === 'd' || e.key === 'ArrowRight') fpKeys.d = false;
    else if (k === 'q') fpKeys.q = false;
    else if (k === 'e') fpKeys.e = false;
    else if (e.key === 'Shift') fpKeys.shift = false;
  });

  window.addEventListener('blur', () => {
    fpKeys.w = fpKeys.a = fpKeys.s = fpKeys.d = fpKeys.shift = fpKeys.q = fpKeys.e = false;
    fpState.dragging = false;
  });

  // Orbitar cámara 360° alrededor del personaje arrastrando en el lienzo (sin bloquear botones)
  renderer.domElement.addEventListener('pointerdown', e => {
    if (!isPlayerMode() || svOpen || e.button !== 0) return;
    interruptGlideIntoPlayer();
    fpState.dragging = true;
    fpState.lastX = e.clientX;
    fpState.lastY = e.clientY;
  });

  window.addEventListener('pointermove', e => {
    if (!fpState.dragging || !isPlayerMode()) return;
    const dx = e.clientX - fpState.lastX;
    const dy = e.clientY - fpState.lastY;
    fpState.lastX = e.clientX;
    fpState.lastY = e.clientY;
    fpState.targetYaw -= dx * 0.0046;
    const minP = camMode === 'tp' ? -0.45 : -0.68;
    const maxP = camMode === 'tp' ? 0.58 : 0.78;
    fpState.targetPitch = Math.max(minP, Math.min(maxP, fpState.targetPitch - dy * 0.0036));
  });

  window.addEventListener('pointerup', () => { fpState.dragging = false; });
  window.addEventListener('pointercancel', () => { fpState.dragging = false; });

  // Rueda del mouse: acercar o alejar la cámara dinámica en 3ra Persona
  renderer.domElement.addEventListener('wheel', e => {
    if (camMode !== 'tp' || isOverlayBlockingInput()) return;
    tpState.targetDist = Math.max(3.0, Math.min(9.0, tpState.targetDist + e.deltaY * 0.004));
  }, { passive: true });

  // Transición suave de cámara
  const camAnim = {
    active: false,
    t: 0,
    dur: 1.25,
    fromPos: new THREE.Vector3(),
    toPos: new THREE.Vector3(),
    fromTarget: new THREE.Vector3(),
    toTarget: new THREE.Vector3(),
    toMode: 'orbit',
  };
  const tmpTarget = new THREE.Vector3();

  function glideCamera(posArr, targetArr, opts = {}) {
    const nextMode = opts.toMode || 'orbit';
    if (isPlayerMode() && nextMode === 'orbit') {
      const dir = new THREE.Vector3();
      camera.getWorldDirection(dir);
      controls.target.copy(camera.position).addScaledVector(dir, 16);
    }
    camAnim.fromPos.copy(camera.position);
    camAnim.toPos.set(...posArr);
    camAnim.fromTarget.copy(controls.target);
    camAnim.toTarget.set(...targetArr);
    camAnim.t = 0;
    camAnim.dur = opts.dur || (nextMode === 'orbit' ? 1.2 : 0.95);
    camAnim.toMode = nextMode;
    camAnim.active = true;
  }

  function getCameraPresets(p) {
    const list = [];
    if (p.fp) {
      list.push({ label: '3ra Persona', mode: 'tp', fp: p.fp });
      list.push({ label: '1ra Persona', mode: 'fp', fp: p.fp });
    }
    if (p.cams && p.cams.length) {
      p.cams.forEach(c => list.push({ label: c.label, mode: 'orbit', pos: c.pos, target: c.target }));
    } else {
      list.push({ label: 'Aérea', mode: 'orbit', pos: p.camPos, target: p.target });
    }
    return list;
  }

  function spawnCharacterAt(fp) {
    const yp = computeYawPitch(fp.pos, fp.lookAt);
    fpState.pos.set(...fp.pos);
    fpState.vel.set(0, 0, 0);
    fpState.yaw = fpState.targetYaw = yp.yaw;
    fpState.charYaw = yp.yaw;
    fpState.bounds = { ...fp.bounds };
    fpState.bobPhase = 0;
    fpState.bobAmp = 0;
    const groundY = Math.max(0.20, fp.pos[1] - 1.75);
    playerRig.root.position.set(fp.pos[0], groundY, fp.pos[2]);
    playerRig.root.rotation.y = fpState.charYaw;
    return yp;
  }

  function applyPreset(preset, opts = {}) {
    if (!preset) return 'Aérea';
    const instant = Boolean(opts.instant);
    const keepPos = Boolean(opts.keepPos);
    camLabel = preset.label;

    if (preset.mode === 'tp' && preset.fp) {
      const fp = preset.fp;
      const yp = keepPos ? { yaw: fpState.yaw, pitch: fpState.pitch } : spawnCharacterAt(fp);
      fpState.pitch = fpState.targetPitch = Math.max(-0.35, Math.min(0.45, yp.pitch - 0.04));
      tpState.dist = tpState.targetDist = 5.2;
      camMode = 'tp';
      controls.enabled = false;
      syncPlayerVisibility();

      const frame = computeThirdPersonFrame(fpState.pos, fpState.yaw, fpState.pitch, tpState.dist);
      tpState.camPos.set(...frame.cam);
      tpState.lookPos.set(...frame.look);
      tpState.initialized = true;

      if (instant) {
        camAnim.active = false;
        camera.position.copy(tpState.camPos);
        camera.lookAt(tpState.lookPos);
      } else {
        const dir = new THREE.Vector3();
        camera.getWorldDirection(dir);
        controls.target.copy(camera.position).addScaledVector(dir, 14);
        glideCamera(frame.cam, frame.look, { toMode: 'tp', dur: 0.95 });
      }
    } else if (preset.mode === 'fp' && preset.fp) {
      const fp = preset.fp;
      const yp = keepPos ? { yaw: fpState.yaw, pitch: fpState.pitch } : spawnCharacterAt(fp);
      fpState.pitch = fpState.targetPitch = Math.max(-0.68, Math.min(0.78, yp.pitch));
      camMode = 'fp';
      controls.enabled = false;
      syncPlayerVisibility();

      if (instant) {
        camAnim.active = false;
        camera.position.copy(fpState.pos);
        camera.rotation.order = 'YXZ';
        camera.rotation.set(fpState.pitch, fpState.yaw, 0);
      } else {
        const dir = new THREE.Vector3();
        camera.getWorldDirection(dir);
        controls.target.copy(camera.position).addScaledVector(dir, 14);
        const targetPos = [fpState.pos.x, fpState.pos.y, fpState.pos.z];
        const lookAt = [
          fpState.pos.x - Math.sin(fpState.yaw) * 14,
          fpState.pos.y + Math.sin(fpState.pitch) * 14,
          fpState.pos.z - Math.cos(fpState.yaw) * 14,
        ];
        glideCamera(targetPos, lookAt, { toMode: 'fp', dur: 0.85 });
      }
    } else {
      const wasPlayer = isPlayerMode();
      camMode = 'orbit';
      fpState.dragging = false;
      camera.rotation.order = 'XYZ';
      if (wasPlayer) {
        const dir = new THREE.Vector3();
        camera.getWorldDirection(dir);
        controls.target.copy(camera.position).addScaledVector(dir, 16);
      }
      controls.enabled = true;
      syncPlayerVisibility();
      if (instant) {
        camAnim.active = false;
        camera.position.set(...preset.pos);
        controls.target.set(...preset.target);
        controls.update();
      } else {
        glideCamera(preset.pos, preset.target, { toMode: 'orbit', dur: 1.15 });
      }
    }
    return camLabel;
  }

  function showStageModel(root) {
    while (stageGroup.children.length) stageGroup.remove(stageGroup.children[0]);
    currentModel = root;
    if (root) stageGroup.add(root);
    renderer.shadowMap.needsUpdate = true;
  }

  function prepModel(root) {
    const maxAniso = renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 4;
    root.traverse(obj => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        if (obj.material) {
          if (obj.material.envMapIntensity !== undefined) obj.material.envMapIntensity = 1.35;
          if (obj.material.emissive && obj.material.emissiveIntensity !== undefined) {
            obj.material.emissiveIntensity = Math.max(obj.material.emissiveIntensity, 1.35);
          }
          ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap'].forEach(k => {
            if (obj.material[k]) {
              obj.material[k].anisotropy = maxAniso;
              obj.material[k].needsUpdate = true;
            }
          });
        }
      }
    });
    return root;
  }

  function setLoaderVisible(show, label) {
    if (!loaderBadge) return;
    loaderBadge.classList.toggle('hidden', !show);
    if (label) {
      const span = loaderBadge.querySelector('span');
      if (span) span.textContent = label;
    }
  }

  function flyTo(key, opts = {}) {
    currentKey = PLACES[key] ? key : 'torre';
    const p = PLACES[currentKey];
    const presets = getCameraPresets(p);
    const desiredMode = opts.mode || camMode;
    let idx = presets.findIndex(pr => pr.mode === desiredMode);
    if (idx < 0) idx = 0;
    camIndex = idx;

    applyMood(p.mood, currentKey);
    if (p.fp) spawnCharacterAt(p.fp);
    applyPreset(presets[camIndex], { instant: Boolean(opts.instant), keepPos: true });

    if (svOpen) {
      if (p.sv) svEl.src = p.sv;
      else setStreetView(false);
    }

    if (customModel) return p; // Si el usuario cargó su propio .glb, lo respetamos

    const myToken = ++loadToken;
    if (modelCache.has(p.model)) {
      showStageModel(modelCache.get(p.model));
      setLoaderVisible(false);
      return p;
    }

    setLoaderVisible(true, `Cargando escena Blender 3D · ${p.name}`);
    gltfLoader.load(
      p.model + '?v=6',
      gltf => {
        const root = prepModel(gltf.scene);
        modelCache.set(p.model, root);
        if (myToken === loadToken && !customModel) {
          showStageModel(root);
          setLoaderVisible(false);
        }
      },
      undefined,
      err => {
        console.error('Error cargando modelo Blender .glb:', p.model, err);
        if (myToken === loadToken) setLoaderVisible(false);
      }
    );
    return p;
  }

  function loadGLBFile(file, onDone) {
    const url = URL.createObjectURL(file);
    setLoaderVisible(true, `Importando ${file.name}...`);
    gltfLoader.load(
      url,
      gltf => {
        URL.revokeObjectURL(url);
        const root = prepModel(gltf.scene);
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        box.getSize(size);
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const norm = 82 / maxDim;
        root.scale.setScalar(norm);
        const center = new THREE.Vector3();
        box.getCenter(center);
        root.position.set(-center.x * norm, -box.min.y * norm, -center.z * norm);

        const group = new THREE.Group();
        group.add(root);
        customModel = group;
        customState = { scale: 1, rotDeg: 0, altOffset: 0 };
        showStageModel(group);
        camMode = 'orbit';
        controls.enabled = true;
        camera.rotation.order = 'XYZ';
        camLabel = 'Modelo .GLB';
        syncPlayerVisibility();
        glideCamera([-58, 34, 62], [0, 8, 0]);
        setStreetView(false);
        setLoaderVisible(false);
        if (onDone) onDone(null, file.name);
      },
      undefined,
      err => {
        URL.revokeObjectURL(url);
        setLoaderVisible(false);
        if (onDone) onDone(err);
      }
    );
  }

  function updateGLB({ scale, rotDeg, altOffset }) {
    if (!customModel) return;
    if (scale !== undefined) customState.scale = scale;
    if (rotDeg !== undefined) customState.rotDeg = rotDeg;
    if (altOffset !== undefined) customState.altOffset = altOffset;
    customModel.scale.setScalar(customState.scale);
    customModel.rotation.y = (customState.rotDeg * Math.PI) / 180;
    customModel.position.y = customState.altOffset * 0.35;
  }

  function clearGLB() {
    customModel = null;
    flyTo(currentKey);
  }

  function setStreetView(open) {
    const p = PLACES[currentKey];
    svOpen = Boolean(open && p && p.sv);
    svEl.style.display = svOpen ? 'block' : 'none';
    if (svOpen) svEl.src = p.sv;
    return svOpen;
  }

  function toggleAutoOrbit() {
    autoOrbit = !autoOrbit;
    return autoOrbit;
  }

  function cycleCamera() {
    const p = PLACES[currentKey];
    if (!p) return 'Aérea';
    const presets = getCameraPresets(p);
    camIndex = (camIndex + 1) % presets.length;
    return applyPreset(presets[camIndex], { keepPos: true });
  }

  function setCameraMode(mode) {
    const p = PLACES[currentKey];
    if (!p) return camLabel;
    const presets = getCameraPresets(p);
    const idx = presets.findIndex(pr => pr.mode === mode);
    camIndex = idx >= 0 ? idx : 0;
    return applyPreset(presets[camIndex], { keepPos: true });
  }

  function resetCamera() {
    const p = PLACES[currentKey];
    if (!p) return;
    const presets = getCameraPresets(p);
    applyPreset(presets[camIndex] || presets[0]);
  }

  // ---------- Director de Escenas Cinematográficas 3D (Mafia III Multi-Plano) ----------
  const cutscene = {
    active: false,
    t: 0,
    dur: 4.0,
    totalElapsed: 0,
    totalDur: 4.0,
    lastMs: 0,
    tone: 'clean',
    shots: [],
    shotIndex: 0,
    anim: 'idle',
    fromPos: new THREE.Vector3(),
    toPos: new THREE.Vector3(),
    fromTarget: new THREE.Vector3(),
    toTarget: new THREE.Vector3(),
    fovFrom: 50,
    fovTo: 40,
    rollFrom: 0,
    rollTo: 0,
    easeMode: 'inOut',
    onDone: null,
    onProgress: null,
    onShotChange: null,
    base: null,
  };

  function restoreCutsceneBaseline() {
    const b = cutscene.base;
    if (!b) return;
    if (bloomPass) bloomPass.strength = b.bloom;
    if (gradingPass) {
      gradingPass.uniforms.uSat.value = b.sat;
      gradingPass.uniforms.uContrast.value = b.contrast;
      gradingPass.uniforms.uHalation.value = b.halation;
    }
    rimLight.color.setHex(b.rimHex);
    rimLight.intensity = b.rimInt;
    keyLight.intensity = b.keyInt;
    weatherMode = b.weatherMode;
    pMat.color.setHex(b.pColor);
    pMat.size = b.pSize;
    pMat.opacity = b.pOpacity;
    cutscene.base = null;
  }

  function finishCutscene() {
    if (!cutscene.active) return;
    cutscene.active = false;
    restoreCutsceneBaseline();
    const cb = cutscene.onDone;
    cutscene.onDone = null;
    cutscene.onProgress = null;
    cutscene.onShotChange = null;
    if (cb) cb();
  }

  function applyCutsceneShot(idx) {
    const shot = cutscene.shots[idx];
    if (!shot) return;
    cutscene.shotIndex = idx;
    cutscene.t = 0;
    cutscene.dur = Math.max(1.2, shot.dur || 3.2);
    cutscene.anim = shot.anim || 'idle';
    cutscene.easeMode = shot.ease || 'inOut';
    cutscene.fromPos.set(...(shot.camFrom || [camera.position.x, camera.position.y, camera.position.z]));
    cutscene.toPos.set(...(shot.camTo || [camera.position.x + 8, camera.position.y + 6, camera.position.z + 8]));
    cutscene.fromTarget.set(...(shot.targetFrom || [0, 6, 0]));
    cutscene.toTarget.set(...(shot.targetTo || [0, 8, 0]));
    cutscene.fovFrom = shot.fovFrom || 52;
    cutscene.fovTo = shot.fovTo || 40;
    cutscene.rollFrom = shot.rollFrom || 0;
    cutscene.rollTo = shot.rollTo || 0;

    camera.position.copy(cutscene.fromPos);
    camera.fov = cutscene.fovFrom;
    camera.updateProjectionMatrix();
    camera.lookAt(cutscene.fromTarget);
    if (cutscene.rollFrom) camera.rotateZ(THREE.MathUtils.degToRad(cutscene.rollFrom));
    if (cutscene.onShotChange) cutscene.onShotChange(shot, idx, cutscene.shots.length);
  }

  function playCutscene(cine, onDone, onProgress, onShotChange) {
    if (cutscene.active) finishCutscene();
    if (!cine) {
      if (onDone) onDone();
      return;
    }
    camAnim.active = false;
    fpState.dragging = false;
    controls.enabled = false;
    camera.rotation.order = 'XYZ';
    playerRig.root.visible = !customModel;

    cutscene.base = {
      bloom: bloomPass ? bloomPass.strength : 0.5,
      sat: gradingPass ? gradingPass.uniforms.uSat.value : 1.0,
      contrast: gradingPass ? gradingPass.uniforms.uContrast.value : 1.1,
      halation: gradingPass ? gradingPass.uniforms.uHalation.value : 0.26,
      rimHex: rimLight.color.getHex(),
      rimInt: rimLight.intensity,
      keyInt: keyLight.intensity,
      weatherMode,
      pColor: pMat.color.getHex(),
      pSize: pMat.size,
      pOpacity: pMat.opacity,
    };

    const rawShots = Array.isArray(cine.shots) && cine.shots.length
      ? cine.shots
      : [{
          camFrom: cine.camFrom, camTo: cine.camTo,
          targetFrom: cine.targetFrom, targetTo: cine.targetTo,
          fovFrom: cine.fovFrom, fovTo: cine.fovTo,
          rollFrom: cine.rollFrom, rollTo: cine.rollTo,
          dur: cine.dur, anim: cine.anim, ease: cine.ease,
          subtitle: cine.subtitle, stamp: cine.stamp,
        }];

    cutscene.active = true;
    cutscene.shots = rawShots;
    cutscene.totalElapsed = 0;
    cutscene.totalDur = rawShots.reduce((acc, s) => acc + Math.max(1.2, s.dur || 3.2), 0);
    cutscene.lastMs = performance.now();
    cutscene.tone = cine.tone || 'clean';
    cutscene.onDone = onDone || null;
    cutscene.onProgress = onProgress || null;
    cutscene.onShotChange = onShotChange || null;

    if (cutscene.tone === 'dark' || cutscene.tone === 'raid') {
      weatherMode = 'rain';
      pMat.color.setHex(0xc8d8ea);
      pMat.size = 0.38;
      pMat.opacity = 0.56;
    }

    applyCutsceneShot(0);
  }

  function skipCutscene() {
    if (cutscene.active) finishCutscene();
  }

  // ---------- Bucle de animación 60fps ----------
  const clock = new THREE.Clock();
  const desiredTpCam = new THREE.Vector3();
  const desiredTpLook = new THREE.Vector3();

  function animate() {
    requestAnimationFrame(animate);
    const nowMs = performance.now();
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();

    const horizSpeedNow = Math.hypot(fpState.vel.x, fpState.vel.z);
    const isSprintingNow = fpKeys.shift && horizSpeedNow > 2.0;

    // Ajuste dinámico de FOV (durante cinemática lo controla el director 3D)
    if (!cutscene.active) {
      let desiredFov = ORBIT_FOV;
      if (camMode === 'tp') desiredFov = isSprintingNow ? TP_SPRINT_FOV : TP_FOV;
      else if (camMode === 'fp') desiredFov = FP_FOV;
      if (Math.abs(camera.fov - desiredFov) > 0.05) {
        camera.fov += (desiredFov - camera.fov) * Math.min(1, dt * 6.0);
        camera.updateProjectionMatrix();
      }
    }

    // Cinemática activa / Transición suave / Personaje (3ra o 1ra Persona) / Órbita
    if (cutscene.active) {
      const realDt = Math.min(0.25, Math.max(0.001, (nowMs - cutscene.lastMs) / 1000));
      cutscene.lastMs = nowMs;
      cutscene.t += realDt / cutscene.dur;
      cutscene.totalElapsed += realDt;

      const k = Math.min(1, cutscene.t);
      let ease = k;
      if (cutscene.easeMode === 'inOut') {
        ease = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      } else if (cutscene.easeMode === 'out') {
        ease = 1 - Math.pow(1 - k, 3);
      }

      const globalK = Math.min(1, cutscene.totalElapsed / Math.max(0.5, cutscene.totalDur));
      const env = Math.sin(globalK * Math.PI);

      camera.position.lerpVectors(cutscene.fromPos, cutscene.toPos, ease);
      // Ligera cámara en mano 35mm
      camera.position.x += Math.sin(elapsed * 1.9) * 0.09 * env;
      camera.position.y += Math.cos(elapsed * 2.3) * 0.06 * env;
      tmpTarget.lerpVectors(cutscene.fromTarget, cutscene.toTarget, ease);
      camera.lookAt(tmpTarget);
      const rollDeg = cutscene.rollFrom + (cutscene.rollTo - cutscene.rollFrom) * ease;
      if (Math.abs(rollDeg) > 0.02) camera.rotateZ(THREE.MathUtils.degToRad(rollDeg));

      const cineFov = cutscene.fovFrom + (cutscene.fovTo - cutscene.fovFrom) * ease;
      if (Math.abs(camera.fov - cineFov) > 0.04) {
        camera.fov = cineFov;
        camera.updateProjectionMatrix();
      }

      // Atmósfera reactiva al tono dramático de la decisión
      const b = cutscene.base;
      if (b) {
        if (cutscene.tone === 'glory') {
          if (bloomPass) bloomPass.strength = b.bloom + 0.36 * env;
          if (gradingPass) {
            gradingPass.uniforms.uSat.value = b.sat + 0.14 * env;
            gradingPass.uniforms.uHalation.value = b.halation + 0.16 * env;
          }
          keyLight.intensity = b.keyInt + 0.48 * env;
        } else if (cutscene.tone === 'clean') {
          if (bloomPass) bloomPass.strength = b.bloom + 0.22 * env;
          rimLight.intensity = b.rimInt + 0.35 * env;
        } else if (cutscene.tone === 'dark') {
          if (bloomPass) bloomPass.strength = b.bloom + 0.30 * env;
          if (gradingPass) {
            gradingPass.uniforms.uHalation.value = b.halation + 0.42 * env;
            gradingPass.uniforms.uContrast.value = b.contrast + 0.16 * env;
          }
          rimLight.color.setHex(0xe8241c);
          rimLight.intensity = b.rimInt + 1.25 * env;
        } else if (cutscene.tone === 'raid') {
          const strobeRed = Math.sin(elapsed * 14.0) > 0;
          rimLight.color.setHex(strobeRed ? 0xff2222 : 0x2266ff);
          rimLight.intensity = b.rimInt + 1.45 * env;
          if (bloomPass) bloomPass.strength = b.bloom + 0.30 * env;
          if (gradingPass) gradingPass.uniforms.uContrast.value = b.contrast + 0.14 * env;
        } else if (cutscene.tone === 'betrayal') {
          if (gradingPass) {
            gradingPass.uniforms.uSat.value = Math.max(0.28, b.sat - 0.42 * env);
            gradingPass.uniforms.uContrast.value = b.contrast + 0.18 * env;
          }
          keyLight.intensity = Math.max(0.55, b.keyInt - 0.32 * env);
        }
      }

      animateProtagonist(dt, elapsed, 0, false, cutscene.anim);
      if (cutscene.onProgress) cutscene.onProgress(globalK);
      if (k >= 1) {
        if (cutscene.shotIndex + 1 < cutscene.shots.length) {
          applyCutsceneShot(cutscene.shotIndex + 1);
        } else {
          finishCutscene();
        }
      }
    } else if (camAnim.active) {
      camAnim.t += dt / camAnim.dur;
      const k = Math.min(camAnim.t, 1);
      const ease = 1 - Math.pow(1 - k, 3);
      camera.position.lerpVectors(camAnim.fromPos, camAnim.toPos, ease);
      tmpTarget.lerpVectors(camAnim.fromTarget, camAnim.toTarget, ease);
      if (camAnim.toMode === 'fp' || camAnim.toMode === 'tp') {
        camera.lookAt(tmpTarget);
      } else {
        controls.target.copy(tmpTarget);
      }
      if (k >= 1) {
        camAnim.active = false;
        if (camAnim.toMode === 'fp' && camMode === 'fp') {
          camera.rotation.order = 'YXZ';
          camera.rotation.set(fpState.pitch, fpState.yaw, 0);
        } else if (camAnim.toMode === 'tp' && camMode === 'tp') {
          tpState.camPos.copy(camera.position);
          tpState.lookPos.copy(tmpTarget);
          tpState.initialized = true;
        }
      }
      animateProtagonist(dt, elapsed, 0, false);
    } else if (isPlayerMode()) {
      // Giro opcional de cámara con teclado (Q / E) y stick derecho del mando
      if (!isOverlayBlockingInput()) {
        if (fpKeys.q) fpState.targetYaw += dt * 1.65;
        if (fpKeys.e) fpState.targetYaw -= dt * 1.65;
        if (gpInput.lookX) fpState.targetYaw -= gpInput.lookX * dt * 2.4;
        if (gpInput.lookY) {
          fpState.targetPitch = Math.max(-0.68, Math.min(0.78, fpState.targetPitch - gpInput.lookY * dt * 1.6));
        }
      }

      // Rotación suave de cámara
      const lookAlpha = Math.min(1, dt * 14);
      fpState.yaw += (fpState.targetYaw - fpState.yaw) * lookAlpha;
      fpState.pitch += (fpState.targetPitch - fpState.pitch) * lookAlpha;

      // Movimiento relativo a la cámara (WASD / Flechas / Stick izquierdo + Shift/RT/LB para correr)
      let moveF = 0;
      let moveR = 0;
      if (!isOverlayBlockingInput()) {
        if (fpKeys.w) moveF += 1;
        if (fpKeys.s) moveF -= 1;
        if (fpKeys.d) moveR += 1;
        if (fpKeys.a) moveR -= 1;
        moveF -= gpInput.moveY;
        moveR += gpInput.moveX;
      }
      const isShift = fpKeys.shift || gpInput.sprint;
      const speed = isShift ? 11.4 : 6.4;
      const mag = Math.hypot(moveF, moveR);
      let desiredVx = 0;
      let desiredVz = 0;
      if (mag > 0) {
        const scale = mag > 1 ? 1 / mag : 1;
        const nf = moveF * scale;
        const nr = moveR * scale;
        const fwdX = -Math.sin(fpState.yaw);
        const fwdZ = -Math.cos(fpState.yaw);
        const rightX = Math.cos(fpState.yaw);
        const rightZ = -Math.sin(fpState.yaw);
        desiredVx = (fwdX * nf + rightX * nr) * speed;
        desiredVz = (fwdZ * nf + rightZ * nr) * speed;
      }
      const accel = Math.min(1, dt * 10);
      fpState.vel.x += (desiredVx - fpState.vel.x) * accel;
      fpState.vel.z += (desiredVz - fpState.vel.z) * accel;

      const b = fpState.bounds;
      fpState.pos.x = Math.max(b.minX, Math.min(b.maxX, fpState.pos.x + fpState.vel.x * dt));
      fpState.pos.z = Math.max(b.minZ, Math.min(b.maxZ, fpState.pos.z + fpState.vel.z * dt));
      fpState.pos.y = b.y;

      const horizSpeed = Math.hypot(fpState.vel.x, fpState.vel.z);
      const sprinting = isShift && horizSpeed > 2.0;

      // Orientación suave del personaje hacia la dirección en que corre (estilo Spider-Man)
      if (horizSpeed > 0.35) {
        const moveYaw = Math.atan2(-fpState.vel.x, -fpState.vel.z);
        fpState.charYaw = lerpAngle(fpState.charYaw, moveYaw, Math.min(1, dt * 11));
      } else if (camMode === 'fp') {
        fpState.charYaw = fpState.yaw;
      }

      const groundY = Math.max(0.20, b.y - 1.75);
      playerRig.root.position.set(fpState.pos.x, groundY, fpState.pos.z);
      playerRig.root.rotation.y = fpState.charYaw;
      animateProtagonist(dt, elapsed, horizSpeed, sprinting);

      if (camMode === 'tp') {
        // Cámara dinámica de seguimiento elástico tipo Spider-Man (con retroceso sutil al correr)
        const sprintPull = sprinting ? 0.85 : 0.0;
        tpState.dist += ((tpState.targetDist + sprintPull) - tpState.dist) * Math.min(1, dt * 6.5);
        const frame = computeThirdPersonFrame(fpState.pos, fpState.yaw, fpState.pitch, tpState.dist);
        desiredTpCam.set(...frame.cam);
        desiredTpLook.set(...frame.look);
        if (!tpState.initialized) {
          tpState.camPos.copy(desiredTpCam);
          tpState.lookPos.copy(desiredTpLook);
          tpState.initialized = true;
        } else {
          tpState.camPos.lerp(desiredTpCam, Math.min(1, dt * 9.5));
          tpState.lookPos.lerp(desiredTpLook, Math.min(1, dt * 13.5));
        }
        camera.position.copy(tpState.camPos);
        camera.lookAt(tpState.lookPos);
      } else {
        // Primera Persona: cabeceo sutil al caminar + respiración natural
        if (horizSpeed > 0.35) {
          fpState.bobAmp += (0.068 - fpState.bobAmp) * Math.min(1, dt * 8);
        } else {
          fpState.bobAmp += (0 - fpState.bobAmp) * Math.min(1, dt * 6);
        }
        const walkBob = Math.sin(fpState.bobPhase) * fpState.bobAmp;
        const idleBreath = Math.sin(elapsed * 1.45) * 0.022;
        camera.position.set(fpState.pos.x, fpState.pos.y + walkBob + idleBreath, fpState.pos.z);
        camera.rotation.order = 'YXZ';
        camera.rotation.set(fpState.pitch, fpState.yaw, 0);
      }
    } else {
      animateProtagonist(dt, elapsed, 0, false);
      if (autoOrbit && !userDragging && !svOpen) {
        const offset = camera.position.clone().sub(controls.target);
        offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), dt * 0.085);
        camera.position.copy(controls.target).add(offset);
      }
    }

    // Partículas (lluvia noir rápida o polvo cálido flotante)
    const pos = pGeo.attributes.position.array;
    if (weatherMode === 'rain') {
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        pos[i * 3 + 1] -= dt * 38 * pVel[i];
        pos[i * 3] -= dt * 4.5;
        if (pos[i * 3 + 1] < 0) {
          pos[i * 3 + 1] = 64 + Math.random() * 8;
          pos[i * 3] = (Math.random() - 0.5) * 140;
          pos[i * 3 + 2] = (Math.random() - 0.5) * 140;
        }
      }
    } else {
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        pos[i * 3 + 1] += Math.sin(elapsed * 0.7 + i) * dt * 0.45;
        pos[i * 3] += dt * 0.9 * pVel[i];
        if (pos[i * 3] > 75) pos[i * 3] = -75;
      }
    }
    pGeo.attributes.position.needsUpdate = true;

    // Tráfico nocturno animado de sedanes Mafia III
    for (const car of trafficCars) {
      if (car.axis === 'x') {
        car.mesh.position.x += car.dir * car.speed * dt;
        if (car.dir > 0 && car.mesh.position.x > car.maxVal) car.mesh.position.x = car.minVal;
        if (car.dir < 0 && car.mesh.position.x < car.minVal) car.mesh.position.x = car.maxVal;
      } else {
        car.mesh.position.z += car.dir * car.speed * dt;
        if (car.dir > 0 && car.mesh.position.z > car.maxVal) car.mesh.position.z = car.minVal;
        if (car.dir < 0 && car.mesh.position.z < car.minVal) car.mesh.position.z = car.maxVal;
      }
    }

    // Flashes fotográficos de la hinchada en las tribunas (tormenta acelerada en cinemáticas de gloria)
    const flashBoost = (cutscene.active && cutscene.tone === 'glory') ? 3.8 : 1.0;
    for (const fl of crowdFlashes) {
      if (fl.life > 0) {
        fl.life -= dt * 4.2;
        fl.mat.opacity = Math.max(0, fl.life);
        fl.mesh.scale.setScalar(0.6 + fl.life * 1.1);
      } else {
        fl.nextPop -= dt * flashBoost;
        if (fl.nextPop <= 0) {
          fl.life = 1.0;
          fl.nextPop = 1.6 + Math.random() * 5.2;
        }
      }
    }

    // Animación viva de NPCs (patrulla, hinchada con banderas, charla, prensa)
    const gloryBoost = (cutscene.active && cutscene.tone === 'glory');
    for (const npc of sceneNpcs) {
      const ph = elapsed * 2.1 + npc.phase;
      if (npc.behavior === 'patrol') {
        const dist = Math.hypot(npc.bx - npc.ax, npc.bz - npc.az) || 1;
        npc.t += (npc.speed / dist) * dt * npc.dir;
        if (npc.t >= 1) { npc.t = 1; npc.dir = -1; }
        else if (npc.t <= 0) { npc.t = 0; npc.dir = 1; }
        const nx = npc.ax + (npc.bx - npc.ax) * npc.t;
        const nz = npc.az + (npc.bz - npc.az) * npc.t;
        npc.root.position.set(nx, npc.y + Math.abs(Math.sin(ph * 2.4)) * 0.04, nz);
        const targetYaw = Math.atan2((npc.bx - npc.ax) * npc.dir, (npc.bz - npc.az) * npc.dir);
        npc.root.rotation.y = targetYaw;
        const swing = Math.sin(ph * 2.4) * (npc.speed > 2.5 ? 0.62 : 0.36);
        npc.legL.rotation.x = swing;
        npc.legR.rotation.x = -swing;
        npc.armL.rotation.x = -swing * 0.85;
        npc.armR.rotation.x = swing * 0.85;
      } else if (npc.behavior === 'cheer' || (gloryBoost && npc.flag)) {
        const bounce = Math.abs(Math.sin(ph * 2.0 + npc.phase));
        npc.root.position.y = npc.y + bounce * (gloryBoost ? 0.22 : 0.12);
        npc.armL.rotation.x = -2.35 + Math.sin(ph * 3.1) * 0.32;
        npc.armR.rotation.x = -2.45 + Math.cos(ph * 2.9) * 0.35;
        npc.armL.rotation.z = -0.25;
        npc.armR.rotation.z = 0.25;
        if (npc.flag) npc.flag.rotation.y = Math.sin(ph * 4.5) * 0.48;
      } else if (npc.behavior === 'talk') {
        npc.head.rotation.y = Math.sin(ph * 0.9) * 0.24;
        npc.armR.rotation.x = -0.45 + Math.sin(ph * 1.9) * 0.22;
        npc.armL.rotation.x = -0.15 + Math.cos(ph * 1.4) * 0.12;
        npc.torso.rotation.y = Math.sin(ph * 0.55) * 0.08;
      } else {
        npc.head.rotation.y = Math.sin(ph * 0.48) * 0.16;
        npc.torso.position.y = 1.03 + Math.sin(ph * 0.9) * 0.014;
      }
      if (npc.flashMesh) {
        if (npc.flashLife > 0) {
          npc.flashLife -= dt * 5.0;
          npc.flashMesh.material.opacity = Math.max(0, npc.flashLife);
        } else {
          npc.nextFlash -= dt * (gloryBoost ? 3.2 : 1.0);
          if (npc.nextFlash <= 0) {
            npc.flashLife = 1.0;
            npc.nextFlash = 2.0 + Math.random() * 5.0;
          }
        }
      }
    }

    // Sirenas de policía (Fiscalía / Cárcel)
    if (activeStrobs.length) {
      const pulse = Math.sin(elapsed * 11.0);
      for (const s of activeStrobs) {
        const on = s.phase === 'red' ? pulse > 0 : pulse <= 0;
        s.light.intensity = on ? s.base * 1.45 : s.base * 0.08;
      }
    }

    // Parpadeo sutil de neón noir (Torre de Cali)
    if (flickerLights.length) {
      for (const fl of flickerLights) {
        const n = Math.sin(elapsed * 7.3 + fl.offset) * Math.sin(elapsed * 19.1 + fl.offset);
        fl.light.intensity = fl.base * (n > 0.78 ? 0.55 : 1.0 + 0.08 * Math.sin(elapsed * 2 + fl.offset));
      }
    }

    // Reflector giratorio de vigilancia (Cárcel de Villahermosa)
    if (searchlightPivot) {
      searchlightPivot.rotation.y = Math.sin(elapsed * 0.55) * 0.72;
    }

    if (gradingPass) gradingPass.uniforms.uTime.value = elapsed;

    if (!isPlayerMode() && !cutscene.active) controls.update();
    if (composer) composer.render();
    else renderer.render(scene, camera);
  }
  animate();

  function handleResize4K() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = compute4KPixelRatio(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h);
    if (composer) {
      if (typeof composer.setPixelRatio === 'function') composer.setPixelRatio(dpr);
      composer.setSize(w, h);
    }
    if (bloomPass) bloomPass.setSize(w, h);
  }
  window.addEventListener('resize', handleResize4K);
  document.addEventListener('fullscreenchange', handleResize4K);

  // Cargar escena emblemática Torre de Cali en órbita panorámica para la pantalla de título
  flyTo('torre', { mode: 'orbit', instant: true });

  return {
    flyTo,
    setStreetView,
    loadGLBFile,
    updateGLB,
    clearGLB,
    toggleAutoOrbit,
    cycleCamera,
    setCameraMode,
    resetCamera,
    playCutscene,
    skipCutscene,
    isCutsceneActive: () => cutscene.active,
    getPlace: k => PLACES[k],
    isStreetView: () => svOpen,
    isAutoOrbit: () => autoOrbit,
    isFirstPerson: () => camMode === 'fp',
    isThirdPerson: () => camMode === 'tp',
    getCameraMode: () => camMode,
    getCameraLabel: () => camLabel,
    getCameraPos: () => ({ x: camera.position.x, y: camera.position.y, z: camera.position.z }),
    listPlaces: () => Object.entries(PLACES).map(([key, p]) => ({ key, name: p.name })),
    getCurrentPlace: () => currentKey,
    getNpcCount: () => sceneNpcs.length,
    getNearestNpc: () => {
      if (!sceneNpcs.length) return null;
      const refX = isPlayerMode() ? fpState.pos.x : controls.target.x;
      const refZ = isPlayerMode() ? fpState.pos.z : controls.target.z;
      let best = sceneNpcs[0];
      let bestD = Infinity;
      for (const npc of sceneNpcs) {
        const d = Math.hypot(npc.root.position.x - refX, npc.root.position.z - refZ);
        if (d < bestD) { bestD = d; best = npc; }
      }
      // Hacer que el NPC mire hacia el jugador/cámara al hablar
      best.root.rotation.y = Math.atan2(refX - best.root.position.x, refZ - best.root.position.z);
      return { role: best.role, dist: bestD };
    },
    setGamepadInput: (moveX, moveY, lookX, lookY, sprint) => {
      gpInput.moveX = moveX || 0;
      gpInput.moveY = moveY || 0;
      gpInput.lookX = lookX || 0;
      gpInput.lookY = lookY || 0;
      gpInput.sprint = Boolean(sprint);
    },
  };
})();
