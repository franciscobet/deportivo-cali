// Motor 3D: MapLibre GL JS + Satélite Esri + Terreno 3D AWS + Edificios 3D OSM + Street View + Cargador .glb (Three.js)
const WorldEngine = (() => {
  const PLACES = {
    cayzedo:   { name: 'Plaza de Cayzedo · Cali (1912)', center: [-76.5320, 3.4516], zoom: 16.4, pitch: 65, bearing: -85,
                 sv: 'https://www.google.com/maps/embed?pb=!4v1798333616466!6m8!1m7!1sPDlRxn56B8CXl_3Q-qii3Q!2m2!1d3.447624560811302!2d-76.53043137015733!3f337.1082!4f9.474973758876203!5f0.7820865974627469' },
    pascual:   { name: 'Estadio Pascual Guerrero · Cali', center: [-76.5411, 3.4299], zoom: 16.2, pitch: 66, bearing: -75,
                 sv: 'https://www.google.com/maps/embed?pb=!4v1798333351816!6m8!1m7!1snDHPoHKQMxZR7srDemFsFA!2m2!1d3.429344430374075!2d-76.53974880202259!3f293.52!4f0!5f0.7820865974627469' },
    bombonera: { name: 'La Bombonera · Buenos Aires', center: [-58.3648, -34.6356], zoom: 16.3, pitch: 64, bearing: 30, sv: null },
    torre:     { name: 'Torre de Cali · Centro', center: [-76.5320, 3.4566], zoom: 16.0, pitch: 68, bearing: -105,
                 sv: 'https://www.google.com/maps/embed?pb=!4v1798333575145!6m8!1m7!1sSxBq2giYtFw1-Y70Vqw1Mw!2m2!1d3.458257812371453!2d-76.5283928276205!3f312.1917273894313!4f22.416877547442084!5f0.7820865974627469' },
    fiscalia:  { name: 'Palacio de Justicia · Cali', center: [-76.5304, 3.4476], zoom: 16.4, pitch: 65, bearing: -85,
                 sv: 'https://www.google.com/maps/embed?pb=!4v1798333616466!6m8!1m7!1sPDlRxn56B8CXl_3Q-qii3Q!2m2!1d3.447624560811302!2d-76.53043137015733!3f337.1082!4f9.474973758876203!5f0.7820865974627469' },
    saopaulo:  { name: 'Estádio Palestra Itália · São Paulo', center: [-46.6784, -23.5275], zoom: 16.2, pitch: 64, bearing: -20, sv: null },
    palmaseca: { name: 'Estadio Deportivo Cali · Palmaseca', center: [-76.4170, 3.5217], zoom: 15.9, pitch: 64, bearing: -90,
                 sv: 'https://www.google.com/maps/embed?pb=!4v1798333713796!6m8!1m7!1sEuxj2Znnco-c6qdS055Qxw!2m2!1d3.520715257137027!2d-76.41748454779399!3f326.70772123040155!4f11.079624365811782!5f0.7820865974627469' },
    carcel:    { name: 'Cárcel de Villahermosa · Cali', center: [-76.5113, 3.4326], zoom: 16.2, pitch: 64, bearing: -80,
                 sv: 'https://www.google.com/maps/embed?pb=!4v1798333829975!6m8!1m7!1sbcZQe9xloqruEONH3nQsqA!2m2!1d3.432599290164089!2d-76.51132752719731!3f231.71152623959728!4f0!5f0.7820865974627469' },
  };

  const map = new maplibregl.Map({
    container: 'map',
    center: PLACES.pascual.center,
    zoom: 15.6,
    pitch: 66,
    bearing: -75,
    maxPitch: 80,
    antialias: true,
    style: {
      version: 8,
      light: { anchor: 'viewport', color: '#fff5e4', intensity: 0.45, position: [1.5, 180, 45] },
      sources: {
        satellite: {
          type: 'raster',
          tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
          tileSize: 256, maxzoom: 19, attribution: 'Esri World Imagery'
        },
        labels: {
          type: 'raster',
          tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}'],
          tileSize: 256, maxzoom: 19
        },
        terrain: {
          type: 'raster-dem',
          tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
          encoding: 'terrarium', tileSize: 256, maxzoom: 15, attribution: 'AWS Terrarium'
        },
        openmaptiles: {
          type: 'vector',
          url: 'https://tiles.openfreemap.org/planet',
          attribution: 'OpenFreeMap / OSM'
        }
      },
      terrain: { source: 'terrain', exaggeration: 1.4 },
      layers: [
        { id: 'sat-layer', type: 'raster', source: 'satellite' },
        { id: 'hillshade', type: 'hillshade', source: 'terrain', paint: { 'hillshade-shadow-color': '#1b2631', 'hillshade-exaggeration': 0.25 } },
        {
          id: '3d-buildings',
          type: 'fill-extrusion',
          source: 'openmaptiles',
          'source-layer': 'building',
          minzoom: 14,
          paint: {
            'fill-extrusion-color': ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 10], 0, '#cfc8bc', 30, '#b8c4ce', 80, '#8ea4b8'],
            'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 10],
            'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
            'fill-extrusion-opacity': 0.72
          }
        },
        { id: 'labels-layer', type: 'raster', source: 'labels', paint: { 'raster-opacity': 0.85 } }
      ]
    }
  });
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');

  // ---------- Capa 3D personalizada (Three.js + GLTFLoader) para modelos .glb de PES ----------
  const glbState = { model: null, center: PLACES.pascual.center, scale: 1, rotDeg: 0, altOffset: 0 };
  let threeScene, threeCamera, threeRenderer;

  const customLayer = {
    id: 'custom-glb-layer',
    type: 'custom',
    renderingMode: '3d',
    onAdd(mapInstance, gl) {
      threeCamera = new THREE.Camera();
      threeScene = new THREE.Scene();
      threeScene.add(new THREE.AmbientLight(0xffffff, 0.85));
      const d1 = new THREE.DirectionalLight(0xfff5e0, 0.9); d1.position.set(80, 120, 80); threeScene.add(d1);
      const d2 = new THREE.DirectionalLight(0xd0e8ff, 0.45); d2.position.set(-80, 60, -80); threeScene.add(d2);
      threeRenderer = new THREE.WebGLRenderer({ canvas: mapInstance.getCanvas(), context: gl, antialias: true });
      threeRenderer.autoClear = false;
    },
    render(gl, matrix) {
      if (!glbState.model || !threeRenderer) return;
      const elev = (map.queryTerrainElevation(glbState.center) || 0) + glbState.altOffset;
      const merc = maplibregl.MercatorCoordinate.fromLngLat(glbState.center, elev);
      const s = merc.meterInMercatorCoordinateUnits() * glbState.scale;
      const rx = new THREE.Matrix4().makeRotationAxis(new THREE.Vector3(1, 0, 0), Math.PI / 2);
      const ry = new THREE.Matrix4().makeRotationAxis(new THREE.Vector3(0, 1, 0), glbState.rotDeg * Math.PI / 180);
      const m = new THREE.Matrix4().fromArray(matrix);
      const l = new THREE.Matrix4()
        .makeTranslation(merc.x, merc.y, merc.z)
        .scale(new THREE.Vector3(s, -s, s))
        .multiply(rx)
        .multiply(ry);
      threeCamera.projectionMatrix = m.multiply(l);
      threeRenderer.resetState();
      threeRenderer.render(threeScene, threeCamera);
      map.triggerRepaint();
    }
  };
  map.on('load', () => map.addLayer(customLayer));

  function loadGLBFile(file, onDone) {
    const url = URL.createObjectURL(file);
    const loader = new THREE.GLTFLoader();
    loader.load(url, gltf => {
      URL.revokeObjectURL(url);
      if (glbState.model && threeScene) threeScene.remove(glbState.model);
      const root = gltf.scene;
      // Normalizar tamaño base a ~200 metros si el modelo viene muy grande o muy pequeño
      const box = new THREE.Box3().setFromObject(root);
      const size = new THREE.Vector3(); box.getSize(size);
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const norm = 220 / maxDim;
      root.scale.setScalar(norm);
      const center = new THREE.Vector3(); box.getCenter(center);
      root.position.set(-center.x * norm, -box.min.y * norm, -center.z * norm);
      const group = new THREE.Group();
      group.add(root);
      glbState.model = group;
      glbState.center = PLACES[currentKey].center;
      glbState.scale = 1; glbState.rotDeg = 0; glbState.altOffset = 0;
      if (threeScene) threeScene.add(group);
      setStreetView(false);
      map.triggerRepaint();
      if (onDone) onDone(null, file.name);
    }, undefined, err => {
      URL.revokeObjectURL(url);
      if (onDone) onDone(err);
    });
  }

  function updateGLB({ scale, rotDeg, altOffset }) {
    if (scale !== undefined) glbState.scale = scale;
    if (rotDeg !== undefined) glbState.rotDeg = rotDeg;
    if (altOffset !== undefined) glbState.altOffset = altOffset;
    map.triggerRepaint();
  }

  function clearGLB() {
    if (glbState.model && threeScene) threeScene.remove(glbState.model);
    glbState.model = null;
    map.triggerRepaint();
  }

  let marker = null, currentKey = 'pascual', svOpen = false;
  const svEl = document.getElementById('sv');

  function flyTo(key) {
    currentKey = key;
    const p = PLACES[key] || PLACES.pascual;
    map.flyTo({ center: p.center, zoom: p.zoom, pitch: p.pitch, bearing: p.bearing, speed: 1.1, curve: 1.4, essential: true });
    if (marker) marker.remove();
    const el = document.createElement('div');
    el.className = 'pin'; el.textContent = p.name;
    marker = new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat(p.center).addTo(map);
    if (svOpen) {
      if (p.sv) svEl.src = p.sv;
      else setStreetView(false);
    }
    return p;
  }

  function setStreetView(open) {
    const p = PLACES[currentKey];
    svOpen = Boolean(open && p && p.sv);
    svEl.style.display = svOpen ? 'block' : 'none';
    if (svOpen) svEl.src = p.sv;
    return svOpen;
  }

  return { flyTo, setStreetView, loadGLBFile, updateGLB, clearGLB, getPlace: k => PLACES[k], isStreetView: () => svOpen };
})();
