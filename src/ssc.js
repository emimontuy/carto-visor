/**
 * Capas de la Secretaría de Seguridad Ciudadana (SSC) de la CDMX, 2026
 * - 70 sectores policiales
 * - 1,022 cuadrantes
 * Archivos limpios y reproyectados (EPSG:32614 → WGS84) en /public/data/.
 */

// Paleta por Zona SSC (tonos compatibles con la identidad guinda/beige)
export const ZONA_COLORS = {
  CENTRO: '#9F2241',
  NORTE: '#2563eb',
  ORIENTE: '#d97706',
  SUR: '#059669',
  PONIENTE: '#7c3aed'
};

const zonaColorExpr = [
  'match', ['get', 'zona'],
  'CENTRO', ZONA_COLORS.CENTRO,
  'NORTE', ZONA_COLORS.NORTE,
  'ORIENTE', ZONA_COLORS.ORIENTE,
  'SUR', ZONA_COLORS.SUR,
  'PONIENTE', ZONA_COLORS.PONIENTE,
  '#888888'
];

let sectoresData = null;
let cuadrantesData = null;
let hoveredId = null;
let popup = null;

// ---------- Geometría ----------
function ringContains(pt, ring) {
  const [x, y] = pt;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

// Soporta Polygon y MultiPolygon, respetando huecos (anillos interiores)
function geometryContains(pt, geom) {
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
  return polys.some(rings => ringContains(pt, rings[0]) && !rings.slice(1).some(h => ringContains(pt, h)));
}

function bboxOf(features) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const visit = c => {
    if (typeof c[0] === 'number') {
      if (c[0] < minX) minX = c[0];
      if (c[0] > maxX) maxX = c[0];
      if (c[1] < minY) minY = c[1];
      if (c[1] > maxY) maxY = c[1];
    } else c.forEach(visit);
  };
  features.forEach(f => visit(f.geometry.coordinates));
  return [[minX, minY], [maxX, maxY]];
}

/** Devuelve las propiedades del cuadrante SSC que contiene el punto, o null. */
export function findCuadrante(lng, lat) {
  if (!cuadrantesData) return null;
  const f = cuadrantesData.features.find(ft => geometryContains([lng, lat], ft.geometry));
  return f ? f.properties : null;
}

/** Devuelve las propiedades del sector SSC que contiene el punto, o null. */
export function findSector(lng, lat) {
  if (!sectoresData) return null;
  const f = sectoresData.features.find(ft => geometryContains([lng, lat], ft.geometry));
  return f ? f.properties : null;
}

// ---------- Utilidades de texto ----------
const titleCase = s => (s || '').toLowerCase().replace(/(^|[\s-])(\S)/g, (m, a, b) => a + b.toUpperCase());

// ---------- Capas ----------
export async function addSSCLayers(map, beforeId) {
  const base = import.meta.env.BASE_URL || '/';
  [sectoresData, cuadrantesData] = await Promise.all([
    fetch(`${base}data/ssc_sectores.geojson`).then(r => r.json()),
    fetch(`${base}data/ssc_cuadrantes.geojson`).then(r => r.json())
  ]);

  map.addSource('ssc-sectores', { type: 'geojson', data: sectoresData, generateId: true });
  map.addSource('ssc-cuadrantes', { type: 'geojson', data: cuadrantesData, generateId: true });

  map.addLayer({
    id: 'ssc-sectores-fill',
    type: 'fill',
    source: 'ssc-sectores',
    paint: {
      'fill-color': zonaColorExpr,
      'fill-opacity': ['interpolate', ['linear'], ['zoom'], 10, 0.28, 14, 0.08]
    }
  }, beforeId);

  map.addLayer({
    id: 'ssc-cuadrantes-fill',
    type: 'fill',
    source: 'ssc-cuadrantes',
    minzoom: 11.5,
    paint: {
      'fill-color': zonaColorExpr,
      'fill-opacity': ['case', ['boolean', ['feature-state', 'hover'], false], 0.45, 0]
    }
  }, beforeId);

  map.addLayer({
    id: 'ssc-cuadrantes-line',
    type: 'line',
    source: 'ssc-cuadrantes',
    minzoom: 11.5,
    paint: {
      'line-color': zonaColorExpr,
      'line-width': ['interpolate', ['linear'], ['zoom'], 11.5, 0.4, 15, 1.2],
      'line-opacity': 0.8
    }
  }, beforeId);

  map.addLayer({
    id: 'ssc-sectores-line',
    type: 'line',
    source: 'ssc-sectores',
    paint: {
      'line-color': zonaColorExpr,
      'line-width': ['interpolate', ['linear'], ['zoom'], 10, 1.2, 15, 3]
    }
  }, beforeId);

  // Resaltado de selección (sector o alcaldía filtrada)
  map.addLayer({
    id: 'ssc-highlight',
    type: 'line',
    source: 'ssc-sectores',
    filter: ['==', ['get', 'sector'], '__ninguno__'],
    paint: { 'line-color': '#2C1619', 'line-width': 3.5 }
  }, beforeId);

  setupInteractions(map);
  setupPanel(map);
}

function setupInteractions(map) {
  popup = new maplibregl.Popup({ closeButton: true, closeOnClick: true, maxWidth: '280px' });

  map.on('mousemove', 'ssc-cuadrantes-fill', e => {
    if (!e.features.length) return;
    if (hoveredId !== null) map.setFeatureState({ source: 'ssc-cuadrantes', id: hoveredId }, { hover: false });
    hoveredId = e.features[0].id;
    map.setFeatureState({ source: 'ssc-cuadrantes', id: hoveredId }, { hover: true });
  });
  map.on('mouseleave', 'ssc-cuadrantes-fill', () => {
    if (hoveredId !== null) map.setFeatureState({ source: 'ssc-cuadrantes', id: hoveredId }, { hover: false });
    hoveredId = null;
  });

  // Clic en el mapa: si no cae en un punto (DENUE / mercado / CSV), mostrar ficha SSC
  map.on('click', e => {
    const pointLayers = ['establishments-layer', 'markets-layer', 'uploaded-layer'].filter(l => map.getLayer(l));
    if (map.queryRenderedFeatures(e.point, { layers: pointLayers }).length) return;

    const { lng, lat } = e.lngLat;
    const cuad = findCuadrante(lng, lat);
    const sec = cuad ? null : findSector(lng, lat);
    if (!cuad && !sec) return;

    const p = cuad || sec;
    const color = ZONA_COLORS[p.zona] || '#888';
    const html = cuad
      ? `<div class="ssc-popup">
          <div class="ssc-popup-tag" style="background:${color}">Zona ${titleCase(cuad.zona)}</div>
          <h4>Cuadrante ${cuad.nomenclatura}</h4>
          <dl>
            <dt>Sector</dt><dd>${titleCase(cuad.sector)} (${cuad.clave_sector})</dd>
            <dt>Alcaldía</dt><dd>${titleCase(cuad.alcaldia)}</dd>
            <dt>Área</dt><dd>${cuad.area_km2.toFixed(2)} km²</dd>
          </dl>
        </div>`
      : `<div class="ssc-popup">
          <div class="ssc-popup-tag" style="background:${color}">Zona ${titleCase(sec.zona)}</div>
          <h4>Sector ${titleCase(sec.sector)}</h4>
          <dl>
            <dt>Alcaldía</dt><dd>${titleCase(sec.alcaldia)}</dd>
            <dt>Área</dt><dd>${sec.area_km2.toFixed(1)} km²</dd>
          </dl>
          <small>Este punto del sector no tiene cuadrante asignado en la capa SSC.</small>
        </div>`;
    popup.setLngLat(e.lngLat).setHTML(html).addTo(map);
  });
}

function setupPanel(map) {
  const elAlc = document.getElementById('ssc-filter-alcaldia');
  const elSec = document.getElementById('ssc-filter-sector');
  const elShowSec = document.getElementById('ssc-toggle-sectores');
  const elShowCuad = document.getElementById('ssc-toggle-cuadrantes');
  const elStats = document.getElementById('ssc-stats');
  const elLegend = document.getElementById('ssc-legend');
  if (!elAlc) return;

  // Leyenda
  elLegend.innerHTML = Object.entries(ZONA_COLORS)
    .map(([z, c]) => `<span class="ssc-legend-item"><i style="background:${c}"></i>${titleCase(z)}</span>`)
    .join('');

  // Opciones de alcaldía
  const alcaldias = [...new Set(sectoresData.features.map(f => f.properties.alcaldia))].sort();
  elAlc.innerHTML = '<option value="Todos">Todas las alcaldías (16)</option>' +
    alcaldias.map(a => `<option value="${a}">${titleCase(a)}</option>`).join('');

  const fillSectores = () => {
    const a = elAlc.value;
    const secs = sectoresData.features
      .filter(f => a === 'Todos' || f.properties.alcaldia === a)
      .map(f => f.properties)
      .sort((x, y) => x.clave.localeCompare(y.clave, 'es', { numeric: true }));
    elSec.innerHTML = `<option value="Todos">Todos los sectores (${secs.length})</option>` +
      secs.map(s => `<option value="${s.sector}">${s.clave} · ${titleCase(s.sector)}</option>`).join('');
  };

  const apply = (fly = true) => {
    const a = elAlc.value;
    const s = elSec.value;
    let filter = null;
    let feats = sectoresData.features;
    if (s !== 'Todos') {
      filter = ['==', ['get', 'sector'], s];
      feats = feats.filter(f => f.properties.sector === s);
    } else if (a !== 'Todos') {
      filter = ['==', ['get', 'alcaldia'], a];
      feats = feats.filter(f => f.properties.alcaldia === a);
    }
    ['ssc-sectores-fill', 'ssc-sectores-line', 'ssc-cuadrantes-fill', 'ssc-cuadrantes-line'].forEach(id => map.setFilter(id, filter));
    map.setFilter('ssc-highlight', s !== 'Todos' ? filter : ['==', ['get', 'sector'], '__ninguno__']);

    const nCuad = cuadrantesData.features.filter(f =>
      s !== 'Todos' ? f.properties.sector === s : (a === 'Todos' || f.properties.alcaldia === a)).length;
    const area = feats.reduce((t, f) => t + f.properties.area_km2, 0);
    elStats.innerHTML = `<b>${feats.length}</b> sectores · <b>${nCuad}</b> cuadrantes · <b>${area.toFixed(1)}</b> km²`;

    if (fly && feats.length) {
      const wide = window.innerWidth > 1100;
      const padding = wide ? { top: 90, bottom: 60, left: 360, right: 470 } : 40;
      map.fitBounds(bboxOf(feats), { padding, duration: 1000, maxZoom: 14.5 });
    }
  };

  elAlc.addEventListener('change', () => { fillSectores(); apply(); });
  elSec.addEventListener('change', () => apply());

  elShowSec.addEventListener('change', () => {
    const v = elShowSec.checked ? 'visible' : 'none';
    ['ssc-sectores-fill', 'ssc-sectores-line', 'ssc-highlight'].forEach(id => map.setLayoutProperty(id, 'visibility', v));
  });
  elShowCuad.addEventListener('change', () => {
    const v = elShowCuad.checked ? 'visible' : 'none';
    ['ssc-cuadrantes-fill', 'ssc-cuadrantes-line'].forEach(id => map.setLayoutProperty(id, 'visibility', v));
  });

  fillSectores();
  apply(false);
}
