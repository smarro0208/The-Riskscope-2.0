// ==================== TABS ====================
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(tab.dataset.tab).classList.add('active');

    // Lazy load small-caps solo cuando el usuario abre ese tab
    if (tab.dataset.tab === 'smallcaps' && typeof window.cargarSmallcaps === 'function' && !window._smallcapsLoaded) {
      window._smallcapsLoaded = true;
      window.cargarSmallcaps();
    }
    // Render geopolítica cuando se abre
    if (tab.dataset.tab === 'geopolitica' && typeof window.renderGeopolitica === 'function') {
      window.renderGeopolitica();
    }
  });
});

// ==================== MARKET STATUS ====================
async function checkMarketStatus() {
  const el = document.getElementById('market-status');
  const pulse = document.querySelector('.pulse');
  if (!el) return;

  if (location.protocol === 'file:') {
    el.textContent = 'Abre la app desplegada en Vercel para datos en vivo';
    if (pulse) pulse.style.background = 'var(--warning)';
    return;
  }

  // Intento 1: endpoint ligero (/api/stock?type=quote)
  // Intento 2 (fallback): /api/screener?symbols=SPY — el screener tiene headers robustos
  async function tryQuote() {
    try {
      const r = await fetch('/api/stock?ticker=SPY&type=quote');
      if (r.ok) return await r.json();
    } catch {}
    try {
      const r = await fetch('/api/screener?symbols=SPY');
      if (r.ok) {
        const j = await r.json();
        const s = j.data?.[0];
        if (s?.ok) return { price: s.price, changePercent: s.chg1D };
      }
    } catch {}
    return null;
  }

  const data = await tryQuote();
  if (data && data.price != null) {
    const arrow = data.changePercent >= 0 ? '▲' : '▼';
    const color = data.changePercent >= 0 ? 'var(--success)' : 'var(--danger)';
    el.innerHTML = `Mercado en vivo · S&P 500 $${data.price?.toFixed(2)} <span style="color:${color};">${arrow} ${data.changePercent?.toFixed(2)}%</span>`;
  } else {
    el.textContent = 'Datos del S&P no disponibles ahora mismo';
    if (pulse) pulse.style.background = 'var(--warning)';
  }
}
window.addEventListener('load', checkMarketStatus);

// ==================== SISTEMA DE TOASTS ====================
// Notificaciones flotantes para alertar al usuario de oportunidades/riesgos
let _toastId = 0;
window.showToast = function(opts) {
  const { title, body, type = 'info', ticker, durationMs = 9000 } = opts;
  const container = document.getElementById('toast-container');
  if (!container) return;
  const id = `toast-${++_toastId}`;
  const icon = type === 'opportunity' ? '🎯' : type === 'risk' ? '⚠️' : type === 'new' ? '🆕' : 'ℹ️';
  const cls = type === 'opportunity' ? 'toast-ok' : type === 'risk' ? 'toast-danger' : type === 'new' ? 'toast-info' : 'toast-info';

  const div = document.createElement('div');
  div.id = id;
  div.className = `toast ${cls}`;
  div.innerHTML = `
    <div class="toast-icon">${icon}</div>
    <div class="toast-body">
      <div class="toast-title">${title}</div>
      ${body ? `<div class="toast-text">${body}</div>` : ''}
    </div>
    <button class="toast-close" aria-label="Cerrar">✕</button>
  `;
  if (ticker) {
    div.style.cursor = 'pointer';
    div.addEventListener('click', (e) => {
      if (e.target.classList.contains('toast-close')) return;
      if (typeof window.mostrarDetalleStock === 'function') window.mostrarDetalleStock(ticker);
    });
  }
  div.querySelector('.toast-close').addEventListener('click', (e) => {
    e.stopPropagation();
    div.classList.add('toast-dismiss');
    setTimeout(() => div.remove(), 300);
  });
  container.appendChild(div);

  // Auto-dismiss
  setTimeout(() => {
    if (document.getElementById(id)) {
      div.classList.add('toast-dismiss');
      setTimeout(() => div.remove(), 300);
    }
  }, durationMs);
};

// ==================== UTILS COMPARTIDAS ====================
window.riskUtils = {
  fmtPct(n, dec = 2) {
    if (n === null || n === undefined || isNaN(n)) return '—';
    const sign = n > 0 ? '+' : '';
    return `${sign}${n.toFixed(dec)}%`;
  },
  fmtPrice(n, cur = 'USD') {
    if (n === null || n === undefined || isNaN(n)) return '—';
    const symbol = cur === 'USD' ? '$' : cur === 'EUR' ? '€' : cur === 'MXN' ? 'MX$' : '';
    return `${symbol}${n.toFixed(2)}`;
  },
  pctColor(n) {
    if (n === null || n === undefined || isNaN(n)) return 'var(--text-muted)';
    return n >= 0 ? 'var(--success)' : 'var(--danger)';
  },
  clamp(n, min, max) { return Math.max(min, Math.min(max, n)); },
  sparkSVG(points, w = 80, h = 24) {
    if (!points || points.length < 2) return '';
    const min = Math.min(...points), max = Math.max(...points);
    const range = max - min || 1;
    const step = w / (points.length - 1);
    const coords = points.map((p, i) => `${(i * step).toFixed(1)},${(h - ((p - min) / range) * h).toFixed(1)}`);
    const color = points[points.length - 1] >= points[0] ? '#10b981' : '#ef4444';
    return `<svg width="${w}" height="${h}" style="display:block;"><polyline points="${coords.join(' ')}" fill="none" stroke="${color}" stroke-width="1.5"/></svg>`;
  },
  recommendationBadge(score) {
    if (score >= 75) return { text: 'Muy favorable', emoji: '🟢' };
    if (score >= 60) return { text: 'Favorable',     emoji: '🟢' };
    if (score >= 45) return { text: 'Neutral',       emoji: '🟡' };
    if (score >= 30) return { text: 'Cuidado',       emoji: '🟠' };
    return             { text: 'Desfavorable',       emoji: '🔴' };
  },
  sectorGeoHealth(sector) {
    if (!window.geopoliticalRisks || sector === 'ETF') return 0;
    let total = 0, count = 0;
    for (const risk of window.geopoliticalRisks) {
      const impact = risk.sectorImpacts?.[sector];
      if (!impact) continue;
      const sevMult = risk.severity === 'alta' ? 3 : risk.severity === 'media' ? 2 : 1;
      total += impact.direction * impact.magnitude * sevMult;
      count++;
    }
    if (count === 0) return 0;
    return Math.max(-100, Math.min(100, (total / (count * 9)) * 100));
  },
  calcularScore(stock, sector) {
    const c = this.clamp;
    const pts = {};
    pts.momentum1M  = c(10 + ((stock.chg1M ?? 0) * 1.0), 0, 20);
    pts.momentum3M  = c(7.5 + ((stock.chg3M ?? 0) * 0.375), 0, 15);
    const rp = stock.rangePosition ?? 50;
    pts.range52w = rp >= 35 && rp <= 70 ? 15 : rp < 35 ? c((rp / 35) * 12, 0, 15) : c(15 - ((rp - 70) / 30) * 12, 3, 15);
    const ama = stock.aboveMA200 ?? 0;
    pts.ma200 = ama >= 0 ? c(10 + ama * 0.25, 10, 15) : c(10 + ama * 0.5, 0, 10);
    pts.volatility = c(15 - (((stock.volatility ?? 25) - 15) / 25) * 15, 0, 15);
    const geo = this.sectorGeoHealth(sector);
    pts.geopolitics = c(10 + (geo / 100) * 10, 0, 20);
    const total = Object.values(pts).reduce((a, b) => a + b, 0);
    return { total: Math.round(c(total, 1, 100)), breakdown: pts, geoHealth: geo };
  },
};
