/* booca-physics.js — Motor de física de balón y duelos calibrado con datos de Booca All Sports
 * Fuente: https://github.com/marcohildebrandmh-ops/booca-all-sports (Apache License 2.0)
 * Atribución: Booca (https://booca.org) — 231 clips de fútbol, 133 con velocidades reales de contacto.
 *
 * Incluye:
 *  - Constantes FIFA / Booca (jugador 84 kg, balón 0.43 kg, radio 0.11 m, g = 9.81 m/s²)
 *  - Arrastre aerodinámico cuadrático + efecto Magnus (comba real en trivela, centros y tiros)
 *  - Rebote con restitución real y fricción de césped con efecto
 *  - Impulso de duelos cuerpo a cuerpo basado en cantidad de movimiento (p = m·v)
 */
(() => {
  'use strict';

  const CONSTANTS = {
    PLAYER_MASS_KG: 84,
    BALL_MASS_KG: 0.43,
    BALL_RADIUS_M: 0.11,
    BALL_AREA_M2: Math.PI * 0.11 * 0.11,
    GRAVITY: 9.81,
    AIR_DENSITY: 1.225,
    DRAG_COEFF: 0.26,          // balón de cuero cosido / match ball
    MAGNUS_COEFF: 0.0028,      // fuerza lateral ω × v (comba visible en trivela/centros)
    GRASS_ROLL_DRAG: 0.72,     // desaceleración de rodadura sobre césped
    TURF_RESTITUTION: 0.56,    // rebote vertical típico en césped
    SPIN_DECAY_AIR: 0.992,
    SPIN_DECAY_GROUND: 0.88,
    MAX_BALL_SPEED: 38.0,      // m/s (~136 km/h)
  };

  // Velocidades y elevaciones reales medidas desde fussball.clips.json (booca-all-sports)
  const MOTIONS = {
    power_shot:   { key: 'torschuss',      speed: 24.3, vy: 2.9,  spinY: 0,    spinX: -4.0, contactS: 0.895, label: 'Tiro potente' },
    running_shot: { key: 'bg_schuss_lauf', speed: 25.3, vy: 3.2,  spinY: 0,    spinX: -5.5, contactS: 1.033, label: 'Tiro en carrera' },
    volley:       { key: 'fb_volley',      speed: 24.2, vy: 2.2,  spinY: 0,    spinX: -6.5, contactS: 1.017, label: 'Volea' },
    half_volley:  { key: 'fx_halbvolley',  speed: 22.6, vy: 2.8,  spinY: 0,    spinX: -5.0, contactS: 1.300, label: 'Media volea' },
    bicycle:      { key: 'fallrueck',      speed: 19.0, vy: 3.6,  spinY: 0,    spinX: -4.5, contactS: 0.900, label: 'Chilena' },
    trivela:      { key: 'fx_aussenrist',  speed: 16.1, vy: 2.4,  spinY: 16.5, spinX: -3.0, contactS: 1.140, label: 'Tres dedos (comba)' },
    chip:         { key: 'fx_lupfer',      speed: 9.1,  vy: 6.4,  spinY: 0,    spinX: 11.0, contactS: 1.150, label: 'Vaselina / Emboquillada' },
    cross:        { key: 'bg_flanke',      speed: 22.5, vy: 8.8,  spinY: 12.0, spinX: 3.0,  contactS: 1.565, label: 'Centro' },
    header:       { key: 'kopfball',       speed: 15.2, vy: -1.8, spinY: 0,    spinX: 4.0,  contactS: 1.233, label: 'Cabezazo' },
    ground_pass:  { key: 'bg_pass',        speed: 14.0, vy: 0.15, spinY: 0,    spinX: 0,    contactS: 1.317, label: 'Pase raso' },
    one_touch:    { key: 'fp_direkt',      speed: 11.5, vy: 0.25, spinY: 0,    spinX: 0,    contactS: 1.050, label: 'Pase de primera' },
    wall_pass:    { key: 'fp_doppel',      speed: 10.0, vy: 0.20, spinY: 0,    spinX: 0,    contactS: 0.783, label: 'Pared' },
    out_pass:     { key: 'fp_aussenrist',  speed: 14.5, vy: 0.85, spinY: 11.0, spinX: 0,    contactS: 1.200, label: 'Pase con comba' },
    backheel:     { key: 'tr_hacke',       speed: 6.7,  vy: 0.10, spinY: 0,    spinX: 0,    contactS: 0.883, label: 'Tacón' },
    dribble:      { key: 'fk_tempo',       speed: 7.1,  vy: 0.05, spinY: 0,    spinX: 0,    contactS: 0.420, label: 'Conducción' },
    tackle:       { key: 'fx_graetsche',   speed: 4.8,  vy: 0.35, spinY: 0,    spinX: 0,    contactS: 1.020, label: 'Barrida' },
    gk_punch:     { key: 'fz_tw_luft',     speed: 15.0, vy: 3.4,  spinY: 0,    spinX: 0,    contactS: 0.983, label: 'Despeje de puños' },
  };

  /**
   * Calcula velocidad 3D, efecto angular y fuerza aproximada de impacto (en Newtons)
   * usando la física real de contacto de Booca (t_contacto ≈ 0.01 s).
   */
  function computeKickVelocity(type, dirX, dirZ, opts = {}) {
    const m = MOTIONS[type] || MOTIONS.power_shot;
    const len = Math.hypot(dirX, dirZ) || 1;
    const nx = dirX / len;
    const nz = dirZ / len;
    const scale = Math.max(0.55, Math.min(1.25, opts.powerScale || 1.0));
    const spinSide = opts.spinSide !== undefined ? opts.spinSide : 1;

    const totalSpd = Math.min(CONSTANTS.MAX_BALL_SPEED, m.speed * scale);
    const vy = (opts.vyOverride !== undefined ? opts.vyOverride : m.vy) * (0.85 + scale * 0.15);
    const horizSpd = Math.sqrt(Math.max(0.2, totalSpd * totalSpd - Math.min(vy * vy, totalSpd * totalSpd * 0.65)));

    const vx = nx * horizSpd;
    const vz = nz * horizSpd;

    // Fuerza media de impacto F = m * Δv / Δt (contacto pie-balón ~10 ms)
    const forceN = Math.round((CONSTANTS.BALL_MASS_KG * totalSpd) / 0.01);

    return {
      vx,
      vy,
      vz,
      spinX: m.spinX,
      spinY: m.spinY * spinSide,
      spinZ: 0,
      forceN,
      speedMs: totalSpd,
      key: m.key,
      label: m.label,
    };
  }

  /**
   * Avanza el estado del balón un paso dt (segundos) con:
   *  - Gravedad real (9.81 m/s²)
   *  - Arrastre aerodinámico cuadrático
   *  - Efecto Magnus (curva en el aire)
   *  - Rebote en césped + transferencia parcial de efecto
   */
  function stepBall(pos, vel, spin, dt, opts = {}) {
    const r = opts.visualRadius !== undefined ? opts.visualRadius : 0.36;
    const m = CONSTANTS.BALL_MASS_KG;
    const speed = Math.hypot(vel.x, vel.y, vel.z);

    if (speed > 0.001) {
      // Arrastre aerodinámico cuadrático: F_d = -0.5 * rho * Cd * A * |v| * v
      const dragFactor = (0.5 * CONSTANTS.AIR_DENSITY * CONSTANTS.DRAG_COEFF * CONSTANTS.BALL_AREA_M2 * speed) / m;
      vel.x -= vel.x * dragFactor * dt;
      vel.y -= vel.y * dragFactor * dt;
      vel.z -= vel.z * dragFactor * dt;

      // Efecto Magnus: a_m = (MAGNUS_COEFF / m) * (omega × v)
      if (spin && (Math.abs(spin.x) > 0.01 || Math.abs(spin.y) > 0.01 || Math.abs(spin.z) > 0.01)) {
        const k = CONSTANTS.MAGNUS_COEFF / m;
        const cx = spin.y * vel.z - spin.z * vel.y;
        const cy = spin.z * vel.x - spin.x * vel.z;
        const cz = spin.x * vel.y - spin.y * vel.x;
        vel.x += cx * k * dt;
        vel.y += cy * k * dt;
        vel.z += cz * k * dt;
      }
    }

    // Gravedad real
    vel.y -= CONSTANTS.GRAVITY * dt;

    // Integrar posición
    pos.x += vel.x * dt;
    pos.y += vel.y * dt;
    pos.z += vel.z * dt;

    // Contacto con el césped
    let bounced = false;
    if (pos.y < r) {
      pos.y = r;
      if (Math.abs(vel.y) > 0.95) {
        vel.y = -vel.y * CONSTANTS.TURF_RESTITUTION;
        // Fricción en el bote y ligero efecto longitudinal (topspin / backspin)
        vel.x *= 0.88;
        vel.z *= 0.88;
        if (spin) {
          spin.x *= CONSTANTS.SPIN_DECAY_GROUND;
          spin.y *= CONSTANTS.SPIN_DECAY_GROUND;
          spin.z *= CONSTANTS.SPIN_DECAY_GROUND;
        }
        bounced = true;
      } else {
        vel.y = 0;
        // Rodadura sobre césped
        const roll = Math.max(0, 1 - CONSTANTS.GRASS_ROLL_DRAG * dt * 2.1);
        vel.x *= roll;
        vel.z *= roll;
        if (spin) {
          spin.y *= Math.max(0, 1 - dt * 1.4);
          spin.x = vel.z * 0.6;
          spin.z = -vel.x * 0.6;
        }
      }
    } else if (spin) {
      spin.x *= CONSTANTS.SPIN_DECAY_AIR;
      spin.y *= CONSTANTS.SPIN_DECAY_AIR;
      spin.z *= CONSTANTS.SPIN_DECAY_AIR;
    }

    return { speed: Math.hypot(vel.x, vel.y, vel.z), bounced };
  }

  /**
   * Resuelve un duelo hombro a hombro / entrada usando la masa real de Booca (84 kg).
   * Devuelve el factor de ventaja [0..1] para el atacante `a` frente al defensor `b`.
   */
  function resolveBodyDuel(speedA, speedB, massA = CONSTANTS.PLAYER_MASS_KG, massB = CONSTANTS.PLAYER_MASS_KG) {
    const pA = massA * (1.2 + Math.max(0, speedA));
    const pB = massB * (1.2 + Math.max(0, speedB));
    return pA / (pA + pB);
  }

  window.BoocaPhysics = {
    CONSTANTS,
    MOTIONS,
    computeKickVelocity,
    stepBall,
    resolveBodyDuel,
    attribution: 'Physics & motion speeds derived from Booca All Sports (booca.org, Apache-2.0)',
  };
})();
