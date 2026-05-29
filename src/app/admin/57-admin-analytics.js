// ═══════════════════════════════════════════════════════════════════════════
//  ADMIN — ANALYTICS
// ═══════════════════════════════════════════════════════════════════════════

var _analyticsRange = _analyticsRange || '30d'  // var to avoid TDZ
var _analyticsData  = _analyticsData  || null

async function renderAdminAnalytics() {
  const mc = document.getElementById('main-content')
  mc.innerHTML = `
  <div class="view">
    <div class="view-head" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px">
      <div>
        <div class="view-title">📈 Analytics</div>
        <div class="view-sub">Origen de visitas, dispositivos, conversiones y comportamiento</div>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <!-- Range selector -->
        <div style="display:flex;background:var(--raised);border:1px solid var(--line);border-radius:8px;padding:3px;gap:2px">
          ${[['1d','Hoy'],['7d','7 días'],['30d','30 días'],['90d','90 días']].map(([v,l])=>`
            <button onclick="analyticsSetRange('${v}')" id="ar-${v}"
              style="padding:5px 12px;border:none;border-radius:6px;font-size:12px;cursor:pointer;font-family:DM Sans,sans-serif;transition:all .15s;
                     background:${(typeof _analyticsRange !== 'undefined' ? _analyticsRange : '30d')===v?'var(--surface)':'transparent'};
                     color:${_analyticsRange===v?'var(--gold)':'var(--text3)'};
                     box-shadow:${_analyticsRange===v?'0 1px 4px rgba(0,0,0,.3)':''}">${l}</button>
          `).join('')}
        </div>
        <button class="btn btn-ghost btn-sm" onclick="renderAdminAnalytics()">↺ Actualizar</button>
      </div>
    </div>
    <div id="analytics-body">
      <div class="loading-center" style="padding:80px"><div class="spinner"></div><div style="color:var(--text3);font-size:13px;margin-top:12px">Cargando datos...</div></div>
    </div>
  </div>`

  await analyticsLoad()
}

function analyticsSetRange(range) {
  _analyticsRange = range
  // Update button styles
  ;['1d','7d','30d','90d'].forEach(v => {
    const btn = document.getElementById('ar-'+v)
    if (!btn) return
    btn.style.background = v===range ? 'var(--surface)' : 'transparent'
    btn.style.color = v===range ? 'var(--gold)' : 'var(--text3)'
    btn.style.boxShadow = v===range ? '0 1px 4px rgba(0,0,0,.3)' : ''
  })
  analyticsLoad()
}

async function analyticsLoad() {
  const body = document.getElementById('analytics-body')
  if (!body) return
  body.innerHTML = '<div class="loading-center" style="padding:80px"><div class="spinner"></div></div>'

  try {
    const resp = await fetch(`${BASE}/functions/v1/analytics-stats`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: ANON, Authorization: `Bearer ${TOKEN}` },
      body: JSON.stringify({ range: _analyticsRange })
    })
    const d = await resp.json()
    if (!d.ok) throw new Error(d.error || 'Error loading stats')
    _analyticsData = d
    analyticsRender(body, d)
  } catch(e) {
    body.innerHTML = `
      <div class="empty">
        <div class="empty-icon">📊</div>
        <div class="empty-text">${e.message}</div>
        <div style="font-size:12px;color:var(--text3);margin-top:8px">
          ${e.message.includes('RLS') || e.message.includes('row') ? 'Error de permisos — verifica que seas admin.' : 'El sistema puede tardar unos minutos en cargar. Actualiza la página.'}
        </div>
        <button class="btn btn-ghost btn-sm" style="margin-top:12px" onclick="analyticsLoad()">↺ Reintentar</button>
      </div>`
  }
}

function analyticsRender(body, d) {
  // Defensive defaults so nothing crashes with sparse data
  const kpis      = d.kpis      || { totalViews:0, totalSessions:0, totalEvents:0, conversions:0, convRate:'0.0', viewsDelta:0, pwaCount:0, webCount:0 }
  const daily     = d.daily     || []
  const sources   = d.sources   || []
  const referrers = d.referrers || []
  const devices   = d.devices   || []
  const browsers  = d.browsers  || []
  const systems   = d.systems   || []
  const pages     = d.pages     || []
  const countries = d.countries || []
  const languages = d.languages || []
  const events    = d.events    || []
  const mediums   = d.mediums   || []
  const campaigns = d.campaigns || []
  const total = kpis.totalViews || 1

  const deltaColor = kpis.viewsDelta >= 0 ? 'var(--sage)' : 'var(--coral)'
  const deltaSign  = kpis.viewsDelta >= 0 ? '+' : ''

  try {
  body.innerHTML = `
  <!-- ── KPIs ── -->
  <div class="g4" style="margin-bottom:20px">
    ${[
      ['Visitas totales', kpis.totalViews, `${deltaSign}${kpis.viewsDelta}% vs periodo anterior`, deltaColor, '👁️'],
      ['Sesiones', kpis.totalSessions, 'Visitas únicas estimadas', 'var(--sky)', '🔗'],
      ['Conversiones', kpis.conversions, `Tasa: ${kpis.convRate}%`, 'var(--gold)', '🎯'],
      ['Via PWA', kpis.pwaCount, `${kpis.webCount} desde navegador`, 'var(--sage)', '📱'],
    ].map(([label, value, note, color, icon]) => `
      <div class="kpi" style="border-left:3px solid ${color}">
        <div class="kpi-label" style="display:flex;align-items:center;gap:6px"><span>${icon}</span>${label}</div>
        <div class="kpi-value" style="color:${color}">${(value||0).toLocaleString()}</div>
        <div class="kpi-note" style="color:${color==='var(--gold)'?'var(--text3)':color};opacity:.8">${note}</div>
      </div>`).join('')}
  </div>

  <!-- ── Gráfico diario ── -->
  <div class="card" style="margin-bottom:16px">
    <div class="card-header">
      <div class="card-title">📆 Visitas por día</div>
      <div style="display:flex;gap:14px;font-size:11px;color:var(--text3)">
        <span><span style="display:inline-block;width:10px;height:10px;background:var(--gold);border-radius:50%;margin-right:4px;vertical-align:middle"></span>Visitas</span>
        <span><span style="display:inline-block;width:10px;height:10px;background:var(--sky);border-radius:50%;margin-right:4px;vertical-align:middle"></span>Sesiones</span>
      </div>
    </div>
    <div class="card-body" style="padding:0 18px 18px">
      ${analyticsLineChart(daily)}
    </div>
  </div>

  <div class="g2" style="margin-bottom:16px">
    <!-- ── Fuentes de tráfico ── -->
    <div class="card">
      <div class="card-header"><div class="card-title">🌐 Fuentes de tráfico</div></div>
      <div class="card-body">
        ${analyticsBarList(sources, 'count', total, [
          ['Búsqueda orgánica','var(--sage)'],
          ['Directo','var(--gold)'],
          ['Social','var(--sky)'],
          ['Referral','var(--amber)'],
        ])}
      </div>
    </div>

    <!-- ── Dispositivos ── -->
    <div class="card">
      <div class="card-header"><div class="card-title">📱 Dispositivos</div></div>
      <div class="card-body">
        ${analyticsDonut(devices)}
        <div style="margin-top:16px">
          ${analyticsMiniList(browsers, 'Navegador')}
        </div>
      </div>
    </div>
  </div>

  <div class="g2" style="margin-bottom:16px">
    <!-- ── Páginas ── -->
    <div class="card">
      <div class="card-header"><div class="card-title">📄 Secciones más visitadas</div></div>
      <div class="card-body">
        ${analyticsBarList(pages.map(p=>{
          const VIEW_LABELS = {'/?view=dashboard':'Dashboard','/?view=valorar':'Valorar mi piso','/?view=analizar':'Analizar anuncio','/?view=marketplace':'Marketplace','/?view=informes':'Historial','/?view=mis-analisis':'Mis análisis','/?view=mis-propiedades':'Mis propiedades','/?view=perfil':'Perfil','/?view=pricing':'Precios','/?view=noticias':'Noticias','/?view=rentabilidad':'Rentabilidad','/?view=alertas':'Alertas','/?view=supercalculadora':'Supercalculadora','/':'Inicio (no auth)'}
          return {name: VIEW_LABELS[p.page]||p.page, count: p.count}
        }), 'count', total)}
      </div>
    </div>

    <!-- ── Países ── -->
    <div class="card">
      <div class="card-header"><div class="card-title">🌍 Países</div></div>
      <div class="card-body">
        ${analyticsCountryList(countries)}
      </div>
    </div>
  </div>

  <div class="g2" style="margin-bottom:16px">
    <!-- ── Referrers ── -->
    <div class="card">
      <div class="card-header"><div class="card-title">🔗 Referrers</div></div>
      <div class="card-body">
        ${referrers.length
          ? analyticsBarList(referrers.map(r=>({name:r.domain,count:r.count})), 'count', total)
          : '<div class="empty" style="padding:20px"><div class="empty-icon">🔗</div><div class="empty-text" style="font-size:12px">Sin referrers (tráfico directo)</div></div>'}
      </div>
    </div>

    <!-- ── UTM Campaigns ── -->
    <div class="card">
      <div class="card-header"><div class="card-title">📢 Campañas UTM</div></div>
      <div class="card-body">
        ${campaigns.length
          ? analyticsBarList(campaigns.map(c=>({name:c.name,count:c.count})), 'count', campaigns.reduce((a,c)=>a+c.count,0))
          : `<div class="empty" style="padding:20px">
              <div class="empty-icon">📢</div>
              <div class="empty-text" style="font-size:12px">Sin UTMs detectados</div>
              <div style="font-size:11px;color:var(--text3);margin-top:8px">Añade <code style="background:var(--raised);padding:1px 5px;border-radius:4px">?utm_source=google&utm_medium=cpc</code> a tus URLs</div>
            </div>`}
      </div>
    </div>
  </div>

  <div class="g2" style="margin-bottom:16px">
    <!-- ── Sistemas operativos ── -->
    <div class="card">
      <div class="card-header"><div class="card-title">💻 Sistemas operativos</div></div>
      <div class="card-body">
        ${analyticsBarList(systems, 'count', systems.reduce((a,s)=>a+s.count,0)||1)}
      </div>
    </div>

    <!-- ── Idiomas / Conversiones ── -->
    <div class="card">
      <div class="card-header"><div class="card-title">🌐 Idiomas y eventos</div></div>
      <div class="card-body">
        <div style="font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:.8px;margin-bottom:10px">Idioma preferido</div>
        ${analyticsBarList(languages.map(l=>({
          name: l.lang==='es'?'🇪🇸 Español':l.lang==='en'?'🇬🇧 English':l.lang==='fr'?'🇫🇷 Français':l.lang==='it'?'🇮🇹 Italiano':l.lang==='de'?'🇩🇪 Deutsch':l.lang,
          count: l.count
        })), 'count', languages.reduce((a,l)=>a+l.count,0)||1)}
        ${events.length ? `
          <div style="font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:.8px;margin:16px 0 10px">Eventos de conversión</div>
          ${analyticsBarList(events.map(e=>({
            name: {
              valuation_complete:'✅ Valoración completada',
              checkout_start:'💳 Inicio pago',
              listing_published:'🏪 Anuncio publicado',
              register:'👤 Registro',
              login:'🔑 Login',
              analysis_complete:'🔍 Análisis completado',
              doc_pack_uploaded:'📄 Pack documentos',
            }[e.name]||e.name,
            count:e.count
          })), 'count', events.reduce((a,e)=>a+e.count,0)||1, [
            ['Valoración','var(--sage)'],['pago','var(--gold)'],['Anuncio','var(--sky)'],['Registro','var(--amber)'],['Análisis','var(--coral)']
          ])}
        ` : ''}
      </div>
    </div>
  </div>

  <!-- ── Tabla de sesiones recientes ── -->
  <div class="card">
    <div class="card-header">
      <div class="card-title">🕐 Sesiones recientes (en tiempo real)</div>
      <button class="btn btn-ghost btn-sm" onclick="analyticsLoadRecentSessions()">Cargar →</button>
    </div>
    <!-- ── Eventos de conversión ── -->
    <div class="card" style="margin-bottom:16px">
      <div class="card-header"><div class="card-title">🎯 Eventos de conversión</div></div>
      <div class="card-body">
        ${events.length
          ? analyticsBarList(events.map(e=>({
              name: {
                'register':'Registro usuario','login':'Inicio sesión',
                'valuation_complete':'Valoración completada',
                'analysis_complete':'Análisis completado',
                'checkout_intent':'Intento de pago',
                'doc_pack_paid':'Pack docs pagado',
                'listing_published':'Anuncio publicado',
              }[e.name]||e.name, count: e.count
            })), 'count', events.reduce((a,e)=>a+e.count,0))
          : '<div style="text-align:center;padding:20px;color:var(--text3);font-size:13px">Sin eventos registrados en este período<br><span style="font-size:11px">Los eventos se generan al completar valoraciones, análisis y pagos</span></div>'
        }
      </div>
    </div>

    <div id="analytics-sessions-table">
      <div style="padding:20px;text-align:center;font-size:12px;color:var(--text3)">Pulsa "Cargar" para ver las últimas sesiones</div>
    </div>
  </div>`
  } catch(renderErr) {
    console.error('analyticsRender error:', renderErr)
    body.innerHTML = '<div class="empty"><div class="empty-icon">⚠️</div><div class="empty-text">Error al mostrar analytics: ' + renderErr.message + '</div><button class="btn btn-ghost btn-sm" onclick="analyticsLoad()">↺ Reintentar</button></div>'
  }
}

// ── Gráfico de líneas SVG ──────────────────────────────────────────────────
function analyticsLineChart(daily) {
  if (!daily || daily.length === 0) {
    return '<div style="height:120px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:var(--text3);font-size:13px;gap:8px"><span style="font-size:24px">📊</span>Aún no hay datos de visitas para este período<br><span style="font-size:11px">Se empezarán a recoger al desplegar el tracking script</span></div>'
  }
  // Necesitamos mínimo 2 puntos para el path — duplicar si solo hay 1
  if (daily.length === 1) {
    daily = [daily[0], {...daily[0], day: daily[0].day + '_dup'}]
  }

  const W = 520, H = 120, PAD = { t: 10, r: 20, b: 30, l: 36 }
  const cW = W - PAD.l - PAD.r
  const cH = H - PAD.t - PAD.b

  const maxV = Math.max(...daily.map(d => d.views), 1)
  const maxS = Math.max(...daily.map(d => d.sessions), 1)
  const max  = Math.max(maxV, maxS)

  const xScale = (i) => PAD.l + (i / Math.max(daily.length - 1, 1)) * cW
  const yScale = (v) => PAD.t + cH - (v / max) * cH

  // Paths
  const viewsPath  = daily.map((d, i) => `${i===0?'M':'L'}${xScale(i).toFixed(1)},${yScale(d.views).toFixed(1)}`).join(' ')
  const sessPath   = daily.map((d, i) => `${i===0?'M':'L'}${xScale(i).toFixed(1)},${yScale(d.sessions).toFixed(1)}`).join(' ')
  
  // Area fill
  const viewsArea  = `${viewsPath} L${xScale(daily.length-1).toFixed(1)},${(PAD.t+cH).toFixed(1)} L${PAD.l},${(PAD.t+cH).toFixed(1)} Z`

  // X axis labels (show ~6 labels max)
  const step = Math.max(1, Math.floor(daily.length / 6))
  const xLabels = daily.filter((_, i) => i % step === 0 || i === daily.length - 1).map((d, _, arr) => {
    const i = daily.indexOf(d)
    const date = new Date(d.day)
    const label = date.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' })
    return `<text x="${xScale(i).toFixed(1)}" y="${H}" text-anchor="middle" style="font-size:10px;fill:var(--text3);font-family:DM Sans,sans-serif">${label}</text>`
  }).join('')

  // Y axis labels
  const yLabels = [0, Math.round(max/2), max].map(v =>
    `<text x="${PAD.l - 4}" y="${(yScale(v)+4).toFixed(1)}" text-anchor="end" style="font-size:10px;fill:var(--text3);font-family:DM Mono,monospace">${v}</text>`
  ).join('')

  // Grid lines
  const grid = [0, 0.25, 0.5, 0.75, 1].map(f =>
    `<line x1="${PAD.l}" y1="${(PAD.t + cH * (1-f)).toFixed(1)}" x2="${W-PAD.r}" y2="${(PAD.t + cH * (1-f)).toFixed(1)}" stroke="var(--line)" stroke-width="1" stroke-dasharray="3,3"/>`
  ).join('')

  // Dots on data points (only if few)
  const dots = daily.length <= 15 ? daily.map((d, i) =>
    `<circle cx="${xScale(i).toFixed(1)}" cy="${yScale(d.views).toFixed(1)}" r="3" fill="var(--gold)" stroke="var(--surface)" stroke-width="1.5"/>
     <circle cx="${xScale(i).toFixed(1)}" cy="${yScale(d.sessions).toFixed(1)}" r="2.5" fill="var(--sky)" stroke="var(--surface)" stroke-width="1.5"/>`
  ).join('') : ''

  return `
  <div style="overflow-x:auto">
  <svg viewBox="0 0 ${W} ${H+4}" xmlns="http://www.w3.org/2000/svg" style="width:100%;min-width:280px;max-width:${W}px">
    <defs>
      <linearGradient id="grad-views" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="var(--gold)" stop-opacity=".25"/>
        <stop offset="100%" stop-color="var(--gold)" stop-opacity=".02"/>
      </linearGradient>
    </defs>
    ${grid}
    <!-- Area fill -->
    <path d="${viewsArea}" fill="url(#grad-views)"/>
    <!-- Lines -->
    <path d="${viewsPath}" fill="none" stroke="var(--gold)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="${sessPath}"  fill="none" stroke="var(--sky)"  stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="4,2"/>
    <!-- Dots -->
    ${dots}
    <!-- Labels -->
    ${yLabels}
    ${xLabels}
  </svg>
  </div>`
}

// ── Bar list (fuentes, páginas, etc.) ─────────────────────────────────────
function analyticsBarList(items, countKey = 'count', total = 1, colorMap = []) {
  if (!items?.length) return '<div style="color:var(--text3);font-size:13px;text-align:center;padding:20px">Sin datos</div>'

  const colors = ['var(--gold)', 'var(--sky)', 'var(--sage)', 'var(--amber)', 'var(--coral)', 'var(--text3)']

  return items.slice(0, 8).map((item, i) => {
    const value = item[countKey] || 0
    const pct   = Math.max(1, Math.round(value / total * 100))
    const name  = item.name || item.page || '—'

    // Find custom color if defined
    let color = colors[i % colors.length]
    if (colorMap.length) {
      const match = colorMap.find(([k]) => name.toLowerCase().includes(k.toLowerCase()))
      if (match) color = match[1]
    }

    const truncName = name.length > 32 ? name.slice(0, 30) + '…' : name

    return `
    <div style="margin-bottom:8px">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:3px">
        <div style="font-size:12.5px;color:var(--text2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1;margin-right:8px" title="${name}">${truncName}</div>
        <div style="font-size:11.5px;color:var(--text3);font-family:DM Mono,monospace;flex-shrink:0">${value.toLocaleString()} (${pct}%)</div>
      </div>
      <div style="height:5px;background:var(--line);border-radius:3px;overflow:hidden">
        <div style="width:${pct}%;height:100%;background:${color};border-radius:3px;transition:width .6s cubic-bezier(.34,1.1,.64,1)"></div>
      </div>
    </div>`
  }).join('')
}

// ── Donut chart SVG (dispositivos) ────────────────────────────────────────
function analyticsDonut(devices) {
  if (!devices?.length) return '<div style="color:var(--text3);text-align:center;padding:12px;font-size:13px">Sin datos</div>'

  const total = devices.reduce((a, d) => a + d.count, 0) || 1
  const colors = { mobile: 'var(--gold)', desktop: 'var(--sky)', tablet: 'var(--sage)', unknown: 'var(--line2)' }
  const icons  = { mobile: '📱', desktop: '💻', tablet: '⬛', unknown: '❓' }

  // Simple proportional bars instead of SVG donut (more reliable cross-client)
  const items = [...devices].sort((a, b) => b.count - a.count)

  return `
  <div style="display:flex;gap:16px;align-items:center">
    <!-- Visual bars -->
    <div style="flex:1">
      ${items.map(d => {
        const pct = Math.round(d.count / total * 100)
        const color = colors[d.name] || 'var(--text3)'
        const icon  = icons[d.name] || '📊'
        return `
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">
          <span style="font-size:16px;width:20px">${icon}</span>
          <div style="flex:1">
            <div style="display:flex;justify-content:space-between;margin-bottom:3px">
              <span style="font-size:12px;color:var(--text2);text-transform:capitalize">${d.name}</span>
              <span style="font-size:11.5px;color:var(--text3);font-family:DM Mono,monospace">${pct}%</span>
            </div>
            <div style="height:8px;background:var(--line);border-radius:4px;overflow:hidden">
              <div style="width:${pct}%;height:100%;background:${color};border-radius:4px;transition:width .6s"></div>
            </div>
          </div>
          <span style="font-size:11px;color:var(--text3);width:40px;text-align:right;font-family:DM Mono,monospace">${d.count}</span>
        </div>`
      }).join('')}
    </div>
  </div>`
}

// ── Mini list (browsers, etc.) ─────────────────────────────────────────────
function analyticsMiniList(items, label = '') {
  if (!items?.length) return ''
  const total = items.reduce((a, d) => a + d.count, 0) || 1
  return `
  <div style="font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:.8px;margin-bottom:8px">${label}</div>
  ${items.slice(0, 5).map(d => `
    <div style="display:flex;align-items:center;justify-content:space-between;padding:5px 0;border-bottom:1px solid var(--line)">
      <span style="font-size:12.5px;color:var(--text2)">${d.name}</span>
      <div style="display:flex;align-items:center;gap:8px">
        <div style="width:60px;height:4px;background:var(--line);border-radius:2px;overflow:hidden">
          <div style="width:${Math.round(d.count/total*100)}%;height:100%;background:var(--gold);border-radius:2px"></div>
        </div>
        <span style="font-size:11px;color:var(--text3);font-family:DM Mono,monospace;width:32px;text-align:right">${d.count}</span>
      </div>
    </div>`).join('')}`
}

// ── País list con banderas ─────────────────────────────────────────────────
function analyticsCountryList(countries) {
  if (!countries?.length) return '<div style="color:var(--text3);text-align:center;padding:20px;font-size:13px">Sin datos de país<br><span style="font-size:11px">Los datos geográficos llegan via headers de Vercel/Cloudflare</span></div>'

  const total = countries.reduce((a, c) => a + c.count, 0) || 1
  const flags = { ES:'🇪🇸',GB:'🇬🇧',US:'🇺🇸',DE:'🇩🇪',FR:'🇫🇷',IT:'🇮🇹',PT:'🇵🇹',MX:'🇲🇽',AR:'🇦🇷',CO:'🇨🇴',CL:'🇨🇱',PE:'🇵🇪',CA:'🇨🇦',AU:'🇦🇺',NL:'🇳🇱',BE:'🇧🇪',CH:'🇨🇭',AT:'🇦🇹',PL:'🇵🇱',BR:'🇧🇷',RO:'🇷🇴' }
  const names = { ES:'España',GB:'Reino Unido',US:'Estados Unidos',DE:'Alemania',FR:'Francia',IT:'Italia',PT:'Portugal',MX:'México',AR:'Argentina',CO:'Colombia',CL:'Chile',PE:'Perú',CA:'Canadá',AU:'Australia',NL:'Países Bajos',BE:'Bélgica',CH:'Suiza',AT:'Austria',PL:'Polonia',BR:'Brasil',RO:'Rumanía' }

  return countries.slice(0, 8).map((c, i) => {
    const pct   = Math.round(c.count / total * 100)
    const flag  = flags[c.code] || '🌍'
    const name  = names[c.code] || c.code
    return `
    <div style="margin-bottom:8px">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:3px">
        <div style="font-size:12.5px;color:var(--text2);display:flex;align-items:center;gap:6px">
          <span style="font-size:16px">${flag}</span>${name}
        </div>
        <div style="font-size:11.5px;color:var(--text3);font-family:DM Mono,monospace">${c.count} (${pct}%)</div>
      </div>
      <div style="height:5px;background:var(--line);border-radius:3px;overflow:hidden">
        <div style="width:${pct}%;height:100%;background:var(--gold);border-radius:3px;transition:width .6s"></div>
      </div>
    </div>`
  }).join('')
}

// ── Tabla de sesiones recientes ────────────────────────────────────────────
async function analyticsLoadRecentSessions() {
  const container = document.getElementById('analytics-sessions-table')
  if (!container) return
  container.innerHTML = '<div class="loading-center" style="padding:20px"><div class="spinner"></div></div>'

  try {
    const resp = await fetch(`${BASE}/rest/v1/analytics_sessions?select=*&order=created_at.desc&limit=20`, {
      headers: { apikey: ANON, Authorization: `Bearer ${TOKEN}` }
    })
    const sessions = await resp.json()

    if (!sessions?.length) {
      container.innerHTML = '<div style="padding:20px;text-align:center;color:var(--text3);font-size:13px">Sin sesiones registradas todavía</div>'
      return
    }

    const flags = { ES:'🇪🇸',GB:'🇬🇧',US:'🇺🇸',DE:'🇩🇪',FR:'🇫🇷',IT:'🇮🇹',PT:'🇵🇹',MX:'🇲🇽',AR:'🇦🇷',CO:'🇨🇴' }
    const devIcons = { mobile:'📱', desktop:'💻', tablet:'⬛' }

    container.innerHTML = `
    <div style="overflow-x:auto">
      <table style="width:100%;border-collapse:collapse">
        <thead>
          <tr style="border-bottom:2px solid var(--line)">
            ${['Sesión','Fuente','Dispositivo','País','PWA','Convertido','Inicio'].map(h=>
              `<th style="text-align:left;padding:9px 14px;font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:.8px;font-weight:600;white-space:nowrap">${h}</th>`
            ).join('')}
          </tr>
        </thead>
        <tbody>
          ${sessions.map(s => {
            const d = new Date(s.started_at)
            const time = d.toLocaleString('es-ES',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})
            const sid = s.session_id.slice(0,8)+'…'
            const src = s.utm_source || s.referrer_domain || 'Directo'
            const flag = flags[s.country] || '🌍'
            const devIcon = devIcons[s.device_type] || '💻'
            return `<tr style="border-bottom:1px solid var(--line)">
              <td style="padding:9px 14px;font-size:11px;color:var(--text3);font-family:DM Mono,monospace">${sid}</td>
              <td style="padding:9px 14px;font-size:12.5px;color:var(--text2)">${src.length>20?src.slice(0,18)+'…':src}</td>
              <td style="padding:9px 14px;font-size:14px">${devIcon}</td>
              <td style="padding:9px 14px;font-size:14px">${flag} <span style="font-size:11px;color:var(--text3)">${s.country||'—'}</span></td>
              <td style="padding:9px 14px;font-size:12px">${s.is_pwa?'<span style="color:var(--sage)">✅</span>':'—'}</td>
              <td style="padding:9px 14px">
                ${s.converted
                  ? `<span style="background:rgba(200,146,58,.15);color:var(--gold);font-size:11px;padding:2px 7px;border-radius:8px">${s.conversion_type||'✓'}</span>`
                  : '<span style="color:var(--text3);font-size:12px">—</span>'}
              </td>
              <td style="padding:9px 14px;font-size:11.5px;color:var(--text3)">${time}</td>
            </tr>`
          }).join('')}
        </tbody>
      </table>
    </div>`
  } catch(e) {
    container.innerHTML = `<div style="padding:20px;text-align:center;color:var(--coral);font-size:13px">Error: ${e.message}</div>`
  }
}


// Detectar código de referido en URL (?ref=XXXX o /ref/XXXX)
;(function detectReferralCode() {
  const params = new URLSearchParams(location.search)
  const urlCode = params.get('ref') || params.get('referral')
  const pathMatch = location.pathname.match(/^\/ref\/([A-Z0-9-]+)$/i)
  const code = (urlCode || (pathMatch && pathMatch[1]) || '').toUpperCase().trim()
  if (code) {
    try {
      sessionStorage.setItem('ti_ref', code)
      // Show badge in form
      setTimeout(() => {
        const badge = document.getElementById('ref-badge')
        if (badge) { badge.style.display = 'flex'; badge.querySelector('.ref-code').textContent = code }
      }, 800)
    } catch(e) {}
  }
})()

