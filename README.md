# Carto-Visor · Capas de seguridad ciudadana (SSC CDMX 2026) sobre RadarMX

**Mapa en línea:** https://emimontuy.github.io/carto-visor/

Proyecto académico del curso *Diseño e implementación de innovaciones públicas* (Tecnológico de Monterrey, ago–dic 2026), dentro del reto Carto-Visor con la Agencia Digital de Innovación Pública (ADIP) de la Ciudad de México. No es un sitio oficial.

Partí del repositorio abierto [avilaYael/RadarMX](https://github.com/avilaYael/RadarMX), un tablero de análisis territorial hecho para SEDECO con MapLibre y JavaScript, y le agregué las capas de **sectores policiales (70) y cuadrantes (1,022) de la Secretaría de Seguridad Ciudadana de la CDMX, 2026**. Los comercios, mercados y zonas de uso de suelo siguen siendo los datos de ejemplo del repo original.

## Qué agregué

| Aporte | Dónde está |
|---|---|
| Limpieza de los shapefiles de la SSC y conversión a GeoJSON para la web (detalle abajo). | `public/data/ssc_sectores.geojson`, `public/data/ssc_cuadrantes.geojson` |
| Módulo nuevo con las capas SSC, el panel de filtros, la ficha de cada cuadrante y la búsqueda de cuadrante por coordenadas. | [`src/ssc.js`](src/ssc.js) (267 líneas) |
| Sección **Seguridad Ciudadana (SSC)** en el panel: casillas para mostrar u ocultar capas, filtro por alcaldía (16) y por sector, conteos y área, y leyenda por zona (Centro, Norte, Oriente, Sur y Poniente). | `src/ssc.js`, `index.html`, `style.css` |
| Cruce con las capas originales: al auditar un comercio, el reporte indica en qué **cuadrante, sector y zona SSC** está, con el mismo algoritmo de punto-en-polígono del repo. | `src/app.js` (cambios mínimos para conectar el módulo) |
| Publicación del sitio compilado en GitHub Pages. | [`docs/`](docs/) |

## Limpieza de los datos

Lo que encontré al revisar los shapefiles de la SSC y qué hice con cada cosa:

| Hallazgo | Qué se hizo |
|---|---|
| Vienen en UTM 14N (EPSG:32614) y los mapas web necesitan latitud y longitud. | Se reproyectaron a WGS84 (EPSG:4326). |
| La columna `Area_Km2` de cuadrantes vale **0 en los 1,022 registros**. | Se recalculó el área real en km². |
| Las columnas `X`/`Y` no son confiables: 342 cuadrantes comparten coordenadas y 177 tienen su punto **fuera de su propio polígono**. | Se descartaron; si hace falta un punto, se calcula desde la geometría. |
| Un cuadrante (N-1.8.2, Ticomán) trae una segunda parte de área casi cero. | Se quedó solo la parte principal. |
| 8 pares de cuadrantes se enciman más de 100 m². | Se documentó; no afecta la visualización. |
| Los sectores suman 945 km² y los cuadrantes 931 km²: unos 14 km² de sector no tienen cuadrante. | Se documentó; en el mapa esas zonas dicen "sin cuadrante asignado". |
| Archivos pesados para la web. | Se simplificaron las geometrías (3 m de tolerancia), ~1.5 MB en total. |

También encontré un error del repo original: la auditoría de uso de suelo siempre marca "Inconsistencia: el giro 'undefined'", porque los comercios de ejemplo no traen el campo `sector` que espera la función. Lo documenté y no lo modifiqué.

El detalle completo está en [CARTO-VISOR.md](CARTO-VISOR.md).

## Cómo correrlo

```bash
npm install
npm run dev
```

Abre la dirección que aparece en la terminal (normalmente http://localhost:5173). Se necesita internet porque el mapa base y MapLibre se cargan desde CDN.

## Créditos

- Tablero base: [avilaYael/RadarMX](https://github.com/avilaYael/RadarMX). Su README original está en [RADARMX_README.md](RADARMX_README.md).
- Capas de sectores y cuadrantes: Secretaría de Seguridad Ciudadana de la Ciudad de México (2026).
- Investigación con usuarios previa a este visor: [carto-visor-evidencia1](https://github.com/emimontuy/carto-visor-evidencia1).
