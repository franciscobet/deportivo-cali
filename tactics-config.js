// Configuración editable de gameplay táctico (equivalente propio al dt18).
// Basado en principios de análisis táctico (Tifo Football, Coaches' Voice,
// Spielverlagerung y Football Made Simple). Licencia MIT.
const TacticsConfig = (() => {
  'use strict';

  const PITCH = {
    length: 105,       // metros (eje X: -52.5 a +52.5)
    width: 68,         // metros (eje Z: -34 a +34)
    goalWidth: 7.32,
    goalHeight: 2.44,
    // 5 carriles verticales clásicos del Juego de Posición (eje Z)
    lanes: {
      leftWing: [-34, -20.4],
      leftHalfSpace: [-20.4, -7.8],
      center: [-7.8, 7.8],
      rightHalfSpace: [7.8, 20.4],
      rightWing: [20.4, 34],
    },
  };

  // Física independiente del balón (estilo TrueBall Tech, parámetros propios)
  const BALL = {
    radius: 0.11,
    mass: 0.43,
    gravity: 9.81,
    turfFriction: 0.982,     // decaimiento por tick (césped seco)
    airDrag: 0.994,
    bounceRestitution: 0.62,
    spinMagnus: 0.085,       // efecto lateral (curva)
    heavyTouchSpeed: 11.5,   // umbral para disparar gatillo de presión
  };

  // Física y percepción individual del jugador
  const PLAYER = {
    baseWalkSpeed: 3.1,
    baseJogSpeed: 5.4,
    baseSprintSpeed: 8.6,
    accelRate: 10.5,
    turnRateRad: 6.2,
    visionConeDeg: 115,        // cono visual sin escaneo (body orientation)
    scanBonusDeg: 65,          // ángulo extra al perfilarse / girar cabeza
    pressureRadius: 4.5,       // metros en los que un rival genera presión
    maxPassSpeed: 24.0,
    maxShotSpeed: 31.0,
    basePassErrorRad: 0.025,   // error base sin presión y bien perfilado
    closedBodyErrorMult: 2.1,  // penalización por golpear de espaldas
    pressureErrorMult: 2.4,    // penalización bajo presión máxima
  };

  // Reglas geométricas de táctica colectiva
  const TACTICS = {
    coverShadowHalfAngleDeg: 19,  // medio ángulo del cono de sombra de cobertura
    coverShadowMaxDist: 16,       // alcance efectivo de la sombra (m)
    counterPressWindowSec: 5.0,   // regla de los 5 segundos tras perder posesión
    thirdManTriggerDist: 22.0,    // distancia máxima para activar desmarque del 3er hombre
    sidelineTrapMargin: 6.5,      // distancia a la banda para trampa de presión
    diagonalStaggerMin: 5.0,      // separación diagonal mínima entre apoyos
  };

  // Perfiles tácticos intercambiables en tiempo real (como Sider / dt18 presets)
  const PRESETS = {
    positional_play: {
      id: 'positional_play',
      label: 'Juego de Posición (3-2-5)',
      lineOfConfrontationX: 14,   // bloque medio-alto
      compactnessZ: 0.78,         // distancia horizontal comprimida
      compactnessX: 0.72,
      restDefenseCount: 3,        // jugadores siempre detrás del balón
      pressAggression: 0.65,
      counterPressEnabled: true,
      thirdManBias: 0.90,
      diagonalSupportBias: 0.92,
      preferredChannels: ['leftHalfSpace', 'rightHalfSpace', 'center'],
    },
    mid_block_counter: {
      id: 'mid_block_counter',
      label: 'Bloque Medio + Transición Rápida',
      lineOfConfrontationX: -4,
      compactnessZ: 0.64,
      compactnessX: 0.58,
      restDefenseCount: 4,
      pressAggression: 0.45,
      counterPressEnabled: false,
      thirdManBias: 0.75,
      diagonalSupportBias: 0.70,
      preferredChannels: ['leftWing', 'rightWing', 'center'],
    },
    high_press: {
      id: 'high_press',
      label: 'Presión Alta + Gegenpressing',
      lineOfConfrontationX: 28,
      compactnessZ: 0.85,
      compactnessX: 0.66,
      restDefenseCount: 2,
      pressAggression: 0.95,
      counterPressEnabled: true,
      thirdManBias: 0.80,
      diagonalSupportBias: 0.80,
      preferredChannels: ['leftHalfSpace', 'rightHalfSpace', 'leftWing', 'rightWing'],
    },
  };

  return {
    PITCH,
    BALL,
    PLAYER,
    TACTICS,
    PRESETS,
    getPreset: (id) => PRESETS[id] || PRESETS.positional_play,
    getLane: (z) => {
      const entries = Object.entries(PITCH.lanes);
      for (const [name, [minZ, maxZ]] of entries) {
        if (z >= minZ && z <= maxZ) return name;
      }
      return z < 0 ? 'leftWing' : 'rightWing';
    },
    isHalfSpace: (z) => {
      const lane = TacticsConfig.getLane(z);
      return lane === 'leftHalfSpace' || lane === 'rightHalfSpace';
    },
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = TacticsConfig;
}
