// ═══════════════════════════════════════════════════════
//  INTEL DE MERCADO — Agente de Inteligencia Inmobiliaria
// ═══════════════════════════════════════════════════════
async function renderIntelListings() {
  const mc = document.getElementById('main-content')
  if (!mc) return
  mc.innerHTML = `
  <div class="view">
    <div class="view-head" style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:12px">
      <div>
        <div class="view-title">🎯 Intel de Mercado</div>
        <div class="view-sub">Analiza anuncios con IA — detecta oportunidades reales de inversión</div>
      </div>
      <button class="btn btn-primary btn-sm" onclick="document.getElementById('intel-input-panel').scrollIntoView({behavior:'smooth'})">+ Analizar anuncio</button>
    </div>

    <!-- Stats bar -->
    <div id="intel-stats" style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:20px"></div>

    <!-- Input panel -->
    <div id="intel-input-panel" class="card" style="margin-bottom:20px;border-color:rgba(200,146,58,.3)">
      <div class="card-header"><div class="card-title">🔗 Analizar nuevo anuncio</div></div>
      <div class="card-body">
        <div style="font-size:12.5px;color:var(--text3);margin-bottom:12px">
          Pega la URL de cualquier portal inmobiliario (Habitaclia, Pisos.com, Fotocasa, Servihabitat...). El agente extrae los datos, busca comparables y clasifica si es OPORTUNIDAD, EN PRECIO o CARO.
        </div>
        <div id="intel-urls-container">
          <div style="display:flex;gap:8px;margin-bottom:8px">
            <input class="form-input" placeholder="https://www.habitaclia.com/..." id="intel-url-0" style="flex:1;font-size:13px">
          </div>
        </div>
        <div style="display:flex;gap:8px;align-items:center;margin-top:8px">
          <button class="btn btn-ghost btn-sm" onclick="intelAddUrl()" style="font-size:12px">+ Añadir otra URL</button>
          <div style="flex:1"></div>
          <button class="btn btn-primary" id="intel-analyze-btn" onclick="intelAnalyze()" style="min-width:160px">
            🎯 Analizar
          </button>
        </div>
        <div id="intel-progress" style="display:none;margin-top:14px;padding:12px;background:rgba(200,146,58,.07);border-radius:8px;font-size:12.5px;color:var(--text2)">
          <div style="display:flex;align-items:center;gap:10px"><div class="spinner"></div><span id="intel-progress-text">Iniciando análisis...</span></div>
        </div>
      </div>
    </div>

    <!-- Filter bar -->
    <div style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap;align-items:center">
      <button class="btn btn-ghost btn-sm intel-filter active" data-filter="all" onclick="intelFilter(this,'all')">Todos</button>
      <button class="btn btn-ghost btn-sm intel-filter" data-filter="OPORTUNIDAD" onclick="intelFilter(this,'OPORTUNIDAD')" style="border-color:rgba(46,184,122,.4);color:var(--sage)">🟢 Oportunidades</button>
      <button class="btn btn-ghost btn-sm intel-filter" data-filter="EN_PRECIO" onclick="intelFilter(this,'EN_PRECIO')">🟡 En precio</button>
      <button class="btn btn-ghost btn-sm intel-filter" data-filter="CARO" onclick="intelFilter(this,'CARO')" style="border-color:rgba(231,76,60,.3);color:var(--coral)">🔴 Caros</button>
      <button class="btn btn-ghost btn-sm intel-filter" data-filter="BAJA_CONFIANZA" onclick="intelFilter(this,'BAJA_CONFIANZA')">⚪ Baja confianza</button>
    </div>

    <!-- Results grid -->
    <div id="intel-results" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:14px">
      <div class="loading-center"><div class="spinner"></div></div>
    </div>
  </div>`

  // Load stats and listings
  intelLoadAll()
}

var _intelListings = []
var _intelFilter = 'all'

async function intelLoadAll() {
  try {
    const [statsR, listR] = await Promise.all([
      fn('intel-listings?action=stats', {method:'GET'}),
      fn('intel-listings?action=list', {method:'GET'})
    ])
    _intelListings = listR.listings || []
    intelRenderStats(statsR)
    intelRenderCards(_intelListings)
  } catch(e) {
    const el = document.getElementById('intel-results')
    if (el) el.innerHTML = '<div style="color:var(--text3);padding:20px;text-align:center">Error cargando análisis. ' + e.message + '</div>'
  }
}

function intelRenderStats(stats) {
  const el = document.getElementById('intel-stats')
  if (!el || !stats) return
  const items = [
    { label:'Total analizados', value: stats.total || 0, color:'var(--text)', icon:'📊' },
    { label:'Oportunidades', value: stats.oportunidad || 0, color:'var(--sage)', icon:'🟢' },
    { label:'En precio', value: stats.en_precio || 0, color:'var(--amber)', icon:'🟡' },
    { label:'Caros', value: stats.caro || 0, color:'var(--coral)', icon:'🔴' },
  ]
  el.innerHTML = items.map(i => `
    <div class="kpi" style="border-color:rgba(255,255,255,.06)">
      <div class="kpi-label">${i.icon} ${i.label}</div>
      <div class="kpi-value" style="color:${i.color};font-size:28px">${i.value}</div>
    </div>`).join('')
}

function intelRenderCards(listings) {
  const el = document.getElementById('intel-results')
  if (!el) return
  const filtered = _intelFilter === 'all' ? listings : listings.filter(l => l.classification === _intelFilter)
  if (!filtered.length) {
    el.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--text3)"><div style="font-size:32px;margin-bottom:10px">🔍</div><div>No hay análisis' + (_intelFilter !== 'all' ? ' con este filtro' : '') + '.<br>Pega una URL arriba para empezar.</div></div>'
    return
  }
  const clsColor = { OPORTUNIDAD:'var(--sage)', EN_PRECIO:'var(--amber)', CARO:'var(--coral)', BAJA_CONFIANZA:'var(--text3)' }
  const clsIcon  = { OPORTUNIDAD:'🟢', EN_PRECIO:'🟡', CARO:'🔴', BAJA_CONFIANZA:'⚪' }
  const confBg   = { alto:'rgba(46,184,122,.12)', medio:'rgba(200,146,58,.1)', bajo:'rgba(255,255,255,.05)' }

  el.innerHTML = filtered.map(l => {
    const color = clsColor[l.classification] || 'var(--text3)'
    const icon = clsIcon[l.classification] || '⚪'
    const diffPct = l.diff_pct ? (l.diff_pct > 0 ? '+' : '') + l.diff_pct.toFixed(1) + '%' : '-'
    const diffEur = l.diff_eur ? (l.diff_eur > 0 ? '+' : '') + fmtEur(Math.abs(l.diff_eur)) : '-'
    const isOpportunity = l.classification === 'OPORTUNIDAD'
    return `
    <div class="card" style="border-color:${isOpportunity ? 'rgba(46,184,122,.4)' : 'var(--line)'};${isOpportunity ? 'box-shadow:0 4px 20px rgba(46,184,122,.1)' : ''}">
      <div class="card-body" style="padding:16px">
        <!-- Header -->
        <div style="display:flex;align-items:flex-start;gap:8px;margin-bottom:12px">
          <div style="flex:1;min-width:0">
            <div style="font-size:13px;font-weight:600;color:var(--cream);margin-bottom:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${l.title || l.property_type || 'Inmueble'}</div>
            <div style="font-size:11px;color:var(--text3)">${[l.district||l.neighborhood, l.city].filter(Boolean).join(', ')}</div>
          </div>
          <div style="background:${confBg[l.confidence]||'rgba(255,255,255,.05)'};padding:3px 10px;border-radius:20px;font-size:10px;color:${color};font-weight:700;flex-shrink:0;white-space:nowrap">
            ${icon} ${l.classification?.replace('_',' ')}
          </div>
        </div>

        <!-- Price row -->
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px">
          <div style="background:rgba(255,255,255,.04);border-radius:8px;padding:10px">
            <div style="font-size:10px;color:var(--text4);margin-bottom:3px">PRECIO ANUNCIO</div>
            <div style="font-size:17px;font-weight:700;color:var(--cream)">${fmtEur(l.price_eur)}</div>
            <div style="font-size:10px;color:var(--text4)">${l.price_per_m2 ? fmtEur(l.price_per_m2) + '/m²' : '-'}</div>
          </div>
          <div style="background:rgba(255,255,255,.04);border-radius:8px;padding:10px">
            <div style="font-size:10px;color:var(--text4);margin-bottom:3px">ESTIMACIÓN MERCADO</div>
            <div style="font-size:17px;font-weight:700;color:${color}">${l.market_price_est ? fmtEur(l.market_price_est) : '-'}</div>
            <div style="font-size:10px;color:${color}">${diffPct} (${l.diff_eur < 0 ? '-' : '+'}${l.diff_eur ? fmtEur(Math.abs(l.diff_eur)) : '-'})</div>
          </div>
        </div>

        <!-- Details -->
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
          ${l.area_m2 ? `<span style="font-size:11px;background:rgba(255,255,255,.05);padding:2px 7px;border-radius:10px;color:var(--text2)">${l.area_m2}m²</span>` : ''}
          ${l.rooms ? `<span style="font-size:11px;background:rgba(255,255,255,.05);padding:2px 7px;border-radius:10px;color:var(--text2)">${l.rooms}hab</span>` : ''}
          ${l.floor ? `<span style="font-size:11px;background:rgba(255,255,255,.05);padding:2px 7px;border-radius:10px;color:var(--text2)">Planta ${l.floor}</span>` : ''}
          ${l.condition ? `<span style="font-size:11px;background:rgba(255,255,255,.05);padding:2px 7px;border-radius:10px;color:var(--text2)">${l.condition.replace('_',' ')}</span>` : ''}
          <span style="font-size:11px;background:${confBg[l.confidence]||'rgba(255,255,255,.05)'};padding:2px 7px;border-radius:10px;color:var(--text3)">Confianza ${l.confidence}</span>
        </div>

        <!-- Explanation -->
        <div style="font-size:12px;color:var(--text2);line-height:1.5;padding:10px;background:rgba(255,255,255,.03);border-radius:8px;margin-bottom:10px">${l.explanation || '-'}</div>

        <!-- Actions -->
        <div style="display:flex;gap:8px">
          ${l.url ? `<a href="${l.url}" target="_blank" rel="noopener" class="btn btn-ghost btn-sm" style="flex:1;text-align:center;text-decoration:none;font-size:12px">Ver anuncio →</a>` : ''}
          ${isOpportunity ? `<button class="btn btn-primary btn-sm" style="flex:1;font-size:12px;background:var(--sage);border-color:var(--sage)" onclick="intelAskAlex('${(l.title||'').replace(/'/g,'')}','${l.city||''}',${l.price_eur||0},${l.market_price_est||0})">💬 Mr. House</button>` : ''}
        </div>
      </div>
    </div>`
  }).join('')
}

function intelFilter(btn, filter) {
  _intelFilter = filter
  document.querySelectorAll('.intel-filter').forEach(b => b.classList.remove('active'))
  btn.classList.add('active')
  intelRenderCards(_intelListings)
}

function intelAddUrl() {
  const container = document.getElementById('intel-urls-container')
  if (!container) return
  const count = container.querySelectorAll('input').length
  if (count >= 5) { notify('Máximo 5 URLs por análisis'); return }
  const div = document.createElement('div')
  div.style.cssText = 'display:flex;gap:8px;margin-bottom:8px'
  div.innerHTML = `<input class="form-input" placeholder="https://..." id="intel-url-${count}" style="flex:1;font-size:13px"><button class="btn btn-ghost btn-sm" onclick="this.parentElement.remove()" style="flex-shrink:0">✕</button>`
  container.appendChild(div)
}

async function intelAnalyze() {
  const inputs = document.querySelectorAll('[id^="intel-url-"]')
  const urls = [...inputs].map(i => i.value.trim()).filter(Boolean)
  if (!urls.length) { notify('Pega al menos una URL'); return }

  const btn = document.getElementById('intel-analyze-btn')
  const progress = document.getElementById('intel-progress')
  const progressText = document.getElementById('intel-progress-text')

  if (btn) { btn.disabled = true; btn.textContent = '⏳ Analizando...' }
  if (progress) progress.style.display = 'block'

  const steps = [
    'Scrapeando anuncio...',
    'Extrayendo datos estructurados...',
    'Buscando comparables de zona...',
    'Calculando precio de mercado...',
    'Clasificando oportunidad...'
  ]
  let stepIdx = 0
  const stepInterval = setInterval(() => {
    if (progressText && stepIdx < steps.length) {
      progressText.textContent = steps[stepIdx++]
    }
  }, 4000)

  try {
    const r = await fn('intel-listings', { method:'POST', body: JSON.stringify({ urls }) })
    clearInterval(stepInterval)
    if (progress) progress.style.display = 'none'
    if (btn) { btn.disabled = false; btn.textContent = '🎯 Analizar' }

    const results = r.results || []
    const opportunities = results.filter(r => r.classification === 'OPORTUNIDAD').length
    notify(opportunities > 0 ? `✅ ${results.length} analizados · ${opportunities} oportunidad${opportunities > 1 ? 'es' : ''} detectada${opportunities > 1 ? 's' : ''}!` : `✅ ${results.length} analizados`)

    // Reload
    await intelLoadAll()
  } catch(e) {
    clearInterval(stepInterval)
    if (progress) progress.style.display = 'none'
    if (btn) { btn.disabled = false; btn.textContent = '🎯 Analizar' }
    notify('Error: ' + e.message)
  }
}

function intelAskAlex(title, city, price, marketPrice) {
  const diff = marketPrice > 0 ? Math.round((price/marketPrice - 1) * 100) : 0
  const msg = `He analizado un inmueble en ${city}: "${title}". Precio anuncio ${fmtEur(price)}, estimación mercado ${fmtEur(marketPrice)} (${diff > 0 ? '+' : ''}${diff}%). ¿Cuál sería la estrategia de oferta óptima y qué margen de negociación tengo?`
  if (!alexOpen) toggleAlex()
  const input = document.getElementById('alex-input')
  if (input) { input.value = msg; sendAlex() }
}

async function renderDashboard() {
  if (!IS_ADMIN) { renderDashboardPropietario(); return }

  const mc = document.getElementById('main-content')
  if (!mc) return
  mc.innerHTML = `
  <div class="view">
    <div class="view-head" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px">
      <div>
        <div class="view-title">📊 Dashboard</div>
        <div class="view-sub" id="dash-updated">Cargando estadísticas...</div>
      </div>
      <button class="btn btn-ghost btn-sm" onclick="renderDashboard()">↺ Actualizar</button>
    </div>
    <div id="dashboard-body">
      <div class="loading-center" style="padding:80px">
        <div class="spinner"></div>
        <div style="color:var(--text3);font-size:13px;margin-top:12px">Cargando datos de la plataforma...</div>
      </div>
    </div>
  </div>`

  const body = document.getElementById('dashboard-body')

  let d = null
  try {
    const r = await fetch(`${BASE}/functions/v1/admin-dashboard-stats`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: ANON, Authorization: 'Bearer ' + TOKEN },
    })
    d = await r.json()
    if (!d?.ok) throw new Error(d?.error || 'Error al cargar stats')
  } catch(e) {
    body.innerHTML = `<div class="empty">
      <div class="empty-icon">⚠️</div>
      <div class="empty-text">Error cargando el dashboard</div>
      <div style="font-size:12px;color:var(--text3);margin-top:6px">${e.message}</div>
      <button class="btn btn-ghost btn-sm" style="margin-top:14px" onclick="renderDashboard()">↺ Reintentar</button>
    </div>`
    return
  }

  // Normalise response — campo mapping entre versiones del EF
  const rawKpis = d.kpis || {}
  const kpis = {
    totalUsers:      rawKpis.totalUsers      || 0,
    newUsers7:       rawKpis.newUsers7       || 0,
    newUsers30:      rawKpis.newUsers30      || rawKpis.newUsers30d || 0,
    totalVal:        rawKpis.totalVal        || rawKpis.totalValuations || 0,
    val7:            rawKpis.val7            || 0,
    totalAna:        rawKpis.totalAna        || rawKpis.totalAnalyses || 0,
    ana7:            rawKpis.ana7            || 0,
    totalVault:      rawKpis.totalVault      || rawKpis.totalVaultDocs || 0,
    totalRefs:       rawKpis.totalRefs       || rawKpis.totalReferrals || 0,
    totalMilestones: rawKpis.totalMilestones || 0,
    activeSubs:      rawKpis.activeSubs      || 0,
    revenue:         rawKpis.revenue         || 0,
    paidUsers:       rawKpis.paidUsers       || 0,
    promoActive:     rawKpis.promoActive     || 0,
    promoRedeemed:   rawKpis.promoRedeemed   || 0,
    emailsSent:      rawKpis.emailsSent      || 0,
    docExtractions:  rawKpis.docExtractions  || 0,
    notaryReqs:      rawKpis.notaryReqs      || 0,
  }
  const byType      = d.kpis?.byType    || rawKpis.byType    || {}
  const byVerdict   = d.kpis?.byVerdict || rawKpis.byVerdict || {}
  const byEmailTmpl = d.byEmailTmpl     || {}
  const byRefStatus = d.kpis?.refByStatus || rawKpis.refByStatus || {}
  const byVaultCat  = d.byVaultCat      || {}
  const valByDay    = d.valByDay        || []
  const anaByDay    = d.anaByDay        || []
  const usrByDay    = d.userByDay       || d.usrByDay || []
  const days14      = d.days14          || usrByDay.map(x => (x && x.date) || '')
  const recentUsers = d.recentUsers     || d.users?.slice(0,6) || []
  const topDistricts= d.topDistricts    || []

  const dashUpd = document.getElementById('dash-updated'); if(dashUpd) dashUpd.textContent = `Actualizado: ${new Date().toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})}`

  body.innerHTML = `

  <!-- ── KPIs ── -->
  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px;margin-bottom:20px">
    ${[
      ['👥','Usuarios',    kpis.totalUsers,   `+${kpis.newUsers7} esta semana`, 'var(--gold)'],
      ['📊','Valoraciones', kpis.totalVal,    `+${kpis.val7} últimos 7d`,       'var(--sky)'],
      ['🔍','Análisis',    kpis.totalAna,     `+${kpis.ana7} últimos 7d`,       'var(--sage)'],
      ['⚡','Acciones',    kpis.totalVal+kpis.totalAna, 'valoraciones + análisis', 'var(--amber)'],
      ['📁','Vault docs',  kpis.totalVault,   'documentos subidos',             'var(--sky)'],
      ['🎁','Referidos',   kpis.totalRefs,    `${kpis.totalMilestones} hitos`,  'var(--coral)'],
      ['📰','Newsletter',  kpis.activeSubs,   'suscriptores activos',           '#a78bfa'],
      ['💰','Ingresos',    ((kpis.revenue||0).toFixed(0))+'€', `${kpis.paidUsers||0} pagando`, 'var(--gold)'],
    ].map(([icon,label,value,note,color]) => `
      <div style="background:var(--surface);border:1px solid var(--line);border-radius:11px;padding:14px 12px">
        <div style="font-size:9.5px;color:var(--text3);text-transform:uppercase;letter-spacing:.8px;margin-bottom:4px">${icon} ${label}</div>
        <div style="font-family:'Cormorant Garamond',Georgia,serif;font-size:28px;font-weight:700;color:${color};line-height:1">${value}</div>
        <div style="font-size:10px;color:var(--text3);margin-top:3px">${note}</div>
      </div>`).join('')}
  </div>

  <!-- ── Gráfico actividad 14 días + tipos de usuario ── -->
  <div style="display:grid;grid-template-columns:2fr 1fr;gap:14px;margin-bottom:16px">
    <div class="card">
      <div class="card-header">
        <div class="card-title">📅 Actividad diaria (14 días)</div>
        <div style="display:flex;gap:10px;font-size:10.5px;color:var(--text3)">
          <span><span style="display:inline-block;width:8px;height:8px;background:var(--gold);border-radius:2px;margin-right:3px"></span>Valoraciones</span>
          <span><span style="display:inline-block;width:8px;height:8px;background:var(--sage);border-radius:2px;margin-right:3px"></span>Análisis</span>
          <span><span style="display:inline-block;width:8px;height:8px;background:var(--sky);border-radius:2px;margin-right:3px"></span>Nuevos usuarios</span>
        </div>
      </div>
      <div class="card-body" style="padding:0 18px 18px">
        ${adminBarChart(days14, [{data:valByDay,color:'var(--gold)',label:'val'},{data:anaByDay,color:'var(--sage)',label:'ana'},{data:usrByDay,color:'var(--sky)',label:'usr'}])}
      </div>
    </div>
    <div class="card">
      <div class="card-header"><div class="card-title">👥 Por tipo</div></div>
      <div class="card-body">
        ${adminDonutSimple(byType, {propietario:'var(--gold)',comprador:'var(--sky)',profesional:'var(--sage)',admin:'var(--coral)'})}
        <div style="margin-top:10px">
          ${Object.entries(byType).map(([type,cnt]) => {
            const colors = {propietario:'var(--gold)',comprador:'var(--sky)',profesional:'var(--sage)',admin:'var(--coral)',particular:'var(--gold)',desconocido:'var(--text3)'}
            const c = colors[type]||'var(--text3)'
            const total = Object.values(byType).reduce((a,b)=>a+b,0)||1
            const pct = Math.round(cnt/total*100)
            return `<div style="display:flex;align-items:center;justify-content:space-between;padding:5px 0;border-bottom:1px solid var(--line)">
              <div style="display:flex;align-items:center;gap:6px">
                <div style="width:8px;height:8px;border-radius:50%;background:${c}"></div>
                <span style="font-size:12px;color:var(--text2);text-transform:capitalize">${type}</span>
              </div>
              <div style="display:flex;align-items:center;gap:8px">
                <div style="width:44px;height:4px;background:var(--line);border-radius:2px;overflow:hidden">
                  <div style="width:${pct}%;height:100%;background:${c}"></div>
                </div>
                <span style="font-size:11.5px;color:var(--text3);font-family:DM Mono,monospace;width:22px;text-align:right">${cnt}</span>
              </div>
            </div>`
          }).join('')}
        </div>
      </div>
    </div>
  </div>

  <!-- ── Veredictos + Emails + Referidos ── -->
  <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;margin-bottom:16px">
    <div class="card">
      <div class="card-header"><div class="card-title">🔍 Veredictos análisis</div></div>
      <div class="card-body">
        ${Object.keys(byVerdict).length ? Object.entries(byVerdict).sort((a,b)=>b[1]-a[1]).map(([v,cnt]) => {
          const pct = Math.round(cnt/Math.max(kpis.totalAna,1)*100)
          const colors = {muy_caro:'var(--coral)',caro:'var(--amber)',precio_justo:'var(--sky)',oportunidad:'var(--sage)',gran_oportunidad:'var(--sage)'}
          const labels = {muy_caro:'Muy caro 🔴',caro:'Caro 🟡',precio_justo:'Justo 🔵',oportunidad:'Oportunidad 🟢',gran_oportunidad:'Gran op. ✅'}
          const c = colors[v]||'var(--text3)'
          return `<div style="margin-bottom:8px">
            <div style="display:flex;justify-content:space-between;font-size:11.5px;margin-bottom:3px">
              <span style="color:var(--text2)">${labels[v]||v}</span>
              <span style="color:var(--text3);font-family:DM Mono,monospace">${cnt} (${pct}%)</span>
            </div>
            <div style="height:5px;background:var(--line);border-radius:3px;overflow:hidden">
              <div style="width:${pct}%;height:100%;background:${c};border-radius:3px;transition:width .6s"></div>
            </div>
          </div>`
        }).join('') : '<div style="text-align:center;padding:20px;color:var(--text3);font-size:12px">Sin análisis aún</div>'}
      </div>
    </div>

    <div class="card">
      <div class="card-header"><div class="card-title">📧 Emails (top templates)</div></div>
      <div class="card-body">
        ${Object.keys(byEmailTmpl).length ? Object.entries(byEmailTmpl).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([tmpl,cnt]) => {
          const maxE = Object.values(byEmailTmpl).reduce((a,b)=>Math.max(a,b),1)
          const pct  = Math.round(cnt/maxE*100)
          const icons = {welcome:'👋',newsletter_weekly:'📰',referral_reward:'🎁',referral_invited:'🎉',reengagement_7d:'💡',valuation_complete:'📊',analysis_complete:'🔍',referral_reward_milestone:'🏆'}
          return `<div style="margin-bottom:7px">
            <div style="display:flex;justify-content:space-between;font-size:11.5px;margin-bottom:3px">
              <span style="color:var(--text2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:150px">${icons[tmpl]||'📧'} ${tmpl}</span>
              <span style="color:var(--text3);font-family:DM Mono,monospace;flex-shrink:0;margin-left:4px">${cnt}</span>
            </div>
            <div style="height:4px;background:var(--line);border-radius:2px;overflow:hidden">
              <div style="width:${pct}%;height:100%;background:var(--gold);border-radius:2px"></div>
            </div>
          </div>`
        }).join('') + `<div style="font-size:10.5px;color:var(--text3);margin-top:8px;text-align:right">${kpis.emailsSent} total enviados</div>`
        : '<div style="text-align:center;padding:20px;color:var(--text3);font-size:12px">Sin emails enviados aún</div>'}
      </div>
    </div>

    <div class="card">
      <div class="card-header"><div class="card-title">🎁 Programa referidos</div></div>
      <div class="card-body">
        ${(() => {
          const total = Object.values(byRefStatus).reduce((a,b)=>a+b,0)||1
          return [
            ['Registrado','var(--text3)',byRefStatus.registered||0],
            ['1er análisis','var(--amber)',byRefStatus.qualified||0],
            ['Recompensado','var(--sage)',byRefStatus.rewarded||0],
          ].map(([label,color,cnt]) => {
            const pct = Math.round(cnt/total*100)
            return `<div style="margin-bottom:10px">
              <div style="display:flex;justify-content:space-between;font-size:11.5px;margin-bottom:3px">
                <span style="color:${color}">${label}</span>
                <span style="font-family:DM Mono,monospace;color:var(--text3)">${cnt}</span>
              </div>
              <div style="height:6px;background:var(--line);border-radius:3px;overflow:hidden">
                <div style="width:${pct}%;height:100%;background:${color};border-radius:3px"></div>
              </div>
            </div>`
          }).join('') + `
          <div style="margin-top:10px;padding-top:8px;border-top:1px solid var(--line);display:flex;justify-content:space-between">
            <span style="font-size:11px;color:var(--text3)">Hitos desbloqueados</span>
            <span style="font-size:18px;font-weight:700;color:var(--gold);font-family:'Cormorant Garamond',Georgia,serif">${kpis.totalMilestones}</span>
          </div>`
        })()}
      </div>
    </div>
  </div>

  <!-- ── Crecimiento usuarios (sparkline) ── -->
  <div class="card" style="margin-bottom:16px">
    <div class="card-header">
      <div class="card-title">📈 Crecimiento de usuarios (14 días)</div>
      <div style="font-size:11.5px;color:var(--text3)">+${kpis.newUsers30} últimos 30d · +${kpis.newUsers7} última semana</div>
    </div>
    <div class="card-body" style="padding:0 18px 18px">
      ${adminLineChart(days14, usrByDay, 'var(--gold)')}
    </div>
  </div>

  <!-- ── Usuarios recientes + Métricas plataforma ── -->
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:16px">
    <div class="card">
      <div class="card-header">
        <div class="card-title">🆕 Últimos usuarios registrados</div>
        <button class="btn btn-ghost btn-sm" onclick="navigate('admin-usuarios')">Ver todos →</button>
      </div>
      ${recentUsers.length ? recentUsers.map(u => {
        const typeColors = {propietario:'var(--gold)',comprador:'var(--sky)',profesional:'var(--sage)',particular:'var(--gold)'}
        const c = typeColors[u.user_type]||'var(--text3)'
        const d = new Date(u.created_at).toLocaleString('es-ES',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})
        return `<div style="display:flex;align-items:center;gap:10px;padding:10px 18px;border-bottom:1px solid var(--line)">
          <div style="width:30px;height:30px;border-radius:50%;background:${c}22;border:1.5px solid ${c}44;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:${c};flex-shrink:0">
            ${(u.full_name||u.email||'?')[0].toUpperCase()}
          </div>
          <div style="flex:1;min-width:0">
            <div style="font-size:12.5px;font-weight:500;color:var(--cream);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${u.full_name||u.email}</div>
            <div style="font-size:10.5px;color:var(--text3)">${d}</div>
          </div>
          <span style="font-size:10px;background:${c}18;color:${c};border:1px solid ${c}33;padding:1px 7px;border-radius:8px;white-space:nowrap">${u.user_type||'—'}</span>
        </div>`
      }).join('') : '<div style="padding:20px;text-align:center;color:var(--text3);font-size:12px">Sin usuarios aún</div>'}
    </div>

    <div class="card">
      <div class="card-header"><div class="card-title">⚡ Estado plataforma</div></div>
      <div class="card-body">
        ${[
          ['📊 Valoraciones totales',  kpis.totalVal,         'var(--gold)'],
          ['🔍 Análisis totales',      kpis.totalAna,         'var(--sage)'],
          ['📁 Documentos vault',      kpis.totalVault,       'var(--sky)'],
          ['📰 Suscriptores activos',  kpis.activeSubs,       '#a78bfa'],
          ['🏛️ Solicitudes notaría',   kpis.notaryReqs,       'var(--amber)'],
          ['📤 Extracciones docs',     kpis.docExtractions,   'var(--coral)'],
          ['🎫 Códigos promo activos', kpis.promoActive,      'var(--gold)'],
          ['✅ Canjes promo',          kpis.promoRedeemed,    'var(--sage)'],
        ].map(([label,val,color]) => `
          <div style="display:flex;align-items:center;justify-content:space-between;padding:7px 0;border-bottom:1px solid var(--line)">
            <span style="font-size:12.5px;color:var(--text2)">${label}</span>
            <span style="font-family:DM Mono,monospace;font-size:13px;font-weight:700;color:${color}">${val}</span>
          </div>`).join('')}
      </div>
    </div>
  </div>

  <!-- ── Top zonas ── -->
  ${topDistricts.length ? `
  <div class="card" style="margin-bottom:16px">
    <div class="card-header"><div class="card-title">📍 Zonas más activas</div></div>
    <div class="card-body">
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px">
        ${topDistricts.map((z, i) => {
          const maxD = topDistricts[0]?.count||1
          const pct  = Math.round(z.count/maxD*100)
          return `<div style="background:var(--raised);border:1px solid var(--line);border-radius:8px;padding:10px 12px">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:5px">
              <span style="font-size:12.5px;color:var(--text2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:140px" title="${z.name}">${i+1}. ${z.name}</span>
              <span style="font-size:11.5px;font-family:DM Mono,monospace;color:var(--gold)">${z.count}</span>
            </div>
            <div style="height:4px;background:var(--line);border-radius:2px;overflow:hidden">
              <div style="width:${pct}%;height:100%;background:var(--gold);border-radius:2px"></div>
            </div>
          </div>`
        }).join('')}
      </div>
    </div>
  </div>` : ''}

  <!-- ── Acciones rápidas ── -->
  <div class="card">
    <div class="card-header"><div class="card-title">⚡ Acciones rápidas</div></div>
    <div class="card-body" style="display:flex;flex-wrap:wrap;gap:8px">
      ${[['📧 Newsletter','admin-email'],['👥 Usuarios','admin-usuarios'],['🎫 Códigos Promo','admin-promos'],
         ['🏛️ Tasaciones','admin-tasaciones'],['📈 Analytics','admin-analytics'],['💰 Costes','admin-costs'],
         ['🔔 Alertas','admin-alertas'],['📊 Datos','admin-datos']].map(([label,view]) =>
        `<button class="btn btn-ghost btn-sm" onclick="navigate('${view}')">${label}</button>`
      ).join('')}
    </div>
  </div>`
}



async function renderDashboardPropietario() {
  const mc = document.getElementById('main-content')
  if (!mc) return

  // Load props in background
  let props = []
  fn('props-v2').then(r => { if (Array.isArray(r)) props = r }).catch(() => {})

  mc.innerHTML = `
  <div style="display:flex;flex-direction:column;height:100%;overflow:hidden">

    <!-- TOP STRIP: acciones rápidas -->
    <div style="flex-shrink:0;padding:14px 20px 0;background:var(--deep);border-bottom:1px solid var(--line)">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
        <div style="display:flex;align-items:center;gap:10px">
          <div style="width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#1a1206,#3d2a10);border:2px solid var(--gold);display:flex;align-items:center;justify-content:center;font-size:18px">🏠</div>
          <div>
            <div style="font-family:Cormorant Garamond,serif;font-size:18px;font-weight:700;color:var(--gold);line-height:1">Mr. House</div>
            <div style="font-size:10px;color:var(--text3);display:flex;align-items:center;gap:4px">
              <span style="width:6px;height:6px;border-radius:50%;background:#2eb87a;display:inline-block"></span>
              Agente IA · disponible
            </div>
          </div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button onclick="navigate('valorar')" class="btn btn-ghost btn-sm" style="font-size:11px">📊 Valorar piso</button>
          <button onclick="navigate('analizar')" class="btn btn-ghost btn-sm" style="font-size:11px">🔗 Analizar anuncio</button>
          <button onclick="navigate('marketplace')" class="btn btn-ghost btn-sm" style="font-size:11px">🏠 Marketplace</button>
          <button onclick="mhClearHistory()" class="btn btn-ghost btn-sm" style="font-size:11px;opacity:.6" title="Borrar historial">🗑</button>
        </div>
      </div>
    </div>

    <!-- CHAT AREA — ocupa todo el espacio -->
    <div id="mh-messages" style="flex:1;overflow-y:auto;padding:20px;display:flex;flex-direction:column;gap:16px;-webkit-overflow-scrolling:touch"></div>

    <!-- SUGERENCIAS rápidas -->
    <div id="mh-chips" style="flex-shrink:0;padding:0 16px 8px;display:flex;gap:6px;flex-wrap:wrap;overflow-x:auto;scrollbar-width:none">
      <button class="mh-chip" onclick="mhSendChip(this,'¿Cuánto vale mi piso en Barcelona?')">¿Cuánto vale mi piso?</button>
      <button class="mh-chip" onclick="mhSendChip(this,'¿Cómo calculo la rentabilidad de un alquiler?')">Calcular rentabilidad</button>
      <button class="mh-chip" onclick="mhSendChip(this,'¿Qué impuestos pago al vender mi piso?')">Impuestos al vender</button>
      <button class="mh-chip" onclick="mhSendChip(this,'¿Cómo negocia el precio de un piso?')">Cómo negociar</button>
      <button class="mh-chip" onclick="mhSendChip(this,'¿Qué es el ITP y cuánto se paga en Cataluña?')">ITP Cataluña</button>
      <button class="mh-chip" onclick="mhSendChip(this,'¿Conviene más comprar o alquilar?')">Comprar vs alquilar</button>
    </div>

    <!-- INPUT BAR -->
    <div style="flex-shrink:0;padding:10px 16px 14px;background:var(--deep);border-top:1px solid var(--line)">
      <div style="display:flex;gap:8px;align-items:flex-end;background:var(--raised);border:1px solid var(--line2);border-radius:14px;padding:8px 8px 8px 14px;transition:border .15s" id="mh-input-wrap">
        <textarea id="mh-input" rows="1" placeholder="Pregunta sobre inmuebles, precios, fiscalidad..."
          style="flex:1;background:transparent;border:none;color:var(--text);font-size:14px;font-family:DM Sans,sans-serif;resize:none;outline:none;max-height:120px;overflow-y:auto;line-height:1.5;padding-top:2px"
          oninput="mhAutoResize(this)"
          onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();mhSend()}"></textarea>
        <button id="mh-send-btn" onclick="mhSend()"
          style="width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,var(--gold),var(--gold2));border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0;transition:all .15s">
          ↑
        </button>
      </div>
      <div style="text-align:center;margin-top:6px;font-size:10px;color:var(--text3)">Mr. House puede cometer errores · Verifica info importante</div>
    </div>
  </div>`

  // Inject styles for chat bubbles
  if (!document.getElementById('mh-styles')) {
    const s = document.createElement('style')
    s.id = 'mh-styles'
    s.textContent = `
      .mh-chip {
        background: var(--raised); border: 1px solid var(--line2); color: var(--text2);
        padding: 5px 12px; border-radius: 20px; font-size: 12px; cursor: pointer;
        font-family: 'DM Sans', sans-serif; white-space: nowrap; transition: all .12s;
        flex-shrink: 0;
      }
      .mh-chip:hover { border-color: var(--gold); color: var(--gold); background: rgba(200,146,58,.06); }
      @keyframes td { 0%,80%,100%{transform:scale(0);opacity:.5} 40%{transform:scale(1);opacity:1} }
      @keyframes mhFadeIn { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
      .mh-msg-user { animation: mhFadeIn .2s ease; }
      .mh-msg-ai   { animation: mhFadeIn .2s ease; }
      .mh-msg-user {
        align-self: flex-end; max-width: 80%;
        background: var(--raised); border: 1px solid var(--line2);
        color: var(--text); padding: 10px 14px; border-radius: 16px 16px 4px 16px;
        font-size: 14px; line-height: 1.55;
      }
      .mh-msg-ai {
        align-self: flex-start; max-width: 85%;
        display: flex; gap: 10px; align-items: flex-start;
      }
      .mh-ai-avatar {
        width: 32px; height: 32px; border-radius: 50%; flex-shrink: 0; margin-top: 2px;
        background: linear-gradient(135deg,#1a1206,#3d2a10);
        border: 1.5px solid var(--gold); display: flex; align-items: center;
        justify-content: center; font-size: 15px;
      }
      .mh-ai-bubble {
        background: rgba(200,146,58,.07); border: 1px solid rgba(200,146,58,.15);
        color: var(--cream); padding: 12px 15px; border-radius: 4px 16px 16px 16px;
        font-size: 14px; line-height: 1.65;
      }
      .mh-cursor { display: inline-block; width: 2px; height: 1em; background: var(--gold); margin-left: 1px; animation: mhBlink .6s step-end infinite; vertical-align: text-bottom; }
      @keyframes mhBlink { 0%,100%{opacity:1} 50%{opacity:0} }
      .mh-thinking { color: var(--text3); font-size: 13px; font-style: italic; }
      #mh-input-wrap:focus-within { border-color: rgba(200,146,58,.5); box-shadow: 0 0 0 3px rgba(200,146,58,.08); }
      #mh-messages::-webkit-scrollbar { width: 3px; }
      #mh-messages::-webkit-scrollbar-thumb { background: var(--line2); border-radius: 2px; }
      #mh-chips::-webkit-scrollbar { display: none; }
      .mh-action-row { display: flex; gap: 8px; margin-top: 8px; flex-wrap: wrap; }
      .mh-action { background: rgba(200,146,58,.1); border: 1px solid rgba(200,146,58,.2); color: var(--gold); padding: 4px 11px; border-radius: 20px; font-size: 12px; cursor: pointer; transition: all .12s; }
      .mh-action:hover { background: rgba(200,146,58,.2); }
    `
    document.head.appendChild(s)
  }

  // Load history from DB, then show welcome or resume
  setTimeout(async () => {
    await mhLoadHistory()
  }, 200)
  setTimeout(() => {
    // mhLoadHistory handles welcome
    document.getElementById('mh-input')?.focus()
  }, 400)
}

// ─── Mr. House Chat Engine ─────────────────────────────────────────────────

// _mhHistory etc declared at top

async function mhLoadHistory() {
  // Load persisted history from Supabase
  try {
    const r = await fetch(BASE + '/functions/v1/alex-stream?action=history', {
        headers: { 'Authorization': 'Bearer ' + TOKEN, 'Content-Type': 'application/json' }
      })
    const data = await r.json()
    const hist = data?.history || []

    if (hist.length > 0) {
      // Restore conversation — hide chips since there's history
      const chips = document.getElementById('mh-chips')
      if (chips) chips.style.display = 'none'

      hist.forEach(m => {
        _mhHistory.push({ role: m.role, content: m.content })
        if (m.role === 'user') {
          mhAddUser(m.content)
        } else {
          mhAddAI(m.content)
        }
      })
      // Scroll to bottom
      setTimeout(mhScrollBottom, 100)
    } else {
      // No history — show welcome + maybe suggest valorar
      _mhShowWelcome()
    }
  } catch(e) {
    console.warn('Mr. House history load failed:', e)
    _mhShowWelcome()
  }
  _mhHistoryLoaded = true
}

async function _mhShowWelcome() {
  const name = USER?.user_metadata?.full_name?.split(' ')[0] || ''

  // Check if user has any properties
  let hasProps = false
  try {
    const props = await fn('props-v2')
    hasProps = Array.isArray(props) && props.length > 0
  } catch {}

  if (!hasProps) {
    // No properties — proactively suggest valorar
    mhAddAI(
      `¡Hola${name ? ', ' + name : ''}! 🏠 Soy Mr. House, tu agente inmobiliario IA. Veo que todavía no tienes ninguna propiedad registrada. ¿Quieres que te ayude a valorar tu piso? Es gratis y solo te lleva unos minutos.`,
      [
        { text: '📊 Valorar mi piso ahora', action: () => navigate('valorar') },
        { text: '❓ ¿Cómo funciona TasaIA?', action: () => mhSendText('¿Cómo funciona TasaIA y qué puedo hacer aquí?') },
      ]
    )
  } else {
    mhAddAI(
      `Hola${name ? ', ' + name : ''} 🏠 Soy Mr. House. Puedo ayudarte con valoraciones, análisis de anuncios, fiscalidad, hipotecas o cualquier duda del mercado inmobiliario. ¿En qué te ayudo?`,
      [
        { text: '📊 Valorar mi piso', action: () => navigate('valorar') },
        { text: '🔗 Analizar anuncio', action: () => navigate('analizar') },
      ]
    )
  }
  document.getElementById('mh-input')?.focus()
}

function mhAutoResize(el) {
  el.style.height = 'auto'
  el.style.height = Math.min(el.scrollHeight, 120) + 'px'
}

function mhScrollBottom() {
  const el = document.getElementById('mh-messages')
  if (el) el.scrollTop = el.scrollHeight
}

function mhAddUser(text) {
  const msgs = document.getElementById('mh-messages')
  if (!msgs) return
  const div = document.createElement('div')
  div.className = 'mh-msg-user'
  div.textContent = text
  msgs.appendChild(div)
  mhScrollBottom()
}

function mhAddAI(text, actions = []) {
  const msgs = document.getElementById('mh-messages')
  if (!msgs) return null

  const wrap = document.createElement('div')
  wrap.className = 'mh-msg-ai'

  const avatar = document.createElement('div')
  avatar.className = 'mh-ai-avatar'
  avatar.textContent = '🏠'

  const bubble = document.createElement('div')
  bubble.className = 'mh-ai-bubble'

  const textEl = document.createElement('span')
  textEl.textContent = text
  bubble.appendChild(textEl)

  if (actions.length) {
    const row = document.createElement('div')
    row.className = 'mh-action-row'
    actions.forEach(a => {
      const btn = document.createElement('button')
      btn.className = 'mh-action'
      btn.textContent = a.text
      btn.onclick = a.action
      row.appendChild(btn)
    })
    bubble.appendChild(row)
  }

  wrap.appendChild(avatar)
  wrap.appendChild(bubble)
  msgs.appendChild(wrap)
  mhScrollBottom()
  return { textEl, bubble }
}

function mhAddAIStream() {
  const msgs = document.getElementById('mh-messages')
  if (!msgs) return null

  const wrap = document.createElement('div')
  wrap.className = 'mh-msg-ai'

  const avatar = document.createElement('div')
  avatar.className = 'mh-ai-avatar'
  avatar.textContent = '🏠'

  const bubble = document.createElement('div')
  bubble.className = 'mh-ai-bubble'

  const textEl = document.createElement('span')
  const cursor = document.createElement('span')
  cursor.className = 'mh-cursor'

  bubble.appendChild(textEl)
  bubble.appendChild(cursor)
  wrap.appendChild(avatar)
  wrap.appendChild(bubble)
  msgs.appendChild(wrap)
  mhScrollBottom()

  return { textEl, cursor, bubble }
}

function mhSendChip(el, text) {
  // Hide chips after use
  const chips = document.getElementById('mh-chips')
  if (chips) chips.style.display = 'none'
  mhSendText(text)
}

async function mhClearHistory() {
  if (!confirm('¿Borrar todo el historial de conversación con Mr. House?')) return
  try {
    // Delete from DB via Supabase directly
    await fetch(BASE + '/rest/v1/mr_house_history?user_id=eq.' + USER?.id, {
      method: 'DELETE',
      headers: { 'Authorization': 'Bearer ' + TOKEN, 'apikey': ANON }
    })
  } catch {}
  _mhHistory = []
  const msgs = document.getElementById('mh-messages')
  if (msgs) msgs.innerHTML = ''
  const chips = document.getElementById('mh-chips')
  if (chips) chips.style.display = 'flex'
  _mhShowWelcome()
  notify('🗑 Historial borrado')
}

async function mhSend() {
  const input = document.getElementById('mh-input')
  const text = input?.value?.trim()
  if (!text || _mhStreaming) return
  input.value = ''
  input.style.height = 'auto'

  // Hide chips on first message
  const chips = document.getElementById('mh-chips')
  if (chips) chips.style.display = 'none'

  mhSendText(text)
}

async function mhSendText(text) {
  if (_mhStreaming) return
  _mhStreaming = true

  const sendBtn = document.getElementById('mh-send-btn')
  if (sendBtn) { sendBtn.style.background = 'var(--line2)'; sendBtn.style.cursor = 'not-allowed' }

  mhAddUser(text)
  _mhHistory.push({ role: 'user', content: text })

  // Typing indicator
  const msgs = document.getElementById('mh-messages')
  const typingWrap = document.createElement('div')
  typingWrap.className = 'mh-msg-ai'
  typingWrap.id = 'mh-typing'
  typingWrap.innerHTML = `
    <div class="mh-ai-avatar">🏠</div>
    <div class="mh-ai-bubble mh-thinking" style="padding:10px 14px">
      <span style="display:flex;gap:4px;align-items:center">
        <span style="width:6px;height:6px;border-radius:50%;background:var(--gold);animation:td 1s infinite"></span>
        <span style="width:6px;height:6px;border-radius:50%;background:var(--gold);animation:td 1s .2s infinite"></span>
        <span style="width:6px;height:6px;border-radius:50%;background:var(--gold);animation:td 1s .4s infinite"></span>
      </span>
    </div>`
  if (msgs) { msgs.appendChild(typingWrap); mhScrollBottom() }

  try {
    const context = {
      user_type: USER_TYPE || 'propietario',
      current_view: 'dashboard'
    }

    const resp = await fetch(BASE + '/functions/v1/alex-stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + TOKEN },
      body: JSON.stringify({ message: text, history: _mhHistory.slice(-10), context })
    })

    // Remove typing indicator
    document.getElementById('mh-typing')?.remove()

    if (!resp.ok) throw new Error('Error ' + resp.status)

    const streamEl = mhAddAIStream()
    if (!streamEl) throw new Error('No stream element')

    const reader = resp.body.getReader()
    const decoder = new TextDecoder()
    let fullText = ''
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue
        try {
          const evt = JSON.parse(line.slice(6))
          if (evt.type === 'thinking') {
            streamEl.textEl.textContent = evt.text
          } else if (evt.type === 'token') {
            fullText += evt.text
            streamEl.textEl.innerHTML = alexMd(fullText)
            mhScrollBottom()
          } else if (evt.type === 'report_updated') {
            // Insert reload banner below the streaming message
            window._mrHouseUpdatedAnalysisId = evt.analysis_id
            const banner = document.createElement('div')
            banner.style.cssText = 'margin-top:10px;padding:10px 14px;background:rgba(107,198,165,.12);border:1px solid rgba(107,198,165,.3);border-radius:10px;cursor:pointer;display:flex;align-items:center;gap:8px'
            banner.innerHTML = '<span style="font-size:16px">📋</span><div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:var(--sage)">Informe actualizado</div><div style="font-size:11px;color:var(--text3)">Ver los cambios en el informe de negociación →</div></div>'
            banner.onclick = function() { navigate('contrato-resultado') }
            const mhMsgs = document.getElementById('mh-msgs') || document.getElementById('alex-msgs')
            if (mhMsgs) { mhMsgs.appendChild(banner); mhScrollBottom() }
          } else if (evt.type === 'done') {
            fullText = evt.full_text || fullText
            streamEl.textEl.innerHTML = alexMd(fullText)
            streamEl.cursor.remove()
            _mhHistory.push({ role: 'assistant', content: fullText })
          } else if (evt.type === 'error') {
            streamEl.textEl.innerHTML = alexMd(evt.text)
            streamEl.cursor.remove()
          }
        } catch {}
      }
    }

  } catch (e) {
    document.getElementById('mh-typing')?.remove()
    mhAddAI('Lo siento, tuve un problema conectando. Inténtalo de nuevo.')
    console.error('Mr. House error:', e)
  } finally {
    _mhStreaming = false
    if (sendBtn) { sendBtn.style.background = ''; sendBtn.style.cursor = '' }
    document.getElementById('mh-input')?.focus()
  }
}


async function renderDashboardComprador() {
  renderDashboardPropietario()
}

function actionBtn(icon, title, sub, view, color) {
  return `<div onclick="navigate('${view}')" style="display:flex;align-items:center;gap:12px;padding:12px;background:var(--raised);border:1px solid var(--line2);border-radius:10px;cursor:pointer;transition:all .12s">
    <div style="font-size:22px;width:38px;height:38px;border-radius:9px;background:rgba(200,146,58,.1);display:flex;align-items:center;justify-content:center">${icon}</div>
    <div style="flex:1"><div style="font-size:13.5px;font-weight:600;color:var(--text)">${title}</div><div style="font-size:11px;color:var(--text3);margin-top:2px">${sub}</div></div>
    <div style="color:var(--${color});font-size:18px">→</div>
  </div>`
}

function actionCardPro(icon, title, sub, view) {
  return `<div onclick="navigate('${view}')" class="card" style="cursor:pointer;transition:all .12s">
    <div class="card-body" style="display:flex;align-items:center;gap:12px">
      <div style="font-size:24px;width:42px;height:42px;border-radius:10px;background:rgba(46,184,122,.1);display:flex;align-items:center;justify-content:center">${icon}</div>
      <div><div style="font-size:14px;font-weight:600;color:var(--text)">${title}</div><div style="font-size:12px;color:var(--text3);margin-top:3px">${sub}</div></div>
    </div>
  </div>`
}
