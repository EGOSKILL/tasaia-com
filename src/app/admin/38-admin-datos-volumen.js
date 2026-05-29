// ═══════════════════════════════════════════════════════
//  ADMIN — DATOS / VOLUMEN
// ═══════════════════════════════════════════════════════
async function renderAdminDatos() {
  const mc = document.getElementById('main-content')
  if (!mc) return
  mc.innerHTML = `<div class="view"><div class="view-head"><div class="view-title">📊 Volumen de datos</div><div class="view-sub">Resumen de los inmuebles y análisis registrados en la plataforma</div></div><div id="datos-content"><div class="loading-center"><div class="spinner"></div></div></div></div>`
  try {
    const r = await fn('data-summary', {method:'GET'})
    const t = r.totals || {}
    const wd = r.weekly_trend || []
    const td = r.top_districts || []
    document.getElementById('datos-content').innerHTML = `
      <div class="g4" style="margin-bottom:20px">
        <div class="kpi kpi-gold"><div class="kpi-label">Propiedades</div><div class="kpi-value">${t.properties||0}</div><div class="kpi-note">registradas</div></div>
        <div class="kpi kpi-sage"><div class="kpi-label">Valoraciones</div><div class="kpi-value">${t.valuations||0}</div><div class="kpi-note">generadas</div></div>
        <div class="kpi kpi-sky"><div class="kpi-label">Imágenes</div><div class="kpi-value">${t.images||0}</div><div class="kpi-note">subidas</div></div>
        <div class="kpi kpi-coral"><div class="kpi-label">Valoración media</div><div class="kpi-value" style="font-size:18px">${fmtEur(t.avg_valuation_eur)}</div><div class="kpi-note">euros</div></div>
      </div>
      <div class="g2">
        <div class="card">
          <div class="card-header"><div class="card-title">Top distritos por actividad</div></div>
          <div class="card-body">
            ${td.map((d,i)=>`
              <div style="display:flex;align-items:center;gap:10px;margin-bottom:9px">
                <div style="width:20px;text-align:center;font-size:11px;color:var(--gold);font-weight:700">${i+1}</div>
                <div style="flex:1;font-size:13px;color:var(--text)">${d.district}</div>
                <div style="width:120px;height:5px;background:var(--line2);border-radius:3px;overflow:hidden"><div style="height:100%;background:var(--gold);border-radius:3px;width:${Math.round((d.count/td[0]?.count)*100)}%"></div></div>
                <div style="font-size:11px;color:var(--text3);width:24px;text-align:right">${d.count}</div>
              </div>`).join('') || '<div style="color:var(--text3);font-size:13px">Sin datos</div>'}
          </div>
        </div>
        <div class="card">
          <div class="card-header"><div class="card-title">Actividad semanal reciente</div></div>
          <div class="card-body">
            ${wd.slice(0,6).map(w=>`
              <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.04);font-size:12.5px">
                <span style="color:var(--text3)">${w.week?new Date(w.week).toLocaleDateString('es-ES',{day:'2-digit',month:'short'}):'?'}</span>
                <span class="mono">${w.new_properties||0} prop · ${w.new_valuations||0} val</span>
              </div>`).join('') || '<div style="color:var(--text3);font-size:13px">Sin datos</div>'}
          </div>
        </div>
      </div>`
  } catch(e) {
    document.getElementById('datos-content').innerHTML = `<div class="empty"><div class="empty-icon">⚠️</div><div>${e.message}</div></div>`
  }
}
