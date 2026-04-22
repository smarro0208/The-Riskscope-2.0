// Universo de small-caps y mid-caps — acciones populares "en ascenso" o con mucho movimiento.
// Mezcla de nombres de crecimiento ($1B-$20B market cap), especulativos y disruptivos.
// Estas acciones pueden subir (o caer) mucho más rápido que las big-caps.

const smallcapsUniverse = [
  // === FINTECH / PAGOS ===
  { t: 'SOFI',  n: 'SoFi Technologies',    s: 'Financial Services', e: '💳' },
  { t: 'HOOD',  n: 'Robinhood',            s: 'Financial Services', e: '📱' },
  { t: 'AFRM',  n: 'Affirm Holdings',      s: 'Financial Services', e: '💰' },
  { t: 'UPST',  n: 'Upstart',              s: 'Financial Services', e: '🤖' },
  { t: 'LMND',  n: 'Lemonade',             s: 'Financial Services', e: '🍋' },

  // === SOFTWARE / CLOUD ===
  { t: 'NET',   n: 'Cloudflare',           s: 'Technology',         e: '☁️' },
  { t: 'DDOG',  n: 'Datadog',              s: 'Technology',         e: '🐕' },
  { t: 'MDB',   n: 'MongoDB',              s: 'Technology',         e: '🍃' },
  { t: 'CRWD',  n: 'CrowdStrike',          s: 'Technology',         e: '🛡️' },
  { t: 'ZS',    n: 'Zscaler',              s: 'Technology',         e: '🔐' },
  { t: 'OKTA',  n: 'Okta',                 s: 'Technology',         e: '🔑' },
  { t: 'TWLO',  n: 'Twilio',               s: 'Technology',         e: '📞' },
  { t: 'SNOW',  n: 'Snowflake',            s: 'Technology',         e: '❄️' },
  { t: 'PATH',  n: 'UiPath',               s: 'Technology',         e: '🤖' },

  // === GROWTH / CONSUMER ===
  { t: 'RBLX',  n: 'Roblox',               s: 'Communication Services', e: '🎮' },
  { t: 'PINS',  n: 'Pinterest',            s: 'Communication Services', e: '📌' },
  { t: 'SNAP',  n: 'Snap',                 s: 'Communication Services', e: '👻' },
  { t: 'SPOT',  n: 'Spotify',              s: 'Communication Services', e: '🎵' },
  { t: 'ETSY',  n: 'Etsy',                 s: 'Consumer Cyclical',  e: '🎨' },
  { t: 'CHWY',  n: 'Chewy',                s: 'Consumer Cyclical',  e: '🐾' },
  { t: 'DKNG',  n: 'DraftKings',           s: 'Consumer Cyclical',  e: '🎰' },

  // === EV / MOVILIDAD ===
  { t: 'RIVN',  n: 'Rivian',               s: 'Consumer Cyclical',  e: '🚙' },
  { t: 'LCID',  n: 'Lucid Motors',         s: 'Consumer Cyclical',  e: '🏎️' },
  { t: 'NIO',   n: 'NIO (China EV)',       s: 'Consumer Cyclical',  e: '🔋' },

  // === ESPACIO / DEFENSA EMERGENTE ===
  { t: 'RKLB',  n: 'Rocket Lab',           s: 'Industrials',        e: '🚀' },
  { t: 'ASTS',  n: 'AST SpaceMobile',      s: 'Communication Services', e: '🛰️' },
  { t: 'IONQ',  n: 'IonQ (cuántica)',      s: 'Technology',         e: '⚛️' },

  // === CRIPTO / BLOCKCHAIN ===
  { t: 'COIN',  n: 'Coinbase',             s: 'Financial Services', e: '₿' },
  { t: 'MARA',  n: 'Marathon Digital',     s: 'Technology',         e: '⛏️' },
  { t: 'RIOT',  n: 'Riot Platforms',       s: 'Technology',         e: '💎' },

  // === BIOTECH EN CRECIMIENTO ===
  { t: 'CRSP',  n: 'CRISPR Therapeutics',  s: 'Healthcare',         e: '🧬' },
  { t: 'MRNA',  n: 'Moderna',              s: 'Healthcare',         e: '💉' },
  { t: 'BNTX',  n: 'BioNTech',             s: 'Healthcare',         e: '🔬' },

  // === REAL ESTATE / OTROS ===
  { t: 'OPEN',  n: 'Opendoor',             s: 'Real Estate',        e: '🏠' },
  { t: 'Z',     n: 'Zillow',               s: 'Real Estate',        e: '🏡' },
];

window.smallcapsUniverse = smallcapsUniverse;
