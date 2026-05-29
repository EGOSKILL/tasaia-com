// ═══════════════════════════════════════════════════════
//  PORTALES — Buscador de portales validados
// ═══════════════════════════════════════════════════════
async function renderPortales() {
  const mc = document.getElementById('main-content')
  showBubble('db-alex','Aquí tienes todos los portales inmobiliarios validados en TasaIA. Pega cualquier URL de estos portales en "Analizar anuncio" y lo analizo al instante con datos reales de mercado.', ['¿Cómo analizo un anuncio?','¿Cuál es el mejor portal?'])

  mc.innerHTML = `
  <div class="view">
    <div class="view-head">
      <div class="view-title">🌐 Portales validados</div>
      <div class="view-sub">80+ portales inmobiliarios compatibles con TasaIA — copia cualquier URL y analízala al instante</div>
    </div>

    <!-- BUSCADOR -->
    <div class="card" style="margin-bottom:16px">
      <div class="card-body" style="padding:14px">
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
          <input id="portal-search" type="text" placeholder="🔍 Buscar portal... (Fotocasa, SeLoger, Immobiliare...)"
            style="flex:1;min-width:200px;background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:10px 14px;border-radius:9px;font-size:13px;outline:none;font-family:DM Sans,sans-serif"
            oninput="filterPortales(this.value)">
          <div style="display:flex;gap:6px;flex-wrap:wrap" id="country-filters">
            <button class="btn btn-primary btn-sm pf-btn active" onclick="filterByCountry('')">Todos</button>
            <button class="btn btn-ghost btn-sm pf-btn" onclick="filterByCountry('ES')">🇪🇸 España</button>
            <button class="btn btn-ghost btn-sm pf-btn" onclick="filterByCountry('FR')">🇫🇷 Francia</button>
            <button class="btn btn-ghost btn-sm pf-btn" onclick="filterByCountry('IT')">🇮🇹 Italia</button>
            <button class="btn btn-ghost btn-sm pf-btn" onclick="filterByCountry('DE')">🇩🇪 Alemania</button>
          </div>
        </div>
        <div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap" id="city-filters">
          ${['Todos','Barcelona','Madrid','Valencia','San Sebastián','Zaragoza','París','Milán','Roma','Venecia','Berlín'].map((c,i)=>
            `<button class="btn btn-ghost btn-sm cf-btn${i===0?' active':''}" onclick="filterByCity('${i===0?'':c}')" style="font-size:11px">${c}</button>`
          ).join('')}
        </div>
      </div>
    </div>

    <!-- STATS RÁPIDOS -->
    <div class="g4" style="margin-bottom:16px" id="portal-stats">
      <div class="kpi kpi-sky"><div class="kpi-label">Portales activos</div><div class="kpi-value" id="stat-total">—</div><div class="kpi-note">compatibles con TasaIA</div></div>
      <div class="kpi kpi-sage"><div class="kpi-label">España</div><div class="kpi-value" id="stat-es">—</div><div class="kpi-note">portales nacionales y locales</div></div>
      <div class="kpi kpi-gold"><div class="kpi-label">Europa</div><div class="kpi-value" id="stat-eu">—</div><div class="kpi-note">FR + IT + DE</div></div>
      <div class="kpi kpi-coral"><div class="kpi-label">Tasa éxito media</div><div class="kpi-value" id="stat-rate">—</div><div class="kpi-note">extracción de datos</div></div>
    </div>

    <!-- GRID DE PORTALES -->
    <div id="portales-grid">
      <div class="loading-center" style="padding:60px">
        <div class="spinner" style="width:24px;height:24px;border-width:2px"></div>
        <div style="margin-top:10px;color:var(--text2);font-size:13px">Cargando portales...</div>
      </div>
    </div>
  </div>`

  // Cargar portales + estado de scraping
  try {
    const [data, statusData] = await Promise.all([
      fn('portales'),
      fn('test-portals')  // Estado guardado en BD
    ])
    const portals = data.portals || []
    // Enriquecer con estado de scraping
    const statusMap = {}
    if (Array.isArray(statusData)) {
      statusData.forEach(s => { statusMap[s.domain] = s })
    }
    window._allPortals = portals.map(p => ({
      ...p,
      scraping_status: statusMap[p.domain]?.scraping_status || 'unknown',
      scraping_method: statusMap[p.domain]?.scraping_method || p.scraping_method,
      test_response_ms: statusMap[p.domain]?.test_response_ms || null
    }))
    // Ordenar: ok primero, luego partial, luego unknown, luego blocked
    const order = {ok:0, partial:1, unknown:2, blocked:3}
    window._allPortals.sort((a,b) => {
      if (a.country !== b.country) return a.country.localeCompare(b.country)
      return (order[a.scraping_status]||2) - (order[b.scraping_status]||2)
    })
    renderPortalesGrid(window._allPortals)
    // Stats
    const es = window._allPortals.filter(p=>p.country==='ES').length
    const eu = window._allPortals.filter(p=>p.country!=='ES').length
    const okCount = window._allPortals.filter(p=>p.scraping_status==='ok').length
    document.getElementById('stat-total').textContent = window._allPortals.length
    document.getElementById('stat-es').textContent = es
    document.getElementById('stat-eu').textContent = eu
    document.getElementById('stat-rate').textContent = okCount + ' ✅'
    document.getElementById('stat-rate').nextElementSibling && (document.querySelector('#portal-stats .kpi:last-child .kpi-note').textContent = 'con acceso verificado')
  } catch(e) {
    document.getElementById('portales-grid').innerHTML = `<div class="empty"><div class="empty-icon">⚠️</div><div>Error cargando portales</div></div>`
  }
}

function renderPortalesGrid(portals) {
  const grid = document.getElementById('portales-grid')
  if (!grid) return
  if (!portals.length) {
    grid.innerHTML = `<div class="empty"><div class="empty-icon">🔍</div><div class="empty-text">No hay portales con esos filtros</div></div>`
    return
  }

  // Agrupar por país
  const countries = { ES:'🇪🇸 España', FR:'🇫🇷 Francia', IT:'🇮🇹 Italia', DE:'🇩🇪 Alemania' }
  const grouped = {}
  portals.forEach(p => {
    if (!grouped[p.country]) grouped[p.country] = []
    grouped[p.country].push(p)
  })

  const methodIcon = (m) => m==='idealista_api'?'🔑':m==='scrapingbee'?'⚡':'🔍'
  const methodLabel = (m) => m==='idealista_api'?'API Oficial':m==='scrapingbee'?'Extracción directa':'Web Search'
  const methodColor = (m) => m==='idealista_api'?'sage':m==='scrapingbee'?'sky':'amber'
  const rateColor = (r) => r>=85?'sage':r>=70?'sky':r>=50?'amber':'coral'

  grid.innerHTML = Object.entries(countries).filter(([c])=>grouped[c]).map(([country, label]) => `
    <div style="margin-bottom:24px">
      <div style="font-size:13px;font-weight:600;color:var(--text);margin-bottom:10px;display:flex;align-items:center;gap:8px">
        ${label}
        <span style="font-size:11px;color:var(--text3);font-weight:400">${grouped[country].length} portales</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:10px">
        ${grouped[country].map(p => `
        <div class="card" style="padding:0;overflow:hidden;transition:all .15s;cursor:default;${p.scraping_status==='blocked'?'opacity:.65':''}${p.scraping_status==='ok'?'border-color:rgba(46,184,122,.3)':''}"
            
            >
          ${p.scraping_status==='ok'?`
          <div style="background:rgba(46,184,122,.07);border-bottom:1px solid rgba(46,184,122,.15);padding:5px 12px;display:flex;align-items:center;gap:5px">
            <span style="width:6px;height:6px;border-radius:50%;background:#2eb87a;display:inline-block"></span>
            <span style="font-size:10px;color:#2eb87a;font-weight:600;letter-spacing:.3px">COMPATIBLE · VÍA ${(p.scraping_method||'jina').toUpperCase()}</span>
            ${p.test_response_ms?`<span style="font-size:10px;color:var(--text3);margin-left:auto">${p.test_response_ms}ms</span>`:''}
          </div>`:p.scraping_status==='partial'?`
          <div style="background:rgba(224,144,32,.07);border-bottom:1px solid rgba(224,144,32,.15);padding:5px 12px;display:flex;align-items:center;gap:5px">
            <span style="width:6px;height:6px;border-radius:50%;background:#e09020;display:inline-block"></span>
            <span style="font-size:10px;color:#e09020;font-weight:600;letter-spacing:.3px">ACCESO PARCIAL</span>
          </div>`:p.scraping_status==='blocked'?`
          <div style="background:rgba(224,86,66,.07);border-bottom:1px solid rgba(224,86,66,.15);padding:5px 12px;display:flex;align-items:center;gap:5px">
            <span style="width:6px;height:6px;border-radius:50%;background:#e05642;display:inline-block"></span>
            <span style="font-size:10px;color:#e05642;font-weight:600;letter-spacing:.3px">ACTIVO PRÓXIMAMENTE</span>
          </div>`:''}
          <div style="padding:14px 16px">
            <div style="display:flex;align-items:flex-start;gap:10px;margin-bottom:8px">
              <div style="width:36px;height:36px;border-radius:9px;background:var(--raised);border:1px solid var(--line);display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:16px">
                ${p.scraping_status==='ok'?'✅':p.scraping_status==='blocked'?'🔒':p.scraping_status==='partial'?'⚡':'🌐'}
              </div>
              <div style="flex:1;min-width:0">
                <div style="font-size:13px;font-weight:600;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.name}</div>
                <div style="font-size:11px;color:var(--text3)">${p.domain}</div>
              </div>
              <span class="tag t${rateColor(p.success_rate_pct)}" style="flex-shrink:0;font-size:10px">${p.success_rate_pct}%</span>
            </div>

            <div style="display:flex;align-items:center;gap:6px;margin-bottom:10px">
              <span class="tag t${methodColor(p.scraping_method)}" style="font-size:10px">
                ${methodIcon(p.scraping_method)} ${methodLabel(p.scraping_method)}
              </span>
              ${p.requires_js?'<span class="tag tz" style="font-size:10px">JS</span>':''}
            </div>

            ${p.cities?.length ? `
            <div style="font-size:10px;color:var(--text3);margin-bottom:10px;line-height:1.4">
              📍 ${p.cities.slice(0,4).join(' · ')}${p.cities.length>4?` +${p.cities.length-4}`:''}
            </div>` : ''}

            ${p.notes ? `<div style="font-size:11px;color:var(--text3);line-height:1.4;margin-bottom:10px;font-style:italic">${p.notes}</div>` : ''}

            <div style="display:flex;gap:6px">
              ${p.scraping_status==='blocked' ? `
              <button disabled style="flex:1;padding:8px;border-radius:8px;background:var(--raised);border:1px solid var(--line);font-size:12px;color:var(--text3);cursor:not-allowed;font-family:DM Sans,sans-serif;opacity:.5">
                🔒 Próximamente
              </button>` : `
              <button
                 data-domain="${p.domain}" data-name="${p.name}" data-country="${p.country}"
                 onclick="visitPortalBtn(this)"
                 style="flex:1;display:flex;align-items:center;justify-content:center;gap:5px;padding:8px;border-radius:8px;background:var(--raised);border:1px solid var(--line);font-size:12px;color:var(--text2);cursor:pointer;transition:all .12s;font-family:DM Sans,sans-serif"
                
                >
                Ir al portal ↗
              </button>`}
              <button onclick="copyPortalTip('${p.domain}')"
                style="padding:8px 12px;border-radius:8px;background:rgba(200,146,58,.1);border:1px solid rgba(200,146,58,.2);font-size:12px;color:var(--gold);cursor:pointer;transition:all .12s"
                title="Copiar URL">
                📋
              </button>
            </div>
          </div>
        </div>`).join('')}
      </div>
    </div>
  `).join('')
}

let _portalCountryFilter = ''
let _portalCityFilter = ''

function filterPortales(q) {
  if (!window._allPortals) return
  let filtered = window._allPortals
  if (_portalCountryFilter) filtered = filtered.filter(p=>p.country===_portalCountryFilter)
  if (_portalCityFilter) filtered = filtered.filter(p=>p.cities?.includes(_portalCityFilter))
  if (q) filtered = filtered.filter(p=>p.name.toLowerCase().includes(q.toLowerCase())||p.domain.toLowerCase().includes(q.toLowerCase()))
  renderPortalesGrid(filtered)
}

function filterByCountry(country) {
  _portalCountryFilter = country
  document.querySelectorAll('.pf-btn').forEach(b=>b.classList.remove('active','btn-primary'))
  document.querySelectorAll('.pf-btn').forEach(b=>b.classList.add('btn-ghost'))
  event.target.classList.remove('btn-ghost')
  event.target.classList.add('btn-primary','active')
  filterPortales(document.getElementById('portal-search')?.value||'')
}

function filterByCity(city) {
  _portalCityFilter = city
  document.querySelectorAll('.cf-btn').forEach(b=>b.classList.remove('active','btn-primary'))
  document.querySelectorAll('.cf-btn').forEach(b=>b.classList.add('btn-ghost'))
  event.target.classList.remove('btn-ghost')
  event.target.classList.add('btn-primary','active')
  filterPortales(document.getElementById('portal-search')?.value||'')
}

function copyPortalTip(domain) {
  navigator.clipboard?.writeText('https://www.' + domain).catch(()=>{})
  notify('✅ Dominio copiado — pega una URL de este portal en "Analizar anuncio"')
}

