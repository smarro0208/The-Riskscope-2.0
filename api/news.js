// Serverless: trae las últimas noticias de un ticker desde Yahoo Finance.
// Endpoint: /api/news?ticker=AAPL

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');

  const { ticker } = req.query;
  if (!ticker) return res.status(400).json({ error: 'Falta parámetro ticker' });

  const headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
    'Accept': 'application/json, text/plain, */*',
    'Accept-Language': 'en-US,en;q=0.9',
    'Referer': 'https://finance.yahoo.com/',
    'Origin': 'https://finance.yahoo.com',
  };

  try {
    const url = `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(ticker)}&newsCount=6&quotesCount=0&enableNavLinks=false&enableEnhancedTrivialQuery=true`;
    const r = await fetch(url, { headers });
    if (!r.ok) throw new Error(`Yahoo respondió ${r.status}`);
    const data = await r.json();

    const news = (data.news || [])
      .filter(n => n.title && n.link)
      .slice(0, 6)
      .map(n => ({
        title: n.title,
        publisher: n.publisher || 'Yahoo Finance',
        link: n.link,
        publishTime: n.providerPublishTime ? n.providerPublishTime * 1000 : null,
        thumbnail: n.thumbnail?.resolutions?.[0]?.url || null,
      }));

    return res.status(200).json({ ticker, count: news.length, news });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Error al obtener noticias', news: [] });
  }
}
