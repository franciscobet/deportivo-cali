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
  // Incluye: Guardiola (JdP), Bielsa (hombre a hombre), Enfoque Relacional (Diniz),
  // además de reglas base inspiradas en JB Fútbol, La Pizarra del Profe y Coach Academy.
  const PRESETS = {
    positional_play: {
      id: 'positional_play',
      label: 'Guardiola · Juego de Posición (3-2-5)',
      school: 'Pep Guardiola / JdP',
      baseSystem: '1-4-3-3',
      attackSystem: '1-3-2-5',
      defensiveMode: 'zonal_cover_shadow',
      lineOfConfrontationX: 16,
      compactnessZ: 0.78,
      compactnessX: 0.72,
      restDefenseCount: 3,
      pressAggression: 0.70,
      counterPressEnabled: true,
      thirdManBias: 0.94,
      diagonalSupportBias: 0.95,
      freeManPriority: 0.95,
      verticality: 0.58,
      // Reglas relacionales (desactivadas en JdP clásico)
      relationalMode: false,
      tiltedPitchStrength: 0.15,
      shortTableBias: 0.35,
      allowLaneOverload: false,
      preferredChannels: ['leftHalfSpace', 'rightHalfSpace', 'center'],
    },
    bielsa_man_to_man: {
      id: 'bielsa_man_to_man',
      label: 'Bielsa · Marcaje al Hombre y Verticalidad',
      school: 'Marcelo Bielsa',
      baseSystem: '1-4-1-4-1',
      attackSystem: '1-3-3-1-3',
      defensiveMode: 'man_oriented',
      lineOfConfrontationX: 30,
      compactnessZ: 0.88,
      compactnessX: 0.62,
      restDefenseCount: 2,
      pressAggression: 0.98,
      counterPressEnabled: true,
      thirdManBias: 0.82,
      diagonalSupportBias: 0.76,
      freeManPriority: 0.65,
      verticality: 0.96,
      relationalMode: false,
      tiltedPitchStrength: 0.25,
      shortTableBias: 0.30,
      allowLaneOverload: true,
      preferredChannels: ['leftWing', 'rightWing', 'leftHalfSpace', 'rightHalfSpace'],
    },
    relational_diniz: {
      id: 'relational_diniz',
      label: 'Enfoque Relacional (Diniz · Futebol Relacional)',
      school: 'Fernando Diniz / Relacionismo',
      baseSystem: '1-4-2-3-1',
      attackSystem: 'fluid_cluster',
      defensiveMode: 'ball_near_swarm',
      lineOfConfrontationX: 18,
      compactnessZ: 0.92,
      compactnessX: 0.84,
      restDefenseCount: 2,
      pressAggression: 0.74,
      counterPressEnabled: true,
      thirdManBias: 0.92,
      diagonalSupportBias: 0.98,
      freeManPriority: 0.50,
      verticality: 0.68,
      // Núcleo del enfoque relacional: agruparse cerca del balón, paredes cortas (tabelas)
      // y romper la rigidez de los 5 carriles fijos.
      relationalMode: true,
      tiltedPitchStrength: 0.86,     // inclina el equipo hacia la zona del balón
      tiltedClusterRadius: 15.0,     // radio ideal de proximidad para tablas
      shortTableBias: 0.95,          // prioriza pases de 4–12 m ("toco y me voy")
      allowLaneOverload: true,       // permite >2 jugadores en el mismo carril
      escolaPauseSec: 1.2,           // pausa para atraer marca y soltar en corto
      preferredChannels: ['leftHalfSpace', 'rightHalfSpace', 'leftWing', 'rightWing', 'center'],
    },
    mid_block_counter: {
      id: 'mid_block_counter',
      label: 'La Pizarra del Profe · 1-4-4-2 Bloque Medio',
      school: 'La Pizarra del Profe / Coach Academy',
      baseSystem: '1-4-4-2',
      attackSystem: '1-4-2-4',
      defensiveMode: 'zonal_compact',
      lineOfConfrontationX: -4,
      compactnessZ: 0.64,
      compactnessX: 0.58,
      restDefenseCount: 4,
      pressAggression: 0.48,
      counterPressEnabled: false,
      thirdManBias: 0.76,
      diagonalSupportBias: 0.72,
      freeManPriority: 0.60,
      verticality: 0.88,
      relationalMode: false,
      tiltedPitchStrength: 0.20,
      shortTableBias: 0.25,
      allowLaneOverload: false,
      preferredChannels: ['leftWing', 'rightWing', 'center'],
    },
  };

  // Parámetros específicos extraídos de JB Fútbol y Coach Academy
  const SCHOOL_MODULES = {
    jbFutbol: {
      lateralCrossNearPostCover: true,  // cobertura 1er palo en centro lateral
      lateralCrossFarPostCover: true,   // cierre de 2do palo en centro lateral
      lateralCrossPenaltySpotGuard: true,
      smartFullbackInvertDistX: 10,     // el lateral se interioriza al superar esta línea
    },
    pizarraDelProfe: {
      moments: ['attacking', 'defensive_transition', 'defending', 'attacking_transition'],
      transitionWindowSec: 5.0,
    },
    coachAcademy: {
      minPassingTriangles: 2,           // mínimo de líneas de pase limpias al poseedor
      triangleMinDist: 5.5,
      triangleMaxDist: 18.0,
    },
  };

  return {
    PITCH,
    BALL,
    PLAYER,
    TACTICS,
    PRESETS,
    SCHOOL_MODULES,
    getPreset: (id) => PRESETS[id] || PRESETS.positional_play,
    listPresets: () => Object.values(PRESETS).map(p => ({ id: p.id, label: p.label, school: p.school })),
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
