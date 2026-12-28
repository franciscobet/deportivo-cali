// Bases modulares para Mundo Abierto — Verde y Plomo (Deportivo Cali 3D)
// Define distritos, conexiones de viaje, puntos de interés (POIs), estado persistente
// del mundo (descubrimiento, reputación por zona, NPCs hablados, hora y clima).
// Diseñado bajo licencia MIT para ser extendido fácilmente por la comunidad.

const OpenWorld = (() => {
  const WORLD_SAVE_KEY = 'cali-openworld-state-v1';

  const WORLD_DISTRICTS = {
    cayzedo: {
      id: 'cayzedo',
      name: 'Plaza de Cayzedo',
      region: 'Cali · Centro Histórico',
      era: '1912',
      coords: { lat: 3.4516, lng: -76.5320 },
      neighbors: ['torre', 'fiscalia', 'pascual'],
      ambience: 'city',
      defaultWeather: 'drizzle',
      defaultHour: 19,
      pois: [
        { id: 'cayzedo_asamblea', label: 'Asamblea de Socios', type: 'story' },
        { id: 'cayzedo_kiosko', label: 'Kiosko de Prensa', type: 'dialogue' },
      ],
    },
    pascual: {
      id: 'pascual',
      name: 'Estadio Pascual Guerrero',
      region: 'Cali · San Fernando',
      era: '1965',
      coords: { lat: 3.4293, lng: -76.5411 },
      neighbors: ['cayzedo', 'carcel', 'palmaseca'],
      ambience: 'stadium',
      defaultWeather: 'clear',
      defaultHour: 20,
      pois: [
        { id: 'pascual_cancha', label: 'Césped Principal', type: 'explore' },
        { id: 'pascual_tunel', label: 'Túnel de Vestuarios', type: 'story' },
        { id: 'pascual_prensa', label: 'Zona Mixta de Prensa', type: 'dialogue' },
      ],
    },
    torre: {
      id: 'torre',
      name: 'Torre de Cali',
      region: 'Cali · Río Cali',
      era: '1985',
      coords: { lat: 3.4582, lng: -76.5284 },
      neighbors: ['cayzedo', 'fiscalia', 'palmaseca'],
      ambience: 'city',
      defaultWeather: 'rain',
      defaultHour: 22,
      pois: [
        { id: 'torre_lobby', label: 'Entrada Principal', type: 'story' },
        { id: 'torre_rio', label: 'Malecón del Río Cali', type: 'explore' },
      ],
    },
    fiscalia: {
      id: 'fiscalia',
      name: 'Palacio de Justicia',
      region: 'Cali · Centro',
      era: '1995',
      coords: { lat: 3.4476, lng: -76.5304 },
      neighbors: ['cayzedo', 'torre', 'carcel'],
      ambience: 'noir',
      defaultWeather: 'rain',
      defaultHour: 23,
      pois: [
        { id: 'fiscalia_escalinatas', label: 'Escalinatas Judiciales', type: 'story' },
        { id: 'fiscalia_archivo', label: 'Archivo Federal', type: 'lore' },
      ],
    },
    carcel: {
      id: 'carcel',
      name: 'Cárcel de Villahermosa',
      region: 'Cali · Oriente',
      era: '1995',
      coords: { lat: 3.4326, lng: -76.5113 },
      neighbors: ['fiscalia', 'pascual'],
      ambience: 'noir',
      defaultWeather: 'rain',
      defaultHour: 1,
      pois: [
        { id: 'carcel_patio', label: 'Patio Central', type: 'explore' },
        { id: 'carcel_radio', label: 'Radio del Partido', type: 'lore' },
      ],
    },
    palmaseca: {
      id: 'palmaseca',
      name: 'Estadio Deportivo Cali · Palmaseca',
      region: 'Valle del Cauca · Palmira',
      era: '2008–2021',
      coords: { lat: 3.5207, lng: -76.4175 },
      neighbors: ['pascual', 'torre', 'bombonera', 'saopaulo'],
      ambience: 'stadium',
      defaultWeather: 'clear',
      defaultHour: 19,
      pois: [
        { id: 'palmaseca_cancha', label: 'Estadio Propio', type: 'explore' },
        { id: 'palmaseca_palco', label: 'Palco Presidencial', type: 'story' },
        { id: 'palmaseca_museo', label: 'Galería de Trofeos', type: 'lore' },
      ],
    },
    bombonera: {
      id: 'bombonera',
      name: 'La Bombonera',
      region: 'Buenos Aires · Argentina',
      era: '1978',
      coords: { lat: -34.6356, lng: -58.3648 },
      neighbors: ['palmaseca', 'saopaulo'],
      ambience: 'stadium',
      defaultWeather: 'clear',
      defaultHour: 21,
      pois: [
        { id: 'bombonera_cancha', label: 'Césped de la Final', type: 'story' },
        { id: 'bombonera_visitante', label: 'Tribuna Visitante', type: 'dialogue' },
      ],
    },
    saopaulo: {
      id: 'saopaulo',
      name: 'Estádio Palestra Itália',
      region: 'São Paulo · Brasil',
      era: '1999',
      coords: { lat: -23.5275, lng: -46.6785 },
      neighbors: ['palmaseca', 'bombonera'],
      ambience: 'stadium',
      defaultWeather: 'clear',
      defaultHour: 21,
      pois: [
        { id: 'saopaulo_cancha', label: 'Campo de la Final 99', type: 'story' },
        { id: 'saopaulo_prensa', label: 'Cabina de Prensa', type: 'dialogue' },
      ],
    },
  };

  function defaultState() {
    return {
      currentDistrict: 'torre',
      discovered: ['torre', 'cayzedo'],
      reputation: {
        cayzedo: 50, pascual: 50, torre: 50, fiscalia: 50,
        carcel: 50, palmaseca: 50, bombonera: 50, saopaulo: 50,
      },
      talkedRoles: [],
      hour: 22,
      weather: 'rain',
    };
  }

  let state = loadState();
  const listeners = new Set();

  function loadState() {
    try {
      const raw = localStorage.getItem(WORLD_SAVE_KEY);
      if (!raw) return defaultState();
      return { ...defaultState(), ...JSON.parse(raw) };
    } catch (_) {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(WORLD_SAVE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function emit(event, payload) {
    listeners.forEach(fn => {
      try { fn(event, payload, getState()); } catch (_) {}
    });
  }

  function on(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function getDistrict(id) {
    return WORLD_DISTRICTS[id] || null;
  }

  function listDistricts() {
    return Object.values(WORLD_DISTRICTS);
  }

  function getNeighbors(id) {
    const d = getDistrict(id);
    if (!d) return [];
    return d.neighbors.map(n => getDistrict(n)).filter(Boolean);
  }

  function getPOIs(id) {
    const d = getDistrict(id);
    return d ? d.pois : [];
  }

  function enterDistrict(id) {
    const d = getDistrict(id);
    if (!d) return null;
    state.currentDistrict = id;
    if (!state.discovered.includes(id)) {
      state.discovered.push(id);
      emit('district:discovered', d);
    }
    state.hour = d.defaultHour;
    state.weather = d.defaultWeather;
    saveState();
    emit('district:enter', d);
    return d;
  }

  function addReputation(id, delta) {
    if (!(id in state.reputation)) return 50;
    state.reputation[id] = Math.max(0, Math.min(100, (state.reputation[id] || 50) + delta));
    saveState();
    emit('reputation:change', { id, value: state.reputation[id], delta });
    return state.reputation[id];
  }

  function recordTalk(role) {
    if (!role) return;
    if (!state.talkedRoles.includes(role)) {
      state.talkedRoles.push(role);
      saveState();
      emit('npc:talked', { role, total: state.talkedRoles.length });
    }
  }

  function setTimeOfDay(hour) {
    state.hour = ((hour % 24) + 24) % 24;
    saveState();
    emit('world:time', state.hour);
    return state.hour;
  }

  function setWeather(weather) {
    state.weather = weather || 'clear';
    saveState();
    emit('world:weather', state.weather);
    return state.weather;
  }

  function getProgress() {
    const total = Object.keys(WORLD_DISTRICTS).length;
    return {
      discovered: state.discovered.length,
      total,
      talkedRoles: state.talkedRoles.length,
    };
  }

  function getState() {
    return JSON.parse(JSON.stringify(state));
  }

  function reset() {
    state = defaultState();
    saveState();
    emit('world:reset', state);
  }

  return {
    DISTRICTS: WORLD_DISTRICTS,
    getDistrict,
    listDistricts,
    getNeighbors,
    getPOIs,
    enterDistrict,
    addReputation,
    recordTalk,
    setTimeOfDay,
    setWeather,
    getProgress,
    getState,
    reset,
    on,
  };
})();
