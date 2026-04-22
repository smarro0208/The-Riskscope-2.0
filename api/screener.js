// Serverless batch screener: obtiene datos de múltiples tickers.
// Estrategia: chunks en paralelo de 8, con retry, y headers que imitan un navegador real.
// Endpoint: /api/screener?symbols=AAPL,MSFT,GOOGL,...

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  // Cache 3 minutos en CDN — reduce carga a Yahoo y evita rate limits
  res.setHeader('Cache-Control', 's-maxage=180, stale-while-revalidate=300');

  const { symbols } = req.query;
  if (!symbols) return res.status(400).json({ error: 'Falta parámetro symbols (CSV)' });

  const tickers = String(symbols).split(',').map(s => s.trim()).filter(Boolean).slice(0, 100);
  if (tickers.length === 0) return res.status(400).json({ error: 'No se enviaron tickers válidos' });

  // Headers que imitan un navegador de verdad. Yahoo es más amable con éstos.
  const headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
    'Accept': 'application/json, text/plain, */*',
    'Accept-Language': 'en-US,en;q=0.9',
    'Referer': 'https://finance.yahoo.com/',
    'Origin': 'https://finance.yahoo.com',
  };

  async function fetchOneAttempt(ticker) {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}?interval=1d&range=1y&includePrePost=false`;
    const r = await fetch(url, { headers });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const data = await r.json();
    const result = data.chart?.result?.[0];
    if (!result) {
      const msg = data.chart?.error?.description || 'Sin datos';
      throw new Error(msg);
    }

    const meta = result.meta;
    const timestamps = result.timestamp || [];
    const closes = (result.indicators?.quote?.[0]?.close || [])
      .map((c, i) => ({ t: timestamps[i], c }))
      .filter(x => x.c !== null && x.c !== undefined);

    if (closes.length < 30) throw new Error('Historial muy corto');

    const last = closes[closes.length - 1].c;
    const pctChange = (fromIdx) => {
      if (fromIdx < 0 || fromIdx >= closes.length) return null;
      return ((last - closes[fromIdx].c) / closes[fromIdx].c) * 100;
    };
    const n = closes.length;
    const chg1D = n >= 2 ? pctChange(n - 2) : null;
    const chg1W = n >= 6 ? pctChange(n - 6) : null;
    const chg1M = n >= 22 ? pctChange(n - 22) : null;
    const chg3M = n >= 64 ? pctChange(n - 64) : null;
    const chg1Y = pctChange(0);

    const dailyReturns = [];
    for (let i = 1; i < closes.length; i++) {
      dailyReturns.push((closes[i].c - closes[i - 1].c) / closes[i - 1].c);
    }
    const mean = dailyReturns.reduce((a, b) => a + b, 0) / dailyReturns.length;
    const variance = dailyReturns.reduce((a, b) => a + (b - mean) ** 2, 0) / dailyReturns.length;
    const volatility = Math.sqrt(variance) * Math.sqrt(252) * 100;

    const high52 = meta.fiftyTwoWeekHigh ?? Math.max(...closes.map(x => x.c));
    const low52  = meta.fiftyTwoWeekLow  ?? Math.min(...closes.map(x => x.c));
    const rangePosition = high52 !== low52 ? ((last - low52) / (high52 - low52)) * 100 : 50;

    const window200 = closes.slice(-Math.min(200, closes.length)).map(x => x.c);
    const ma200 = window200.reduce((a, b) => a + b, 0) / window200.length;
    const aboveMA200 = ((last - ma200) / ma200) * 100;

    const spark = closes.slice(-60).map(x => Number(x.c.toFixed(2)));

    // Volumen reciente promedio (para detectar interés inusual)
    const volumes = result.indicators?.quote?.[0]?.volume || [];
    const recentVol = volumes.slice(-5).filter(v => v).reduce((a, b) => a + b, 0) / 5;
    const avgVol = volumes.filter(v => v).reduce((a, b) => a + b, 0) / (volumes.filter(v => v).length || 1);
    const volumeRatio = avgVol ? recentVol / avgVol : 1;

    return {
      symbol: meta.symbol,
      name: meta.longName || meta.shortName || meta.symbol,
      price: last,
      currency: meta.currency || 'USD',
      chg1D, chg1W, chg1M, chg3M, chg1Y,
      volatility: Number(volatility.toFixed(2)),
      high52: Number(high52.toFixed(2)),
      low52:  Number(low52.toFixed(2)),
      rangePosition: Number(rangePosition.toFixed(1)),
      ma200: Number(ma200.toFixed(2)),
      aboveMA200: Number(aboveMA200.toFixed(2)),
      volumeRatio: Number(volumeRatio.toFixed(2)),
      spark,
      ok: true,
    };
  }

  // Retry hasta 2 veces con delay exponencial
  async function fetchOne(ticker) {
    let lastErr;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        return await fetchOneAttempt(ticker);
      } catch (err) {
        lastErr = err;
        if (attempt < 2) await new Promise(r => setTimeout(r, 200 * (attempt + 1)));
      }
    }
    return { symbol: ticker, ok: false, error: lastErr?.message || 'failed' };
  }

  // Chunked parallel — 8 tickers a la vez. Evita rate limits de Yahoo.
  async function fetchChunked(tickers, chunkSize = 8) {
    const results = [];
    for (let i = 0; i < tickers.length; i += chunkSize) {
      const chunk = tickers.slice(i, i + chunkSize);
      const chunkResults = await Promise.all(chunk.map(fetchOne));
      results.push(...chunkResults);
    }
    return results;
  }

  try {
    const results = await fetchChunked(tickers);
    return res.status(200).json({
      count: results.length,
      okCount: results.filter(r => r.ok).length,
      timestamp: Date.now(),
      data: results,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Error en screener' });
  }
}
