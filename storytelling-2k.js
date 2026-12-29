// Módulo global de storytelling estilo 2K Sports (MyNBA Eras / Jordan Challenge).
// Provee: Era Title Cards, Cut-Flash, Broadcast Lower-Thirds, Stat Flash Cards y grano fílmico.
// Cero dependencias — adaptable a PC, celular y televisor 4K. Licencia MIT.
const Story2K = (() => {
  'use strict';

  let mounted = false;
  let audioCtx = null;
  let ltTimer = null;
  let statTimer = null;
  let lastKey = '';

  const CSS = `
    .s2k-grain {
      position: fixed; inset: 0; z-index: 4; pointer-events: none;
      opacity: 0.055;
      background-image: radial-gradient(rgba(255,255,255,0.65) 1px, transparent 0);
      background-size: 3px 3px;
    }
    .s2k-flash {
      position: fixed; inset: 0; z-index: 90; pointer-events: none;
      background: #fff; opacity: 0;
    }
    .s2k-flash.go { animation: s2kFlash 0.28s ease-out; }
    @keyframes s2kFlash {
      0% { opacity: 0.58; }
      100% { opacity: 0; }
    }

    .s2k-era-card {
      position: fixed; inset: 0; z-index: 88; pointer-events: none;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      text-align: center; padding: 20px; opacity: 0;
      background: rgba(5, 6, 8, 0.42);
    }
    .s2k-era-card.show {
      animation: s2kEraAnim 1.45s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    @keyframes s2kEraAnim {
      0%   { opacity: 0; transform: scale(1.06); }
      18%  { opacity: 1; transform: scale(1.0); }
      72%  { opacity: 1; transform: scale(1.0); }
      100% { opacity: 0; transform: scale(0.98); }
    }
    .s2k-era-kicker {
      font-size: 11px; font-weight: 800; letter-spacing: 0.30em;
      text-transform: uppercase; color: #74b9e8; margin-bottom: 6px;
      text-shadow: 0 2px 12px rgba(0,0,0,0.9);
    }
    .s2k-era-year {
      font-family: 'Oswald', 'Inter', system-ui, sans-serif;
      font-size: clamp(58px, 11vw, 138px); font-weight: 900; line-height: 0.92;
      color: #f5cf72; letter-spacing: -0.02em;
      text-shadow: 0 12px 42px rgba(0,0,0,0.92);
    }
    .s2k-era-sub {
      margin-top: 8px;
      font-size: clamp(13px, 1.9vw, 22px); font-weight: 800;
      letter-spacing: 0.24em; text-transform: uppercase; color: #fff;
      text-shadow: 0 4px 18px rgba(0,0,0,0.92);
    }

    .s2k-lower-third {
      position: fixed; left: max(22px, env(safe-area-inset-left)); top: max(76px, env(safe-area-inset-top));
      z-index: 22; pointer-events: none;
      max-width: min(440px, 72vw);
      padding: 10px 16px 10px 14px;
      background: linear-gradient(90deg, rgba(6,8,12,0.90) 0%, rgba(6,8,12,0.68) 100%);
      border-left: 4px solid #f5cf72;
      backdrop-filter: blur(8px);
      transform: translateX(-22px); opacity: 0;
      transition: all 0.45s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .s2k-lower-third.in { transform: translateX(0); opacity: 1; }
    .s2k-lt-kicker {
      font-size: 9px; letter-spacing: 0.22em; text-transform: uppercase;
      color: #74b9e8; font-weight: 800; margin-bottom: 3px;
    }
    .s2k-lt-title {
      font-size: clamp(15px, 1.7vw, 21px); font-weight: 900;
      letter-spacing: 0.04em; text-transform: uppercase; color: #f6f2e9; line-height: 1.1;
    }
    .s2k-lt-meta {
      margin-top: 3px; font-size: 10px; color: rgba(246,242,233,0.68); letter-spacing: 0.05em;
    }

    .s2k-stat-card {
      position: fixed; right: max(22px, env(safe-area-inset-right)); top: max(78px, env(safe-area-inset-top));
      z-index: 22; pointer-events: none;
      min-width: 146px; padding: 10px 15px; text-align: right;
      background: rgba(6, 8, 12, 0.88);
      border-top: 3px solid #f5cf72;
      backdrop-filter: blur(8px);
      transform: translateX(28px); opacity: 0;
      transition: all 0.45s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .s2k-stat-card.in { transform: translateX(0); opacity: 1; }
    .s2k-stat-val {
      font-family: 'Oswald', 'Inter', system-ui, sans-serif;
      font-size: clamp(20px, 2.5vw, 30px); font-weight: 900;
      color: #f5cf72; line-height: 1.0; letter-spacing: 0.02em;
    }
    .s2k-stat-lbl {
      margin-top: 3px; font-size: 9px; letter-spacing: 0.16em;
      text-transform: uppercase; color: rgba(246,242,233,0.82); font-weight: 700;
    }

    @media (max-width: 900px) {
      .s2k-lower-third { top: max(62px, env(safe-area-inset-top)); max-width: 60vw; padding: 7px 11px; }
      .s2k-stat-card { top: max(62px, env(safe-area-inset-top)); min-width: 108px; padding: 7px 10px; }
    }
    @media (min-width: 1920px) {
      .s2k-lower-third { left: 3vw; top: 9vh; padding: 14px 22px; }
      .s2k-stat-card { right: 3vw; top: 9vh; padding: 14px 22px; min-width: 210px; }
      .s2k-lt-kicker, .s2k-stat-lbl { font-size: 13px; }
    }
  `;

  function mount() {
    if (mounted) return;
    mounted = true;

    const style = document.createElement('style');
    style.id = 's2k-style';
    style.textContent = CSS;
    document.head.appendChild(style);

    const grain = document.createElement('div');
    grain.className = 's2k-grain';
    document.body.appendChild(grain);

    const flash = document.createElement('div');
    flash.id = 's2k-flash';
    flash.className = 's2k-flash';
    document.body.appendChild(flash);

    const era = document.createElement('div');
    era.id = 's2k-era-card';
    era.className = 's2k-era-card';
    era.innerHTML = `<div id="s2k-era-kicker" class="s2k-era-kicker"></div><div id="s2k-era-year" class="s2k-era-year"></div><div id="s2k-era-sub" class="s2k-era-sub"></div>`;
    document.body.appendChild(era);

    const lt = document.createElement('div');
    lt.id = 's2k-lt';
    lt.className = 's2k-lower-third';
    lt.innerHTML = `<div id="s2k-lt-kicker" class="s2k-lt-kicker"></div><div id="s2k-lt-title" class="s2k-lt-title"></div><div id="s2k-lt-meta" class="s2k-lt-meta"></div>`;
    document.body.appendChild(lt);

    const sc = document.createElement('div');
    sc.id = 's2k-stat';
    sc.className = 's2k-stat-card';
    sc.innerHTML = `<div id="s2k-stat-val" class="s2k-stat-val"></div><div id="s2k-stat-lbl" class="s2k-stat-lbl"></div>`;
    document.body.appendChild(sc);
  }

  function playBoom() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') return;
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(116, now);
      osc.frequency.exponentialRampToValueAtTime(40, now + 0.38);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.18, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.45);
    } catch (_) {}
  }

  function showEraCard(year, subtitle, kicker = 'MODO ERAS · CAPÍTULO') {
    mount();
    const flash = document.getElementById('s2k-flash');
    const card = document.getElementById('s2k-era-card');
    document.getElementById('s2k-era-kicker').textContent = kicker;
    document.getElementById('s2k-era-year').textContent = year;
    document.getElementById('s2k-era-sub').textContent = subtitle;
    flash.classList.remove('go');
    void flash.offsetWidth;
    flash.classList.add('go');
    card.classList.remove('show');
    void card.offsetWidth;
    card.classList.add('show');
    playBoom();
  }

  function showLowerThird(kicker, title, meta = '', durationMs = 5200) {
    mount();
    const lt = document.getElementById('s2k-lt');
    document.getElementById('s2k-lt-kicker').textContent = kicker;
    document.getElementById('s2k-lt-title').textContent = title;
    document.getElementById('s2k-lt-meta').textContent = meta;
    lt.classList.add('in');
    clearTimeout(ltTimer);
    ltTimer = setTimeout(() => lt.classList.remove('in'), durationMs);
  }

  function showStatCard(value, label, durationMs = 4800) {
    mount();
    const sc = document.getElementById('s2k-stat');
    document.getElementById('s2k-stat-val').textContent = value;
    document.getElementById('s2k-stat-lbl').textContent = label;
    sc.classList.add('in');
    clearTimeout(statTimer);
    statTimer = setTimeout(() => sc.classList.remove('in'), durationMs);
  }

  function triggerChapter(opts) {
    const key = `${opts.year || ''}|${opts.title || ''}`;
    if (key === lastKey && !opts.force) return;
    lastKey = key;
    if (opts.year) showEraCard(opts.year, opts.title || '', opts.kicker || 'MODO ERAS');
    setTimeout(() => {
      if (opts.title) showLowerThird(opts.ltKicker || opts.kicker || 'CRÓNICA', opts.title, opts.meta || '');
      if (opts.statVal) showStatCard(opts.statVal, opts.statLbl || '');
    }, 520);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }

  return { mount, showEraCard, showLowerThird, showStatCard, triggerChapter };
})();
