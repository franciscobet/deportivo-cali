// Módulo limpio y sin dependencias para compatibilidad con mando de Xbox (Gamepad API).
// Licencia MIT — estándar W3C navigator.getGamepads() (mapping === 'standard').
const GamepadInput = (() => {
  'use strict';

  const DEADZONE = 0.15;
  const LOOK_GAIN = 1.0;

  let rafId = null;
  let activeIndex = -1;
  let prevButtons = [];
  let choiceIndex = 0;
  let lastChoicesSig = '';

  // Estilo visual mínimo para la opción seleccionada con D-Pad
  (function injectFocusStyle() {
    if (document.getElementById('gp-focus-style')) return;
    const style = document.createElement('style');
    style.id = 'gp-focus-style';
    style.textContent = `
      .choice.gp-focus {
        outline: 2px solid #d4a64a;
        outline-offset: 2px;
        box-shadow: 0 0 0 3px rgba(212, 166, 74, 0.25);
        transform: translateX(3px);
      }
    `;
    document.head.appendChild(style);
  })();

  function applyDeadzone(v) {
    if (!Number.isFinite(v)) return 0;
    const abs = Math.abs(v);
    if (abs < DEADZONE) return 0;
    const norm = (abs - DEADZONE) / (1 - DEADZONE);
    return Math.sign(v) * Math.min(1, norm);
  }

  function notify(kicker, title) {
    if (typeof showGtaBanner === 'function') {
      showGtaBanner(kicker, title);
    }
  }

  function getActiveGamepad() {
    if (typeof navigator.getGamepads !== 'function') return null;
    const list = navigator.getGamepads();
    if (!list) return null;
    if (activeIndex >= 0 && list[activeIndex] && list[activeIndex].connected) {
      return list[activeIndex];
    }
    for (let i = 0; i < list.length; i++) {
      if (list[i] && list[i].connected) {
        activeIndex = i;
        return list[i];
      }
    }
    return null;
  }

  function getChoiceButtons() {
    const container = document.getElementById('choices');
    const panel = document.getElementById('story-panel');
    if (!container || !panel || panel.classList.contains('hidden')) return [];
    return Array.from(container.querySelectorAll('.choice')).filter(b => !b.disabled);
  }

  function clearChoiceFocus() {
    document.querySelectorAll('.choice.gp-focus').forEach(el => el.classList.remove('gp-focus'));
  }

  function syncChoiceFocus(buttons) {
    const sig = buttons.map(b => b.textContent).join('|');
    if (sig !== lastChoicesSig) {
      lastChoicesSig = sig;
      choiceIndex = 0;
    }
    if (!buttons.length) {
      clearChoiceFocus();
      return;
    }
    choiceIndex = ((choiceIndex % buttons.length) + buttons.length) % buttons.length;
    clearChoiceFocus();
    const target = buttons[choiceIndex];
    target.classList.add('gp-focus');
    target.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function isVisible(id) {
    const el = document.getElementById(id);
    if (!el) return false;
    if (el.classList.contains('hidden')) return false;
    if (el.classList.contains('overlay')) return el.classList.contains('active');
    return true;
  }

  function isPrologueOpen() {
    return typeof PrologueCinema !== 'undefined' &&
      (typeof PrologueCinema.isActive === 'function' ? PrologueCinema.isActive() : isVisible('prologue-cinema'));
  }

  function isOsmOpen() {
    const el = document.getElementById('osm-map-wrap');
    return Boolean(el && !el.classList.contains('hidden'));
  }

  function isPressed(gp, idx) {
    const btn = gp.buttons && gp.buttons[idx];
    return Boolean(btn && (btn.pressed || btn.value > 0.5));
  }

  function justPressed(gp, idx) {
    return isPressed(gp, idx) && !prevButtons[idx];
  }

  function sendMovement(moveX, moveY, lookX, lookY, sprint) {
    if (typeof WorldEngine !== 'undefined' && typeof WorldEngine.setGamepadInput === 'function') {
      WorldEngine.setGamepadInput(moveX, moveY, lookX, lookY, sprint);
    }
  }

  function handleActionA() {
    // 1. Pantalla de inicio
    if (isVisible('screen-title')) {
      const btnNew = document.getElementById('btn-new');
      if (btnNew) btnNew.click();
      return;
    }

    // 2. Pantalla final
    if (isVisible('screen-end')) {
      const btnRestart = document.getElementById('btn-restart');
      if (btnRestart) btnRestart.click();
      return;
    }

    // 3. Prólogo cinematográfico
    if (isPrologueOpen()) {
      PrologueCinema.next();
      return;
    }

    // 4. Decisiones activas en el panel narrativo
    const choices = getChoiceButtons();
    if (choices.length) {
      syncChoiceFocus(choices);
      choices[choiceIndex].click();
      return;
    }

    // 5. Hablar con el NPC más cercano
    if (typeof talkToNearestNpc === 'function') {
      talkToNearestNpc();
    }
  }

  function handleActionB() {
    // 1. Cerrar diálogo de NPC
    if (isVisible('dialogue-box')) {
      const closeBtn = document.getElementById('btn-dlg-close');
      if (closeBtn) closeBtn.click();
      else document.getElementById('dialogue-box').classList.add('hidden');
      return;
    }

    // 2. Cerrar mapa OpenStreetMap
    if (isOsmOpen() && typeof OsmMap !== 'undefined' && typeof OsmMap.close === 'function') {
      OsmMap.close();
      return;
    }

    // 3. Saltar prólogo
    if (isPrologueOpen()) {
      PrologueCinema.finish();
      return;
    }

    // 4. Saltar cinemática 3D
    if (typeof WorldEngine !== 'undefined' &&
        typeof WorldEngine.isCutsceneActive === 'function' &&
        WorldEngine.isCutsceneActive()) {
      WorldEngine.skipCutscene();
    }
  }

  function handleActionX() {
    if (typeof WorldEngine !== 'undefined' && typeof WorldEngine.cycleCamera === 'function') {
      WorldEngine.cycleCamera();
      if (typeof syncCameraUI === 'function') syncCameraUI();
    }
  }

  function handleActionY() {
    if (typeof OsmMap !== 'undefined' && typeof OsmMap.toggle === 'function') {
      OsmMap.toggle();
    }
  }

  function poll() {
    const gp = getActiveGamepad();
    if (!gp) {
      sendMovement(0, 0, 0, 0, false);
      prevButtons = [];
      rafId = requestAnimationFrame(poll);
      return;
    }

    const moveX = applyDeadzone(gp.axes[0]);
    const moveY = applyDeadzone(gp.axes[1]);
    const lookX = applyDeadzone(gp.axes[2]) * LOOK_GAIN;
    const lookY = applyDeadzone(gp.axes[3]) * LOOK_GAIN;
    const sprint = isPressed(gp, 4) || isPressed(gp, 7); // LB o RT

    sendMovement(moveX, moveY, lookX, lookY, sprint);

    const choices = getChoiceButtons();
    if (choices.length && (justPressed(gp, 12) || justPressed(gp, 13))) {
      choiceIndex += justPressed(gp, 13) ? 1 : -1;
      syncChoiceFocus(choices);
    } else if (choices.length && !document.querySelector('.choice.gp-focus')) {
      syncChoiceFocus(choices);
    } else if (!choices.length && document.querySelector('.choice.gp-focus')) {
      clearChoiceFocus();
    }

    if (isPrologueOpen()) {
      if (justPressed(gp, 14)) PrologueCinema.prev();
      if (justPressed(gp, 15)) PrologueCinema.next();
    }

    if (justPressed(gp, 0)) handleActionA();          // A: Confirmar / Hablar / Avanzar
    if (justPressed(gp, 1)) handleActionB();          // B: Cerrar / Saltar
    if (justPressed(gp, 2)) handleActionX();          // X: Cambiar cámara
    if (justPressed(gp, 3) || justPressed(gp, 8)) {   // Y o View: Mapa OSM
      handleActionY();
    }

    prevButtons = gp.buttons.map(b => Boolean(b && (b.pressed || b.value > 0.5)));
    rafId = requestAnimationFrame(poll);
  }

  function start() {
    if (rafId !== null) return;
    rafId = requestAnimationFrame(poll);
  }

  window.addEventListener('gamepadconnected', (e) => {
    activeIndex = e.gamepad.index;
    const label = (e.gamepad.id || 'Mando Xbox').replace(/\s*\(.*?\)\s*/g, '').trim();
    notify('MANDO CONECTADO', label || 'Xbox Controller');
    start();
  });

  window.addEventListener('gamepaddisconnected', (e) => {
    if (e.gamepad.index === activeIndex) {
      activeIndex = -1;
      prevButtons = [];
      sendMovement(0, 0, 0, 0, false);
      clearChoiceFocus();
    }
    notify('MANDO DESCONECTADO', 'Usa teclado y ratón');
  });

  start();

  return {
    isConnected: () => Boolean(getActiveGamepad()),
    getName: () => {
      const gp = getActiveGamepad();
      return gp ? gp.id : null;
    },
  };
})();
