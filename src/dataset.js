/**
 * Radar CDMX - Dataset Local Pre-Extraído
 * Datos geográficos (GeoJSON) y estadísticos para el prototipo sin dependencias del backend.
 */

// 1. Capa de Zonificación SEDUVI (Uso de Suelo)
export const SEDUVI_ZONING = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: {
        id: 'zone_santa_fe',
        name: 'Corredor Santa Fe',
        type: 'H', // Habitacional Residencial
        typeLabel: 'Habitacional (H-3-40)',
        color: '#f59e0b', // Ámbar/Naranja
        description: 'Exclusivo para viviendas unifamiliares de hasta 3 niveles. Comercios, bares y oficinas están estrictamente prohibidos.',
        allowedSectors: ['Servicios Educativos', 'Servicios Médicos']
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-99.275, 19.368],
          [-99.250, 19.368],
          [-99.250, 19.352],
          [-99.275, 19.352],
          [-99.275, 19.368]
        ]]
      }
    },
    {
      type: 'Feature',
      properties: {
        id: 'zone_polanco',
        name: 'Corredor Polanco',
        type: 'HC', // Habitacional con Comercio
        typeLabel: 'Habitacional con Comercio (HC-4-30)',
        color: '#06b6d4', // Cian
        description: 'Uso de suelo mixto. Se permiten viviendas y comercios de bajo impacto (oficinas, restaurantes, tiendas) en plantas bajas. Prohibido industrias pesadas y talleres ruidosos.',
        allowedSectors: ['Comercio', 'Servicios de Consultoría', 'Retail de Alta Gama', 'Alimentos', 'Servicios']
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-99.208, 19.436],
          [-99.182, 19.436],
          [-99.182, 19.423],
          [-99.208, 19.423],
          [-99.208, 19.436]
        ]]
      }
    },
    {
      type: 'Feature',
      properties: {
        id: 'zone_vallejo',
        name: 'Zona Industrial Vallejo',
        type: 'I', // Industrial / Almacenamiento
        typeLabel: 'Industrial y Logística (I-2-15)',
        color: '#a855f7', // Púrpura
        description: 'Destinado a industrias de transformación, logística, talleres mecánicos y bodegas de almacenamiento masivo.',
        allowedSectors: ['Manufactura', 'Logística y Distribución', 'Servicios Industriales', 'Almacenaje']
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-99.178, 19.508],
          [-99.150, 19.508],
          [-99.150, 19.482],
          [-99.178, 19.482],
          [-99.178, 19.508]
        ]]
      }
    },
    {
      type: 'Feature',
      properties: {
        id: 'zone_centro',
        name: 'Centro Histórico',
        type: 'E', // Equipamiento / Comercial
        typeLabel: 'Comercial y Equipamiento (E-6-20)',
        color: '#10b981', // Verde esmeralda
        description: 'Zonificación de alta densidad comercial. Comercios mayoristas, minoristas, oficinas de gobierno e infraestructura cultural autorizados.',
        allowedSectors: ['Comercio Mayorista', 'Importación & Distribución', 'Comercio', 'Servicios', 'Alimentos']
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-99.145, 19.440],
          [-99.120, 19.440],
          [-99.120, 19.425],
          [-99.145, 19.425],
          [-99.145, 19.440]
        ]]
      }
    }
  ]
};

// 2. Capa de Mercados Públicos (340 en total - Representación de muestra)
export const PUBLIC_MARKETS = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: {
        id: 'market_la_merced',
        name: 'Mercado de la Merced',
        stalls: 3800,
        borough: 'Venustiano Carranza',
        category: 'Canasta Básica / Flores',
        founded: 1957
      },
      geometry: {
        type: 'Point',
        coordinates: [-99.1192, 19.4258]
      }
    },
    {
      type: 'Feature',
      properties: {
        id: 'market_san_juan',
        name: 'Mercado de San Juan (Especialidades)',
        stalls: 320,
        borough: 'Cuauhtémoc',
        category: 'Carnes Exóticas / Gourmet',
        founded: 1955
      },
      geometry: {
        type: 'Point',
        coordinates: [-99.1418, 19.4302]
      }
    },
    {
      type: 'Feature',
      properties: {
        id: 'market_coyoacan',
        name: 'Mercado de Coyoacán',
        stalls: 450,
        borough: 'Coyoacán',
        category: 'Artesanías / Comida Típica',
        founded: 1956
      },
      geometry: {
        type: 'Point',
        coordinates: [-99.1625, 19.3501]
      }
    },
    {
      type: 'Feature',
      properties: {
        id: 'market_jamaica',
        name: 'Mercado de Jamaica',
        stalls: 1150,
        borough: 'Venustiano Carranza',
        category: 'Flores y Plantas',
        founded: 1957
      },
      geometry: {
        type: 'Point',
        coordinates: [-99.1221, 19.4089]
      }
    },
    {
      type: 'Feature',
      properties: {
        id: 'market_beethoven',
        name: 'Mercado Beethoven',
        stalls: 280,
        borough: 'Cuauhtémoc',
        category: 'Canasta Básica',
        founded: 1962
      },
      geometry: {
        type: 'Point',
        coordinates: [-99.1367, 19.4568]
      }
    }
  ]
};

// 3. Capa de Establecimientos DENUE (Puntos de Muestra Estratégicos)
export const DENUE_ESTABLISHMENTS = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: {
        id: 'est_1',
        nombre: 'Restaurante Masaryk Gourmet',
        clee: 'RMG150403A12',
        nombre_actividad: 'Restaurantes con servicio de preparación',
        codigo_actividad: 722511,
        per_ocu: '31 a 50 personas',
        fecha_alta: '2015-04-03',
        fiscalStatus: 'Activa'
      },
      geometry: {
        type: 'Point',
        coordinates: [-99.1925, 19.4302] // Dentro de Polanco (Mixto) -> CUMPLE (Sector 72)
      }
    },
    {
      type: 'Feature',
      properties: {
        id: 'est_2',
        nombre: 'Club Nocturno & Bar El Infierno',
        clee: 'CNI190802X43',
        nombre_actividad: 'Bares y Cantinas',
        codigo_actividad: 722412,
        per_ocu: '11 a 30 personas',
        fecha_alta: '2019-08-02',
        fiscalStatus: 'Activa'
      },
      geometry: {
        type: 'Point',
        coordinates: [-99.2612, 19.3621] // Dentro de Santa Fe (Habitacional) -> INCONSISTENCIA (Giro Prohibido en Sector 72)
      }
    },
    {
      type: 'Feature',
      properties: {
        id: 'est_3',
        nombre: 'Consultores Financieros del Poniente',
        clee: 'CFP140301B22',
        nombre_actividad: 'Servicios de consultoría y despachos',
        codigo_actividad: 541110,
        per_ocu: '51 a 100 personas',
        fecha_alta: '2014-03-01',
        fiscalStatus: 'Activa'
      },
      geometry: {
        type: 'Point',
        coordinates: [-99.2650, 19.3650] // Dentro de Santa Fe (Habitacional) -> INCONSISTENCIA (Giro Prohibido en Sector 54)
      }
    },
    {
      type: 'Feature',
      properties: {
        id: 'est_4',
        nombre: 'Taller Mecánico Hermanos Díaz',
        clee: 'TMH081112F88',
        nombre_actividad: 'Servicios industriales y talleres mecánicos',
        codigo_actividad: 811111,
        per_ocu: '11 a 30 personas',
        fecha_alta: '2008-11-12',
        fiscalStatus: 'Bajo Auditoría'
      },
      geometry: {
        type: 'Point',
        coordinates: [-99.1980, 19.4280] // Dentro de Polanco (Mixto) -> INCONSISTENCIA (Impacto Industrial no permitido en Sector 81)
      }
    },
    {
      type: 'Feature',
      properties: {
        id: 'est_5',
        nombre: 'Distribuidora Metálica Vallejo S.A.',
        clee: 'DMV020610H31',
        nombre_actividad: 'Manufactura y talleres metálicos',
        codigo_actividad: 331111,
        per_ocu: '251 y más personas',
        fecha_alta: '2002-06-10',
        fiscalStatus: 'Activa'
      },
      geometry: {
        type: 'Point',
        coordinates: [-99.1680, 19.4975] // Dentro de Vallejo (Industrial) -> CUMPLE (Sector 31-33)
      }
    },
    {
      type: 'Feature',
      properties: {
        id: 'est_6',
        nombre: 'Importadora Comercial del Centro',
        clee: 'ICC081215H82',
        nombre_actividad: 'Comercio al por mayor de abarrotes',
        codigo_actividad: 431110,
        per_ocu: '11 a 30 personas',
        fecha_alta: '2008-12-15',
        fiscalStatus: 'Bajo Auditoría'
      },
      geometry: {
        type: 'Point',
        coordinates: [-99.1332, 19.4326] // Dentro de Centro Histórico (Comercial) -> CUMPLE (Sector 43)
      }
    }
  ]
};

// 4. Estadísticas Comparativas por Alcaldía (SEDECO Indicators)
export const ALCALDIA_STATS = {
  'Cuauhtémoc': {
    population: 545868,
    totalEstablishments: 68430,
    publicMarkets: 39,
    complianceRate: 88.5,
    dominantSector: 'Comercio y Servicios',
    activeEmployees: 890000, // Alto por población flotante
    economicRiskScore: 32
  },
  'Miguel Hidalgo': {
    population: 414470,
    totalEstablishments: 34200,
    publicMarkets: 19,
    complianceRate: 92.1,
    dominantSector: 'Servicios Corporativos',
    activeEmployees: 650000,
    economicRiskScore: 18
  },
  'Álvaro Obregón': {
    population: 759137,
    totalEstablishments: 29500,
    publicMarkets: 16,
    complianceRate: 84.8,
    dominantSector: 'Servicios e Inmobiliario',
    activeEmployees: 340000,
    economicRiskScore: 29
  },
  'Azcapotzalco': {
    population: 432205,
    totalEstablishments: 21300,
    publicMarkets: 19,
    complianceRate: 89.2,
    dominantSector: 'Industrial y Logística',
    activeEmployees: 280000,
    economicRiskScore: 40
  }
};
