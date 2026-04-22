// Base de datos de riesgos geopolíticos activos.
// Curada manualmente con base en información pública conocida hasta abril 2026.
// Para actualizarla: edita este archivo y re-despliega.
//
// Estructura:
//   id: identificador único
//   name: nombre del conflicto/tensión
//   severity: 'alta' | 'media' | 'baja'
//   description: breve explicación
//   sectorImpacts: { [sector de Yahoo Finance]: { direction: 1 | -1, magnitude: 1-3, reason: '...' } }
//   countryImpacts: { [código país]: { direction: 1 | -1, magnitude: 1-3 } }
//   beneficiaryTickers: [lista de tickers que típicamente se benefician]
//   vulnerableTickers: [lista de tickers típicamente perjudicados]

const geopoliticalRisks = [
  {
    id: 'russia-ukraine',
    name: 'Guerra Rusia-Ucrania',
    severity: 'alta',
    icon: '⚔️',
    description: 'Conflicto militar activo desde 2022 que ha alterado mercados de energía, alimentos y defensa a nivel global.',
    sectorImpacts: {
      'Energy': { direction: 1, magnitude: 3, reason: 'Sube precio del petróleo y gas natural por sanciones a Rusia' },
      'Industrials': { direction: 1, magnitude: 3, reason: 'Mayor gasto militar de países OTAN' },
      'Basic Materials': { direction: 1, magnitude: 2, reason: 'Escasez de trigo, fertilizantes, metales industriales' },
      'Consumer Defensive': { direction: -1, magnitude: 2, reason: 'Inflación de alimentos reduce márgenes' },
      'Technology': { direction: -1, magnitude: 1, reason: 'Disrupciones en supply chains europeas' },
      'Financial Services': { direction: -1, magnitude: 1, reason: 'Volatilidad en euro y bancos europeos' },
    },
    countryImpacts: {
      'RU': { direction: -1, magnitude: 3 },
      'UA': { direction: -1, magnitude: 3 },
      'DE': { direction: -1, magnitude: 2 },
      'PL': { direction: 1, magnitude: 1 },
      'US': { direction: 1, magnitude: 1 },
    },
    beneficiaryTickers: ['LMT', 'RTX', 'NOC', 'GD', 'BA', 'XOM', 'CVX', 'COP', 'LNG', 'OKE'],
    vulnerableTickers: ['VOW3.DE', 'MC.PA', 'NESN.SW'],
  },

  {
    id: 'middle-east',
    name: 'Tensiones en Medio Oriente',
    severity: 'alta',
    icon: '🔥',
    description: 'Conflicto Israel-Gaza, hostilidades con Irán y ataques a barcos en el Mar Rojo afectan rutas comerciales y precios de petróleo.',
    sectorImpacts: {
      'Energy': { direction: 1, magnitude: 3, reason: 'Riesgo de disrupción en Estrecho de Ormuz/Canal de Suez' },
      'Industrials': { direction: 1, magnitude: 2, reason: 'Mayor demanda de defensa y reconstrucción' },
      'Consumer Cyclical': { direction: -1, magnitude: 2, reason: 'Costos de envío globales elevados' },
      'Utilities': { direction: -1, magnitude: 1, reason: 'Mayores costos energéticos' },
      'Basic Materials': { direction: 1, magnitude: 1, reason: 'Oro como refugio' },
    },
    countryImpacts: {
      'IL': { direction: -1, magnitude: 2 },
      'SA': { direction: 1, magnitude: 2 },
      'US': { direction: 0, magnitude: 1 },
    },
    beneficiaryTickers: ['LMT', 'RTX', 'NOC', 'XOM', 'CVX', 'OXY', 'GLD', 'NEM'],
    vulnerableTickers: ['MAERSK-B.CO', 'CMA', 'AAL', 'DAL', 'UAL', 'LUV'],
  },

  {
    id: 'us-china',
    name: 'Rivalidad EE.UU.-China y Taiwán',
    severity: 'alta',
    icon: '🐉',
    description: 'Tensión geopolítica creciente sobre Taiwán, chips de avanzada y tierras raras. Afecta semiconductores, tecnología y comercio global.',
    sectorImpacts: {
      'Technology': { direction: -1, magnitude: 3, reason: 'Restricciones a chips avanzados y guerra tecnológica' },
      'Industrials': { direction: 1, magnitude: 2, reason: 'Reshoring a EE.UU. y gasto militar en Indo-Pacífico' },
      'Basic Materials': { direction: 1, magnitude: 2, reason: 'Demanda de tierras raras fuera de China' },
      'Consumer Cyclical': { direction: -1, magnitude: 2, reason: 'Aranceles elevan precios de productos' },
      'Communication Services': { direction: -1, magnitude: 1, reason: 'Incertidumbre regulatoria con China' },
    },
    countryImpacts: {
      'TW': { direction: -1, magnitude: 3 },
      'CN': { direction: -1, magnitude: 2 },
      'US': { direction: 0, magnitude: 1 },
      'JP': { direction: 1, magnitude: 1 },
      'KR': { direction: 0, magnitude: 2 },
      'IN': { direction: 1, magnitude: 2 },
      'VN': { direction: 1, magnitude: 2 },
    },
    beneficiaryTickers: ['INTC', 'MU', 'LMT', 'RTX', 'MP', 'TSM', 'AMAT', 'LRCX'],
    vulnerableTickers: ['AAPL', 'TSLA', 'NVDA', 'QCOM', 'BABA', '9988.HK', 'NIO', 'JD'],
  },

  {
    id: 'energy-transition',
    name: 'Transición Energética Global',
    severity: 'media',
    icon: '🌱',
    description: 'Cambio estructural hacia energías renovables, vehículos eléctricos y descarbonización. Crea ganadores y perdedores claros.',
    sectorImpacts: {
      'Utilities': { direction: 1, magnitude: 2, reason: 'Inversión masiva en red eléctrica renovable' },
      'Energy': { direction: -1, magnitude: 2, reason: 'Presión de largo plazo sobre petróleo y gas' },
      'Consumer Cyclical': { direction: 1, magnitude: 2, reason: 'Boom de vehículos eléctricos' },
      'Industrials': { direction: 1, magnitude: 2, reason: 'Manufactura de baterías, eólica, solar' },
      'Basic Materials': { direction: 1, magnitude: 2, reason: 'Litio, cobre, níquel en alta demanda' },
      'Real Estate': { direction: -1, magnitude: 1, reason: 'Costos de retrofit energético' },
    },
    countryImpacts: {
      'CN': { direction: 1, magnitude: 2 },
      'CL': { direction: 1, magnitude: 2 },
      'SA': { direction: -1, magnitude: 2 },
      'NO': { direction: 0, magnitude: 1 },
    },
    beneficiaryTickers: ['TSLA', 'ENPH', 'SEDG', 'FSLR', 'NEE', 'ALB', 'FCX', 'LAC', 'RIVN'],
    vulnerableTickers: ['XOM', 'CVX', 'COP', 'BP', 'SHEL', 'SLB', 'HAL'],
  },

  {
    id: 'ai-race',
    name: 'Carrera Global de IA',
    severity: 'media',
    icon: '🤖',
    description: 'Inversión masiva en inteligencia artificial, competencia por chips especializados y regulación emergente. Alta concentración de retornos.',
    sectorImpacts: {
      'Technology': { direction: 1, magnitude: 3, reason: 'Ganancias en chips, cloud, software de IA' },
      'Utilities': { direction: 1, magnitude: 2, reason: 'Demanda eléctrica por data centers' },
      'Communication Services': { direction: 1, magnitude: 1, reason: 'Hyperscalers capturan valor' },
      'Financial Services': { direction: -1, magnitude: 1, reason: 'Disrupción en servicios tradicionales' },
      'Real Estate': { direction: 1, magnitude: 1, reason: 'Auge de data centers' },
    },
    countryImpacts: {
      'US': { direction: 1, magnitude: 3 },
      'TW': { direction: 1, magnitude: 2 },
      'CN': { direction: 0, magnitude: 2 },
    },
    beneficiaryTickers: ['NVDA', 'AVGO', 'MSFT', 'GOOGL', 'META', 'AMZN', 'TSM', 'AMD', 'VRT', 'DLR', 'EQIX'],
    vulnerableTickers: ['IBM', 'ORCL', 'CRM'],
  },

  {
    id: 'inflation-rates',
    name: 'Ciclo de Inflación y Tasas',
    severity: 'media',
    icon: '📊',
    description: 'Banco centrales ajustando tasas tras era inflacionaria. Afecta a banca, inmobiliario, bonos y sectores sensibles a tasas.',
    sectorImpacts: {
      'Financial Services': { direction: 1, magnitude: 2, reason: 'Tasas altas benefician márgenes bancarios' },
      'Real Estate': { direction: -1, magnitude: 2, reason: 'Mayor costo de financiamiento hipotecario' },
      'Technology': { direction: -1, magnitude: 1, reason: 'Valuaciones sensibles a tasas de descuento' },
      'Consumer Defensive': { direction: 1, magnitude: 1, reason: 'Poder de fijar precios en inflación' },
      'Utilities': { direction: -1, magnitude: 1, reason: 'Alta deuda sufre con tasas altas' },
    },
    countryImpacts: {
      'US': { direction: 0, magnitude: 2 },
      'AR': { direction: -1, magnitude: 3 },
      'TR': { direction: -1, magnitude: 2 },
    },
    beneficiaryTickers: ['JPM', 'BAC', 'WFC', 'GS', 'KO', 'PG', 'WMT'],
    vulnerableTickers: ['O', 'VNQ', 'SPG', 'CCI', 'AMT'],
  },

  {
    id: 'supply-chain',
    name: 'Reconfiguración de Cadenas de Suministro',
    severity: 'media',
    icon: '🚢',
    description: 'Nearshoring y friend-shoring después de lecciones de pandemia y tensiones comerciales. Beneficia a México, India, Vietnam.',
    sectorImpacts: {
      'Industrials': { direction: 1, magnitude: 2, reason: 'Inversión en nuevas plantas fuera de China' },
      'Real Estate': { direction: 1, magnitude: 2, reason: 'Industrial REITs y warehousing' },
      'Technology': { direction: -1, magnitude: 1, reason: 'Costos de fabricación suben temporalmente' },
      'Consumer Cyclical': { direction: -1, magnitude: 1, reason: 'Precios más altos de manufactura local' },
    },
    countryImpacts: {
      'MX': { direction: 1, magnitude: 3 },
      'IN': { direction: 1, magnitude: 2 },
      'VN': { direction: 1, magnitude: 2 },
      'CN': { direction: -1, magnitude: 2 },
    },
    beneficiaryTickers: ['CAT', 'PLD', 'EXR', 'WALMEX.MX', 'GRUMAB.MX', 'CEMEXCPO.MX', 'ORBIA.MX', 'FEMSAUBD.MX'],
    vulnerableTickers: ['BABA', 'JD', '0700.HK'],
  },

  {
    id: 'climate-events',
    name: 'Eventos Climáticos Extremos',
    severity: 'media',
    icon: '🌪️',
    description: 'Aumento de huracanes, sequías e inundaciones afecta agricultura, seguros e infraestructura costera.',
    sectorImpacts: {
      'Financial Services': { direction: -1, magnitude: 2, reason: 'Aseguradoras con mayores reclamaciones' },
      'Consumer Defensive': { direction: -1, magnitude: 2, reason: 'Disrupciones en agricultura' },
      'Utilities': { direction: -1, magnitude: 1, reason: 'Daños a infraestructura' },
      'Industrials': { direction: 1, magnitude: 1, reason: 'Servicios de reconstrucción' },
      'Real Estate': { direction: -1, magnitude: 2, reason: 'Propiedades costeras en riesgo' },
    },
    beneficiaryTickers: ['WM', 'RSG', 'PWR', 'CARR'],
    vulnerableTickers: ['AIG', 'TRV', 'ALL', 'PGR'],
  },
];

// Mapeo de sectores Yahoo Finance a nombres en español
const sectorNamesES = {
  'Technology': 'Tecnología',
  'Healthcare': 'Salud',
  'Financial Services': 'Servicios Financieros',
  'Consumer Cyclical': 'Consumo Discrecional',
  'Consumer Defensive': 'Consumo Básico',
  'Energy': 'Energía',
  'Industrials': 'Industrial',
  'Basic Materials': 'Materiales Básicos',
  'Communication Services': 'Comunicaciones',
  'Utilities': 'Servicios Públicos',
  'Real Estate': 'Inmobiliario',
};

// Exponer globalmente para que app.js pueda usarlos
window.geopoliticalRisks = geopoliticalRisks;
window.sectorNamesES = sectorNamesES;
