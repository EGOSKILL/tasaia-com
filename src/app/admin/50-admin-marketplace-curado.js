// ══════════════════════════════════════════════════════════════════════
//  ADMIN — MARKETPLACE CURADO
//  Pega links de portales para poblar el marketplace mientras no hay
//  listings reales de usuarios.
// ══════════════════════════════════════════════════════════════════════

async function renderAdminCurated() {
  const mc = document.getElementById('main-content')
  if (!mc) return
  mc.innerHTML = `
  <div class="view">
    <div class="view-head" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px">
      <div>
        <div class="view-title">🏠 Marketplace Curado</div>
        <div class="view-sub">Añade anuncios de otros portales para que el marketplace no esté vacío · Se desactivan cuando hay listings reales</div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-ghost btn-sm" id="toggle-all-off" onclick="toggleAllCurated(false)" style="font-size:12px">⏸ Desactivar todos</button>
        <button class="btn btn-ghost btn-sm" id="toggle-all-on"  onclick="toggleAllCurated(true)"  style="font-size:12px">▶ Activar todos</button>
        <button class="btn btn-primary" onclick="showCuratedForm()" style="font-size:13px">+ Añadir anuncio</button>
      </div>
    </div>

    <!-- STATS BAR -->
    <div id="curated-stats" style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px"></div>

    <!-- FORM -->
    <div id="curated-form-wrap" style="display:none;margin-bottom:20px">
      <div class="card">
        <div class="card-header">
          <div class="card-title">➕ Añadir anuncio de portal</div>
        </div>
        <div class="card-body">
          <!-- URL input + scrape -->
          <div style="display:flex;gap:8px;margin-bottom:14px">
            <input type="url" id="cf-url" placeholder="https://www.idealista.com/inmueble/..." 
              style="flex:1;padding:10px 14px;border:1px solid var(--line2);border-radius:8px;background:var(--surface);color:var(--text);font-size:13px;min-width:0">
            <button class="btn btn-sage btn-sm" id="cf-scrape-btn" onclick="scrapeCuratedUrl()" style="white-space:nowrap;flex-shrink:0">
              🔍 Extraer datos
            </button>
          </div>
          <div id="cf-scrape-status" style="display:none;font-size:12px;color:var(--text3);margin-bottom:10px;padding:8px 12px;background:var(--raised);border-radius:7px"></div>

          <!-- Fields grid -->
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px">
            <div style="grid-column:1/-1">
              <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">Título del anuncio *</label>
              <input type="text" id="cf-title" placeholder="Piso de 3 habitaciones en Gracia con terraza"
                style="width:100%;padding:9px 12px;border:1px solid var(--line2);border-radius:8px;background:var(--surface);color:var(--text);font-size:13px">
            </div>
            <div>
              <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">Precio (€) *</label>
              <input type="number" id="cf-price" placeholder="320000"
                style="width:100%;padding:9px 12px;border:1px solid var(--line2);border-radius:8px;background:var(--surface);color:var(--text);font-size:13px">
            </div>
            <div>
              <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">Superficie (m²)</label>
              <input type="number" id="cf-m2" placeholder="85"
                style="width:100%;padding:9px 12px;border:1px solid var(--line2);border-radius:8px;background:var(--surface);color:var(--text);font-size:13px">
            </div>
            <div>
              <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">Habitaciones</label>
              <input type="number" id="cf-beds" placeholder="3" min="0" max="20"
                style="width:100%;padding:9px 12px;border:1px solid var(--line2);border-radius:8px;background:var(--surface);color:var(--text);font-size:13px">
            </div>
            <div>
              <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">Baños</label>
              <input type="number" id="cf-baths" placeholder="1" min="0" max="10"
                style="width:100%;padding:9px 12px;border:1px solid var(--line2);border-radius:8px;background:var(--surface);color:var(--text);font-size:13px">
            </div>
            <div>
              <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">Tipo</label>
              <select id="cf-type" style="width:100%;padding:9px 12px;border:1px solid var(--line2);border-radius:8px;background:var(--surface);color:var(--text);font-size:13px">
                <option value="piso">🏢 Piso</option>
                <option value="casa">🏡 Casa / Chalet</option>
                <option value="atico">🌟 Ático</option>
                <option value="duplex">🔀 Dúplex</option>
                <option value="estudio">📐 Estudio</option>
                <option value="local">🏪 Local</option>
              </select>
            </div>
            <div style="grid-column:1/-1">
              <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">Distrito / Barrio / Ciudad *</label>
              <input type="text" id="cf-district" placeholder="Gracia, Barcelona"
                style="width:100%;padding:9px 12px;border:1px solid var(--line2);border-radius:8px;background:var(--surface);color:var(--text);font-size:13px">
            </div>
            <div style="grid-column:1/-1">
              <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">Descripción (opcional)</label>
              <textarea id="cf-desc" rows="2" placeholder="Piso luminoso en planta alta, totalmente reformado..."
                style="width:100%;padding:9px 12px;border:1px solid var(--line2);border-radius:8px;background:var(--surface);color:var(--text);font-size:13px;resize:vertical;font-family:inherit"></textarea>
            </div>
            <div style="grid-column:1/-1">
              <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">URL foto principal (opcional)</label>
              <input type="url" id="cf-photo" placeholder="https://..."
                style="width:100%;padding:9px 12px;border:1px solid var(--line2);border-radius:8px;background:var(--surface);color:var(--text);font-size:13px">
            </div>
            <div>
              <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">Extras</label>
              <div style="display:flex;gap:12px;padding:8px 0;flex-wrap:wrap">
                <label style="display:flex;align-items:center;gap:5px;font-size:12px;cursor:pointer">
                  <input type="checkbox" id="cf-elevator" style="accent-color:var(--gold)"> Ascensor
                </label>
                <label style="display:flex;align-items:center;gap:5px;font-size:12px;cursor:pointer">
                  <input type="checkbox" id="cf-parking" style="accent-color:var(--gold)"> Parking
                </label>
                <label style="display:flex;align-items:center;gap:5px;font-size:12px;cursor:pointer">
                  <input type="checkbox" id="cf-terrace" style="accent-color:var(--gold)"> Terraza
                </label>
              </div>
            </div>
          </div>

          <div id="cf-error" style="display:none;color:var(--coral);font-size:12px;margin-bottom:8px"></div>
          <div style="display:flex;gap:8px">
            <button class="btn btn-ghost btn-sm" onclick="document.getElementById('curated-form-wrap').style.display='none'">Cancelar</button>
            <button class="btn btn-primary" id="cf-submit" onclick="submitCuratedListing()" style="flex:1">
              💾 Publicar en Marketplace
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- LISTINGS GRID -->
    <div id="curated-grid">
      <div class="loading-center"><div class="spinner"></div></div>
    </div>
  </div>`

  loadCuratedListings()
}

function showCuratedForm() {
  document.getElementById('curated-form-wrap').style.display = 'block'
  document.getElementById('curated-form-wrap').scrollIntoView({behavior:'smooth'})
  document.getElementById('cf-url').focus()
}

async function scrapeCuratedUrl() {
  const urlEl  = document.getElementById('cf-url')
  const btn    = document.getElementById('cf-scrape-btn')
  const status = document.getElementById('cf-scrape-status')
  const url    = urlEl?.value?.trim()
  if (!url || !url.startsWith('http')) { notify('Introduce una URL válida'); return }

  btn.disabled = true; btn.textContent = '⏳ Extrayendo...'
  status.style.display = 'block'; status.textContent = 'Leyendo el anuncio con IA...'

  try {
    const data = await fn('curated-listings?action=scrape', {
      method: 'POST', body: JSON.stringify({ source_url: url })
    })
    if (data.error) throw new Error(data.error)

    const d = data.scraped || {}
    const hasData = data.has_data || (d.price && Number(d.price) > 0)
    const methodLabel = {jina:'Jina Reader',direct:'Fetch directo',url_only:'Solo URL'}[data.method] || data.method

    // Auto-fill fields
    const setField = (id, val) => {
      const el = document.getElementById(id)
      if (el && val !== null && val !== undefined && val !== 0 && val !== '') el.value = val
    }
    setField('cf-title',    d.title)
    if (d.price && Number(d.price) > 0) setField('cf-price', d.price)
    setField('cf-m2',       d.m2)
    setField('cf-beds',     d.rooms)
    setField('cf-baths',    d.bathrooms)
    // Combinar district + city
    const loc = [d.district, d.city].filter(Boolean)
    if (loc.length) setField('cf-district', loc.join(', '))
    setField('cf-desc',     d.description)
    setField('cf-photo',    d.photo_url)
    if (d.property_type) {
      const sel = document.getElementById('cf-type')
      if (sel) sel.value = d.property_type
    }
    if (d.has_elevator === true)  document.getElementById('cf-elevator').checked = true
    if (d.has_parking  === true)  document.getElementById('cf-parking').checked  = true
    if (d.has_terrace  === true)  document.getElementById('cf-terrace').checked  = true

    if (hasData) {
      status.innerHTML = `✅ <strong>${data.portal}</strong> · ${methodLabel} · Datos extraídos. Revisa y completa lo que falte.`
      status.style.color = 'var(--sage)'
    } else {
      status.innerHTML = `⚠️ <strong>${data.portal}</strong> · ${data.message || 'No pude extraer el precio automáticamente'}<br>
        <span style="font-size:11px;opacity:.7">El portal bloquea el scraping — rellena los campos manualmente (el título y la ubicación se han pre-rellenado si estaban en la URL).</span>`
      status.style.color = 'var(--amber)'
    }

  } catch(e) {
    status.innerHTML = `❌ Error al extraer: ${e.message}<br><span style="font-size:11px;opacity:.7">Rellena los campos manualmente.</span>`
    status.style.color = 'var(--coral)'
  } finally {
    btn.disabled = false; btn.textContent = '🔍 Extraer datos'
  }
}

async function submitCuratedListing() {
  const btn  = document.getElementById('cf-submit')
  const errEl = document.getElementById('cf-error')
  errEl.style.display = 'none'

  const url      = document.getElementById('cf-url')?.value?.trim()
  const title    = document.getElementById('cf-title')?.value?.trim()
  const price    = parseFloat(document.getElementById('cf-price')?.value || '0')
  const district = document.getElementById('cf-district')?.value?.trim()

  if (!url)      { errEl.style.display='block'; errEl.textContent='URL del anuncio obligatoria'; return }
  if (!title)    { errEl.style.display='block'; errEl.textContent='Título obligatorio'; return }
  if (!price)    { errEl.style.display='block'; errEl.textContent='Precio obligatorio'; return }
  if (!district) { errEl.style.display='block'; errEl.textContent='Distrito / ciudad obligatorio'; return }

  btn.disabled = true; btn.textContent = '⏳ Publicando...'

  try {
    const res = await fn('curated-listings?action=create', {
      method: 'POST',
      body: JSON.stringify({
        source_url:       url,
        title,
        asking_price_eur: price,
        built_area_m2:    parseFloat(document.getElementById('cf-m2')?.value || '0') || null,
        bedrooms:         parseInt(document.getElementById('cf-beds')?.value || '0') || null,
        bathrooms:        parseInt(document.getElementById('cf-baths')?.value || '0') || null,
        district,
        description:      document.getElementById('cf-desc')?.value?.trim() || null,
        main_photo_url:   document.getElementById('cf-photo')?.value?.trim() || null,
        property_type:    document.getElementById('cf-type')?.value || 'piso',
        has_elevator:     document.getElementById('cf-elevator')?.checked || null,
        has_parking:      document.getElementById('cf-parking')?.checked || null,
        has_terrace:      document.getElementById('cf-terrace')?.checked || null,
      })
    })
    if (res.error) throw new Error(res.error)

    notify('✅ Anuncio añadido al marketplace')
    document.getElementById('curated-form-wrap').style.display = 'none'
    // Reset form
    ;['cf-url','cf-title','cf-price','cf-m2','cf-beds','cf-baths','cf-district','cf-desc','cf-photo'].forEach(id => {
      const el = document.getElementById(id); if (el) el.value = ''
    })
    ;['cf-elevator','cf-parking','cf-terrace'].forEach(id => {
      const el = document.getElementById(id); if (el) el.checked = false
    })
    loadCuratedListings()

  } catch(e) {
    errEl.style.display = 'block'
    errEl.textContent = '❌ ' + e.message
  } finally {
    btn.disabled = false; btn.textContent = '💾 Publicar en Marketplace'
  }
}

async function loadCuratedListings() {
  const grid  = document.getElementById('curated-grid')
  const stats = document.getElementById('curated-stats')
  if (!grid) return

  try {
    // Load stats + listings in parallel
    const [statsData, listData] = await Promise.all([
      fn('curated-listings?action=stats', {method:'GET'}).catch(()=>null),
      fn('curated-listings?action=list', {method:'GET'})
    ])

    // Stats bar
    if (stats && statsData) {
      const realPct = statsData.real >= (statsData.threshold_to_deactivate||10)
      stats.innerHTML = `
        <div style="padding:8px 14px;background:var(--raised);border-radius:8px;font-size:12px;color:var(--text2)">
          📦 Total listings: <strong>${statsData.total||0}</strong>
        </div>
        <div style="padding:8px 14px;background:rgba(46,184,122,.08);border:1px solid rgba(46,184,122,.2);border-radius:8px;font-size:12px;color:var(--sage)">
          👤 Reales (usuarios): <strong>${statsData.real||0}</strong>
        </div>
        <div style="padding:8px 14px;background:rgba(200,146,58,.08);border:1px solid rgba(200,146,58,.2);border-radius:8px;font-size:12px;color:var(--gold)">
          🏠 Curados (admin): <strong>${statsData.curated||0}</strong>
        </div>
        ${(statsData.real||0) >= 1 ? `
        <div style="padding:8px 14px;background:rgba(224,86,66,.08);border:1px solid rgba(224,86,66,.2);border-radius:8px;font-size:12px;color:var(--coral);display:flex;align-items:center;gap:10px">
          ⚠️ ${statsData.real} listings reales activos — curados visibles para relleno
          <button onclick="autoSyncCurated()" style="padding:3px 10px;background:rgba(200,146,58,.15);border:1px solid rgba(200,146,58,.3);border-radius:5px;font-size:11px;color:var(--gold);cursor:pointer">↺ Auto-sync</button>
        </div>` : ''}
      `
    }

    const listings = listData?.listings || []
    if (!listings.length) {
      grid.innerHTML = `
      <div style="text-align:center;padding:60px 20px;color:var(--text3)">
        <div style="font-size:48px;margin-bottom:12px">🏠</div>
        <div style="font-size:15px;font-weight:600;color:var(--cream);margin-bottom:8px">Sin anuncios curados todavía</div>
        <div style="font-size:13px;margin-bottom:20px">Añade anuncios de Idealista, Fotocasa, Habitaclia... para poblar el marketplace</div>
        <button class="btn btn-primary" onclick="showCuratedForm()">+ Añadir primer anuncio</button>
      </div>`
      return
    }

    const fmtEurK = v => v >= 1000 ? (v/1000).toFixed(0)+'k€' : v+'€'

    grid.innerHTML = `
    <div style="font-size:12px;font-weight:600;color:var(--text3);text-transform:uppercase;letter-spacing:1px;margin-bottom:10px">
      ${listings.length} anuncios curados
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px">
      ${listings.map(l => {
        const active = l.curated_active !== false
        return `
        <div style="background:var(--raised);border:1px solid ${active?'var(--line)':'rgba(224,86,66,.2)'};border-radius:10px;overflow:hidden;position:relative">
          ${!active ? '<div style="position:absolute;top:6px;left:6px;background:rgba(224,86,66,.9);color:#fff;font-size:9px;font-weight:700;padding:3px 7px;border-radius:4px;z-index:1">INACTIVO</div>' : ''}
          <div style="position:absolute;top:6px;right:6px;background:rgba(0,0,0,.75);color:var(--text2);font-size:9px;padding:3px 7px;border-radius:4px;z-index:1">
            ${l.source_portal || 'Portal'}
          </div>
          ${l.main_photo_url
            ? `<img src="${l.main_photo_url}" style="width:100%;aspect-ratio:16/9;object-fit:cover;background:var(--deep)" onerror="this.style.display='none'">`
            : `<div style="width:100%;aspect-ratio:16/9;background:var(--deep);display:flex;align-items:center;justify-content:center;font-size:32px">🏠</div>`}
          <div style="padding:12px">
            <div style="font-size:13px;font-weight:600;color:var(--cream);margin-bottom:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${l.title||'Sin título'}</div>
            <div style="font-size:11px;color:var(--text3);margin-bottom:8px">
              📍 ${l.district||'—'} 
              ${l.built_area_m2?'· '+l.built_area_m2+'m²':''} 
              ${l.bedrooms?'· '+l.bedrooms+'hab':''}
              ${l.bathrooms?'· '+l.bathrooms+'baños':''}
            </div>
            <div style="font-family:Cormorant Garamond,serif;font-size:20px;font-weight:700;color:var(--gold);margin-bottom:10px">
              ${fmtEurK(l.asking_price_eur||0)}
            </div>
            <div style="display:flex;gap:5px;flex-wrap:wrap">
              <a href="${l.source_url}" target="_blank" rel="noopener"
                style="flex:1;padding:6px;background:rgba(61,142,240,.1);border:1px solid rgba(61,142,240,.25);border-radius:7px;font-size:11px;color:var(--sky);text-align:center;text-decoration:none;cursor:pointer">
                🔗 Ver original
              </a>
              <button onclick="toggleCuratedListing('${l.id}',${!active})"
                style="padding:6px 10px;background:${active?'rgba(224,86,66,.1)':'rgba(46,184,122,.1)'};border:1px solid ${active?'rgba(224,86,66,.25)':'rgba(46,184,122,.25)'};border-radius:7px;font-size:11px;color:${active?'var(--coral)':'var(--sage)'};cursor:pointer">
                ${active?'⏸ Pausar':'▶ Activar'}
              </button>
              <button onclick="deleteCuratedListing('${l.id}')"
                style="padding:6px 8px;background:rgba(224,86,66,.08);border:1px solid rgba(224,86,66,.15);border-radius:7px;font-size:11px;color:var(--coral);cursor:pointer">
                🗑
              </button>
            </div>
          </div>
        </div>`
      }).join('')}
    </div>`

  } catch(e) {
    grid.innerHTML = `<div style="color:var(--coral);padding:20px">Error: ${e.message}</div>`
  }
}

async function toggleCuratedListing(listingId, active) {
  try {
    const r = await fn('curated-listings?action=toggle', {
      method: 'POST', body: JSON.stringify({ listing_id: listingId, active })
    })
    if (r.error) throw new Error(r.error)
    notify(active ? '✅ Anuncio activado' : '⏸ Anuncio pausado')
    loadCuratedListings()
  } catch(e) { notify('Error: ' + e.message) }
}

async function toggleAllCurated(active) {
  if (!confirm(active ? '¿Activar TODOS los anuncios curados?' : '¿Desactivar TODOS los anuncios curados?')) return
  try {
    const r = await fn('curated-listings?action=toggle_all', {
      method: 'POST', body: JSON.stringify({ active })
    })
    if (r.error) throw new Error(r.error)
    notify(active ? '✅ Todos activados' : '⏸ Todos desactivados')
    loadCuratedListings()
  } catch(e) { notify('Error: ' + e.message) }
}

async function autoSyncCurated() {
  try {
    const stats = await fn('curated-listings?action=stats', {method:'GET'}).catch(()=>null)
    const realCount = stats?.real || 0
    // Si hay listings reales, los curados siguen activos (como relleno)
    // El admin decide manualmente cuándo desactivarlos
    notify(`ℹ️ ${realCount} anuncios reales · ${stats?.curated||0} curados activos · Marketplace OK`)
    loadCuratedListings()
  } catch(e) { notify('Error: ' + e.message) }
}

async function deleteCuratedListing(listingId) {
  if (!confirm('¿Eliminar este anuncio del marketplace?')) return
  try {
    const r = await fn('curated-listings', {
      method: 'DELETE', body: JSON.stringify({ listing_id: listingId })
    })
    if (r.error) throw new Error(r.error)
    notify('🗑 Anuncio eliminado')
    loadCuratedListings()
  } catch(e) { notify('Error: ' + e.message) }
}


function renderAdminCosts() {
  const mc = document.getElementById('main-content')
  if (!mc) return
  mc.innerHTML = `<div class="view"><div class="view-head"><div class="view-title">\ud83d\udcb0 Econom\u00eda TasaIA</div><div class="view-sub">Costes reales \u00b7 M\u00e1rgenes reales \u00b7 Break-even \u00b7 Escalado hasta 100k</div></div><div id="costs-body"><div class="loading-center" style="padding:60px"><div class="spinner"></div></div></div></div>`
  buildCostsDashboard()
}

async function buildCostsDashboard() {
  const el = document.getElementById('costs-body')
  if (!el) return

  // \u2500\u2500 Datos reales BD \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  let realUsers=8, realMRR=0, realRevTotal=0, realTx=0, realValuations=8
  try {
    const [uR,mR,vR] = await Promise.all([
      fn('admin-dashboard-stats?type=users').catch(()=>null),
      fn('admin-dashboard-stats?type=revenue').catch(()=>null),
      fn('admin-dashboard-stats?type=valuations').catch(()=>null),
    ])
    if (uR?.total) realUsers=uR.total
    if (mR?.mrr) realMRR=Number(mR.mrr)
    if (mR?.total_revenue) realRevTotal=Number(mR.total_revenue)
    if (mR?.total_transactions) realTx=Number(mR.total_transactions)
    if (vR?.total) realValuations=vR.total
  } catch {}

  // \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550
  //  COSTES IA REALES \u2014 Gemini 2.5 Flash
  //  $0.075/1M input tokens \u00b7 $0.30/1M output tokens \u00b7 EUR/USD 0.92
  // \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550
  const g = (inp, out) => (inp*0.075/1e6 + out*0.30/1e6) * 0.92

  const EF = {
    valuation_v6:       g(8000, 2500),   // supercalc + AI 8-section analysis
    image_analysis:     g(800,  600),    // 1 foto analizada
    pdf_report:         g(10000,5000),   // informe HTML 5 p\u00e1gs
    extract_doc:        g(5000, 1500),   // extracci\u00f3n PDF\u2192JSON
    listing_analysis:   g(6000, 1800),   // an\u00e1lisis anuncio portal
    alex_chat:          g(2000, 600),    // 1 mensaje Mr. House
    exterior_analysis:  g(800,  500),    // an\u00e1lisis foto exterior
    marketing_agent:    g(4000, 1500),   // marketing agent
  }

  // \u2500\u2500 Flujos reales por plan (qu\u00e9 EFs se invocan en uso t\u00edpico) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  const PLANS = [
    {
      id:'owner_basic', name:'Valoraci\u00f3n + PDF', price:4.90, billing:'one_time', segment:'particular',
      flow:{ valuation_v6:1, image_analysis:5, pdf_report:1, extract_doc:1.5, exterior_analysis:0.3, alex_chat:3 },
      ops_detail:'1 valoraci\u00f3n \u00b7 5 fotos IA \u00b7 1 PDF \u00b7 1.5 docs avg \u00b7 3 msgs'
    },
    {
      id:'buyer_single', name:'An\u00e1lisis anuncio', price:3.90, billing:'one_time', segment:'particular',
      flow:{ listing_analysis:1, pdf_report:1, alex_chat:2 },
      ops_detail:'1 an\u00e1lisis portal \u00b7 1 PDF \u00b7 2 msgs'
    },
    {
      id:'buyer_pack5_pro', name:'Pack 5 an\u00e1lisis', price:9.90, billing:'one_time', segment:'particular',
      flow:{ listing_analysis:5, pdf_report:5, alex_chat:8 },
      ops_detail:'5 an\u00e1lisis \u00b7 5 PDFs \u00b7 8 msgs'
    },
    {
      id:'buyer_pack10_pro', name:'Pack 10 an\u00e1lisis \ud83c\udff7\ufe0f', price:15.00, billing:'one_time', segment:'particular',
      flow:{ listing_analysis:10, pdf_report:10, alex_chat:15 },
      ops_detail:'10 an\u00e1lisis \u00b7 10 PDFs \u00b7 15 msgs'
    },
    {
      id:'tenant_basic', name:'Comprar vs Alquilar', price:0, billing:'free', segment:'particular',
      flow:{ valuation_v6:0.5, pdf_report:1, alex_chat:2 },
      ops_detail:'\u00bd motor valoraci\u00f3n \u00b7 1 PDF \u00b7 2 msgs'
    },
    {
      id:'alerts_monthly', name:'Alertas zona', price:1.99, billing:'monthly', segment:'particular',
      flow:{ listing_analysis:2, alex_chat:1 },
      ops_detail:'2 an\u00e1lisis avg/mes \u00b7 1 msg'
    },
    {
      id:'pro_mensual', name:'Todo Incluido', price:9.90, billing:'monthly', segment:'particular',
      flow:{ valuation_v6:3, image_analysis:12, pdf_report:4, extract_doc:3, listing_analysis:8, alex_chat:15, exterior_analysis:1 },
      ops_detail:'Uso real avg: 3 valor.\u00b78 an\u00e1l.\u00b715 msgs/mes'
    },
    {
      id:'agent_basic', name:'Profesional Starter', price:21.75, billing:'monthly', segment:'profesional',
      flow:{ valuation_v6:10, image_analysis:40, pdf_report:10, extract_doc:8, listing_analysis:10, alex_chat:30, exterior_analysis:3 },
      ops_detail:'10 val.\u00b710 an\u00e1l.\u00b730 msgs\u00b73 exteriores/mes'
    },
    {
      id:'agent_pro', name:'Profesional Pro', price:36.75, billing:'monthly', segment:'profesional',
      flow:{ valuation_v6:30, image_analysis:120, pdf_report:30, extract_doc:20, listing_analysis:30, alex_chat:80, exterior_analysis:8 },
      ops_detail:'30 val.\u00b730 an\u00e1l.\u00b780 msgs/mes'
    },
    {
      id:'agent_team', name:'Profesional Team', price:51.75, billing:'monthly', segment:'profesional',
      flow:{ valuation_v6:60, image_analysis:240, pdf_report:60, extract_doc:40, listing_analysis:60, alex_chat:150, exterior_analysis:15 },
      ops_detail:'60 val.\u00b760 an\u00e1l.\u00b7150 msgs/mes'
    },
    {
      id:'pro_advanced', name:'Profesional Agency', price:96.75, billing:'monthly', segment:'profesional',
      flow:{ valuation_v6:150, image_analysis:600, pdf_report:150, extract_doc:100, listing_analysis:150, alex_chat:400, exterior_analysis:40, marketing_agent:20 },
      ops_detail:'150 val.\u00b7150 an\u00e1l.\u00b7400 msgs/mes (ilimitado)'
    },
  ]

  // Calcular m\u00e1rgenes reales
  const calcMargin = p => {
    const aiCost = Object.entries(p.flow).reduce((s,[ef,n]) => s + (EF[ef]||0)*n, 0)
    const stripe  = p.price * 0.014 + 0.25
    const total   = aiCost + stripe
    const gross   = p.price - total
    const pct     = gross / p.price * 100
    return { aiCost, stripe, total, gross, pct }
  }

  // Ticket medio ponderado (mix de planes)
  // Asumiendo mix: 40% owner_basic, 30% buyer_single, 15% pack5, 10% pro_mensual, 5% profesionales
  const MIX = [
    { p: PLANS.find(x=>x.id==='owner_basic'),       w:0.28 },  // 4.90 one-time
    { p: PLANS.find(x=>x.id==='buyer_single'),       w:0.22 },  // 3.90 one-time
    { p: PLANS.find(x=>x.id==='buyer_pack5_pro'),    w:0.15 },  // 9.90 one-time
    { p: PLANS.find(x=>x.id==='buyer_pack10_pro'),   w:0.08 },  // 15.00 lanzamiento
    { p: PLANS.find(x=>x.id==='alerts_monthly'),     w:0.05 },  // 1.99/mes
    { p: PLANS.find(x=>x.id==='pro_mensual'),        w:0.12 },  // 9.90/mes
    { p: PLANS.find(x=>x.id==='agent_basic'),        w:0.07 },  // 21.75/mes
    { p: PLANS.find(x=>x.id==='agent_pro'),          w:0.03 },  // 36.75/mes
  ]
  const avgTicket     = MIX.reduce((s,m) => s + m.p.price * m.w, 0)
  const avgAI         = MIX.reduce((s,m) => s + calcMargin(m.p).aiCost * m.w, 0)
  const avgStripe     = MIX.reduce((s,m) => s + calcMargin(m.p).stripe * m.w, 0)
  const avgCost       = avgAI + avgStripe
  const avgGrossMargin = (avgTicket - avgCost) / avgTicket

  // \u2500\u2500 INFRA \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  const INFRA = [
    { service:'Supabase Pro', monthly:25.00, annual:300, tier:'Pro', notes:'BD 8GB \u00b7 100GB storage \u00b7 5M EF/mes \u00b7 Auth ilimitado \u00b7 eu-west-1', scales:'+\u20ac25 cada 500 MAU extra (>50k MAU gratis)' },
    { service:'Vercel Pro',   monthly:20.00, annual:240, tier:'Pro', notes:'Hosting SPA \u00b7 SSL \u00b7 1TB bandwidth \u00b7 deploys ilimitados \u00b7 Edge Network', scales:'Enterprise ~\u20ac400/mes desde 50k usuarios' },
    { service:'Resend Starter',monthly:18.52,annual:222, tier:'Starter',notes:'50k emails/mes \u00b7 2 dominios \u00b7 DKIM/SPF verificado \u00b7 API REST', scales:'+\u20ac9.26 por 50k emails adicionales' },
    { service:'Dominio .com', monthly:1.08,  annual:13,  tier:'\u2014',   notes:'tasaia.com \u00b7 Namecheap \u00b7 1 a\u00f1o prepagado', scales:'Fijo' },
  ]
  const totalInfra = INFRA.reduce((s,i) => s+i.monthly, 0)

  // \u2500\u2500 BREAK EVEN \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  const fixedMonth = totalInfra
  const margContrib = avgTicket * avgGrossMargin
  const beUsers = Math.ceil(fixedMonth / margContrib)
  const beMRR   = Math.round(fixedMonth / avgGrossMargin)

  // Costes desarrollo
  const devTotal = 10 * 2.99  // 10 sesiones Claude.ai Max 5x
  const totalInvested = 63.52 + devTotal  // infra acumulada + dev

  // \u2500\u2500 ESCALADO \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  const SCALE = [
    { label:'Hoy',        users:8,      pct:0,    paying:0     },
    { label:'100 users',  users:100,    pct:0.05, paying:5     },
    { label:'500 users',  users:500,    pct:0.06, paying:30    },
    { label:'1k users',   users:1000,   pct:0.07, paying:70    },
    { label:'5k users',   users:5000,   pct:0.08, paying:400   },
    { label:'10k users',  users:10000,  pct:0.09, paying:900   },
    { label:'25k users',  users:25000,  pct:0.10, paying:2500  },
    { label:'50k users',  users:50000,  pct:0.10, paying:5000  },
    { label:'100k users', users:100000, pct:0.10, paying:10000 },
  ]

  const scaleRow = s => {
    const mrr = Math.round(s.paying * avgTicket)
    const arr = mrr * 12
    const mau = Math.round(s.users * 0.20)

    // IA variable: coste medio real \u20ac0.029/usuario activo (basado en c\u00e1lculo)
    const aiVar  = Math.round(mau * 0.029)
    // Supabase Pro incluye 50k MAU, luego +\u20ac25/500
    const supaC  = 25 + (mau>50000 ? Math.ceil((mau-50000)/500)*25 : 0)
    // Vercel: Pro \u20ac20 hasta 50k usuarios; Enterprise ~\u20ac420 desde ah\u00ed
    const vercelC= s.users >= 50000 ? 420 : 20
    // Resend: \u20ac18.52 base + proporcional a usuarios
    const emailC = 18.52 + Math.max(0, Math.ceil((s.users-50000)/50000)*9.26)
    // Stripe: 1 tx/paying user avg + 1.4% + \u20ac0.25
    const stripeC= Math.round(s.paying * (avgTicket*0.014 + 0.25))
    // Personal: 0 hasta 1k; 1 FTE partial \u20ac500 hasta 5k; 1 FTE \u20ac2k hasta 20k; 2 FTE \u20ac4k hasta 50k; 3 FTE \u20ac7k
    const staff  = s.users<1000?0 : s.users<5000?500 : s.users<20000?2000 : s.users<50000?4000 : 7000
    // Marketing: 0 hasta \u20ac500 MRR; luego 5% MRR
    const mktg   = mrr<500 ? 0 : Math.round(mrr*0.035)  // -30% coste leads → 3.5% MRR
    // Dominio: fijo
    const domain = 1

    const totalC = supaC+vercelC+Math.round(emailC)+aiVar+stripeC+staff+mktg+domain
    const grossP  = mrr - aiVar - stripeC
    const netP    = mrr - totalC
    const grossM  = mrr>0 ? Math.round(grossP/mrr*100) : 0
    const netM    = mrr>0 ? Math.round(netP/mrr*100)   : -100

    return { ...s, mrr, arr, aiVar, supaC, vercelC, emailC:Math.round(emailC), stripeC, staff, mktg,
             totalC, grossP:Math.round(grossP), netP:Math.round(netP), grossM, netM }
  }

  const scaleData = SCALE.map(scaleRow)
  const beScaleRow = scaleData.find(s => s.netP >= 0)

  el.innerHTML = `

  <!-- \u2550\u2550 KPIs ACTUALES \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 -->
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;margin-bottom:20px">
    <div class="kpi kpi-coral"><div class="kpi-label">Usuarios</div><div class="kpi-value">${realUsers}</div><div class="kpi-note">fase pre-revenue</div></div>
    <div class="kpi kpi-coral"><div class="kpi-label">Ingresos</div><div class="kpi-value" style="font-size:18px">${fmtEur(realRevTotal)}</div><div class="kpi-note">Stripe sin configurar</div></div>
    <div class="kpi kpi-coral"><div class="kpi-label">Invertido total</div><div class="kpi-value" style="font-size:18px">${fmtEur(totalInvested)}</div><div class="kpi-note">infra ${fmtEur(63.52)} + dev ${fmtEur(devTotal)}</div></div>
    <div class="kpi kpi-gold"><div class="kpi-label">Break-even</div><div class="kpi-value" style="font-size:16px">${beUsers} pagando</div><div class="kpi-note">${fmtEur(beMRR)} MRR necesario</div></div>
    <div class="kpi kpi-sage"><div class="kpi-label">Coste fijo/mes</div><div class="kpi-value" style="font-size:18px">${fmtEur(totalInfra)}</div><div class="kpi-note">sin personal ni IA</div></div>
    <div class="kpi kpi-sage"><div class="kpi-label">Margen bruto avg</div><div class="kpi-value">${Math.round(avgGrossMargin*100)}%</div><div class="kpi-note">ticket avg ${fmtEur(avgTicket)}</div></div>
  </div>

  <!-- \u2550\u2550 COSTES IA POR EF \u2014 REALES \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 -->
  <div class="card" style="margin-bottom:16px">
    <div class="card-header">
      <div class="card-title">\ud83e\udd16 Coste IA real por Edge Function</div>
      <span class="tag ts">Gemini 2.5 Flash \u00b7 $0.075/1M input \u00b7 $0.30/1M output \u00b7 EUR/USD 0.92</span>
    </div>
    <div style="overflow-x:auto">
      <table style="width:100%;border-collapse:collapse;font-size:12px">
        <thead><tr style="border-bottom:1px solid var(--line);color:var(--text3);font-size:10.5px;text-transform:uppercase;letter-spacing:.5px">
          <th style="padding:7px 12px;text-align:left">Edge Function</th>
          <th style="padding:7px 12px;text-align:right">Tokens in</th>
          <th style="padding:7px 12px;text-align:right">Tokens out</th>
          <th style="padding:7px 12px;text-align:right">\u20ac/llamada</th>
          <th style="padding:7px 12px;text-align:left">Qu\u00e9 hace</th>
        </tr></thead>
        <tbody>
          ${[
            ['valuation-v6 (supercalc)', 8000, 2500, EF.valuation_v6, 'Motor precio + an\u00e1lisis IA 8 secciones + INE + ancla'],
            ['generate-full-report (PDF)', 10000, 5000, EF.pdf_report, 'Informe HTML 5 p\u00e1ginas completo'],
            ['extract-doc-v2 (por doc)', 5000, 1500, EF.extract_doc, 'PDF\u2192JSON extracci\u00f3n campos + calidad + resumen'],
            ['analyze-listing-v2', 6000, 1800, EF.listing_analysis, 'An\u00e1lisis anuncio portal + scoring + negociaci\u00f3n'],
            ['alex-chat (por mensaje)', 2000, 600, EF.alex_chat, 'Mr. House function calling con contexto propiedad'],
            ['analyze-images-v2 (por foto)', 800, 600, EF.image_analysis, 'Visi\u00f3n IA: materiales, estado, luz, reforma'],
            ['analyze-exterior-v2 (por foto)', 800, 500, EF.exterior_analysis, 'Orientaci\u00f3n, dimensiones, estado terraza/jard\u00edn'],
            ['marketing-agent', 4000, 1500, EF.marketing_agent, 'Copy marketing anuncio + estrategia'],
          ].map(([ef, inp, out, cost],i)=>`
          <tr style="border-bottom:1px solid var(--line);background:${i%2?'transparent':'rgba(255,255,255,.01)'}">
            <td style="padding:7px 12px;font-weight:600;color:var(--text);font-family:DM Mono,monospace;font-size:11px">${ef}</td>
            <td style="padding:7px 12px;text-align:right;color:var(--text3)">${inp.toLocaleString('es-ES')}</td>
            <td style="padding:7px 12px;text-align:right;color:var(--text3)">${out.toLocaleString('es-ES')}</td>
            <td style="padding:7px 12px;text-align:right;font-family:DM Mono,monospace;font-weight:700;color:var(--sage)">\u20ac${cost.toFixed(5)}</td>
            <td style="padding:7px 12px;color:var(--text2);font-size:11px">${ef.includes('\u2014')?'':''}</td>
          </tr>`).join('')}
          <tr style="background:rgba(46,184,122,.05);border-top:1px solid var(--line)">
            <td colspan="5" style="padding:8px 12px;font-size:11px;color:var(--sage)">
              \ud83d\udca1 La valoraci\u00f3n m\u00e1s cara (valuation-v6 completa con PDF e im\u00e1genes) cuesta <strong>~\u20ac0.007 en IA</strong>. 
              El coste dominante de cada transacci\u00f3n es <strong>Stripe (\u20ac0.25 flat + 1.4%)</strong>, no la IA.
              Gemini tiene cuota FREE: 15 req/min + 1M tokens/d\u00eda \u2192 coste \u20ac0 hasta ~500 usuarios activos.
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- \u2550\u2550 M\u00c1RGENES REALES POR PLAN \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 -->
  <div class="card" style="margin-bottom:16px">
    <div class="card-header">
      <div class="card-title">\ud83d\udcca M\u00e1rgenes brutos reales por plan</div>
      <span class="tag ts">C\u00e1lculo real: precio \u2212 Stripe \u2212 IA real (token a token)</span>
    </div>
    <div style="overflow-x:auto">
      <table style="width:100%;border-collapse:collapse;font-size:12px">
        <thead><tr style="border-bottom:1px solid var(--line);color:var(--text3);font-size:10.5px;text-transform:uppercase;letter-spacing:.5px">
          <th style="padding:7px 10px;text-align:left">Plan</th>
          <th style="padding:7px 10px;text-align:center">Seg.</th>
          <th style="padding:7px 10px;text-align:right">Precio</th>
          <th style="padding:7px 10px;text-align:right">Stripe</th>
          <th style="padding:7px 10px;text-align:right">IA real</th>
          <th style="padding:7px 10px;text-align:right">Total coste</th>
          <th style="padding:7px 10px;text-align:right">Margen \u20ac</th>
          <th style="padding:7px 10px;text-align:right">Margen %</th>
          <th style="padding:7px 10px;text-align:left;font-size:10px">Operaciones incluidas</th>
        </tr></thead>
        <tbody>
          ${PLANS.filter(p=>p.price>0).map((p,i)=>{
            const m = calcMargin(p)
            const col = m.pct > 95 ? 'var(--sage)' : m.pct > 90 ? 'var(--gold)' : 'var(--coral)'
            return `<tr style="border-bottom:1px solid var(--line);background:${i%2?'transparent':'rgba(255,255,255,.01)'}">
              <td style="padding:7px 10px;font-weight:600;color:var(--text)">${p.name}</td>
              <td style="padding:7px 10px;text-align:center"><span style="font-size:10px;padding:2px 5px;border-radius:4px;background:${p.segment==='particular'?'rgba(61,142,240,.12)':'rgba(83,74,183,.12)'};color:${p.segment==='particular'?'var(--sky)':'#a78bfa'}">${p.segment==='particular'?'Part.':'Prof.'}</span></td>
              <td style="padding:7px 10px;text-align:right;font-family:DM Mono,monospace;font-weight:700;color:var(--cream)">${fmtEur(p.price)}</td>
              <td style="padding:7px 10px;text-align:right;font-family:DM Mono,monospace;color:var(--coral)">\u2212${m.stripe.toFixed(3)}\u20ac</td>
              <td style="padding:7px 10px;text-align:right;font-family:DM Mono,monospace;color:var(--text3)">\u2212${m.aiCost.toFixed(4)}\u20ac</td>
              <td style="padding:7px 10px;text-align:right;font-family:DM Mono,monospace;color:var(--coral)">${m.total.toFixed(3)}\u20ac</td>
              <td style="padding:7px 10px;text-align:right;font-family:DM Mono,monospace;color:var(--sage);font-weight:700">${m.gross.toFixed(3)}\u20ac</td>
              <td style="padding:7px 10px;text-align:right"><span style="font-size:14px;font-weight:700;color:${col}">${m.pct.toFixed(1)}%</span></td>
              <td style="padding:7px 10px;font-size:10px;color:var(--text3)">${p.ops_detail}</td>
            </tr>`
          }).join('')}
          <tr style="background:rgba(200,146,58,.06);border-top:2px solid var(--line)">
            <td style="padding:8px 10px;font-weight:700;color:var(--gold)">MEDIA PONDERADA</td>
            <td></td>
            <td style="padding:8px 10px;text-align:right;font-family:DM Mono,monospace;font-weight:700;color:var(--gold)">${fmtEur(avgTicket)}</td>
            <td style="padding:8px 10px;text-align:right;font-family:DM Mono,monospace;color:var(--coral)">\u2212${avgStripe.toFixed(3)}\u20ac</td>
            <td style="padding:8px 10px;text-align:right;font-family:DM Mono,monospace;color:var(--text3)">\u2212${avgAI.toFixed(4)}\u20ac</td>
            <td style="padding:8px 10px;text-align:right;font-family:DM Mono,monospace;color:var(--coral)">${avgCost.toFixed(3)}\u20ac</td>
            <td style="padding:8px 10px;text-align:right;font-family:DM Mono,monospace;font-weight:700;color:var(--sage)">${(avgTicket-avgCost).toFixed(3)}\u20ac</td>
            <td style="padding:8px 10px;text-align:right"><span style="font-size:16px;font-weight:700;color:var(--sage)">${Math.round(avgGrossMargin*100)}%</span></td>
            <td style="padding:8px 10px;font-size:10px;color:var(--text3)">Mix 30% owner \u00b7 25% buyer \u00b7 15% pack5 \u00b7 15% pro_mensual \u00b7 15% pro</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div style="padding:8px 12px;background:rgba(200,146,58,.06);border-top:1px solid var(--line);font-size:11.5px;color:var(--text2)">
      <strong>\u26a0\ufe0f El plan de \u20ac2.17 (Comprar vs Alquilar / Alertas) tiene el margen m\u00e1s bajo (87%)</strong> porque la comisi\u00f3n fija de Stripe (\u20ac0.25) supone el <strong>11.5% del precio</strong> por s\u00ed sola. 
      En todos los dem\u00e1s planes el margen supera el 93%. El coste de IA con Gemini 2.5 Flash es pr\u00e1cticamente irrelevante (\u20ac0.003\u2013\u20ac0.98 seg\u00fan el plan).
    </div>
  </div>

  <!-- \u2550\u2550 INFRAESTRUCTURA FIJA \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 -->
  <div class="card" style="margin-bottom:16px">
    <div class="card-header">
      <div class="card-title">\ud83d\udda5\ufe0f Infraestructura \u2014 Costes fijos mensuales</div>
      <span class="tag tk">${fmtEur(totalInfra)}/mes \u00b7 ${fmtEur(totalInfra*12)}/a\u00f1o</span>
    </div>
    <div style="overflow-x:auto">
      <table style="width:100%;border-collapse:collapse;font-size:12.5px">
        <thead><tr style="border-bottom:1px solid var(--line);color:var(--text3);font-size:11px;text-transform:uppercase;letter-spacing:.5px">
          <th style="padding:8px 12px;text-align:left">Servicio</th>
          <th style="padding:8px 12px;text-align:right">\u20ac/mes</th>
          <th style="padding:8px 12px;text-align:right">\u20ac/a\u00f1o</th>
          <th style="padding:8px 12px;text-align:left">Tier</th>
          <th style="padding:8px 12px;text-align:left">Incluye</th>
          <th style="padding:8px 12px;text-align:left">Cu\u00e1ndo sube</th>
        </tr></thead>
        <tbody>
          ${INFRA.map((s,i)=>`<tr style="border-bottom:1px solid var(--line);background:${i%2?'transparent':'rgba(255,255,255,.01)'}">
            <td style="padding:8px 12px;font-weight:700;color:var(--text)">${s.service}</td>
            <td style="padding:8px 12px;text-align:right;font-family:DM Mono,monospace;font-weight:700;color:var(--cream)">${fmtEur(s.monthly)}</td>
            <td style="padding:8px 12px;text-align:right;font-family:DM Mono,monospace;color:var(--text3)">${fmtEur(s.annual)}</td>
            <td style="padding:8px 12px"><span class="tag ts" style="font-size:10px">${s.tier}</span></td>
            <td style="padding:8px 12px;color:var(--text2);font-size:11.5px">${s.notes}</td>
            <td style="padding:8px 12px;color:var(--text3);font-size:11px">${s.scales}</td>
          </tr>`).join('')}
          <tr style="border-top:2px solid var(--line);background:rgba(200,146,58,.05)">
            <td style="padding:10px 12px;font-weight:700;color:var(--gold)">TOTAL FIJO/MES</td>
            <td style="padding:10px 12px;text-align:right;font-family:DM Mono,monospace;font-weight:700;color:var(--gold)">${fmtEur(totalInfra)}</td>
            <td style="padding:10px 12px;text-align:right;font-family:DM Mono,monospace;color:var(--text3)">${fmtEur(totalInfra*12)}</td>
            <td colspan="3"></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- \u2550\u2550 BREAK EVEN \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 -->
  <div class="card" style="margin-bottom:16px;border:1px solid rgba(200,146,58,.3);background:rgba(200,146,58,.03)">
    <div class="card-header"><div class="card-title" style="color:var(--gold)">\ud83c\udfaf Break-even an\u00e1lisis</div></div>
    <div style="padding:14px 16px">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-bottom:14px">
        <div style="text-align:center;padding:14px;background:var(--raised);border-radius:10px">
          <div style="font-size:10px;color:var(--text3);margin-bottom:4px">Coste fijo mensual</div>
          <div style="font-size:30px;font-weight:700;font-family:DM Mono,monospace;color:var(--coral)">${fmtEur(totalInfra)}</div>
          <div style="font-size:11px;color:var(--text3)">sin IA ni personal ni marketing</div>
        </div>
        <div style="text-align:center;padding:14px;background:var(--raised);border-radius:10px">
          <div style="font-size:10px;color:var(--text3);margin-bottom:4px">Ticket medio ponderado</div>
          <div style="font-size:30px;font-weight:700;font-family:DM Mono,monospace;color:var(--cream)">${fmtEur(avgTicket)}</div>
          <div style="font-size:11px;color:var(--text3)">mix real de planes</div>
        </div>
        <div style="text-align:center;padding:14px;background:var(--raised);border-radius:10px">
          <div style="font-size:10px;color:var(--text3);margin-bottom:4px">Margen bruto medio</div>
          <div style="font-size:30px;font-weight:700;font-family:DM Mono,monospace;color:var(--sage)">${Math.round(avgGrossMargin*100)}%</div>
          <div style="font-size:11px;color:var(--text3)">contribuci\u00f3n: ${fmtEur(margContrib.toFixed(2))}/usuario</div>
        </div>
        <div style="text-align:center;padding:14px;background:rgba(200,146,58,.1);border-radius:10px;border:1px solid rgba(200,146,58,.3)">
          <div style="font-size:10px;color:var(--gold);margin-bottom:4px">Usuarios pagando necesarios</div>
          <div style="font-size:40px;font-weight:700;font-family:DM Mono,monospace;color:var(--gold)">${beUsers}</div>
          <div style="font-size:11px;color:var(--text3)">= ${fmtEur(beMRR)} MRR m\u00ednimo</div>
        </div>
      </div>
      <div style="background:var(--raised);border-radius:9px;padding:12px 14px;font-size:12.5px;color:var(--text2);line-height:1.8">
        <strong>Tres caminos al break-even:</strong><br>
        \u2022 <strong>V\u00eda suscripci\u00f3n:</strong> Solo <strong>7 suscripciones "Todo Incluido" (9,90\u20ac/mes)</strong> cubren los ${fmtEur(totalInfra)} de infra. Margen residual: +${fmtEur(7*9.90*0.958 - totalInfra)}<br>
        \u2022 <strong>V\u00eda one-time:</strong> ${beUsers} ventas de owner_basic (${fmtEur(5.99)}) o ${Math.ceil(totalInfra/(4.49*0.930))} an\u00e1lisis de anuncios al mes<br>
        \u2022 <strong>V\u00eda profesional:</strong> <strong>1 sola suscripci\u00f3n Profesional Pro (${fmtEur(36.75)}/mes)</strong> cubre el 57% de todos los costes fijos<br>
        \u2022 <strong>Con dev incluido:</strong> ${Math.ceil(totalInvested/(avgTicket*avgGrossMargin))} transacciones totales recuperan toda la inversi\u00f3n (${fmtEur(totalInvested)})
      </div>
    </div>
  </div>

  <!-- \u2550\u2550 PROYECCI\u00d3N ESCALADO 100K \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 -->
  <div class="card" style="margin-bottom:16px">
    <div class="card-header">
      <div class="card-title">\ud83d\udcc8 Proyecci\u00f3n escalado \u2014 hasta 100k usuarios</div>
      <span class="tag ts">Costes reales por capa \u00b7 5\u201310% conversi\u00f3n \u00b7 Ticket avg ${fmtEur(avgTicket)}</span>
    </div>
    <div style="overflow-x:auto">
      <table style="width:100%;border-collapse:collapse;font-size:11.5px;white-space:nowrap">
        <thead><tr style="border-bottom:1px solid var(--line);color:var(--text3);font-size:10px;text-transform:uppercase;letter-spacing:.5px">
          <th style="padding:7px 10px;text-align:left">Escenario</th>
          <th style="padding:7px 10px;text-align:right">Pagando</th>
          <th style="padding:7px 10px;text-align:right">MRR</th>
          <th style="padding:7px 10px;text-align:right">ARR</th>
          <th style="padding:7px 10px;text-align:right">Supa+Vercel+Email</th>
          <th style="padding:7px 10px;text-align:right">IA var.</th>
          <th style="padding:7px 10px;text-align:right">Stripe</th>
          <th style="padding:7px 10px;text-align:right">Personal</th>
          <th style="padding:7px 10px;text-align:right">Mktg</th>
          <th style="padding:7px 10px;text-align:right">Total costes</th>
          <th style="padding:7px 10px;text-align:right">Mg. bruto</th>
          <th style="padding:7px 10px;text-align:right;font-weight:700">Beneficio neto</th>
          <th style="padding:7px 10px;text-align:right">Mg. neto</th>
        </tr></thead>
        <tbody>
          ${scaleData.map((s,i)=>{
            const isBE = beScaleRow && s.label===beScaleRow.label
            const bg = isBE?'rgba(200,146,58,.08)':i%2?'transparent':'rgba(255,255,255,.01)'
            const nc = s.netP>=0?'var(--sage)':'var(--coral)'
            const infC = s.supaC+s.vercelC+s.emailC
            return `<tr style="border-bottom:1px solid var(--line);background:${bg}">
              <td style="padding:7px 10px;font-weight:${isBE?700:400};color:${isBE?'var(--gold)':'var(--text)'}">${s.label}${isBE?' \ud83c\udfaf':''}</td>
              <td style="padding:7px 10px;text-align:right;color:var(--text2)">${s.paying.toLocaleString('es-ES')}</td>
              <td style="padding:7px 10px;text-align:right;font-family:DM Mono,monospace;color:var(--cream)">${s.mrr>0?fmtEur(s.mrr):'\u20ac0'}</td>
              <td style="padding:7px 10px;text-align:right;font-family:DM Mono,monospace;color:var(--text3)">${s.arr>0?fmtEur(s.arr):'\u2014'}</td>
              <td style="padding:7px 10px;text-align:right;font-family:DM Mono,monospace;color:var(--coral)">${fmtEur(infC)}</td>
              <td style="padding:7px 10px;text-align:right;font-family:DM Mono,monospace;color:var(--text3)">${fmtEur(s.aiVar)}</td>
              <td style="padding:7px 10px;text-align:right;font-family:DM Mono,monospace;color:var(--text3)">${fmtEur(s.stripeC)}</td>
              <td style="padding:7px 10px;text-align:right;font-family:DM Mono,monospace;color:var(--text3)">${s.staff>0?fmtEur(s.staff):'\u2014'}</td>
              <td style="padding:7px 10px;text-align:right;font-family:DM Mono,monospace;color:var(--text3)">${s.mktg>0?fmtEur(s.mktg):'\u2014'}</td>
              <td style="padding:7px 10px;text-align:right;font-family:DM Mono,monospace;font-weight:600;color:var(--coral)">${fmtEur(s.totalC)}</td>
              <td style="padding:7px 10px;text-align:right;font-weight:600;color:var(--sage)">${s.mrr>0?s.grossM+'%':'\u2014'}</td>
              <td style="padding:7px 10px;text-align:right;font-family:DM Mono,monospace;font-weight:700;color:${nc}">${s.paying>0?(s.netP>=0?'+':'')+fmtEur(s.netP):'\u2014'}</td>
              <td style="padding:7px 10px;text-align:right;font-weight:600;color:${nc}">${s.mrr>0?s.netM+'%':'\u2014'}</td>
            </tr>`
          }).join('')}
        </tbody>
      </table>
    </div>
    <div style="padding:8px 12px;border-top:1px solid var(--line);font-size:11px;color:var(--text3);line-height:1.7">
      <strong>Supuestos:</strong> conversi\u00f3n freemium 5\u201310% \u00b7 ticket avg ${fmtEur(avgTicket)} \u00b7 IA variable \u20ac0.029/MAU activo (20% de usuarios) \u00b7
      Personal: \u20ac0 hasta 1k users \u2192 \u20ac500 (1k\u20135k) \u2192 \u20ac2k (5k\u201320k) \u2192 \u20ac4k (20k\u201350k) \u2192 \u20ac7k (50k+) \u00b7
      Marketing: 0% hasta \u20ac500 MRR \u2192 5% del MRR \u00b7 Stripe: 1.4%+\u20ac0.25/tx \u00b7 Supabase Pro incluye 50k MAU gratis
    </div>
  </div>

  <!-- \u2550\u2550 INGRESOS Y PR\u00d3XIMOS PASOS \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 -->
  <div class="card" style="margin-bottom:16px">
    <div class="card-header"><div class="card-title">\ud83d\udcb5 Ingresos actuales y pr\u00f3ximos pasos</div></div>
    <div style="padding:14px 16px">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:14px">
        <div style="padding:12px;background:var(--raised);border-radius:9px;text-align:center">
          <div style="font-size:10px;color:var(--text3)">Ingresos totales</div>
          <div style="font-size:24px;font-weight:700;color:var(--coral)">${fmtEur(realRevTotal)}</div>
          <div style="font-size:11px;color:var(--text3)">Stripe no configurado</div>
        </div>
        <div style="padding:12px;background:var(--raised);border-radius:9px;text-align:center">
          <div style="font-size:10px;color:var(--text3)">MRR actual</div>
          <div style="font-size:24px;font-weight:700;color:var(--coral)">${fmtEur(realMRR)}</div>
          <div style="font-size:11px;color:var(--text3)">0 suscripciones</div>
        </div>
        <div style="padding:12px;background:rgba(46,184,122,.08);border-radius:9px;text-align:center;border:1px solid rgba(46,184,122,.2)">
          <div style="font-size:10px;color:var(--sage)">Con 7 suscripciones</div>
          <div style="font-size:24px;font-weight:700;color:var(--sage)">${fmtEur(7*9.90)}</div>
          <div style="font-size:11px;color:var(--text3)">\u2192 Break-even infra</div>
        </div>
        <div style="padding:12px;background:rgba(200,146,58,.08);border-radius:9px;text-align:center;border:1px solid rgba(200,146,58,.2)">
          <div style="font-size:10px;color:var(--gold)">1 plan Profesional Pro</div>
          <div style="font-size:24px;font-weight:700;color:var(--gold)">${fmtEur(36.75)}</div>
          <div style="font-size:11px;color:var(--text3)">= 57% de todos los costes fijos</div>
        </div>
      </div>
      <div style="background:rgba(200,146,58,.06);border:1px solid rgba(200,146,58,.2);border-radius:9px;padding:12px 14px;font-size:12.5px;color:var(--text2);line-height:1.8">
        <strong>\ud83d\udd11 Acci\u00f3n inmediata \u2014 configurar Stripe:</strong><br>
        1. Crear productos en <code style="font-family:DM Mono,monospace">dashboard.stripe.com</code><br>
        2. Obtener Price IDs \u2192 actualizar <code style="font-family:DM Mono,monospace">stripe_price_id</code> en tabla <code style="font-family:DM Mono,monospace">plans</code><br>
        3. Activar Edge Function <code style="font-family:DM Mono,monospace">create-checkout</code><br>
        4. Toda la UI de compra ya est\u00e1 operativa (botones, paywall, p\u00e1gina /pricing)<br>
        <strong>El margen bruto del ${Math.round(avgGrossMargin*100)}% significa que de cada ${fmtEur(avgTicket)} ingresados, ${fmtEur(avgTicket*avgGrossMargin)} son beneficio bruto disponible para cubrir costes fijos.</strong>
      </div>
    </div>
  </div>

  <!-- ══ GESTIÓN DE GASTOS REALES ════════════════════════════════════════════ -->
  <div class="card" style="margin-top:20px;border:1px solid rgba(200,146,58,.3)">
    <div class="card-header" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">
      <div>
        <div class="card-title">💰 Gastos reales del proyecto</div>
        <div style="font-size:11px;color:var(--text3);margin-top:2px">Subscripciones y costes · Se recalculan automáticamente</div>
      </div>
      <button class="btn btn-primary btn-sm" onclick="costsShowForm()" style="font-size:12px">+ Añadir gasto</button>
    </div>
    <div id="costs-form-wrap" style="display:none;padding:14px 16px;border-bottom:1px solid var(--line);background:rgba(200,146,58,.03)">
      <div style="display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:10px;margin-bottom:10px">
        <div>
          <label style="font-size:10px;color:var(--text3);display:block;margin-bottom:3px">Nombre *</label>
          <input id="cf-cname" type="text" placeholder="Ej: Supabase Pro, OpenAI API..."
            style="width:100%;padding:7px 10px;border:1px solid var(--line2);border-radius:7px;background:var(--surface);color:var(--text);font-size:12px">
        </div>
        <div>
          <label style="font-size:10px;color:var(--text3);display:block;margin-bottom:3px">Importe (€) *</label>
          <input id="cf-camount" type="number" step="0.01" min="0" placeholder="0.00"
            style="width:100%;padding:7px 10px;border:1px solid var(--line2);border-radius:7px;background:var(--surface);color:var(--text);font-size:12px">
        </div>
        <div>
          <label style="font-size:10px;color:var(--text3);display:block;margin-bottom:3px">Tipo</label>
          <select id="cf-ctype" onchange="costsTypeChange()" style="width:100%;padding:7px 10px;border:1px solid var(--line2);border-radius:7px;background:var(--surface);color:var(--text);font-size:12px">
            <option value="subscription">🔄 Subscripción</option>
            <option value="one_time">1️⃣ Pago único</option>
          </select>
        </div>
        <div id="cf-cycle-wrap">
          <label style="font-size:10px;color:var(--text3);display:block;margin-bottom:3px">Ciclo</label>
          <select id="cf-ccycle" style="width:100%;padding:7px 10px;border:1px solid var(--line2);border-radius:7px;background:var(--surface);color:var(--text);font-size:12px">
            <option value="monthly">Mensual</option>
            <option value="annual">Anual (÷12)</option>
          </select>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-bottom:10px">
        <div>
          <label style="font-size:10px;color:var(--text3);display:block;margin-bottom:3px">Categoría</label>
          <select id="cf-ccat" style="width:100%;padding:7px 10px;border:1px solid var(--line2);border-radius:7px;background:var(--surface);color:var(--text);font-size:12px">
            <option value="infra">🖥️ Infraestructura</option>
            <option value="ia">🧠 IA / APIs</option>
            <option value="marketing">📣 Marketing</option>
            <option value="tools">🔧 Herramientas</option>
            <option value="legal">⚖️ Legal</option>
            <option value="personal">👤 Personal</option>
            <option value="other">📦 Otros</option>
          </select>
        </div>
        <div>
          <label style="font-size:10px;color:var(--text3);display:block;margin-bottom:3px">Proveedor</label>
          <input id="cf-cprov" type="text" placeholder="Supabase, Google, Vercel..."
            style="width:100%;padding:7px 10px;border:1px solid var(--line2);border-radius:7px;background:var(--surface);color:var(--text);font-size:12px">
        </div>
        <div>
          <label style="font-size:10px;color:var(--text3);display:block;margin-bottom:3px">Notas</label>
          <input id="cf-cnotes" type="text" placeholder="Descripción..."
            style="width:100%;padding:7px 10px;border:1px solid var(--line2);border-radius:7px;background:var(--surface);color:var(--text);font-size:12px">
        </div>
      </div>
      <div id="cf-cerror" style="display:none;color:var(--coral);font-size:12px;margin-bottom:8px"></div>
      <div style="display:flex;gap:8px">
        <button class="btn btn-ghost btn-sm" onclick="costsHideForm()">Cancelar</button>
        <button class="btn btn-primary btn-sm" id="cf-csubmit" onclick="costsSubmit()">💾 Guardar gasto</button>
      </div>
    </div>
    <div id="costs-list-section" style="padding:12px 16px">
      <div style="color:var(--text3);font-size:12px;text-align:center;padding:10px">Cargando gastos...</div>
    </div>
  </div>
  `
  loadCostsSection()
}


function costsTypeChange() {
  const t = document.getElementById('cf-ctype')?.value
  const w = document.getElementById('cf-cycle-wrap')
  if (w) w.style.display = t === 'one_time' ? 'none' : ''
}
function costsShowForm() {
  const w = document.getElementById('costs-form-wrap')
  if (w) { w.style.display='block'; document.getElementById('cf-cname')?.focus() }
}
function costsHideForm() {
  const w = document.getElementById('costs-form-wrap')
  if (w) w.style.display='none'
  _costsEditingId = null
}
let _costsEditingId = null
async function costsSubmit() {
  const btn=document.getElementById('cf-csubmit'), errEl=document.getElementById('cf-cerror')
  if (errEl) errEl.style.display='none'
  const name=document.getElementById('cf-cname')?.value?.trim()
  const amount=parseFloat(document.getElementById('cf-camount')?.value||'-1')
  const category=document.getElementById('cf-ccat')?.value
  const cost_type=document.getElementById('cf-ctype')?.value
  const billing_cycle=cost_type==='one_time'?'one_time':(document.getElementById('cf-ccycle')?.value||'monthly')
  const provider=document.getElementById('cf-cprov')?.value?.trim()
  const notes=document.getElementById('cf-cnotes')?.value?.trim()
  if (!name) { if(errEl){errEl.textContent='Nombre obligatorio';errEl.style.display='block'}; return }
  if (isNaN(amount)||amount<0) { if(errEl){errEl.textContent='Importe ≥ 0';errEl.style.display='block'}; return }
  if (btn) { btn.disabled=true; btn.textContent='⏳ Guardando...' }
  try {
    const body={name,category,cost_type,billing_cycle,amount_eur:amount,provider:provider||null,notes:notes||null}
    const res = await fn(`project-costs?action=${_costsEditingId?'update':'create'}`, {
      method:'POST', body:JSON.stringify(_costsEditingId?{id:_costsEditingId,...body}:body)
    })
    if (res.error) throw new Error(res.error)
    notify(_costsEditingId?'✅ Actualizado':'✅ Gasto añadido')
    costsHideForm()
    loadCostsSection()
  } catch(e) {
    if(errEl){errEl.textContent='❌ '+e.message;errEl.style.display='block'}
  } finally {
    if(btn){btn.disabled=false;btn.textContent='💾 Guardar gasto'}
  }
}
async function costsToggle(id,active) {
  await fn('project-costs?action=toggle',{method:'POST',body:JSON.stringify({id,active})})
  notify(active?'✅ Activado':'⏸ Pausado')
  loadCostsSection()
}
async function costsDelete(id,name) {
  if(!confirm(`¿Eliminar "${name}"?`)) return
  await fn('project-costs',{method:'DELETE',body:JSON.stringify({id})})
  notify('🗑 Eliminado')
  loadCostsSection()
}
async function loadCostsSection() {
  const el=document.getElementById('costs-list-section')
  if(!el) return
  try {
    const data=await fn('project-costs?action=list', {method:'GET'})
    if(data.error) throw new Error(data.error)
    const costs=data.costs||[], stats=data.stats||{}
    if(!costs.length) {
      el.innerHTML=`<div style="text-align:center;padding:16px;color:var(--text3);font-size:12px">Sin gastos registrados · <button onclick="costsShowForm()" style="background:none;border:none;color:var(--sky);cursor:pointer;font-size:12px;text-decoration:underline">Añadir</button></div>`
      return
    }
    const BL={monthly:'/mes',annual:'/año',one_time:''}
    el.innerHTML=`
    <div style="font-size:11px;color:var(--text3);margin-bottom:8px">
      ${costs.filter(c=>c.active!==false).length} activos · Total mensual: <strong style="color:var(--coral)">€${Number(stats.total_monthly_eur||0).toFixed(2)}</strong>
    </div>
    <div style="display:flex;flex-direction:column;gap:5px">
    ${costs.map(c=>{
      const active=c.active!==false
      return `<div style="display:flex;align-items:center;gap:9px;padding:7px 10px;background:var(--raised);border-radius:7px;${!active?'opacity:.5':''}">
        <div onclick="costsToggle('${c.id}',${!active})" style="width:26px;height:14px;border-radius:7px;background:${active?'var(--sage)':'var(--line2)'};cursor:pointer;flex-shrink:0;position:relative">
          <span style="position:absolute;top:1px;${active?'right:1px':'left:1px'};width:12px;height:12px;border-radius:50%;background:#fff;display:block"></span>
        </div>
        <div style="flex:1;min-width:0">
          <div style="font-size:12px;font-weight:600;color:var(--text)">${c.name}${c.provider?` <span style="font-size:10px;color:var(--text3)">(${c.provider})</span>`:''}</div>
          ${c.notes?`<div style="font-size:10px;color:var(--text3)">${c.notes}</div>`:''}
        </div>
        <div style="font-family:DM Mono,monospace;font-size:13px;font-weight:700;color:${active?'var(--coral)':'var(--text3)'}">
          €${Number(c.amount_eur||0).toFixed(2)}${BL[c.billing_cycle]||''}
        </div>
        <button onclick="costsDelete('${c.id}','${(c.name||'').replace(/'/g,'')}')" style="padding:3px 7px;border-radius:5px;background:rgba(224,86,66,.1);border:1px solid rgba(224,86,66,.2);color:var(--coral);font-size:10px;cursor:pointer">🗑</button>
      </div>`
    }).join('')}
    </div>`
  } catch(e) {
    el.innerHTML=`<div style="color:var(--coral);font-size:12px;padding:10px">Error: ${e.message}</div>`
  }
}


function renderCostsKPIs(s) {
  const el = document.getElementById('costs-kpis')
  if (!el || !s) return
  const fmtE = v => v !== null && v !== undefined ? '€'+Number(v).toFixed(2) : '—'
  const margin = s.gross_margin_pct
  const marginColor = margin === null ? 'var(--text3)' : margin >= 50 ? 'var(--sage)' : margin >= 0 ? 'var(--amber)' : 'var(--coral)'

  el.innerHTML = `
    <div class="kpi kpi-coral">
      <div class="kpi-label">Coste mensual</div>
      <div class="kpi-value">${fmtE(s.total_monthly_eur)}</div>
      <div class="kpi-note">${fmtE(s.total_annual_eur)}/año · ${s.active_costs} activos</div>
    </div>
    <div class="kpi kpi-sage">
      <div class="kpi-label">MRR (ingresos)</div>
      <div class="kpi-value">${fmtE(s.mrr_eur)}</div>
      <div class="kpi-note">${s.subs_count} suscripciones activas</div>
    </div>
    <div class="kpi" style="border-color:${marginColor}20">
      <div class="kpi-label">Margen bruto</div>
      <div class="kpi-value" style="color:${marginColor}">${margin !== null ? margin+'%' : 'Sin MRR'}</div>
      <div class="kpi-note">Beneficio: ${fmtE(s.profit_eur)}/mes</div>
    </div>
    <div class="kpi kpi-gold">
      <div class="kpi-label">Punto equilibrio</div>
      <div class="kpi-value" style="font-size:20px">${s.total_monthly_eur > 0 ? fmtE(s.total_monthly_eur) : '€0'}</div>
      <div class="kpi-note">MRR mínimo necesario</div>
    </div>`
}

function renderCostsBar(s) {
  const barEl   = document.getElementById('costs-bar')
  const inner   = document.getElementById('costs-bar-inner')
  const legend  = document.getElementById('costs-bar-legend')
  if (!barEl || !inner || !legend || !s) return

  const total = s.total_monthly_eur || 0
  if (total === 0) { barEl.style.display = 'none'; return }
  barEl.style.display = 'block'

  const entries = Object.entries(s.by_category || {}).filter(([,v]) => v > 0).sort((a,b) => b[1]-a[1])

  inner.innerHTML = entries.map(([cat, val]) => {
    const c = COST_CATEGORIES[cat] || COST_CATEGORIES.other
    const pct = Math.round(val / total * 1000) / 10
    return `<div title="${c.label}: €${Number(val).toFixed(2)}/mes (${pct}%)"
      style="width:${pct}%;background:${c.color};opacity:.85;transition:width .4s;min-width:${pct>0?'3px':'0'}"
     ></div>`
  }).join('')

  legend.innerHTML = entries.map(([cat, val]) => {
    const c = COST_CATEGORIES[cat] || COST_CATEGORIES.other
    const pct = Math.round(val / total * 100)
    return `<div style="display:flex;align-items:center;gap:5px;font-size:11px;color:var(--text2)">
      <span style="width:10px;height:10px;border-radius:2px;background:${c.color};flex-shrink:0"></span>
      ${c.icon} ${c.label} <strong style="color:var(--text)">€${Number(val).toFixed(2)}</strong>
      <span style="color:var(--text3)">(${pct}%)</span>
    </div>`
  }).join('')
}

function renderCostsList(costs, stats) {
  const el = document.getElementById('costs-list')
  if (!el) return

  if (!costs || !costs.length) {
    el.innerHTML = `<div class="empty"><div class="empty-icon">💰</div><div class="empty-text">No hay costes registrados</div>
      <button class="btn btn-primary" onclick="costsShowForm()">+ Añadir primer coste</button></div>`
    return
  }

  // Agrupar por categoría
  const groups = {}
  costs.forEach(c => {
    const cat = c.category || 'other'
    if (!groups[cat]) groups[cat] = []
    groups[cat].push(c)
  })

  const totalM = stats?.total_monthly_eur || 0

  el.innerHTML = Object.entries(groups).map(([cat, items]) => {
    const catInfo = COST_CATEGORIES[cat] || COST_CATEGORIES.other
    const catTotal = items.reduce((s, c) => s + (c.active ? Number(c.amount_monthly || 0) : 0), 0)

    const rows = items.map(c => {
      const amountM = Number(c.amount_monthly || 0)
      const pct = totalM > 0 ? Math.round(amountM / totalM * 100) : 0
      const bl = BILLING_LABELS[c.billing_cycle] || { label: c.billing_cycle, short: '' }
      const active = c.active !== false

      return `
      <div style="display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid var(--line);transition:background .1s;${!active?'opacity:.5':''}">
        <!-- Toggle activo -->
        <div onclick="costsToggle('${c.id}',${!active})" title="${active?'Pausar':'Activar'}"
          style="width:28px;height:16px;border-radius:8px;background:${active?'var(--sage)':'var(--line2)'};cursor:pointer;flex-shrink:0;position:relative;transition:background .2s">
          <span style="position:absolute;top:2px;${active?'right:2px':'left:2px'};width:12px;height:12px;border-radius:50%;background:#fff;transition:all .2s;display:block"></span>
        </div>
        <!-- Info -->
        <div style="flex:1;min-width:0">
          <div style="font-size:13px;font-weight:600;color:var(--text);display:flex;align-items:center;gap:6px">
            ${c.name}
            ${c.provider ? `<span style="font-size:10px;background:var(--raised);border:1px solid var(--line);padding:1px 6px;border-radius:4px;color:var(--text3)">${c.provider}</span>` : ''}
            <span style="font-size:10px;background:rgba(200,146,58,.1);border:1px solid rgba(200,146,58,.15);padding:1px 6px;border-radius:4px;color:var(--text3)">${bl.label}</span>
          </div>
          ${c.notes ? `<div style="font-size:11px;color:var(--text3);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${c.notes}</div>` : ''}
        </div>
        <!-- Barra de peso -->
        ${active && amountM > 0 ? `
        <div style="width:80px;display:flex;align-items:center;gap:5px">
          <div style="flex:1;height:4px;background:var(--line);border-radius:2px">
            <div style="width:${Math.min(pct,100)}%;height:100%;background:${catInfo.color};border-radius:2px"></div>
          </div>
          <span style="font-size:10px;color:var(--text3);width:26px;text-align:right">${pct}%</span>
        </div>` : '<div style="width:80px"></div>'}
        <!-- Precio -->
        <div style="text-align:right;flex-shrink:0;min-width:80px">
          <div style="font-family:Cormorant Garamond,serif;font-size:17px;font-weight:700;color:${active?'var(--coral)':'var(--text3)'}">
            €${Number(c.amount_eur).toFixed(2)}${bl.short}
          </div>
          ${c.billing_cycle === 'annual' ? `<div style="font-size:10px;color:var(--text3)">€${amountM.toFixed(2)}/mes</div>` : ''}
        </div>
        <!-- Acciones -->
        <div style="display:flex;gap:4px;flex-shrink:0">
          <button onclick="costsShowForm(${JSON.stringify(c).replace(/"/g,'&quot;')})"
            style="padding:5px 8px;border-radius:6px;background:rgba(61,142,240,.1);border:1px solid rgba(61,142,240,.2);color:var(--sky);font-size:11px;cursor:pointer">✏️</button>
          <button onclick="costsDelete('${c.id}','${c.name.replace(/'/g,"\'")}')"
            style="padding:5px 8px;border-radius:6px;background:rgba(224,86,66,.08);border:1px solid rgba(224,86,66,.15);color:var(--coral);font-size:11px;cursor:pointer">🗑</button>
        </div>
      </div>`
    }).join('')

    return `
    <div style="background:var(--surface);border:1px solid var(--line);border-radius:12px;overflow:hidden;margin-bottom:12px">
      <div style="padding:10px 14px;background:var(--raised);display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line)">
        <div style="display:flex;align-items:center;gap:7px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.8px;color:var(--text2)">
          <span style="font-size:15px">${catInfo.icon}</span>
          ${catInfo.label}
        </div>
        <div style="font-family:Cormorant Garamond,serif;font-size:16px;font-weight:700;color:var(--coral)">
          €${catTotal.toFixed(2)}<span style="font-size:11px;font-family:DM Sans,sans-serif;color:var(--text3);font-weight:400">/mes</span>
        </div>
      </div>
      ${rows}
    </div>`
  }).join('') + `
  <!-- FOOTER TOTAL -->
  <div style="display:flex;justify-content:space-between;align-items:center;padding:14px 18px;background:var(--raised);border:1px solid var(--line);border-radius:10px;margin-top:4px">
    <div style="font-size:13px;font-weight:600;color:var(--text2)">Total activos/mes</div>
    <div style="font-family:Cormorant Garamond,serif;font-size:24px;font-weight:700;color:var(--coral)">
      €${totalM.toFixed(2)}<span style="font-size:12px;font-family:DM Sans,sans-serif;color:var(--text3);font-weight:400"> · €${(totalM*12).toFixed(0)}/año</span>
    </div>
  </div>`
}


async function renderAdminEmail() {
  const mc = document.getElementById('main-content')
  mc.innerHTML = `
  <div class="view">
    <div class="view-head" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px">
      <div>
        <div class="view-title">📧 Email & Newsletter</div>
        <div class="view-sub">Gestión completa de comunicaciones con usuarios</div>
      </div>
      <div style="display:flex;gap:8px">
        <button class="btn btn-ghost btn-sm" onclick="adminEmailRefresh()">↺ Actualizar</button>
        <button class="btn btn-sm" style="background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;font-weight:700" onclick="adminEmailCompose()">
          ✉️ Nuevo envío
        </button>
      </div>
    </div>
    <div class="tabs" style="margin-bottom:20px;flex-wrap:wrap">
      <div class="tab" id="etab-dashboard"   onclick="adminEmailTab('dashboard')">📊 Dashboard</div>
      <div class="tab" id="etab-compose"     onclick="adminEmailTab('compose')">✉️ Enviar</div>
      <div class="tab" id="etab-newsletter"  onclick="adminEmailTab('newsletter')">📰 Newsletter</div>
      <div class="tab" id="etab-campaigns"   onclick="adminEmailTab('campaigns')">📅 Campañas</div>
      <div class="tab" id="etab-subscribers" onclick="adminEmailTab('subscribers')">👥 Suscriptores</div>
      <div class="tab" id="etab-templates"   onclick="adminEmailTab('templates')">🎨 Plantillas</div>
    </div>
    <div id="admin-email-body">
      <div class="loading-center"><div class="spinner"></div></div>
    </div>
  </div>`
  adminEmailSetActiveTab(_emailTab)
  await adminEmailLoadTab(_emailTab)
}

function adminEmailSetActiveTab(tab) {
  document.querySelectorAll('[id^="etab-"]').forEach(el => {
    el.className = 'tab' + (el.id === 'etab-'+tab ? ' active' : '')
  })
}

function adminEmailTab(tab) {
  _emailTab = tab
  adminEmailSetActiveTab(tab)
  adminEmailLoadTab(tab)
}

async function adminEmailLoadTab(tab) {
  const body = document.getElementById('admin-email-body')
  if (!body) return
  body.innerHTML = '<div class="loading-center"><div class="spinner"></div></div>'
  try {
    switch(tab) {
      case 'dashboard':   await adminEmailDashboard(body);   break
      case 'compose':     adminEmailComposeTab(body);        break
      case 'newsletter':  await adminEmailNewsletter(body);  break
      case 'campaigns':   await adminEmailCampaigns(body);   break
      case 'subscribers': await adminEmailSubscribers(body); break
      case 'templates':   adminEmailTemplates(body);         break
    }
  } catch(e) {
    body.innerHTML = `<div class="empty">
      <div class="empty-icon">⚠️</div>
      <div class="empty-text">Error cargando esta sección</div>
      <div style="font-size:12px;color:var(--text3);margin-top:4px">${e.message}</div>
      <button class="btn btn-ghost btn-sm" style="margin-top:12px" onclick="adminEmailLoadTab('${tab}')">↺ Reintentar</button>
    </div>`
  }
}

function adminEmailRefresh() { adminEmailLoadTab(_emailTab) }
function adminEmailCompose() { adminEmailTab('compose') }
