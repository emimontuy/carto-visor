# Réplica de RadarMX con capas de la SSC (Carto-Visor)

Repositorio original: https://github.com/avilaYael/RadarMX. Es un dashboard de análisis territorial hecho para SEDECO con MapLibre y JavaScript sin frameworks.

## Qué se hizo

1. Se clonó RadarMX y se corrió tal como viene (`npm install` y `npm run dev`).
2. Se agregaron como capas nuevas las dos capas de la Secretaría de Seguridad Ciudadana (2026):
   - **Sectores policiales**: 70 polígonos.
   - **Cuadrantes**: 1,022 polígonos.
3. Se agregó al panel izquierdo la sección **Seguridad Ciudadana (SSC)**, que tiene:
   - Casillas para mostrar u ocultar sectores y cuadrantes.
   - Filtro por alcaldía (16) y por sector policial. Al elegir uno, el mapa se acerca y muestra los conteos y el área.
   - Leyenda de colores por zona SSC (Centro, Norte, Oriente, Sur y Poniente).
4. Al hacer clic en un cuadrante se abre una ficha con su nomenclatura, sector, alcaldía y área.
5. Se cruzaron las capas de la SSC con las del repo original: cuando se audita un comercio, el reporte ahora indica en qué **cuadrante, sector y zona SSC** está, usando el mismo algoritmo de punto-en-polígono del repo.

Archivos nuevos o modificados:
- `public/data/ssc_sectores.geojson` y `public/data/ssc_cuadrantes.geojson`: capas limpias en WGS84.
- `src/ssc.js`: módulo nuevo con las capas, el panel, la ficha y la búsqueda de cuadrante.
- `src/app.js`, `index.html` y `style.css`: cambios mínimos para conectar el módulo.

## Limpieza de los datos (shapefiles SSC → GeoJSON)

| Hallazgo | Qué se hizo |
|---|---|
| Los shapefiles vienen en UTM 14N (EPSG:32614) y los mapas web necesitan lat/lon. | Se reproyectaron a WGS84 (EPSG:4326). |
| La columna `Area_Km2` de cuadrantes vale **0 en los 1,022 registros**. | Se recalculó el área real en km² (`area_km2`). |
| Las columnas `X`/`Y` no son confiables: 342 cuadrantes comparten coordenadas con otros y 177 tienen su punto **fuera de su propio polígono**. | Se descartaron. Si hace falta un punto, se calcula desde la geometría. |
| El cuadrante N-1.8.2 (Ticomán) es un MultiPolygon con una segunda parte de área ~0, un residuo. | Se quedó solo la parte principal. |
| 8 pares de cuadrantes se enciman más de 100 m² cada uno (el máximo es 751 m², S-4.5.7/S-4.5.12). | Se documentó. Es menor y no afecta la visualización. |
| Los sectores suman 945 km² y los cuadrantes 931 km²: ~14 km² de sector no tienen cuadrante, sobre todo en los sectores Universidad (5.7 km², aparentemente la zona de CU) y Huipulco-Hospitales (4.2 km²). | Se documentó. En el mapa, al hacer clic en esas zonas aparece "sin cuadrante asignado". |
| No hay geometrías inválidas ni vacías, la nomenclatura no se repite y todos los cuadrantes coinciden en alcaldía y zona con su sector. | Sin cambios. |
| Archivos pesados para la web. | Se simplificaron las geometrías con 3 m de tolerancia y 6 decimales (~1.5 MB en total). |

## Hallazgo sobre el repo original

La auditoría de uso de suelo de RadarMX siempre marca "Inconsistencia: el giro 'undefined'…". Los comercios de ejemplo (DENUE) no tienen el campo `sector` que espera la función `performLandUseAudit`. Es un error del repo original y no se modificó.

## Cómo correrlo

```bash
npm install
npm run dev
```

Después abre la dirección que aparece en la terminal (normalmente http://localhost:5173). Necesitas internet porque el mapa base y MapLibre se cargan desde CDN.
