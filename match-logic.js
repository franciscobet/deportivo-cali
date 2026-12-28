// Motor modular de lógica táctica de partidos (sin dependencias).
// Modela principios reales: perfilamiento/escaneo, sombras de cobertura,
// tercer hombre, gatillos de presión, bloque compacto, rest defense y física del balón.
// Licencia MIT.
const MatchLogic = (() => {
  'use strict';

  const cfg = (typeof TacticsConfig !== 'undefined')
    ? TacticsConfig
    : (typeof require === 'function' ? require('./tactics-config.js') : null);

  if (!cfg) {
    throw new Error('MatchLogic requiere TacticsConfig (tactics-config.js).');
  }

  const DEG2RAD = Math.PI / 180;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const dist2D = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);

  function normalizeAngle(rad) {
    let a = rad;
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  function angleDiff(a, b) {
    return Math.abs(normalizeAngle(a - b));
  }

  function createBall(x = 0, z = 0) {
    return { x, y: cfg.BALL.radius, z, vx: 0, vy: 0, vz: 0, spin: 0 };
  }

  // Física independiente del balón (arrastre aéreo, fricción de césped, bote y efecto)
  function stepBall(ball, dt) {
    const step = dt * 60;
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    ball.z += ball.vz * dt;

    // Efecto Magnus lateral proporcional a spin y velocidad horizontal
    const hSpeed = Math.hypot(ball.vx, ball.vz);
    if (hSpeed > 0.4 && Math.abs(ball.spin) > 0.01) {
      const perpX = -ball.vz / hSpeed;
      const perpZ = ball.vx / hSpeed;
      const magnus = ball.spin * cfg.BALL.spinMagnus * dt * 10;
      ball.vx += perpX * magnus;
      ball.vz += perpZ * magnus;
    }

    if (ball.y > cfg.BALL.radius + 0.001) {
      ball.vy -= cfg.BALL.gravity * dt;
      const drag = Math.pow(cfg.BALL.airDrag, step);
      ball.vx *= drag;
      ball.vz *= drag;
    } else {
      ball.y = cfg.BALL.radius;
      if (ball.vy < -0.6) {
        ball.vy = -ball.vy * cfg.BALL.bounceRestitution;
      } else {
        ball.vy = 0;
      }
      const fric = Math.pow(cfg.BALL.turfFriction, step);
      ball.vx *= fric;
      ball.vz *= fric;
      ball.spin *= Math.pow(0.96, step);
    }

    // Límites de cancha (rebote suave en debug; en partido real dispara saque)
    const maxX = cfg.PITCH.length / 2;
    const maxZ = cfg.PITCH.width / 2;
    ball.outOfBounds = Math.abs(ball.x) > maxX || Math.abs(ball.z) > maxZ;
    return ball;
  }

  // Evalúa el perfilamiento del jugador (open body / half-turn vs de espaldas)
  function getBodyOrientation(player, targetGoalX) {
    const dirToGoal = Math.atan2(0, targetGoalX - player.x);
    const diff = angleDiff(player.facing, dirToGoal);
    const isClosed = diff > Math.PI * 0.62;       // de espaldas al arco rival
    const isHalfTurn = diff >= Math.PI * 0.22 && diff <= Math.PI * 0.62;
    const isOpen = diff < Math.PI * 0.22;
    return {
      diffRad: diff,
      state: isClosed ? 'closed' : (isHalfTurn ? 'half_turn' : 'open'),
      canPlayForwardEasily: !isClosed,
    };
  }

  // Calcula la presión total que recibe el poseedor según cercanía de rivales
  function computePressure(player, opponents) {
    let maxP = 0;
    let nearest = null;
    let nearestDist = Infinity;
    for (const opp of opponents) {
      const d = dist2D(player, opp);
      if (d < nearestDist) {
        nearestDist = d;
        nearest = opp;
      }
      if (d < cfg.PLAYER.pressureRadius) {
        const p = 1 - d / cfg.PLAYER.pressureRadius;
        if (p > maxP) maxP = p;
      }
    }
    return { pressure: clamp(maxP, 0, 1), nearestOpponent: nearest, nearestDist };
  }

  // Evalúa si un defensor bloquea la línea de pase con su SOMBRA DE COBERTURA
  function isInCoverShadow(passer, receiver, defender) {
    const dx = receiver.x - passer.x;
    const dz = receiver.z - passer.z;
    const passDist = Math.hypot(dx, dz);
    if (passDist < 0.5) return false;

    const toDefX = defender.x - passer.x;
    const toDefZ = defender.z - passer.z;
    const defDist = Math.hypot(toDefX, toDefZ);
    if (defDist > passDist || defDist > cfg.TACTICS.coverShadowMaxDist) return false;

    const anglePass = Math.atan2(dz, dx);
    const angleDef = Math.atan2(toDefZ, toDefX);
    const halfCone = cfg.TACTICS.coverShadowHalfAngleDeg * DEG2RAD;
    return angleDiff(anglePass, angleDef) <= halfCone;
  }

  // Calcula la precisión contextual de un pase o tiro (postura + presión + visión)
  function evaluateKickAccuracy(passer, target, opponents, isShot = false) {
    const angleToTarget = Math.atan2(target.z - passer.z, target.x - passer.x);
    const bodyDelta = angleDiff(passer.facing, angleToTarget);
    const maxVision = (cfg.PLAYER.visionConeDeg + (passer.scanned ? cfg.PLAYER.scanBonusDeg : 0)) * 0.5 * DEG2RAD;
    const outOfVision = bodyDelta > maxVision;

    const { pressure } = computePressure(passer, opponents);
    const bodyPenalty = bodyDelta > Math.PI * 0.55 ? cfg.PLAYER.closedBodyErrorMult : 1 + (bodyDelta / Math.PI) * 0.6;
    const pressurePenalty = 1 + pressure * (cfg.PLAYER.pressureErrorMult - 1);
    const skill = clamp((passer.stats && passer.stats.passing) || 75, 40, 99);
    const skillFactor = 1.45 - (skill / 100);

    const errorRad = cfg.PLAYER.basePassErrorRad * bodyPenalty * pressurePenalty * skillFactor * (isShot ? 1.25 : 1.0);
    const quality = clamp(1 - errorRad * 6.5 - (outOfVision ? 0.22 : 0), 0.05, 0.99);

    return {
      errorRad,
      quality,
      pressure,
      outOfVision,
      bodyDeltaDeg: Math.round(bodyDelta / DEG2RAD),
    };
  }

  // Clasifica y ordena las mejores opciones de pase considerando carriles,
  // diagonales, sombras de cobertura y la escuela táctica activa.
  function evaluatePassingOptions(passer, teammates, opponents, attackDir = 1, presetId = 'positional_play') {
    const preset = cfg.getPreset(presetId);
    const options = [];
    for (const mate of teammates) {
      if (mate.id === passer.id) continue;
      const dist = dist2D(passer, mate);
      if (dist < 2 || dist > 55) continue;

      let blockedBy = null;
      for (const opp of opponents) {
        if (isInCoverShadow(passer, mate, opp)) {
          blockedBy = opp.id;
          break;
        }
      }

      const progression = (mate.x - passer.x) * attackDir;
      const isDiagonal = Math.abs(mate.x - passer.x) >= cfg.TACTICS.diagonalStaggerMin &&
                         Math.abs(mate.z - passer.z) >= cfg.TACTICS.diagonalStaggerMin;
      const inHalfSpace = cfg.isHalfSpace(mate.z);
      const isShortTable = dist >= 4 && dist <= 13;
      const { pressure } = computePressure(mate, opponents);
      const kick = evaluateKickAccuracy(passer, mate, opponents, false);

      // Puntaje táctico adaptado a la filosofía (Guardiola / Bielsa / Relacional / Pizarra)
      let score = kick.quality * 40;
      score += progression * (0.65 + preset.verticality * 0.55);
      score += (1 - pressure) * (20 + preset.freeManPriority * 18);
      if (isDiagonal) score += 10 + preset.diagonalSupportBias * 6;
      if (inHalfSpace && !preset.relationalMode) score += 9;
      if (preset.relationalMode && isShortTable) score += 22 * preset.shortTableBias;
      if (blockedBy !== null) score -= 55;

      options.push({
        targetId: mate.id,
        dist: Number(dist.toFixed(1)),
        lane: cfg.getLane(mate.z),
        isDiagonal,
        inHalfSpace,
        isShortTable,
        blockedByCoverShadow: blockedBy,
        receiverPressure: Number(pressure.toFixed(2)),
        kickQuality: Number(kick.quality.toFixed(2)),
        score: Number(score.toFixed(1)),
      });
    }
    return options.sort((a, b) => b.score - a.score);
  }

  // Gatillos de presión (Coaches' Voice / Tifo Football)
  function detectPressingTriggers(ballCarrier, ball, prevPassDirX, attackDir, preset) {
    const triggers = [];
    const targetGoalX = attackDir * (cfg.PITCH.length / 2);
    const orientation = getBodyOrientation(ballCarrier, targetGoalX);

    // 1. Receptor de espaldas al arco rival
    if (orientation.state === 'closed') {
      triggers.push('back_to_goal');
    }
    // 2. Pase hacia atrás (invita a saltar la presión)
    if (prevPassDirX * attackDir < -0.25) {
      triggers.push('back_pass');
    }
    // 3. Trampa de banda (sideline pressing trap)
    const distSideline = (cfg.PITCH.width / 2) - Math.abs(ballCarrier.z);
    if (distSideline <= cfg.TACTICS.sidelineTrapMargin) {
      triggers.push('sideline_trap');
    }
    // 4. Control largo / mal primer toque
    const ballSpeed = Math.hypot(ball.vx, ball.vz);
    if (ballSpeed >= cfg.BALL.heavyTouchSpeed) {
      triggers.push('heavy_touch');
    }
    // 5. El poseedor cruzó la línea de confrontación del equipo defensor
    const defDir = -attackDir;
    const pastLine = defDir > 0
      ? ballCarrier.x <= preset.lineOfConfrontationX
      : ballCarrier.x >= -preset.lineOfConfrontationX;
    if (pastLine) {
      triggers.push('line_of_confrontation');
    }

    const active = triggers.length > 0 && (
      triggers.includes('heavy_touch') ||
      triggers.includes('back_to_goal') ||
      triggers.includes('sideline_trap') ||
      triggers.includes('back_pass') ||
      preset.pressAggression >= 0.7
    );

    return {
      shouldPress: active,
      triggers,
      intensity: clamp(preset.pressAggression + triggers.length * 0.12, 0, 1),
    };
  }

  // Detecta y asigna desmarque del TERCER HOMBRE cuando se juega a un apoyo de cara
  function findThirdManRunner(passer, receiver, teammates, attackDir = 1) {
    let best = null;
    let bestScore = -Infinity;
    for (const mate of teammates) {
      if (mate.id === passer.id || mate.id === receiver.id) continue;
      const d = dist2D(receiver, mate);
      if (d > cfg.TACTICS.thirdManTriggerDist) continue;
      const ahead = (mate.x - receiver.x) * attackDir;
      const diag = Math.abs(mate.z - receiver.z) >= cfg.TACTICS.diagonalStaggerMin;
      const halfSpace = cfg.isHalfSpace(mate.z);
      const score = ahead * 1.4 + (diag ? 10 : 0) + (halfSpace ? 8 : 0) - d * 0.3;
      if (score > bestScore && ahead > -2) {
        bestScore = score;
        best = mate;
      }
    }
    if (!best) return null;
    return {
      runnerId: best.id,
      targetX: clamp(best.x + attackDir * 12, -cfg.PITCH.length / 2 + 4, cfg.PITCH.length / 2 - 4),
      targetZ: best.z,
      reason: 'third_man_run',
    };
  }

  // La Pizarra del Profe: identifica en cuál de los 4 momentos del juego está el equipo
  function getGameMoment(hasPossession, secondsSinceTurnover) {
    const win = cfg.SCHOOL_MODULES.pizarraDelProfe.transitionWindowSec;
    if (secondsSinceTurnover <= win) {
      return hasPossession ? 'attacking_transition' : 'defensive_transition';
    }
    return hasPossession ? 'attacking' : 'defending';
  }

  // JB Fútbol: defensa de centros laterales (1er palo, punto penal, 2do palo y rechace)
  function computeLateralCrossDefense(ball, defenders, defendGoalX) {
    const side = ball.z >= 0 ? 1 : -1;
    const goalDir = Math.sign(0 - defendGoalX) || 1;
    const zones = [
      { label: 'near_post',    x: defendGoalX + goalDir * 4.5,  z: side * 5.2 },
      { label: 'penalty_spot', x: defendGoalX + goalDir * 10.5, z: 0 },
      { label: 'far_post',     x: defendGoalX + goalDir * 6.0,  z: -side * 5.8 },
      { label: 'cutback_edge', x: defendGoalX + goalDir * 16.5, z: side * 2.5 },
    ];
    const pool = [...defenders];
    return zones.map(zone => {
      if (!pool.length) return null;
      pool.sort((a, b) => dist2D(a, zone) - dist2D(b, zone));
      const assigned = pool.shift();
      return { defenderId: assigned.id, role: zone.label, targetX: zone.x, targetZ: zone.z };
    }).filter(Boolean);
  }

  // Coach Academy: verifica si el poseedor tiene triángulos de apoyo limpios
  function countPassingTriangles(passer, teammates, opponents) {
    const rules = cfg.SCHOOL_MODULES.coachAcademy;
    const valid = teammates.filter(m => {
      if (m.id === passer.id) return false;
      const d = dist2D(passer, m);
      if (d < rules.triangleMinDist || d > rules.triangleMaxDist) return false;
      return !opponents.some(opp => isInCoverShadow(passer, m, opp));
    });
    return {
      cleanShortOptions: valid.length,
      hasTriangle: valid.length >= rules.minPassingTriangles,
      optionIds: valid.map(m => m.id),
    };
  }

  // Calcula la posición táctica deseada de cada jugador sin balón
  // Soporta: Guardiola (JdP), Bielsa (marcaje al hombre), Diniz (Enfoque Relacional),
  // compactación y contra-presión de 5 segundos.
  function computeTacticalTarget(player, state) {
    const preset = cfg.getPreset(state.presetId);
    const { ball, hasPossession, attackDir, secondsSinceTurnover, assignedOpponent } = state;
    const moment = getGameMoment(hasPossession, secondsSinceTurnover);

    // Transición defensiva: regla de los 5 segundos (gegenpressing)
    if (moment === 'defensive_transition' && preset.counterPressEnabled && dist2D(player, ball) < 14) {
      return { x: ball.x, z: ball.z, roleState: 'counter_press', moment };
    }

    // Rest defense: jugadores con rol defensivo permanecen detrás del balón
    if (hasPossession && player.restDefense) {
      const safeX = clamp(ball.x - attackDir * 16, -cfg.PITCH.length / 2 + 8, cfg.PITCH.length / 2 - 18);
      return {
        x: (player.anchorX * 0.55) + (safeX * 0.45),
        z: player.anchorZ * preset.compactnessZ,
        roleState: 'rest_defense',
        moment,
      };
    }

    // Bielsa: marcaje al hombre orientado en fase defensiva
    if (!hasPossession && preset.defensiveMode === 'man_oriented' && assignedOpponent) {
      const goalSideX = assignedOpponent.x - attackDir * 1.4;
      const goalSideZ = assignedOpponent.z * 0.96;
      return {
        x: clamp(goalSideX, -cfg.PITCH.length / 2 + 3, cfg.PITCH.length / 2 - 3),
        z: clamp(goalSideZ, -cfg.PITCH.width / 2 + 2, cfg.PITCH.width / 2 - 2),
        roleState: 'man_marking_bielsa',
        moment,
      };
    }

    // Enfoque Relacional (Diniz): sobrecarga/agrupación cerca del balón ("tilted pitch")
    if (hasPossession && preset.relationalMode) {
      const pull = preset.tiltedPitchStrength;
      const txBase = player.anchorX * (1 - pull * 0.55) + ball.x * (pull * 0.55);
      const tzBase = player.anchorZ * (1 - pull * 0.72) + ball.z * (pull * 0.72);
      // Mantener ángulo diagonal corto alrededor del poseedor para facilitar "tabelas"
      const dBall = Math.hypot(txBase - ball.x, tzBase - ball.z);
      let tx = txBase;
      let tz = tzBase;
      if (dBall < 5.5) {
        const ang = Math.atan2(player.anchorZ - ball.z, player.anchorX - ball.x);
        tx = ball.x + Math.cos(ang) * 7.5;
        tz = ball.z + Math.sin(ang) * 7.5;
      }
      return {
        x: clamp(tx, -cfg.PITCH.length / 2 + 4, cfg.PITCH.length / 2 - 4),
        z: clamp(tz, -cfg.PITCH.width / 2 + 3, cfg.PITCH.width / 2 - 3),
        roleState: 'relational_cluster',
        moment,
      };
    }

    // Desplazamiento compacto en torno al balón (JdP / Bloque Medio)
    const shiftX = ball.x * preset.compactnessX * 0.45;
    const shiftZ = ball.z * (1 - preset.compactnessZ) * 0.85;
    let tx = clamp(player.anchorX + shiftX, -cfg.PITCH.length / 2 + 4, cfg.PITCH.length / 2 - 4);
    let tz = clamp(player.anchorZ * preset.compactnessZ + shiftZ, -cfg.PITCH.width / 2 + 3, cfg.PITCH.width / 2 - 3);

    // En ataque, si está cerca del balón, abre ángulo diagonal hacia un carril interior
    if (hasPossession && dist2D(player, ball) < 20 && preset.diagonalSupportBias > 0.6) {
      const sameLineX = Math.abs(tx - ball.x) < cfg.TACTICS.diagonalStaggerMin;
      if (sameLineX) tx += attackDir * cfg.TACTICS.diagonalStaggerMin;
    }

    return {
      x: tx,
      z: tz,
      roleState: hasPossession ? 'positional_support' : 'compact_block',
      moment,
    };
  }

  // Crea un equipo base 3-2-5 en ataque / 4-3-3 táctico para pruebas o partidos rápidos
  function createSampleTeam(prefix, attackDir = 1) {
    const s = attackDir;
    return [
      { id: `${prefix}_gk`,  role: 'GK',  anchorX: -46 * s, anchorZ: 0,     x: -46 * s, z: 0,     facing: attackDir > 0 ? 0 : Math.PI, restDefense: true,  stats: { passing: 72 } },
      { id: `${prefix}_lcb`, role: 'LCB', anchorX: -24 * s, anchorZ: -12,   x: -24 * s, z: -12,   facing: attackDir > 0 ? 0 : Math.PI, restDefense: true,  stats: { passing: 78 } },
      { id: `${prefix}_cb`,  role: 'CB',  anchorX: -26 * s, anchorZ: 0,     x: -26 * s, z: 0,     facing: attackDir > 0 ? 0 : Math.PI, restDefense: true,  stats: { passing: 82 } },
      { id: `${prefix}_rcb`, role: 'RCB', anchorX: -24 * s, anchorZ: 12,    x: -24 * s, z: 12,    facing: attackDir > 0 ? 0 : Math.PI, restDefense: true,  stats: { passing: 79 } },
      { id: `${prefix}_dm1`, role: 'DM',  anchorX: -8 * s,  anchorZ: -8,    x: -8 * s,  z: -8,    facing: attackDir > 0 ? 0 : Math.PI, restDefense: false, stats: { passing: 86 } },
      { id: `${prefix}_dm2`, role: 'DM',  anchorX: -8 * s,  anchorZ: 8,     x: -8 * s,  z: 8,     facing: attackDir > 0 ? 0 : Math.PI, restDefense: false, stats: { passing: 84 } },
      { id: `${prefix}_lw`,  role: 'LW',  anchorX: 16 * s,  anchorZ: -26,   x: 16 * s,  z: -26,   facing: attackDir > 0 ? 0 : Math.PI, restDefense: false, stats: { passing: 79 } },
      { id: `${prefix}_lam`, role: 'AM',  anchorX: 12 * s,  anchorZ: -13,   x: 12 * s,  z: -13,   facing: attackDir > 0 ? 0 : Math.PI, restDefense: false, stats: { passing: 88 } },
      { id: `${prefix}_st`,  role: 'ST',  anchorX: 22 * s,  anchorZ: 0,     x: 22 * s,  z: 0,     facing: attackDir > 0 ? 0 : Math.PI, restDefense: false, stats: { passing: 74 } },
      { id: `${prefix}_ram`, role: 'AM',  anchorX: 12 * s,  anchorZ: 13,    x: 12 * s,  z: 13,    facing: attackDir > 0 ? 0 : Math.PI, restDefense: false, stats: { passing: 87 } },
      { id: `${prefix}_rw`,  role: 'RW',  anchorX: 16 * s,  anchorZ: 26,    x: 16 * s,  z: 26,    facing: attackDir > 0 ? 0 : Math.PI, restDefense: false, stats: { passing: 81 } },
    ];
  }

  return {
    createBall,
    stepBall,
    getBodyOrientation,
    computePressure,
    isInCoverShadow,
    evaluateKickAccuracy,
    evaluatePassingOptions,
    detectPressingTriggers,
    findThirdManRunner,
    getGameMoment,
    computeLateralCrossDefense,
    countPassingTriangles,
    computeTacticalTarget,
    createSampleTeam,
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = MatchLogic;
}
