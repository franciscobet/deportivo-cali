// Controlador del juego: estado, HUD, árbol recorrido y conexión con WorldEngine
const SAVE_KEY = 'cali-3d-save';
let S = null;

const $ = id => document.getElementById(id);
const clamp = v => Math.max(0, Math.min(100, v));

function save() { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); }

function renderStats(el, changed = {}) {
  el.innerHTML = Object.entries(STAT_META).map(([k, m]) => `
    <div class="stat ${changed[k] ? 'flash' : ''}">
      <div class="stat-top"><span>${m.label}</span><b>${S.stats[k]}</b></div>
      <div class="bar"><i style="width:${S.stats[k]}%;background:${m.color}"></i></div>
    </div>`).join('');
}

function fxTags(fx = {}) {
  const icons = { dinero: '💰', prestigio: '🏆', sospecha: '🕵️', aficion: '💚' };
  return Object.entries(fx).map(([k, v]) => `${icons[k]}${v > 0 ? '▲' : '▼'}`).join(' ');
}

function syncStreetViewButton(place) {
  const btn = $('btn-sv');
  btn.disabled = !place.sv;
  btn.textContent = WorldEngine.isStreetView() ? '🛰️ Satélite 3D' : (place.sv ? '📍 Street View' : '📍 Sin Street View');
}

function renderNode(changed) {
  if (S.node === 'END') return renderEnd();
  const n = STORY[S.node];
  $('screen-start').classList.remove('active');
  $('screen-end').classList.remove('active');
  $('hud').classList.remove('hidden');
  $('story-panel').classList.remove('hidden');

  const place = WorldEngine.flyTo(n.place);
  $('loc-pill').textContent = '📍 ' + place.name;
  syncStreetViewButton(place);

  renderStats($('stats'), changed);
  $('scene-year').textContent = n.year;
  $('scene-chapter').textContent = n.chapter;
  $('scene-title').textContent = n.title;
  $('scene-text').innerHTML = n.text.map(p => `<p>${p}</p>`).join('');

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
  const n = STORY[S.node];
  S.path.push({ year: n.year, title: n.title, choice: c.text });
  const changed = {};
  Object.entries(c.fx || {}).forEach(([k, v]) => { S.stats[k] = clamp(S.stats[k] + v); changed[k] = true; });
  (c.set || []).forEach(f => S.flags[f] = true);
  S.node = c.next;
  save();
  renderNode(changed);
}

function renderEnd() {
  const e = computeEnding(S);
  WorldEngine.setStreetView(false);
  const place = WorldEngine.flyTo(e.place);
  $('loc-pill').textContent = '📍 ' + place.name;
  $('story-panel').classList.add('hidden');
  $('screen-end').classList.add('active');
  $('end-kicker').textContent = e.kicker;
  $('end-title').textContent = e.title;
  $('end-text').textContent = e.text;
  renderStats($('end-stats'));
  localStorage.removeItem(SAVE_KEY);
}

function openTree() {
  $('tree-list').innerHTML = S && S.path.length
    ? S.path.map(p => `<li><strong>${p.year} · ${p.title}</strong><small>${p.choice}</small></li>`).join('')
    : '<li>Aún no has tomado decisiones.</li>';
  $('tree-dialog').showModal();
}

function newGame() {
  WorldEngine.setStreetView(false);
  S = { node: 'start', stats: { ...START_STATS }, flags: {}, path: [] };
  save();
  renderNode();
}

$('btn-new').onclick = newGame;
$('btn-continue').onclick = () => { S = JSON.parse(localStorage.getItem(SAVE_KEY)); renderNode(); };
$('btn-restart').onclick = newGame;
$('btn-tree').onclick = openTree;
$('btn-end-tree').onclick = openTree;
$('btn-close-tree').onclick = () => $('tree-dialog').close();
$('btn-sv').onclick = () => {
  const isOpen = WorldEngine.setStreetView(!WorldEngine.isStreetView());
  $('btn-sv').textContent = isOpen ? '🛰️ Satélite 3D' : '📍 Street View';
};

if (localStorage.getItem(SAVE_KEY)) $('btn-continue').hidden = false;
