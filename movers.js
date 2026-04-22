// ======================================================================
// MOVIMIENTOS DEL DÍA — gainers/losers reales del mercado
// Auto-refresh cada 3 minutos.
// ======================================================================

let moversData = null;
let moversInterval = null;

async function cargarMovers(silent = false) {
  const container = document.getElementById('market-movers');
  if (!container) return;

  if (!silent && !moversData) {
    container.innerHTML = `<div class="hero-loading">🔍 Escaneando movimientos del mercado...</div>`;
  }

  if (location.protocol === 'file:') {
    container.innerHTML = '';
    return;
  }

  try {
    const r = await fetch('/api/trending');
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const data = await r.json();
    moversData = data;
    renderMovers(data);
  } catch (err) {
    if (!silent) {
      container.innerHTML = `<div class="hero-loading" style="color:var(--text-muted);">
        No pude cargar los movimientos del mercado — el próximo intento es en 3 min.
      </div>`;
    }
  }
}

function renderMovers(data) {
  const container = document.getElementById('market-movers');
  if (!container) return;

  const U = window.riskUtils;
  const ts = new Date(data.timestamp).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });

  const makeChip = (q, isLoser = false) => {
    const color = q.changePercent >= 0 ? 'var(--success)' : 'var(--danger)';
    const arrow = q.changePercent >= 0 ? '▲' : '▼';
    return `
      <div class="mover-chip" onclick="verAccionExterna('${q.symbol}')" title="${q.name || q.symbol}">
        <div class="mover-ticker">${q.symbol}</div>
        <div class="mover-name">${(q.name || q.symbol).slice(0, 26)}</div>
        <div class="mover-change" style="color:${color};">
          ${arrow} ${Math.abs(q.changePercent || 0).toFixed(2)}%
        </div>
        <div class="mover-price">${U.fmtPrice(q.price, q.currency)}</div>
      </div>`;
  };

  const gainers = (data.gainers || []).slice(0, 8);
  const losers  = (data.losers  || []).slice(0, 8);

  container.innerHTML = `
    <div class="movers-header">
      <div class="movers-title">📡 Radar del mercado</div>
      <div class="movers-ts">Actualizado ${ts} · Auto cada 3 min</div>
    </div>
    <div class="movers-grid">
      <div class="movers-section">
        <div class="movers-section-title up">📈 Mayores subidas hoy</div>
        <div class="mover-list">${gainers.map(q => makeChip(q, false)).join('') || '<em>Sin datos</em>'}</div>
      </div>
      <div class="movers-section">
        <div class="movers-section-title down">📉 Mayores caídas hoy</div>
        <div class="mover-list">${losers.map(q => makeChip(q, true)).join('') || '<em>Sin datos</em>'}</div>
      </div>
    </div>
  `;
}

// Para tickers que no están en el universo curado, mostramos un mini-modal
// con los datos on-the-fly (sin score completo, solo precio + noticias)
window.verAccionExterna = async function(symbol) {
  const inLarge = window.stocksUniverse?.find(s => s.t === symbol);
  const inSmall = window.smallcapsUniverse?.find(s => s.t === symbol);
  if (inLarge || inSmall) {
    // Si está en nuestro universo, usar el modal completo
    return window.mostrarDetalleStock(symbol);
  }

  // Si no, hacer fetch on-the-fly
  const modal = document.getElementById('stock-detail-modal');
  const content = document.getElementById('stock-detail-content');
  content.innerHTML = `<h2>${symbol}</h2><p>⏳ Cargando datos...</p>`;
  modal.classList.remove('hidden');

  try {
    const [screenerR, newsR] = await Promise.all([
      fetch(`/api/screener?symbols=${symbol}`),
      fetch(`/api/news?ticker=${encodeURIComponent(symbol)}`),
    ]);
    const s = (await screenerR.json()).data?.[0];
    const news = (await newsR.json()).news || [];
    if (!s || !s.ok) {
      content.innerHTML = `<h2>${symbol}</h2><p style="color:var(--danger);">No se pudieron cargar los datos de ${symbol}.</p>`;
      return;
    }
    const U = window.riskUtils;
    const scoreObj = U.calcularScore(s, 'Unknown');
    const badge = U.recommendationBadge(scoreObj.total);
    const scoreColor = scoreObj.total >= 60 ? 'var(--success)' : scoreObj.total >= 45 ? 'var(--warning)' : 'var(--danger)';
    content.innerHTML = `
      <h2>🔍 ${s.symbol} · ${s.name}</h2>
      <p style="color:var(--text-muted);">Acción del radar del mercado (no está en nuestra lista curada)</p>

      <div class="score-hero">
        <div style="font-size:3em;font-weight:bold;color:${scoreColor}">${scoreObj.total}<span style="font-size:0.4em;color:var(--text-muted);">/100</span></div>
        <div style="font-size:1.15em;margin-top:4px;">${badge.emoji} ${badge.text}</div>
      </div>

      <h3>Datos</h3>
      <div class="grid-4">
        <div class="stat-mini"><div class="stat-label">Precio</div><div class="stat-value">${U.fmtPrice(s.price, s.currency)}</div></div>
        <div class="stat-mini"><div class="stat-label">Cambio hoy</div><div class="stat-value" style="color:${U.pctColor(s.chg1D)}">${U.fmtPct(s.chg1D)}</div></div>
        <div class="stat-mini"><div class="stat-label">1 mes</div><div class="stat-value" style="color:${U.pctColor(s.chg1M)}">${U.fmtPct(s.chg1M)}</div></div>
        <div class="stat-mini"><div class="stat-label">Vol</div><div class="stat-value">${s.volatility}%</div></div>
      </div>

      <h3 style="margin-top:20px;">📰 Noticias recientes</h3>
      <div class="news-list">
        ${news.length === 0 ? '<p style="color:var(--text-muted);font-size:0.9em;">Sin noticias recientes.</p>' :
          news.map(n => {
            const date = n.publishTime ? new Date(n.publishTime).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }) : '';
            return `<a class="news-item" href="${n.link}" target="_blank" rel="noopener">
              <div class="news-title">${n.title}</div>
              <div class="news-meta">${n.publisher}${date ? ' · ' + date : ''} ↗</div>
            </a>`;
          }).join('')
        }
      </div>
    `;
  } catch (err) {
    content.innerHTML = `<h2>${symbol}</h2><p style="color:var(--danger);">Error: ${err.message}</p>`;
  }
};

// Auto-refresh cada 3 minutos
function iniciarAutorefreshMovers() {
  cargarMovers();
  if (moversInterval) clearInterval(moversInterval);
  moversInterval = setInterval(() => cargarMovers(true), 3 * 60 * 1000);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciarAutorefreshMovers);
else iniciarAutorefreshMovers();

window.cargarMovers = cargarMovers;
