/**
 * Radar CDMX - Módulo Cliente de Datos (API)
 * 
 * Este archivo concentra el acceso a los datos geográficos de la CDMX.
 * Para facilitar el trabajo del equipo de Backend (Go), todas las funciones
 * se definen como asíncronas. En la integración final, solo deben reemplazar
 * las simulaciones locales por peticiones HTTP fetch() reales hacia su API en Go.
 */

import { SEDUVI_ZONING, PUBLIC_MARKETS, DENUE_ESTABLISHMENTS, ALCALDIA_STATS } from './dataset.js';

// --- INTEGRACIÓN BACKEND (GUÍA PARA GO DEVELOPERS) ---
// Ejemplo de cómo conectar con Go:
// export async function fetchZoningLayer() {
//   const response = await fetch('/api/layers/zoning');
//   return await response.json();
// }

/**
 * Obtiene la capa de Zonificación de Uso de Suelo de SEDUVI (Polígonos GeoJSON)
 */
export async function fetchZoningLayer() {
  // Simulación: Retorna el GeoJSON local
  return JSON.parse(JSON.stringify(SEDUVI_ZONING));
}

/**
 * Obtiene la capa de Mercados Públicos de la CDMX (Puntos GeoJSON)
 */
export async function fetchMarketsLayer() {
  return JSON.parse(JSON.stringify(PUBLIC_MARKETS));
}

/**
 * Obtiene la capa de Establecimientos Comerciales del DENUE (Puntos GeoJSON)
 */
export async function fetchEstablishmentsLayer() {
  return JSON.parse(JSON.stringify(DENUE_ESTABLISHMENTS));
}

/**
 * Obtiene las estadísticas comparativas de Alcaldías para el Dashboard
 * @param {string} alcaldiaName - Nombre de la alcaldía
 */
export async function fetchBoroughStats(alcaldiaName) {
  const stats = ALCALDIA_STATS[alcaldiaName];
  if (!stats) return null;
  return { ...stats, name: alcaldiaName };
}

/**
 * Algoritmo geométrico: Determina si un punto [lng, lat] se encuentra dentro de un polígono
 * @param {Array} point - Coordenadas [longitud, latitud]
 * @param {Array} vs - Arreglo de vértices del polígono [[lng, lat], ...]
 */
function isPointInPolygon(point, vs) {
  const x = point[0];
  const y = point[1];
  let inside = false;
  
  for (let i = 0, j = vs.length - 1; i < vs.length; j = i++) {
    const xi = vs[i][0], yi = vs[i][1];
    const xj = vs[j][0], yj = vs[j][1];
    
    const intersect = ((yi > y) !== (yj > y))
        && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
    
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Realiza una auditoría cruzada catastral en Go o JS
 * Cruza la coordenada de un comercio con los polígonos SEDUVI para validar uso de suelo
 * @param {number} lat - Latitud
 * @param {number} lng - Longitud
 * @param {string} businessSector - Giro/Sector comercial del negocio
 */
export async function performLandUseAudit(lat, lng, businessSector) {
  const point = [lng, lat];
  let matchedZone = null;
  
  // Buscar en todos los polígonos de SEDUVI
  for (const feature of SEDUVI_ZONING.features) {
    // Los polígonos GeoJSON tienen las coordenadas en feature.geometry.coordinates[0]
    const polygonVertices = feature.geometry.coordinates[0];
    
    if (isPointInPolygon(point, polygonVertices)) {
      matchedZone = feature.properties;
      break;
    }
  }

  // Veredicto final
  if (matchedZone) {
    // Comprobar si el sector comercial está en la lista de permitidos
    const isAllowed = matchedZone.allowedSectors.includes(businessSector);
    
    return {
      compliant: isAllowed,
      zoneId: matchedZone.id,
      zoneName: matchedZone.name,
      zoningCode: matchedZone.typeLabel,
      zoningDescription: matchedZone.description,
      allowedSectors: matchedZone.allowedSectors,
      reason: isAllowed 
        ? `El giro '${businessSector}' cumple con las normativas aprobadas para esta zona mixta/comercial.` 
        : `Inconsistencia: El giro '${businessSector}' no está autorizado en esta zona residencial o de preservación.`
    };
  }

  // Fuera de polígonos catalogados en la demo (Zonificación General de la Ciudad)
  return {
    compliant: true,
    zoneId: 'general',
    zoneName: 'Zonificación General CDMX',
    zoningCode: 'Uso Mixto General (Z-1)',
    zoningDescription: 'Zonificación catastral generalizada para el comercio local y servicios de bajo impacto urbano.',
    allowedSectors: ['Comercio', 'Servicios', 'Alimentos'],
    reason: 'Establecimiento ubicado en zona de uso mixto generalizado. Sin inconsistencias registradas.'
  };
}
