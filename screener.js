// ======================================================================
// EVALUADOR PRINCIPAL — Large caps
// ======================================================================

let screenerData = [];
let previousSnapshot = null;    // para detectar cambios entre refreshes
let lastUpdateTime = null;      // timestamp del último refresh exitoso
let screenerInterval = null;    // setInterval del auto-refresh
let updateCounterInterval = null; // setInterval que actualiza "hace Xm" en el UI
let screenerFilters = {
  sector: 'all', sortBy: 'score', sortDir: 'desc', minScore: 0, search: '',
};

const U = () => window.riskUtils; // shortcut

const AUTO_REFRESH_MS = 5 * 60 * 1000;  // 5 minutos

// ---------- CARGA INICIAL (y auto-refreshes) ----------
async function cargarScreener(force = false, silent = false) {
  const statusEl = document.getElementById('screener-status');
  const tbody = document.getElementById('screener-tbody');
  const heroEl = document.getElementById('hero-top-picks');
  if (!statusEl || !tbody) return;

  // Si es un refresh silencioso (auto), NO mostramos loader — los datos viejos siguen visibles mientras llegan los nuevos
  if (!silent) {
    statusEl.innerHTML = `<span class="pulse"></span> Consultando el mercado para ~${window.stocksUniverse.length} acciones...`;
    if (!screenerData.length) {
      tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;padding:40px;color:var(--text-muted);">⏳ Cargando datos en vivo...</td></tr>`;
      if (heroEl) heroEl.innerHTML = `<div class="hero-loading">⏳ Calculando las mejores oportunidades del día...</div>`;
    }
  }

  if (location.protocol === 'file:') {
    statusEl.textContent = 'Abre la app desplegada en Vercel para ver datos en vivo.';
    tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;padding:40px;color:var(--warning);">
      Estás abriendo el archivo local. Las APIs solo funcionan al desplegar en Vercel.</td></tr>`;
    if (heroEl) heroEl.innerHTML = '';
    return;
  }

  try {
    const symbols = window.stocksUniverse.map(s => s.t).join(',');
    const r = await fetch(`/api/screener?symbols=${symbols}${force ? '&t=' + Date.now() : ''}`);
    if (!r.ok) throw new Error(`API respondió ${r.status}`);
    const payload = await r.json();
    if (!payload.data) throw new Error('Respuesta vacía');

    // Guardamos el snapshot previo ANTES de sobreescribir los datos
    const prevTopSymbols = screenerData.length ?
      [...screenerData].filter(s => s.ok && s.scoreObj).sort((a,b) => b.scoreObj.total - a.scoreObj.total).slice(0,3).map(s => s.symbol) : [];
    previousSnapshot = screenerData.length ? Object.fromEntries(screenerData.filter(s => s.ok).map(s => [s.symbol, { score: s.scoreObj?.total, chg1D: s.chg1D }])) : null;

    screenerData = payload.data.map(d => {
      const meta = window.stocksUniverse.find(s => s.t === d.symbol) || {};
      if (!d.ok) return { ...meta, ...d, scoreObj: null };
      const scoreObj = U().calcularScore(d, meta.s);
      return { ...meta, ...d, scoreObj };
    });

    agregarRankingSectorial(screenerData);
    lastUpdateTime = payload.timestamp;

    const okCount = screenerData.filter(s => s.ok).length;
    const failCount = screenerData.length - okCount;
    updateStatusLine(okCount, failCount);

    renderHeroPicks();
    renderScreener();

    // Detectar cambios y emitir toasts (solo en refreshes silenciosos, no en la carga inicial)
    if (silent && previousSnapshot) {
      detectarCambios(previousSnapshot, prevTopSymbols);
    }
  } catch (err) {
    if (!silent) {
      statusEl.textContent = `✗ Error: ${err.message}`;
      if (!screenerData.length) {
        tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;padding:40px;color:var(--danger);">
          No se pudieron cargar los datos. Espera 30s y haz clic en Refrescar.</td></tr>`;
      }
    }
    // En silencio solo mostramos un indicador sutil
  }
}

// ---------- DETECCIÓN DE CAMBIOS ----------
function detectarCambios(prevSnapshot, prevTop3) {
  if (typeof window.showToast !== 'function') return;

  const alerts = [];

  // 1. Cambios de score >= 10 puntos
  for (const s of screenerData.filter(x => x.ok)) {
    const prev = prevSnapshot[s.symbol];
    if (!prev || prev.score == null) continue;
    const diff = s.scoreObj.total - prev.score;
    if (Math.abs(diff) >= 10) {
      alerts.push({
        type: diff > 0 ? 'opportunity' : 'risk',
        priority: Math.abs(diff),
        ticker: s.symbol,
        title: `${s.symbol}: puntaje ${diff > 0 ? 'subió' : 'cayó'} ${Math.abs(diff)} pts`,
        body: `Ahora: ${s.scoreObj.total}/100 (${s.n || s.name})`,
      });
    }
  }

  // 2. Caídas fuertes del día >= 5%
  for (const s of screenerData.filter(x => x.ok)) {
    const prev = prevSnapshot[s.symbol];
    if (!prev) continue;
    if (s.chg1D != null && s.chg1D <= -5) {
      // Solo alertar si no estaba así antes (evitar duplicados)
      if (!prev.chg1D || prev.chg1D > -5) {
        alerts.push({
          type: 'risk',
          priority: Math.abs(s.chg1D),
          ticker: s.symbol,
          title: `📉 ${s.symbol} cayó ${s.chg1D.toFixed(1)}% hoy`,
          body: `${s.n || s.name}. Revisa qué está pasando.`,
        });
      }
    }
  }

  // 3. Nueva acción en Top 3
  const newTop3 = [...screenerData].filter(s => s.ok && s.scoreObj).sort((a,b) => b.scoreObj.total - a.scoreObj.total).slice(0,3).map(s => s.symbol);
  for (const sym of newTop3) {
    if (!prevTop3.includes(sym)) {
      const s = screenerData.find(x => x.symbol === sym);
      alerts.push({
        type: 'new',
        priority: 100, // prioridad alta para que aparezca
        ticker: sym,
        title: `🎯 Nueva en el Top 3: ${sym}`,
        body: `Puntaje ${s.scoreObj.total}/100 (${s.n || s.name})`,
      });
    }
  }

  // Ordenar por prioridad y limitar a 3 toasts por refresh (evita spam)
  alerts.sort((a, b) => b.priority - a.priority);
  alerts.slice(0, 3).forEach(a => window.showToast(a));
}

// ---------- INDICADOR "HACE X" ----------
function updateStatusLine(okCount, failCount) {
  const statusEl = document.getElementById('screener-status');
  if (!statusEl || !lastUpdateTime) return;

  const elapsedMs = Date.now() - lastUpdateTime;
  const elapsed = formatElapsed(elapsedMs);
  const nextMs = Math.max(0, AUTO_REFRESH_MS - elapsedMs);
  const next = formatElapsed(nextMs);

  const okTxt = okCount != null ? `<strong>${okCount}</strong> acciones evaluadas` :
                (screenerData.filter(s => s.ok).length ? `<strong>${screenerData.filter(s => s.ok).length}</strong> acciones evaluadas` : '');
  const failTxt = failCount ? ` · ${failCount} fallaron` : '';
  statusEl.innerHTML = `
    <span class="pulse"></span>
    ✓ ${okTxt}${failTxt}
    · <span class="status-live">🟢 En vivo</span>
    · Actualizado hace <strong>${elapsed}</strong>
    · Próximo refresh en ${next}
  `;
}

function formatElapsed(ms) {
  if (ms < 0) ms = 0;
  const sec = Math.floor(ms / 1000);
  if (sec < 60) return `${sec}s`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ${sec % 60}s`;
  const hr = Math.floor(min / 60);
  return `${hr}h ${min % 60}m`;
}

function agregarRankingSectorial(data) {
  const bySector = {};
  data.filter(s => s.ok && s.s !== 'ETF').forEach(s => {
    (bySector[s.s] = bySector[s.s] || []).push(s);
  });
  for (const sec in bySector) {
    const sorted = [...bySector[sec]].sort((a, b) => b.scoreObj.total - a.scoreObj.total);
    sorted.forEach((s, i) => {
      s.sectorRank = i + 1;
      s.sectorSize = sorted.length;
    });
  }
}

// ---------- HERO: TOP 3 DEL DÍA ----------
function renderHeroPicks() {
  const el = document.getElementById('hero-top-picks');
  if (!el) return;
  const top3 = [...screenerData.filter(s => s.ok)]
    .sort((a, b) => b.scoreObj.total - a.scoreObj.total)
    .slice(0, 3);
  if (top3.length === 0) { el.innerHTML = ''; return; }

  el.innerHTML = `
    <div class="hero-label">🔥 Mejores oportunidades ahora mismo (basado en los datos de hoy)</div>
    <div class="hero-grid">
      ${top3.map((s, i) => {
        const b = U().recommendationBadge(s.scoreObj.total);
        return `
          <div class="hero-card" onclick="mostrarDetalleStock('${s.symbol}')">
            <div class="hero-rank">#${i + 1}</div>
            <div class="hero-emoji">${s.e || '📈'}</div>
            <div class="hero-ticker">${s.symbol}</div>
            <div class="hero-name">${s.n || s.name}</div>
            <div class="hero-score" style="color:${s.scoreObj.total >= 75 ? 'var(--success)' : 'var(--warning)'}">
              <strong>${s.scoreObj.total}</strong><span style="font-size:0.6em;">/100</span>
            </div>
            <div class="hero-badge">${b.emoji} ${b.text}</div>
            <div class="hero-stats">
              <span style="color:${U().pctColor(s.chg1M)}">1M: ${U().fmtPct(s.chg1M)}</span>
              <span style="color:${U().pctColor(s.chg1Y)}">1A: ${U().fmtPct(s.chg1Y)}</span>
            </div>
          </div>`;
      }).join('')}
    </div>
  `;
}

// ---------- RENDER TABLA PRINCIPAL ----------
function renderScreener() {
  const tbody = document.getElementById('screener-tbody');
  if (!tbody || !screenerData.length) return;

  let rows = screenerData.filter(s => s.ok);
  if (screenerFilters.sector !== 'all') rows = rows.filter(r => r.s === screenerFilters.sector);
  if (screenerFilters.minScore > 0) rows = rows.filter(r => (r.scoreObj?.total ?? 0) >= screenerFilters.minScore);
  if (screenerFilters.search) {
    const q = screenerFilters.search.toLowerCase();
    rows = rows.filter(r => r.symbol.toLowerCase().includes(q) || (r.n || '').toLowerCase().includes(q));
  }

  const sortBy = screenerFilters.sortBy;
  rows.sort((a, b) => {
    let va, vb;
    if (sortBy === 'score') { va = a.scoreObj?.total ?? 0; vb = b.scoreObj?.total ?? 0; }
    else { va = a[sortBy] ?? -Infinity; vb = b[sortBy] ?? -Infinity; }
    return screenerFilters.sortDir === 'desc' ? vb - va : va - vb;
  });

  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;padding:40px;color:var(--text-muted);">
      Ningún activo coincide con los filtros.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows.map(r => renderRow(r)).join('');
}

function renderRow(r) {
  const badge = U().recommendationBadge(r.scoreObj.total);
  const scoreColor = r.scoreObj.total >= 60 ? 'var(--success)' : r.scoreObj.total >= 45 ? 'var(--warning)' : 'var(--danger)';
  return `
    <tr class="screener-row" onclick="mostrarDetalleStock('${r.symbol}')">
      <td><span class="stock-emoji">${r.e || '📈'}</span> <strong>${r.symbol}</strong></td>
      <td class="muted-cell">${r.n || r.name}</td>
      <td class="sector-tag">${r.s || '—'}</td>
      <td>${U().fmtPrice(r.price, r.currency)}</td>
      <td style="color:${U().pctColor(r.chg1D)}">${U().fmtPct(r.chg1D)}</td>
      <td style="color:${U().pctColor(r.chg1M)}">${U().fmtPct(r.chg1M)}</td>
      <td style="color:${U().pctColor(r.chg1Y)}">${U().fmtPct(r.chg1Y)}</td>
      <td class="spark-cell">${U().sparkSVG(r.spark)}</td>
      <td>
        <div class="score-pill" style="background:${scoreColor}22;color:${scoreColor};border:1px solid ${scoreColor};">
          <strong>${r.scoreObj.total}</strong>/100
        </div>
        <div class="score-badge">${badge.emoji} ${badge.text}</div>
      </td>
    </tr>`;
}

// ---------- DETALLE DE UNA ACCIÓN (modal) ----------
window.mostrarDetalleStock = async function(symbol) {
  // Busca primero en large-caps, luego en small-caps
  let r = screenerData.find(x => x.symbol === symbol);
  if (!r && typeof window.smallcapsData === 'function') r = window.smallcapsData().find(x => x.symbol === symbol);
  if (!r || !r.ok) return;

  const b = r.scoreObj.breakdown;
  const badge = U().recommendationBadge(r.scoreObj.total);
  const scoreColor = r.scoreObj.total >= 60 ? 'var(--success)' : r.scoreObj.total >= 45 ? 'var(--warning)' : 'var(--danger)';

  const modal = document.getElementById('stock-detail-modal');
  const content = document.getElementById('stock-detail-content');

  // Contexto geopolítico específico
  const geoCtx = contextoGeopoliticoPorSector(r.s);
  const rankLabel = r.sectorRank ? ` · #${r.sectorRank} de ${r.sectorSize} en ${r.s}` : '';

  content.innerHTML = `
    <h2>${r.e || '📈'} ${r.symbol} · ${r.n || r.name}</h2>
    <p style="color:var(--text-muted);margin-bottom:20px;">${r.s}${rankLabel}</p>

    <div class="score-hero">
      <div style="font-size:3em;font-weight:bold;color:${scoreColor}">${r.scoreObj.total}<span style="font-size:0.4em;color:var(--text-muted);">/100</span></div>
      <div style="font-size:1.15em;margin-top:4px;">${badge.emoji} ${badge.text} para invertir ahora</div>
    </div>

    <h3>Datos clave</h3>
    <div class="grid-4">
      <div class="stat-mini"><div class="stat-label">Precio</div><div class="stat-value">${U().fmtPrice(r.price, r.currency)}</div></div>
      <div class="stat-mini"><div class="stat-label">Cambio hoy</div><div class="stat-value" style="color:${U().pctColor(r.chg1D)}">${U().fmtPct(r.chg1D)}</div></div>
      <div class="stat-mini"><div class="stat-label">52 sem</div><div class="stat-value" style="font-size:0.95em;">${U().fmtPrice(r.low52, r.currency)} - ${U().fmtPrice(r.high52, r.currency)}</div></div>
      <div class="stat-mini"><div class="stat-label">Vol anualizada</div><div class="stat-value">${r.volatility}%</div></div>
    </div>

    <h3 style="margin-top:20px;">Cambios por periodo</h3>
    <div class="grid-4">
      <div class="stat-mini"><div class="stat-label">1 semana</div><div class="stat-value" style="color:${U().pctColor(r.chg1W)}">${U().fmtPct(r.chg1W)}</div></div>
      <div class="stat-mini"><div class="stat-label">1 mes</div><div class="stat-value" style="color:${U().pctColor(r.chg1M)}">${U().fmtPct(r.chg1M)}</div></div>
      <div class="stat-mini"><div class="stat-label">3 meses</div><div class="stat-value" style="color:${U().pctColor(r.chg3M)}">${U().fmtPct(r.chg3M)}</div></div>
      <div class="stat-mini"><div class="stat-label">1 año</div><div class="stat-value" style="color:${U().pctColor(r.chg1Y)}">${U().fmtPct(r.chg1Y)}</div></div>
    </div>

    <h3 style="margin-top:20px;">Desglose del puntaje</h3>
    <div class="score-breakdown">
      ${scoreBar('Momentum 1 mes',       b.momentum1M, 20, U().fmtPct(r.chg1M))}
      ${scoreBar('Momentum 3 meses',     b.momentum3M, 15, U().fmtPct(r.chg3M))}
      ${scoreBar('Posición vs 52 sem',   b.range52w,   15, `${r.rangePosition?.toFixed(0)}% del rango`)}
      ${scoreBar('Tendencia (MA 200d)',  b.ma200,      15, U().fmtPct(r.aboveMA200))}
      ${scoreBar('Volatilidad',          b.volatility, 15, `${r.volatility}% anual`)}
      ${scoreBar('Salud geopolítica',    b.geopolitics,20, r.scoreObj.geoHealth >= 0 ? `+${r.scoreObj.geoHealth.toFixed(0)}` : r.scoreObj.geoHealth.toFixed(0))}
    </div>

    ${geoCtx ? `<h3 style="margin-top:20px;">🌍 Contexto global que afecta a ${r.symbol}</h3><div class="geo-context">${geoCtx}</div>` : ''}

    <h3 style="margin-top:20px;">📰 Noticias recientes</h3>
    <div id="stock-news-${r.symbol}" class="news-list">
      <div class="news-loading">Buscando noticias...</div>
    </div>

    <h3 style="margin-top:20px;">💡 Interpretación</h3>
    <div class="info-box">${interpretacion(r)}</div>
  `;
  modal.classList.remove('hidden');

  // Cargar noticias de forma asíncrona
  cargarNoticias(r.symbol);
};

async function cargarNoticias(symbol) {
  const container = document.getElementById(`stock-news-${symbol}`);
  if (!container) return;
  try {
    const r = await fetch(`/api/news?ticker=${encodeURIComponent(symbol)}`);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const data = await r.json();
    if (!data.news || data.news.length === 0) {
      container.innerHTML = `<p style="color:var(--text-muted);font-size:0.9em;">No hay noticias recientes disponibles.</p>`;
      return;
    }
    container.innerHTML = data.news.map(n => {
      const date = n.publishTime ? new Date(n.publishTime).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }) : '';
      return `
        <a class="news-item" href="${n.link}" target="_blank" rel="noopener">
          <div class="news-title">${n.title}</div>
          <div class="news-meta">${n.publisher}${date ? ' · ' + date : ''} ↗</div>
        </a>`;
    }).join('');
  } catch (err) {
    container.innerHTML = `<p style="color:var(--text-muted);font-size:0.9em;">No se pudieron cargar las noticias.</p>`;
  }
}

function contextoGeopoliticoPorSector(sector) {
  if (!window.geopoliticalRisks || sector === 'ETF') return '';
  const relevant = window.geopoliticalRisks.filter(r => r.sectorImpacts?.[sector]);
  if (!relevant.length) return '';
  return relevant.map(r => {
    const imp = r.sectorImpacts[sector];
    const icon = imp.direction > 0 ? '📈' : '📉';
    const cls = imp.direction > 0 ? 'geo-pos' : 'geo-neg';
    return `<div class="geo-ctx-item ${cls}">
      <div><strong>${r.icon} ${r.name}</strong> ${icon}</div>
      <div style="font-size:0.9em;color:var(--text-muted);margin-top:4px;">${imp.reason}</div>
    </div>`;
  }).join('');
}

function scoreBar(label, value, max, detail) {
  const pct = (value / max) * 100;
  const color = pct >= 60 ? 'var(--success)' : pct >= 35 ? 'var(--warning)' : 'var(--danger)';
  return `
    <div class="score-row">
      <div class="score-row-label">${label}</div>
      <div class="score-row-bar"><div class="score-row-fill" style="width:${pct}%;background:${color};"></div></div>
      <div class="score-row-value">${value.toFixed(1)}/${max}</div>
      <div class="score-row-detail">${detail}</div>
    </div>`;
}

function interpretacion(r) {
  const s = r.scoreObj.total;
  const parts = [];
  if (s >= 60)     parts.push(`<strong>${r.symbol}</strong> muestra condiciones favorables para invertir. `);
  else if (s >= 45) parts.push(`<strong>${r.symbol}</strong> está en zona neutral — no hay señales claras. `);
  else             parts.push(`<strong>${r.symbol}</strong> presenta señales desfavorables. Conviene esperar o investigar más. `);

  if (r.chg1M > 10) parts.push(`Subió fuerte (${U().fmtPct(r.chg1M)}) en el último mes — puede ser momentum o estar cerca de sobrecompra. `);
  else if (r.chg1M < -10) parts.push(`Cayó ${U().fmtPct(r.chg1M)} en el último mes — oportunidad o señal de problemas. `);

  if (r.volatility > 35) parts.push(`Volatilidad alta (${r.volatility}%) — cambios bruscos son normales. `);
  else if (r.volatility < 18) parts.push(`Volatilidad baja (${r.volatility}%) — movimientos estables. `);

  if (r.rangePosition > 85) parts.push(`Está cerca del máximo de 52 sem (${r.rangePosition.toFixed(0)}%) — poco espacio para subir sin corrección. `);
  else if (r.rangePosition < 20) parts.push(`Está cerca del mínimo de 52 sem (${r.rangePosition.toFixed(0)}%). `);

  if (r.volumeRatio && r.volumeRatio > 1.5) parts.push(`📣 <strong>Volumen inusualmente alto</strong> (${r.volumeRatio.toFixed(1)}x el promedio) — algo está moviendo a esta acción ahora mismo. `);

  if (r.sectorRank && r.sectorRank <= 3) parts.push(`Es <strong>#${r.sectorRank} en su sector (${r.s})</strong> según puntaje. `);

  parts.push(`<br><br><em>Este puntaje es una guía cuantitativa, no una recomendación financiera. Siempre investiga y considera tu perfil.</em>`);
  return parts.join('');
}

// ---------- FILTROS ----------
window.cerrarDetalle = function() {
  document.getElementById('stock-detail-modal').classList.add('hidden');
};

window.refrescarScreener = function() { cargarScreener(true); };

window.aplicarFiltros = function() {
  screenerFilters.sector   = document.getElementById('filter-sector').value;
  screenerFilters.sortBy   = document.getElementById('filter-sort').value;
  screenerFilters.sortDir  = document.getElementById('filter-dir').value;
  screenerFilters.minScore = parseInt(document.getElementById('filter-minscore').value || 0);
  screenerFilters.search   = document.getElementById('filter-search').value.trim();
  renderScreener();
};

window.limpiarFiltros = function() {
  document.getElementById('filter-sector').value = 'all';
  document.getElementById('filter-sort').value = 'score';
  document.getElementById('filter-dir').value = 'desc';
  document.getElementById('filter-minscore').value = 0;
  document.getElementById('minscore-val').textContent = '0';
  document.getElementById('filter-search').value = '';
  aplicarFiltros();
};

// ---------- INICIAR ----------
function initScreener() {
  if (!window.stocksUniverse) return;
  const sectorSel = document.getElementById('filter-sector');
  if (sectorSel && sectorSel.options.length <= 1) {
    const sectores = [...new Set(window.stocksUniverse.map(s => s.s))].sort();
    sectores.forEach(sec => {
      const opt = document.createElement('option');
      opt.value = sec; opt.textContent = sec;
      sectorSel.appendChild(opt);
    });
  }

  // Carga inicial (no silenciosa — muestra loader)
  cargarScreener(false, false);

  // Auto-refresh cada 5 minutos (silencioso — compara snapshots y emite alertas)
  if (screenerInterval) clearInterval(screenerInterval);
  screenerInterval = setInterval(() => cargarScreener(true, true), AUTO_REFRESH_MS);

  // Contador "actualizado hace X" — tick cada 15 segundos
  if (updateCounterInterval) clearInterval(updateCounterInterval);
  updateCounterInterval = setInterval(() => {
    if (lastUpdateTime) updateStatusLine();
  }, 15000);

  // Pausar polling cuando la pestaña no está visible (ahorra batería/cuota)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (screenerInterval) { clearInterval(screenerInterval); screenerInterval = null; }
    } else {
      if (!screenerInterval) {
        // Si pasó más del intervalo mientras estaba oculta, refrescar ya
        if (lastUpdateTime && Date.now() - lastUpdateTime > AUTO_REFRESH_MS) {
          cargarScreener(true, true);
        }
        screenerInterval = setInterval(() => cargarScreener(true, true), AUTO_REFRESH_MS);
      }
    }
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initScreener);
else initScreener();

window.cargarScreener = cargarScreener;
window.screenerDataFn = () => screenerData;
