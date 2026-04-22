// Renderiza las tarjetas de conflictos geopolíticos activos
window.renderGeopolitica = function() {
  const grid = document.getElementById('geo-cards-grid');
  if (!grid || grid.dataset.rendered === '1') return;
  if (!window.geopoliticalRisks) return;

  const sevLabel = { alta: 'Alta', media: 'Media', baja: 'Baja' };
  const sevCls   = { alta: 'sev-high', media: 'sev-med', baja: 'sev-low' };

  grid.innerHTML = window.geopoliticalRisks.map(r => {
    const impacts = Object.entries(r.sectorImpacts || {})
      .map(([sec, imp]) => {
        const arrow = imp.direction > 0 ? '📈' : '📉';
        const cls = imp.direction > 0 ? 'geo-pos' : 'geo-neg';
        return `<div class="geo-sector-row ${cls}">
          <span>${arrow} ${sec}</span>
          <span style="font-size:0.85em;color:var(--text-muted);">${imp.reason}</span>
        </div>`;
      }).join('');

    const beneficiarios = (r.beneficiaryTickers || []).slice(0, 6).map(t =>
      `<span class="geo-tag geo-pos" onclick="mostrarDetalleStock('${t}')">${t}</span>`
    ).join(' ');

    const vulnerables = (r.vulnerableTickers || []).slice(0, 6).map(t =>
      `<span class="geo-tag geo-neg">${t}</span>`
    ).join(' ');

    return `
      <div class="geo-card">
        <div class="geo-card-header">
          <h3>${r.icon} ${r.name}</h3>
          <span class="geo-severity ${sevCls[r.severity]}">${sevLabel[r.severity]}</span>
        </div>
        <p>${r.description}</p>
        <div class="geo-impacts">${impacts}</div>
        ${beneficiarios ? `<div class="geo-tickers"><strong>Se benefician:</strong> ${beneficiarios}</div>` : ''}
        ${vulnerables ? `<div class="geo-tickers"><strong>Se perjudican:</strong> ${vulnerables}</div>` : ''}
      </div>`;
  }).join('');

  grid.dataset.rendered = '1';
};

// Render al cargar si el tab ya está activo
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    const tab = document.querySelector('.tab[data-tab="geopolitica"]');
    if (tab?.classList.contains('active')) window.renderGeopolitica();
  });
}
