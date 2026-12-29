/* gfx-ultra.js — Pipeline gráfico 4K UHD compartido (máxima calidad en WebGL / GitHub Pages)
 * - True 4K pixel ratio para TV (?tv=4k o >=1920px), 2x PC, seguro en móvil
 * - Sombras 4096x4096 PCFSoftShadowMap (2048 móvil)
 * - EffectComposer + RenderPass + UnrealBloomPass a resolución completa + Color Grading cinematográfico
 * - Fallback automático a renderer.render si faltan shaders de postprocesado
 */
(() => {
  'use strict';

  function isMobileViewport(w, h) {
    return /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || Math.min(w, h) < 620;
  }

  function compute4KPixelRatio(w, h) {
    if (isMobileViewport(w, h)) return Math.min(window.devicePixelRatio || 1, 1.5);
    const params = new URLSearchParams(window.location.search);
    if (params.get('tv') === '4k' || w >= 1920) {
      return Math.min(Math.max(window.devicePixelRatio || 1, 3840 / Math.max(w, 1)), 2.5);
    }
    return Math.min(window.devicePixelRatio || 1, 2);
  }

  function getShadowSize(renderer, w, h) {
    const cap = renderer.capabilities && renderer.capabilities.maxTextureSize ? renderer.capabilities.maxTextureSize : 4096;
    if (isMobileViewport(w, h)) return Math.min(2048, cap);
    return Math.min(4096, cap);
  }

  function applyMaxAnisotropy(renderer, tex) {
    if (!tex || !renderer || !renderer.capabilities) return tex;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 8;
    return tex;
  }

  const CinemaGradeShader = {
    uniforms: {
      tDiffuse: { value: null },
      contrast: { value: 1.07 },
      saturation: { value: 1.12 },
      warmth: { value: 0.03 },
      vignette: { value: 0.24 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform float contrast;
      uniform float saturation;
      uniform float warmth;
      uniform float vignette;
      varying vec2 vUv;
      void main() {
        vec4 col = texture2D(tDiffuse, vUv);
        vec3 c = col.rgb;
        // Contraste cinematográfico suave
        c = (c - 0.5) * contrast + 0.5;
        // Saturación
        float luma = dot(c, vec3(0.299, 0.587, 0.114));
        c = mix(vec3(luma), c, saturation);
        // Toque dorado sutil en medios/altas luces
        c.r += warmth * luma;
        c.b -= warmth * 0.65 * luma;
        // Viñeta óptica limpia
        vec2 uv = vUv - 0.5;
        float vig = 1.0 - dot(uv, uv) * vignette * 2.1;
        c *= clamp(vig, 0.65, 1.0);
        gl_FragColor = vec4(clamp(c, 0.0, 1.0), col.a);
      }
    `,
  };

  function createUltraRenderer(opts = {}) {
    const w = opts.width || window.innerWidth;
    const h = opts.height || window.innerHeight;
    const renderer = new THREE.WebGLRenderer({
      canvas: opts.canvas || undefined,
      antialias: true,
      powerPreference: 'high-performance',
    });
    const dpr = compute4KPixelRatio(w, h);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = opts.exposure || 1.12;
    return { renderer, dpr };
  }

  function createUltraPipeline(renderer, scene, camera, opts = {}) {
    const w = opts.width || window.innerWidth;
    const h = opts.height || window.innerHeight;
    const dpr = compute4KPixelRatio(w, h);
    let composer = null;
    let bloomPass = null;
    let gradePass = null;

    if (window.THREE && THREE.EffectComposer && THREE.RenderPass && THREE.UnrealBloomPass && THREE.ShaderPass) {
      try {
        composer = new THREE.EffectComposer(renderer);
        composer.setPixelRatio(dpr);
        composer.setSize(w, h);

        composer.addPass(new THREE.RenderPass(scene, camera));

        bloomPass = new THREE.UnrealBloomPass(
          new THREE.Vector2(w, h),
          opts.bloomStrength !== undefined ? opts.bloomStrength : 0.24,
          opts.bloomRadius !== undefined ? opts.bloomRadius : 0.42,
          opts.bloomThreshold !== undefined ? opts.bloomThreshold : 0.84
        );
        composer.addPass(bloomPass);

        gradePass = new THREE.ShaderPass(CinemaGradeShader);
        if (opts.contrast !== undefined) gradePass.uniforms.contrast.value = opts.contrast;
        if (opts.saturation !== undefined) gradePass.uniforms.saturation.value = opts.saturation;
        if (opts.warmth !== undefined) gradePass.uniforms.warmth.value = opts.warmth;
        if (opts.vignette !== undefined) gradePass.uniforms.vignette.value = opts.vignette;
        composer.addPass(gradePass);
      } catch (_) {
        composer = null;
      }
    }

    return {
      render: () => {
        if (composer) composer.render();
        else renderer.render(scene, camera);
      },
      resize: (nw, nh) => {
        const ndpr = compute4KPixelRatio(nw, nh);
        renderer.setPixelRatio(ndpr);
        renderer.setSize(nw, nh);
        if (composer) {
          composer.setPixelRatio(ndpr);
          composer.setSize(nw, nh);
        }
        if (bloomPass) {
          bloomPass.resolution.set(nw, nh);
        }
      },
    };
  }

  function makeContactShadowTexture() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
    g.addColorStop(0, 'rgba(6, 10, 8, 0.58)');
    g.addColorStop(0.55, 'rgba(6, 10, 8, 0.24)');
    g.addColorStop(1, 'rgba(6, 10, 8, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  function createSkyEnvMap(renderer, opts = {}) {
    if (!window.THREE || !THREE.PMREMGenerator) return null;
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envScene = new THREE.Scene();
      const mid = opts.midColor !== undefined ? opts.midColor : 0x2d4368;
      const top = opts.topColor !== undefined ? opts.topColor : 0xffe0a6;
      const bot = opts.botColor !== undefined ? opts.botColor : 0x1e2c1e;
      envScene.background = new THREE.Color(mid);

      // Paneles softbox con MeshBasicMaterial (probado en azteca-match.html, cero NaN en WebGL/ANGLE)
      const addPanel = (col, pos, scale) => {
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(1, 1),
          new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })
        );
        m.position.set(pos[0], pos[1], pos[2]);
        m.scale.set(scale[0], scale[1], 1);
        m.lookAt(0, 0, 0);
        envScene.add(m);
      };
      addPanel(top,      [12, 10, 10],  [18, 12]); // key cálida
      addPanel(0xffd27a, [-12, 8, -8],  [14, 10]); // rim dorado
      addPanel(0x88b8ff, [-10, 6, 12],  [12, 8]);  // fill azul suave
      addPanel(bot,      [0, -10, 0],   [28, 28]); // rebote del suelo

      const rt = pmrem.fromScene(envScene, 0.04);
      renderer.setRenderTarget(null);
      pmrem.dispose();
      return rt.texture;
    } catch (_) {
      return null;
    }
  }

  window.GfxUltra = {
    compute4KPixelRatio,
    getShadowSize,
    applyMaxAnisotropy,
    createUltraRenderer,
    createUltraPipeline,
    makeContactShadowTexture,
    createSkyEnvMap,
  };
})();
