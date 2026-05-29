// ═══════════════════════════════════════════════════════
//  ADMIN — ALERTAS
// ═══════════════════════════════════════════════════════
function renderAdminPortalStats() {
  const mc = document.getElementById('main-content')
  if (!mc) return
  mc.innerHTML = `
  <div class="view">
    <div class="view-head" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px">
      <div>
        <div class="view-title">📊 Análisis por Portal</div>
        <div class="view-sub">Todos los portales ES · IT · DE · FR — ordenados por uso</div>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap" id="pstat-country-filters">
        <button class="btn btn-primary btn-sm psc-btn" onclick="filterPortalStats('')">Todos</button>
        <button class="btn btn-ghost btn-sm psc-btn" onclick="filterPortalStats('ES')">🇪🇸 España</button>
        <button class="btn btn-ghost btn-sm psc-btn" onclick="filterPortalStats('FR')">🇫🇷 Francia</button>
        <button class="btn btn-ghost btn-sm psc-btn" onclick="filterPortalStats('IT')">🇮🇹 Italia</button>
        <button class="btn btn-ghost btn-sm psc-btn" onclick="filterPortalStats('DE')">🇩🇪 Alemania</button>
      </div>
    </div>
    <div id="portal-stats-body"><div class="loading-center"><div class="spinner"></div></div></div>
  </div>`
  loadPortalStats()
}

window._portalStatsData = []
window._portalStatsFilter = ''

function filterPortalStats(country) {
  window._portalStatsFilter = country
  document.querySelectorAll('.psc-btn').forEach(b => {
    b.className = b.textContent.includes(country || 'Todos') ? 'btn btn-primary btn-sm psc-btn' : 'btn btn-ghost btn-sm psc-btn'
  })
  renderPortalStatsTable()
}

function renderPortalStatsTable() {
  const el = document.getElementById('portal-stats-body')
  if (!el) return
  const filter = window._portalStatsFilter
  let rows = window._portalStatsData
  if (filter) rows = rows.filter(r => r.country === filter)
  if (!rows.length) {
    el.innerHTML = `<div class="empty"><div class="empty-icon">📊</div><div class="empty-text">Sin análisis en este país todavía</div></div>`
    return
  }
  const total = rows.reduce((s, r) => s + r.count, 0)
  const COUNTRY_FLAGS = { ES:'🇪🇸', FR:'🇫🇷', IT:'🇮🇹', DE:'🇩🇪' }
  el.innerHTML = `
  <div class="card">
    <div class="card-header">
      <div class="card-title">Portales analizados</div>
      <span class="tag ts">${total} análisis totales</span>
    </div>
    <div style="overflow-x:auto">
      <table style="width:100%;border-collapse:collapse;font-size:13px">
        <thead><tr style="border-bottom:1px solid var(--line);color:var(--text3);font-size:11px;text-transform:uppercase">
          <th style="padding:8px 12px;text-align:left">Portal</th>
          <th style="padding:8px 12px;text-align:left">País</th>
          <th style="padding:8px 12px;text-align:right">Análisis</th>
          <th style="padding:8px 12px;text-align:right">% Total</th>
        </tr></thead>
        <tbody>
          ${rows.map((r,i) => {
            const pct = total > 0 ? Math.round(r.count/total*100) : 0
            const statusColor = r.scraping_status==='ok'?'var(--sage)':r.scraping_status==='partial'?'var(--amber)':'var(--text3)'
            return `<tr style="border-bottom:1px solid var(--line);background:${i%2?'transparent':'rgba(255,255,255,.01)'}">
              <td style="padding:8px 12px">
                <div style="font-weight:600;color:var(--text)">${r.portal}</div>
                <div style="font-size:10px;color:${statusColor}">${r.scraping_status==='ok'?'✅ activo':r.scraping_status==='partial'?'⚡ parcial':r.count>0?'🔍 con datos':'—'}</div>
              </td>
              <td style="padding:8px 12px;font-size:13px">${COUNTRY_FLAGS[r.country]||''} ${r.country}</td>
              <td style="padding:8px 12px;text-align:right;font-family:DM Mono,monospace;font-weight:600;color:${r.count>0?'var(--sky)':'var(--text3)'}">${r.count}</td>
              <td style="padding:8px 12px;text-align:right">
                <div style="display:flex;align-items:center;gap:8px;justify-content:flex-end">
                  <div style="width:80px;height:6px;background:var(--line);border-radius:3px">
                    <div style="width:${pct}%;height:100%;background:var(--sky);border-radius:3px;transition:width .5s"></div>
                  </div>
                  <span style="color:var(--text2);min-width:32px;text-align:right">${pct}%</span>
                </div>
              </td>
            </tr>`
          }).join('')}
        </tbody>
      </table>
    </div>
  </div>`
}

async function loadPortalStats() {
  const el = document.getElementById('portal-stats-body')
  if (!el) return
  try {
    // Cargar análisis reales de BD
    const rows = await fetch(BASE + '/rest/v1/listing_analyses?select=portal,created_at&order=created_at.desc&limit=2000', {
      headers: { 'Authorization': 'Bearer ' + TOKEN, 'apikey': ANON }
    }).then(r => r.json())

    // Construir mapa de counts por portal
    const countMap = {}
    ;(rows || []).forEach(r => { if (r.portal) countMap[r.portal] = (countMap[r.portal]||0)+1 })

    // Cargar todos los portales de BD para tener info de país/estado
    const portals = await fn('portales').then(d => d.portals || [])

    // Cruzar: cada portal → count de análisis (0 si no hay)
    const merged = portals.map(p => ({
      portal: p.name,
      domain: p.domain,
      country: p.country,
      scraping_status: p.scraping_status,
      count: countMap[p.domain] || countMap[p.name] || countMap[(p.name||'').toLowerCase()] || 0
    }))

    // Añadir portales de análisis que no están en la lista (domain "other" etc)
    Object.entries(countMap).forEach(([key, count]) => {
      if (!merged.find(p => p.portal === key || p.domain === key)) {
        merged.push({ portal: key, domain: key, country: 'ES', scraping_status: 'unknown', count })
      }
    })

    // Ordenar: mayor count primero
    merged.sort((a, b) => b.count - a.count)

    window._portalStatsData = merged
    window._portalStatsFilter = ''
    renderPortalStatsTable()
  } catch(e) {
    if (el) el.innerHTML = `<div style="color:var(--coral);padding:20px">Error: ${e.message}</div>`
  }
}

function renderAdminPortalTest() {
  const mc = document.getElementById('main-content')
  if (!mc) return
  mc.innerHTML = `
  <div class="view">
    <div class="view-head">
      <div class="view-title">🔗 Test de Portales</div>
      <div class="view-sub">Prueba el análisis de anuncios de portales inmobiliarios</div>
    </div>
    <div class="card">
      <div class="card-header"><div class="card-title">Analizar URL de anuncio</div></div>
      <div class="card-body">
        <div style="margin-bottom:12px">
          <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:5px">URL del anuncio (Idealista, Fotocasa, Habitaclia...)</label>
          <input id="portal-test-url" type="url" placeholder="https://www.idealista.com/inmueble/..."
            style="width:100%;padding:10px 12px;border:1px solid var(--line2);border-radius:8px;background:var(--surface);color:var(--text);font-size:13px">
        </div>
        <button class="btn btn-primary" onclick="runPortalTest()">🔍 Analizar anuncio</button>
        <div id="portal-test-result" style="margin-top:16px"></div>
      </div>
    </div>
  </div>`
}

async function runPortalTest() {
  const url = document.getElementById('portal-test-url')?.value?.trim()
  const res = document.getElementById('portal-test-result')
  if (!url || !res) return
  res.innerHTML = '<div class="loading-center"><div class="spinner"></div></div>'
  try {
    const data = await fn('analyze-listing-v2', { method:'POST', body: JSON.stringify({ url, mode:'full' }) })
    if (data.error) throw new Error(data.error)
    res.innerHTML = `
    <div class="card" style="background:rgba(46,184,122,.05);border-color:rgba(46,184,122,.2)">
      <div class="card-body">
        <div style="font-size:13px;font-weight:700;color:var(--sage);margin-bottom:8px">✅ Análisis completado</div>
        <pre style="font-size:11px;color:var(--text2);overflow-x:auto;white-space:pre-wrap">${JSON.stringify(data, null, 2).slice(0, 3000)}</pre>
      </div>
    </div>`
  } catch(e) {
    res.innerHTML = `<div style="color:var(--coral);font-size:13px">❌ Error: ${e.message}</div>`
  }
}

function renderAdminNewsStats() {
  const mc = document.getElementById('main-content')
  if (!mc) return
  mc.innerHTML = `
  <div class="view">
    <div class="view-head">
      <div class="view-title">📰 News Stats</div>
      <div class="view-sub">Estadísticas de noticias y contenido</div>
    </div>
    <div id="news-stats-body"><div class="loading-center"><div class="spinner"></div></div></div>
  </div>`
  loadNewsStats()
}

async function loadNewsStats() {
  const el = document.getElementById('news-stats-body')
  if (!el) return
  try {
    // Try stats endpoint first, fallback to dashboard-v2
    let data = null
    try { data = await fn('news-stats', { method:'POST', body:JSON.stringify({ range:'30d' }) }) } catch {}
    if (!data || data.error) {
      try { data = await fn('admin-dashboard-v2?type=news') } catch {}
    }
    if (!data) throw new Error('Sin datos')

    const u = data.users || {}
    const r = data.revenue || {}
    const usage = data.usage || {}

    const fmt = (v) => v == null ? '—' : Number(v).toLocaleString('es-ES')
    const fmtEur = (v) => v == null ? '—' : parseFloat(v).toFixed(2) + '€'

    el.innerHTML = `
    <!-- KPIs usuarios -->
    <div class="g4" style="margin-bottom:16px">
      <div class="kpi kpi-sky">
        <div class="kpi-label">👥 Usuarios totales</div>
        <div class="kpi-value">${fmt(u.total_users)}</div>
        <div class="kpi-note">+${fmt(u.new_7d)} esta semana</div>
      </div>
      <div class="kpi kpi-sage">
        <div class="kpi-label">🆕 Nuevos 24h</div>
        <div class="kpi-value">${fmt(u.new_24h)}</div>
        <div class="kpi-note">${fmt(u.new_30d)} en 30 días</div>
      </div>
      <div class="kpi kpi-gold">
        <div class="kpi-label">💳 Usuarios de pago</div>
        <div class="kpi-value">${fmt(u.paying_users)}</div>
        <div class="kpi-note">Conversión: ${u.conversion_rate_pct != null ? u.conversion_rate_pct + '%' : '—'}</div>
      </div>
      <div class="kpi kpi-coral">
        <div class="kpi-label">🏢 Profesionales</div>
        <div class="kpi-value">${fmt(u.professional_users)}</div>
        <div class="kpi-note">${fmt(u.launch_eligible)} elegibles launch</div>
      </div>
    </div>

    <!-- KPIs ingresos -->
    <div class="g4" style="margin-bottom:16px">
      <div class="kpi" style="border-left:3px solid var(--gold)">
        <div class="kpi-label">💰 Ingresos totales</div>
        <div class="kpi-value" style="color:var(--gold)">${fmtEur(r.total_revenue_eur)}</div>
        <div class="kpi-note">${fmt(r.total_transactions)} transacciones</div>
      </div>
      <div class="kpi" style="border-left:3px solid var(--sage)">
        <div class="kpi-label">📅 Ingresos 30 días</div>
        <div class="kpi-value" style="color:var(--sage)">${fmtEur(r.revenue_30d)}</div>
        <div class="kpi-note">${fmt(r.transactions_30d)} en este período</div>
      </div>
      <div class="kpi" style="border-left:3px solid var(--sky)">
        <div class="kpi-label">🕐 Ingresos 24h</div>
        <div class="kpi-value" style="color:var(--sky)">${fmtEur(r.revenue_24h)}</div>
        <div class="kpi-note">Ticket medio: ${fmtEur(r.avg_ticket_eur)}</div>
      </div>
      <div class="kpi" style="border-left:3px solid var(--coral)">
        <div class="kpi-label">⚠️ Transacciones</div>
        <div class="kpi-value" style="color:${r.failed_transactions>0?'var(--coral)':'var(--sage)'}">${fmt(r.pending_transactions)} pend.</div>
        <div class="kpi-note">${fmt(r.failed_transactions)} fallidas</div>
      </div>
    </div>

    <!-- KPIs uso -->
    <div class="g4" style="margin-bottom:16px">
      <div class="kpi kpi-sky">
        <div class="kpi-label">📊 Valoraciones totales</div>
        <div class="kpi-value">${fmt(usage.total_valuations)}</div>
        <div class="kpi-note">${fmt(usage.valuations_7d)} últimos 7 días</div>
      </div>
      <div class="kpi kpi-gold">
        <div class="kpi-label">🔗 Análisis totales</div>
        <div class="kpi-value">${fmt(usage.total_analyses)}</div>
        <div class="kpi-note">${fmt(usage.analyses_30d)} últimos 30 días</div>
      </div>
      <div class="kpi kpi-sage">
        <div class="kpi-label">✅ Acciones de pago</div>
        <div class="kpi-value">${fmt(usage.paid_actions)}</div>
        <div class="kpi-note">Tasa: ${usage.paid_rate_pct != null ? usage.paid_rate_pct + '%' : '—'}</div>
      </div>
      <div class="kpi kpi-coral">
        <div class="kpi-label">🎁 Acciones gratuitas</div>
        <div class="kpi-value">${fmt(usage.free_actions)}</div>
        <div class="kpi-note">Timestamp: ${data.ts ? new Date(data.ts).toLocaleTimeString('es-ES') : '—'}</div>
      </div>
    </div>`
  } catch(e) {
    el.innerHTML = `<div style="color:var(--coral);padding:20px">Error: ${e.message}</div>`
  }
}


async function renderAdminAlertas() {
  const mc = document.getElementById('main-content')
  if (!mc) return
  mc.innerHTML = `<div class="view"><div class="view-head"><div class="view-title">🔔 Panel de Alertas</div><div class="view-sub">Alertas del sistema en tiempo real</div></div><div id="alertas-content"><div class="loading-center"><div class="spinner"></div></div></div></div>`
  try {
    const data = await fn('alex-improvements?section=alerts', {method:'GET'})
    const list = Array.isArray(data) ? data : []
    const priorityColors = {critica:'coral',alta:'coral',media:'amber',baja:'sky',info:'sky'}
    const typeIcons = {propuesta_pendiente:'🧠',feedback_volumen:'💬',noticia_critica:'📰',mejora_ia:'💡',churn_riesgo:'📉',marketing_insight:'📢',otro:'⚠️'}
    document.getElementById('alertas-content').innerHTML = `
      <div style="display:flex;justify-content:space-between;margin-bottom:16px">
        <div style="font-size:13px;color:var(--text3)">${list.filter(a=>!a.is_read).length} alertas sin leer</div>
        <button class="btn btn-ghost btn-sm" onclick="markAllRead()">Marcar todas como leídas</button>
      </div>
      ${list.length === 0
        ? '<div class="empty"><div class="empty-icon">✅</div><div class="empty-text">Sin alertas pendientes</div></div>'
        : list.map(a=>`
          <div style="display:flex;gap:12px;padding:14px;background:${a.is_read?'var(--raised)':'var(--surface)'};border:1px solid ${a.is_read?'var(--line)':'var(--line2)'};border-left:3px solid var(--${priorityColors[a.priority]||'sky'});border-radius:10px;margin-bottom:8px;cursor:pointer" onclick="markRead('${a.id}')">
            <div style="font-size:22px;flex-shrink:0">${typeIcons[a.alert_type]||'⚠️'}</div>
            <div style="flex:1">
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
                <span style="font-size:13.5px;font-weight:600;color:var(--cream)">${a.title}</span>
                ${!a.is_read?'<span class="tag tc" style="font-size:9px">NUEVO</span>':''}
                <span class="tag ${a.priority==='alta'||a.priority==='critica'?'tc':a.priority==='media'?'ta':'tk'}" style="font-size:9px">${(a.priority||'').toUpperCase()}</span>
              </div>
              <div style="font-size:12.5px;color:var(--text2);line-height:1.5">${a.body}</div>
              <div style="font-size:10px;color:var(--text3);margin-top:5px">${fmtDate(a.created_at)}</div>
            </div>
            ${a.alert_type==='propuesta_pendiente'?`<button class="btn btn-ghost btn-sm" onclick="navigate('admin-mejoras')">Ver →</button>`:''}
          </div>`).join('')}
      `
  } catch(e) {
    document.getElementById('alertas-content').innerHTML = `<div class="empty"><div class="empty-icon">⚠️</div><div>${e.message}</div></div>`
  }
}

async function markRead(id) {
  // No hay endpoint específico, solo visual
  const el = event?.currentTarget
  if (el) el.style.opacity = '0.6'
}

async function markAllRead() {
  notify('Alertas marcadas como leídas')
  renderAdminAlertas()
}
