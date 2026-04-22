// Universo de acciones evaluadas en el screener.
// Curado manualmente con las acciones más populares y líquidas del mercado global.
// Cada sector coincide con las categorías usadas en data/geopolitical.js.
//
// Para agregar una acción: añade un objeto con { t: ticker, n: nombre, s: sector, e: emoji }

const stocksUniverse = [
  // === TECNOLOGÍA ===
  { t: 'AAPL',  n: 'Apple',              s: 'Technology',        e: '🍎' },
  { t: 'MSFT',  n: 'Microsoft',          s: 'Technology',        e: '🪟' },
  { t: 'GOOGL', n: 'Alphabet (Google)',  s: 'Communication Services', e: '🔍' },
  { t: 'AMZN',  n: 'Amazon',             s: 'Consumer Cyclical', e: '📦' },
  { t: 'META',  n: 'Meta (Facebook)',    s: 'Communication Services', e: '👥' },
  { t: 'NVDA',  n: 'NVIDIA',             s: 'Technology',        e: '🎮' },
  { t: 'TSLA',  n: 'Tesla',              s: 'Consumer Cyclical', e: '⚡' },
  { t: 'ORCL',  n: 'Oracle',             s: 'Technology',        e: '🗄️' },
  { t: 'AMD',   n: 'AMD',                s: 'Technology',        e: '🔲' },
  { t: 'INTC',  n: 'Intel',              s: 'Technology',        e: '💻' },
  { t: 'CRM',   n: 'Salesforce',         s: 'Technology',        e: '☁️' },
  { t: 'ADBE',  n: 'Adobe',              s: 'Technology',        e: '🎨' },
  { t: 'NFLX',  n: 'Netflix',            s: 'Communication Services', e: '🎬' },
  { t: 'PLTR',  n: 'Palantir',           s: 'Technology',        e: '🔮' },
  { t: 'SHOP',  n: 'Shopify',            s: 'Technology',        e: '🛍️' },

  // === FINANZAS ===
  { t: 'JPM',   n: 'JPMorgan Chase',     s: 'Financial Services', e: '🏦' },
  { t: 'BAC',   n: 'Bank of America',    s: 'Financial Services', e: '🏛️' },
  { t: 'WFC',   n: 'Wells Fargo',        s: 'Financial Services', e: '🐎' },
  { t: 'GS',    n: 'Goldman Sachs',      s: 'Financial Services', e: '💼' },
  { t: 'MS',    n: 'Morgan Stanley',     s: 'Financial Services', e: '📊' },
  { t: 'V',     n: 'Visa',               s: 'Financial Services', e: '💳' },
  { t: 'MA',    n: 'Mastercard',         s: 'Financial Services', e: '💰' },
  { t: 'BRK-B', n: 'Berkshire Hathaway', s: 'Financial Services', e: '🎩' },
  { t: 'PYPL',  n: 'PayPal',             s: 'Financial Services', e: '💸' },

  // === SALUD ===
  { t: 'JNJ',   n: 'Johnson & Johnson',  s: 'Healthcare',        e: '💊' },
  { t: 'UNH',   n: 'UnitedHealth',       s: 'Healthcare',        e: '🏥' },
  { t: 'PFE',   n: 'Pfizer',             s: 'Healthcare',        e: '💉' },
  { t: 'LLY',   n: 'Eli Lilly',          s: 'Healthcare',        e: '🧪' },
  { t: 'ABBV',  n: 'AbbVie',             s: 'Healthcare',        e: '🔬' },
  { t: 'MRK',   n: 'Merck',              s: 'Healthcare',        e: '⚕️' },

  // === CONSUMO ===
  { t: 'WMT',   n: 'Walmart',            s: 'Consumer Defensive', e: '🛒' },
  { t: 'COST',  n: 'Costco',             s: 'Consumer Defensive', e: '🏪' },
  { t: 'HD',    n: 'Home Depot',         s: 'Consumer Cyclical', e: '🔨' },
  { t: 'MCD',   n: 'McDonald\'s',        s: 'Consumer Cyclical', e: '🍔' },
  { t: 'KO',    n: 'Coca-Cola',          s: 'Consumer Defensive', e: '🥤' },
  { t: 'PEP',   n: 'PepsiCo',            s: 'Consumer Defensive', e: '🥫' },
  { t: 'PG',    n: 'Procter & Gamble',   s: 'Consumer Defensive', e: '🧴' },
  { t: 'NKE',   n: 'Nike',               s: 'Consumer Cyclical', e: '👟' },
  { t: 'DIS',   n: 'Disney',             s: 'Communication Services', e: '🏰' },
  { t: 'SBUX',  n: 'Starbucks',          s: 'Consumer Cyclical', e: '☕' },
  { t: 'ABNB',  n: 'Airbnb',             s: 'Consumer Cyclical', e: '🏠' },
  { t: 'UBER',  n: 'Uber',               s: 'Consumer Cyclical', e: '🚗' },

  // === ENERGÍA ===
  { t: 'XOM',   n: 'ExxonMobil',         s: 'Energy',            e: '⛽' },
  { t: 'CVX',   n: 'Chevron',            s: 'Energy',            e: '🛢️' },
  { t: 'COP',   n: 'ConocoPhillips',     s: 'Energy',            e: '🔥' },
  { t: 'OXY',   n: 'Occidental',         s: 'Energy',            e: '⚒️' },

  // === INDUSTRIAL ===
  { t: 'CAT',   n: 'Caterpillar',        s: 'Industrials',       e: '🚜' },
  { t: 'BA',    n: 'Boeing',             s: 'Industrials',       e: '✈️' },
  { t: 'GE',    n: 'GE Aerospace',       s: 'Industrials',       e: '🛫' },
  { t: 'HON',   n: 'Honeywell',          s: 'Industrials',       e: '⚙️' },
  { t: 'UPS',   n: 'UPS',                s: 'Industrials',       e: '📮' },
  { t: 'LMT',   n: 'Lockheed Martin',    s: 'Industrials',       e: '🚀' },
  { t: 'RTX',   n: 'RTX Corp',           s: 'Industrials',       e: '🛡️' },

  // === MATERIALES ===
  { t: 'LIN',   n: 'Linde',              s: 'Basic Materials',   e: '⚗️' },
  { t: 'NEM',   n: 'Newmont (oro)',      s: 'Basic Materials',   e: '🥇' },

  // === UTILITIES ===
  { t: 'NEE',   n: 'NextEra Energy',     s: 'Utilities',         e: '🔌' },
  { t: 'DUK',   n: 'Duke Energy',        s: 'Utilities',         e: '💡' },

  // === ETFs (índices diversificados) ===
  { t: 'SPY',   n: 'S&P 500 ETF',        s: 'ETF',               e: '📈' },
  { t: 'QQQ',   n: 'Nasdaq 100 ETF',     s: 'ETF',               e: '📊' },
  { t: 'VTI',   n: 'Total US Market',    s: 'ETF',               e: '🇺🇸' },
  { t: 'DIA',   n: 'Dow Jones ETF',      s: 'ETF',               e: '🏛️' },
  { t: 'IWM',   n: 'Russell 2000 (small-cap)', s: 'ETF',         e: '📉' },
  { t: 'GLD',   n: 'Oro (ETF)',          s: 'ETF',               e: '🥇' },
  { t: 'TLT',   n: 'Bonos 20+ años',     s: 'ETF',               e: '📜' },
];

window.stocksUniverse = stocksUniverse;
