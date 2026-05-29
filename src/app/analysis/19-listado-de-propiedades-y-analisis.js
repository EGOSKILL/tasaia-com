// ═══════════════════════════════════════════════════════
//  LISTADO DE PROPIEDADES Y ANÁLISIS
// ═══════════════════════════════════════════════════════
async function renderMisPropiedades() {
  const mc = document.getElementById('main-content')
  mc.innerHTML = `<div class="view"><div class="view-head"><div class="view-title">Mis propiedades</div></div><div id="props-list"><div class="loading-center"><div class="spinner"></div></div></div></div>`
  try {
    const props = await fn('props-v2')
    const list = Array.isArray(props) ? props : []
    document.getElementById('props-list').innerHTML = `
    <div style="display:flex;justify-content:flex-end;margin-bottom:16px">
      <button class="btn btn-primary btn-sm" onclick="navigate('valorar')">+ Nueva propiedad</button>
    </div>
    ${list.length === 0 ? `<div class="empty"><div class="empty-icon">🏠</div><div class="empty-text">Aún no tienes propiedades</div><button class="btn btn-primary" style="max-width:240px" onclick="navigate('valorar')">Valorar mi primer piso</button></div>`
    : list.map(p=>`<div class="prop-item" onclick="openProperty('${p.id}')">
      <div class="prop-item-icon">🏠</div>
      <div class="prop-item-info">
        <div class="prop-item-name">${p.title||'Sin título'}</div>
        <div class="prop-item-meta">${p.district||''} · ${p.usable_area_m2||'?'}m²${p.year_built?' · '+p.year_built:''}</div>
      </div>
      <div class="prop-item-value"><div class="prop-item-price">Ver →</div><div class="prop-item-conf">${fmtDate(p.created_at)}</div></div>
    </div>`).join('')}`
  } catch { const pl=document.getElementById('props-list'); if(pl) pl.innerHTML = '<div class="empty"><div class="empty-icon">⚠️</div><div>Error cargando propiedades</div></div>' }
}

async function renderPropDetail() {
  const mc = document.getElementById('main-content')
  if (!currentPropId) { navigate('mis-propiedades'); return }

  mc.innerHTML = `<div class="view"><div class="loading-center" style="padding:60px"><div class="spinner"></div></div></div>`

  try {
    // Cargar propiedad + valoraciones + listing
    const [props, valuations, listingCheck] = await Promise.all([
      fn('props-v2'),
      fetch(BASE + '/rest/v1/valuations?property_id=eq.' + currentPropId + '&order=created_at.desc&limit=1', {
        headers: { 'Authorization': 'Bearer ' + TOKEN, 'apikey': ANON }
      }).then(r => r.json()).catch(() => []),
      fn('marketplace', { method:'POST', body: JSON.stringify({ action:'check_can_list', property_id: currentPropId }) }).catch(() => null)
    ])

    const p = (Array.isArray(props) ? props : []).find(x => x.id === currentPropId)
    if (!p) { navigate('mis-propiedades'); return }

    const val = Array.isArray(valuations) ? valuations[0] : null
    const listing = listingCheck?.existing_listing
    const canList = listingCheck?.can_list

    // Listing button logic
    let listingBtn = ''
    if (listing?.status === 'active') {
      listingBtn = `
        <button class="btn btn-ghost btn-sm" style="color:var(--sage);border-color:rgba(46,184,122,.3)" onclick="openListingWizard('${p.id}', '${listing.id}')">
          🟢 Ver anuncio publicado
        </button>`
    } else if (listing?.status === 'draft') {
      listingBtn = `
        <button class="btn btn-primary btn-sm" style="background:var(--sky);border-color:var(--sky)" onclick="openListingWizard('${p.id}', '${listing.id}')">
          📋 Continuar borrador
        </button>`
    } else if (val || canList) {
      listingBtn = `
        <button class="btn btn-primary btn-sm" style="background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000"
          onclick="openListingWizard('${p.id}')">
          🏠 Publicar en marketplace
        </button>`
    } else {
      listingBtn = `
        <button class="btn btn-ghost btn-sm" style="color:var(--text3)" title="Necesitas una valoración completada para publicar"
          onclick="navigate('valorar')">
          📊 Valorar para publicar
        </button>`
    }

    // Badges de características
    const feats = []
    if (p.usable_area_m2) feats.push('📐 ' + p.usable_area_m2 + 'm²')
    if (p.rooms) feats.push('🛏 ' + p.rooms + ' hab.')
    if (p.bathrooms) feats.push('🚿 ' + p.bathrooms + ' baños')
    if (p.floor) feats.push('🏢 Planta ' + p.floor)
    if (p.has_elevator) feats.push('🛗 Ascensor')
    if (p.has_parking) feats.push('🚗 Parking')
    if (p.has_terrace) feats.push('🌿 Terraza')
    if (p.has_pool) feats.push('🏊 Piscina')
    if (p.year_built) feats.push('🏗 ' + p.year_built)
    if (p.catalogue_level) feats.push('⭐ Catalogación ' + p.catalogue_level)
    if (p.condition) feats.push('✨ ' + (p.condition==='reformado'?'Reformado':p.condition==='buen_estado'?'Buen estado':p.condition))

    const listingStatusBadge = listing?.status === 'active'
      ? '<span class="tag ts" style="font-size:10px">🟢 Publicado</span>'
      : listing?.status === 'draft'
      ? '<span class="tag tk" style="font-size:10px">📋 Borrador</span>'
      : '<span class="tag tz" style="font-size:10px">Sin anuncio</span>'

    mc.innerHTML = `
    <div class="view">
      <!-- Header -->
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:20px;flex-wrap:wrap">
        <div style="display:flex;align-items:center;gap:12px">
          <button onclick="navigate('mis-propiedades')" class="btn btn-ghost btn-sm">← Mis propiedades</button>
          ${listingStatusBadge}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${listingBtn}
          <button class="btn btn-ghost btn-sm" onclick="navigate('valorar')">📊 Nueva valoración</button>
        </div>
      </div>

      <!-- Hero de la propiedad -->
      <div class="card" style="margin-bottom:16px;background:linear-gradient(135deg,rgba(200,146,58,.06),rgba(200,146,58,.02));border-color:rgba(200,146,58,.2)">
        <div class="card-body" style="padding:20px">
          <div style="display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap">
            <div style="flex:1;min-width:200px">
              <div style="font-family:Cormorant Garamond,serif;font-size:22px;font-weight:600;color:var(--cream);margin-bottom:4px">
                ${p.address || p.title || 'Propiedad sin dirección'}
              </div>
              <div style="font-size:13px;color:var(--text3);margin-bottom:12px">
                ${[p.district, p.city].filter(Boolean).join(' · ')}
                ${p.cadastral_ref ? ' · Ref. catastral: <span style="font-family:monospace;font-size:11px">' + p.cadastral_ref + '</span>' : ''}
              </div>
              ${feats.length ? `<div style="display:flex;flex-wrap:wrap;gap:6px">${feats.map(f=>`<span class="tag tz" style="font-size:11px">${f}</span>`).join('')}</div>` : ''}
            </div>
            ${val ? `
            <div style="text-align:right;flex-shrink:0">
              <div style="font-size:10px;color:var(--text3);text-transform:uppercase;letter-spacing:.8px;margin-bottom:4px">Última valoración</div>
              <div style="font-family:Cormorant Garamond,serif;font-size:32px;font-weight:700;color:var(--gold)">${fmtEur(val.final_mid || val.valuation_mid)}</div>
              <div style="font-size:11px;color:var(--text3)">${fmtDate(val.created_at)} · ${Math.round((val.confidence_score||0)*100)}% confianza</div>
            </div>` : `
            <div style="text-align:right;flex-shrink:0">
              <div style="font-size:12px;color:var(--text3)">Sin valoración</div>
              <button class="btn btn-primary btn-sm" style="margin-top:8px" onclick="navigate('valorar')">📊 Valorar ahora</button>
            </div>`}
          </div>
        </div>
      </div>

      <!-- Datos del inmueble -->
      <div class="g2" style="margin-bottom:16px">
        <div class="card">
          <div class="card-header"><div class="card-title">📋 Datos del inmueble</div></div>
          <div class="card-body">
            <div style="display:flex;flex-direction:column;gap:8px;font-size:13px">
              ${[
                ['Dirección', p.address],
                ['Distrito', p.district],
                ['Ciudad', p.city],
                ['Superficie útil', p.usable_area_m2 ? p.usable_area_m2 + ' m²' : null],
                ['Superficie construida', p.built_area_m2 ? p.built_area_m2 + ' m²' : null],
                ['Habitaciones', p.rooms],
                ['Baños', p.bathrooms],
                ['Planta', p.floor],
                ['Año construcción', p.year_built],
                ['Orientación', p.orientation],
                ['Condición', p.condition],
                ['Ref. catastral', p.cadastral_ref],
                ['Catalogación', p.catalogue_level ? 'Nivel ' + p.catalogue_level : null],
              ].filter(([,v]) => v != null && v !== '').map(([k,v]) => `
              <div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid rgba(255,255,255,.04)">
                <span style="color:var(--text3)">${k}</span>
                <span style="color:var(--text);font-weight:500">${v}</span>
              </div>`).join('')}
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><div class="card-title">🏠 Marketplace</div></div>
          <div class="card-body">
            ${listing ? `
            <div style="display:flex;flex-direction:column;gap:8px;font-size:13px;margin-bottom:16px">
              <div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid rgba(255,255,255,.04)">
                <span style="color:var(--text3)">Estado</span>
                ${listingStatusBadge}
              </div>
              ${listing.list_price ? `<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid rgba(255,255,255,.04)">
                <span style="color:var(--text3)">Precio anuncio</span>
                <span style="color:var(--gold);font-weight:600">${fmtEur(listing.list_price)}</span>
              </div>` : ''}
              ${listing.title ? `<div style="padding:5px 0;border-bottom:1px solid rgba(255,255,255,.04)">
                <div style="color:var(--text3);margin-bottom:4px">Título</div>
                <div style="color:var(--text);font-size:12px">${listing.title}</div>
              </div>` : ''}
              ${listing.description_auto ? `<div style="padding:5px 0">
                <div style="color:var(--text3);margin-bottom:4px">Descripción</div>
                <div style="color:var(--text2);font-size:12px;line-height:1.5">${(listing.description_auto||'').slice(0,200)}...</div>
              </div>` : ''}
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              ${listingBtn}
              ${listing.status === 'active' ? `<button class="btn btn-danger btn-sm" onclick="pauseListing('${listing.id}','${p.id}')">⏸ Pausar</button>` : ''}
            </div>` : `
            <div class="empty" style="padding:24px 12px">
              <div class="empty-icon">🏠</div>
              <div class="empty-text" style="font-size:13px">Sin anuncio creado</div>
              <div style="font-size:12px;color:var(--text3);margin-bottom:12px">Publica en el marketplace con un clic</div>
              ${listingBtn}
            </div>`}
          </div>
        </div>
      </div>

      <!-- Historial valoraciones -->
      <div class="card" style="margin-bottom:16px">
        <div class="card-header">
          <div class="card-title">📊 Historial de valoraciones</div>
          <button class="btn btn-ghost btn-sm" onclick="navigate('valorar')">+ Nueva</button>
        </div>
        <div class="card-body" id="prop-val-history">
          <div class="loading-center"><div class="spinner"></div></div>
        </div>
      </div>
    </div>`

    // Cargar historial de valoraciones
    fetch(BASE + '/rest/v1/valuations?property_id=eq.' + currentPropId + '&order=created_at.desc&limit=10', {
      headers: { 'Authorization': 'Bearer ' + TOKEN, 'apikey': ANON }
    }).then(r => r.json()).then(vals => {
      const el = document.getElementById('prop-val-history')
      if (!el) return
      if (!vals?.length) {
        el.innerHTML = '<div class="empty" style="padding:20px"><div class="empty-icon">📊</div><div class="empty-text" style="font-size:13px">Sin valoraciones</div></div>'
        return
      }
      el.innerHTML = vals.map((v,i) => `
      <div style="display:flex;align-items:center;gap:12px;padding:10px 0;${i<vals.length-1?'border-bottom:1px solid rgba(255,255,255,.05)':''}">
        <div style="font-size:10px;color:var(--text3);width:60px;flex-shrink:0">${fmtDate(v.created_at)}</div>
        <div style="flex:1">
          <div style="font-family:Cormorant Garamond,serif;font-size:18px;font-weight:600;color:var(--gold)">${fmtEur(v.final_mid||v.valuation_mid)}</div>
          <div style="font-size:11px;color:var(--text3)">${fmtEur(v.valuation_min||0)} — ${fmtEur(v.valuation_max||0)} · ${Math.round((v.confidence_score||0)*100)}% confianza</div>
        </div>
        <span class="tag ${i===0?'ts':'tz'}" style="font-size:10px">${i===0?'Última':'Anterior'}</span>
      </div>`).join('')
    }).catch(() => {
      const el = document.getElementById('prop-val-history')
      if (el) el.innerHTML = '<div style="color:var(--text3);font-size:12px">Error cargando historial</div>'
    })

  } catch(e) {
    mc.innerHTML = `<div class="view"><div class="empty"><div class="empty-icon">⚠️</div><div>${e.message}</div></div></div>`
  }
}

async function pauseListing(listingId, propId) {
  try {
    await fn('marketplace', { method:'POST', body: JSON.stringify({ action:'unpublish', listing_id: listingId }) })
    notify('Anuncio pausado')
    openProperty(propId)
  } catch(e) { notify('Error: ' + e.message) }
}

async function renderMisAnalisis() {
  const mc = document.getElementById('main-content')
  if (!mc) return
  mc.innerHTML = `<div class="view"><div class="view-head"><div class="view-title">Mis análisis de anuncios</div></div><div id="analysis-list"><div class="loading-center"><div class="spinner"></div></div></div></div>`
  try {
    const d = await fn('mis-analisis')
    const list = Array.isArray(d) ? d : []
    const vColors = {muy_caro:'tc',caro:'ta',precio_justo:'tk',oportunidad:'ts',gran_oportunidad:'ts'}
    const vLabels = {muy_caro:'Muy caro',caro:'Caro',precio_justo:'Precio justo',oportunidad:'Oportunidad',gran_oportunidad:'Gran oportunidad'}
    document.getElementById('analysis-list').innerHTML = `
    <div style="display:flex;justify-content:flex-end;margin-bottom:16px">
      <button class="btn btn-primary btn-sm" onclick="navigate('analizar')">+ Nuevo análisis</button>
    </div>
    ${list.length === 0 ? `<div class="empty"><div class="empty-icon">🔍</div><div class="empty-text">Aún no has analizado ningún anuncio</div><button class="btn btn-primary" style="max-width:240px" onclick="navigate('analizar')">Analizar mi primer anuncio</button></div>`
    : list.map(l=>`<div class="prop-item" onclick="openListing('${l.id}')">
      <div class="prop-item-icon">🔍</div>
      <div class="prop-item-info">
        <div class="prop-item-name">${(l.extracted_title||l.portal||'Anuncio').substring(0,50)}</div>
        <div class="prop-item-meta">${l.extracted_district||''}${l.extracted_price?' · '+fmtEur(l.extracted_price):''}</div>
      </div>
      <div class="prop-item-value">
        ${l.market_verdict?`<span class="tag ${vColors[l.market_verdict]||'tz'}">${vLabels[l.market_verdict]||l.market_verdict}</span>`:'<span class="tag tz">—</span>'}
        <div class="prop-item-conf">${fmtDate(l.created_at)}</div>
      </div>
    </div>`).join('')}`
  } catch { document.getElementById('analysis-list').innerHTML = `<div class="empty"><div class="empty-icon">⚠️</div><div>Error cargando análisis</div></div>` }
}

async function loadSavedListings() {
  try {
    const d = await fn('mis-analisis')
    const list = Array.isArray(d) ? d.slice(0,3) : []
    if (!list.length) return
    const vLabels = {muy_caro:'Muy caro',caro:'Caro',precio_justo:'Precio justo',oportunidad:'Oportunidad',gran_oportunidad:'Gran oportunidad'}
    const vColors = {muy_caro:'tc',caro:'ta',precio_justo:'tk',oportunidad:'ts',gran_oportunidad:'ts'}
    document.getElementById('saved-listings').innerHTML = `
    <div class="card"><div class="card-header"><div class="card-title">Análisis recientes</div><button class="btn btn-ghost btn-sm" onclick="navigate('mis-analisis')">Ver todos</button></div>
    <div class="card-body">${list.map(l=>`<div class="prop-item" onclick="openListing('${l.id}')">
      <div class="prop-item-icon">🔍</div>
      <div class="prop-item-info"><div class="prop-item-name">${(l.extracted_title||'Anuncio').substring(0,40)}</div><div class="prop-item-meta">${l.extracted_district||''}</div></div>
      <div>${l.market_verdict?`<span class="tag ${vColors[l.market_verdict]||'tz'}">${vLabels[l.market_verdict]||''}</span>`:''}</div>
    </div>`).join('')}</div></div>`
  } catch {}
}

async function renderRentabilidad() {
  const mc = document.getElementById('main-content')
  mc.innerHTML = `
  <div class="view">
    <div id="rent-alex"></div>
    <div class="view-head">
      <div>
        <div class="view-title">📊 Calculadora de rentabilidad</div>
        <div class="view-sub">Yield bruto, neto y alquileres máximos por ley — zonas tensionadas, IRPL, Ley de Vivienda</div>
      </div>
    </div>

    <div class="g2">
      <!-- FORMULARIO -->
      <div class="card">
        <div class="card-header"><div class="card-title">🏠 Datos del inmueble</div></div>
        <div class="card-body" style="display:flex;flex-direction:column;gap:10px">

          <!-- Ciudad + Distrito -->
          <div class="field-row">
            <div class="field">
              <label>Ciudad *</label>
              <select id="ry-city" onchange="onRyCityChange()">
                <optgroup label="España">
                  <option value="Barcelona">Barcelona</option>
                  <option value="Madrid">Madrid</option>
                  <option value="Valencia">Valencia</option>
                  <option value="San Sebastián">San Sebastián</option>
                  <option value="Zaragoza">Zaragoza</option>
                  <option value="Bilbao">Bilbao</option>
                  <option value="Sevilla">Sevilla</option>
                  <option value="Málaga">Málaga</option>
                  <option value="Alicante">Alicante</option>
                </optgroup>
                <optgroup label="Europa">
                  <option value="París">París</option>
                  <option value="Berlín">Berlín</option>
                  <option value="Milán">Milán</option>
                  <option value="Roma">Roma</option>
                  <option value="Venecia">Venecia</option>
                </optgroup>
              </select>
            </div>
            <div class="field">
              <label>Distrito</label>
              <select id="ry-dist" onchange="calcRentalYield()">
                <option value="">— Toda la ciudad —</option>
              </select>
            </div>
          </div>

          <!-- Superficie + Precio -->
          <div class="field-row">
            <div class="field">
              <label>Superficie útil (m²) *</label>
              <input type="number" id="ry-m2" placeholder="80" inputmode="decimal"
                oninput="calcRentalYield()" style="font-size:15px">
            </div>
            <div class="field">
              <label>Precio compra (€) *</label>
              <input type="number" id="ry-price" placeholder="400000" inputmode="decimal"
                oninput="calcRentalYield()" style="font-size:15px">
            </div>
          </div>

          <!-- Gastos + IBI -->
          <div class="field-row">
            <div class="field">
              <label>Gastos compra € <span style="color:var(--text3);font-size:10px">(notaría, impuestos, registro)</span></label>
              <input type="number" id="ry-costs" placeholder="Auto 13%" inputmode="decimal"
                oninput="calcRentalYield()">
            </div>
            <div class="field">
              <label>IBI anual (€)</label>
              <input type="number" id="ry-ibi" placeholder="850" inputmode="decimal"
                oninput="calcRentalYield()">
            </div>
          </div>

          <!-- Comunidad + Reforma -->
          <div class="field-row">
            <div class="field">
              <label>Comunidad mensual (€)</label>
              <input type="number" id="ry-comm" placeholder="120" inputmode="decimal"
                oninput="calcRentalYield()">
            </div>
            <div class="field">
              <label>Año rehabilitación <span style="color:var(--text3);font-size:10px">(+10% IRPL si reciente)</span></label>
              <input type="number" id="ry-reno" placeholder="—" inputmode="decimal"
                oninput="calcRentalYield()">
            </div>
          </div>

          <!-- Gran tenedor -->
          <div style="background:var(--raised);border:1px solid var(--line);border-radius:8px;padding:10px 12px">
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:13px">
              <input type="checkbox" id="ry-large" onchange="calcRentalYield()">
              <span>Soy <strong>gran tenedor</strong> (5+ inmuebles en alquiler) — obligación IRPL obligatoria en zonas tensionadas</span>
            </label>
          </div>
        </div>
      </div>

      <!-- RESULTADO -->
      <div id="yield-result">
        <div style="text-align:center;padding:60px 20px;color:var(--text3)">
          <div style="font-size:40px;margin-bottom:12px">📈</div>
          <div style="font-size:14px">Rellena los datos del inmueble para calcular</div>
          <div style="font-size:12px;margin-top:6px;color:var(--text3)">El cálculo es instantáneo y se actualiza en tiempo real</div>
        </div>
      </div>
    </div>

    <!-- PANEL LEGAL EXPANDIBLE -->
    <div id="ry-legal-panel" style="display:none;margin-top:16px"></div>
  </div>`

  showBubble('rent-alex',
    'La calculadora aplica automáticamente la regulación vigente: IRPL en Barcelona, ' +
    'zonas tensionadas en Valencia y San Sebastián, y sin límite en Madrid y Zaragoza. ' +
    'Los grandes tenedores tienen obligaciones adicionales en zonas reguladas.',
    ['¿Qué es el IRPL?','¿Qué es zona tensionada?','¿Quién es gran tenedor?']
  )

  // Cargar distritos de la ciudad por defecto
  onRyCityChange()
}

// Datos de distritos y regulación por ciudad (cargados de la BD al inicio)
window._ryData = {}

async function onRyCityChange() {
  const city = document.getElementById('ry-city')?.value
  if (!city) return

  const distSel = document.getElementById('ry-dist')
  distSel.innerHTML = '<option value="">— Toda la ciudad —</option>'

  // Cargar distritos de BD via REST API directa
  try {
    const _ryResp = await fetch(
      `${BASE}/rest/v1/rental_price_index?city=eq.${encodeURIComponent(city)}&district=not.is.null&select=district,avg_rent_per_m2,irpl_ref_per_m2,irpl_max_per_m2,gross_yield_pct,occupancy_rate_pct&order=district`,
      { headers: { apikey: ANON, Authorization: `Bearer ${TOKEN||ANON}` } }
    )
    const data = _ryResp.ok ? await _ryResp.json() : []

    if (data?.length) {
      for (const row of data) {
        const opt = document.createElement('option')
        opt.value = row.district
        opt.textContent = `${row.district} (${Number(row.avg_rent_per_m2).toFixed(1)} €/m²)`
        distSel.appendChild(opt)
      }
      // Guardar en cache
      window._ryData[city] = data
    }
  } catch(e) { console.warn('Error cargando distritos:', e) }

  calcRentalYield()
}

async function calcRentalYield() {
  const city     = document.getElementById('ry-city')?.value
  const district = document.getElementById('ry-dist')?.value || null
  const m2       = Number(document.getElementById('ry-m2')?.value) || 0
  const price    = Number(document.getElementById('ry-price')?.value) || 0
  const costsIn  = Number(document.getElementById('ry-costs')?.value) || 0
  const ibi      = Number(document.getElementById('ry-ibi')?.value) || 0
  const comm     = Number(document.getElementById('ry-comm')?.value) || 0
  const renoYear = Number(document.getElementById('ry-reno')?.value) || 0
  const isLarge  = document.getElementById('ry-large')?.checked || false

  const yieldEl = document.getElementById('yield-result')
  if (!yieldEl) return

  if (!city || !m2 || !price) {
    yieldEl.innerHTML = `
      <div style="text-align:center;padding:60px 20px;color:var(--text3)">
        <div style="font-size:40px;margin-bottom:12px">📈</div>
        <div style="font-size:14px">Rellena ciudad, m² y precio de compra</div>
      </div>`
    return
  }

  // ── 1. OBTENER DATOS DE REGULACIÓN Y MERCADO ─────────────────────────────
  let marketRentM2 = 0, irplRef = 0, irplMax = 0, regType = 'sin_limitacion'
  let regName = 'Sin regulación activa', regUrl = ''
  let yieldzoneAvg = 0, occupancy = 94

  try {
    // Datos de precio: buscar primero por distrito, luego por ciudad sin distrito
    const _distParam = district ? `&district=eq.${encodeURIComponent(district)}` : '&district=is.null'
    const _priceResp = await fetch(
      `${BASE}/rest/v1/rental_price_index?city=eq.${encodeURIComponent(city)}${_distParam}&select=*&limit=1`,
      { headers: { apikey: ANON, Authorization: `Bearer ${TOKEN||ANON}` } }
    )
    const _priceArr = _priceResp.ok ? await _priceResp.json() : []
    const priceRow = _priceArr[0] || null

    if (priceRow) {
      marketRentM2 = Number(priceRow.avg_rent_per_m2) || 0
      irplRef      = Number(priceRow.irpl_ref_per_m2) || 0
      irplMax      = Number(priceRow.irpl_max_per_m2) || 0
      yieldzoneAvg = Number(priceRow.gross_yield_pct) || 0
      occupancy    = Number(priceRow.occupancy_rate_pct) || 94
    } else if (district && window._ryData[city]) {
      // Fallback: media de todos los distritos
      const rows = window._ryData[city]
      marketRentM2 = rows.reduce((s,r) => s + Number(r.avg_rent_per_m2), 0) / rows.length
      irplRef      = rows.reduce((s,r) => s + Number(r.irpl_ref_per_m2), 0) / rows.length
      irplMax      = rows.reduce((s,r) => s + Number(r.irpl_max_per_m2), 0) / rows.length
    }

    // Datos de regulación
    const _regResp = await fetch(
      `${BASE}/rest/v1/rental_regulations?city=eq.${encodeURIComponent(city)}&is_active=eq.true&select=*&limit=1`,
      { headers: { apikey: ANON, Authorization: `Bearer ${TOKEN||ANON}` } }
    )
    const _regArr = _regResp.ok ? await _regResp.json() : []
    const regRow = _regArr[0] || null

    if (regRow) {
      regType = regRow.regulation_type || 'sin_limitacion'
      regName = regRow.regulation_name || regName
      regUrl  = regRow.reference_index_url || ''
      if (regRow.price_limit_per_m2 && !irplMax) irplMax = Number(regRow.price_limit_per_m2)
      if (regRow.price_limit_per_m2 && !irplRef) irplRef = Number(regRow.price_limit_per_m2) / 1.1
    }
  } catch(e) { console.warn('Error cargando regulación:', e) }

  // ── 2. CALCULAR ALQUILER MÁXIMO LEGAL ────────────────────────────────────
  const costs = costsIn || Math.round(price * 0.13) // 13% gastos default
  const totalInv = price + costs

  // Ajuste por rehabilitación reciente
  let renoBonus = 0
  if (renoYear >= new Date().getFullYear() - 2 && irplMax > 0) {
    renoBonus = irplMax * 0.10
    irplMax += renoBonus
    irplRef += renoBonus * 0.9
  }

  // Alquiler de mercado (precio libre)
  const rentMarketMonth   = Math.round(marketRentM2 * m2)
  // Alquiler máximo legal (zona tensionada/IRPL)
  const isRegulated = regType === 'indice_referencia' || regType === 'zona_tensionada'
  const maxLegalRentM2    = irplMax > 0 ? irplMax : (irplRef > 0 ? irplRef * 1.1 : 0)
  const maxLegalRentMonth = isRegulated && maxLegalRentM2 > 0 ? Math.round(maxLegalRentM2 * m2) : rentMarketMonth
  // Alquiler efectivo (el menor si hay regulación)
  const effectiveRentMonth = isRegulated ? Math.min(rentMarketMonth, maxLegalRentMonth) : rentMarketMonth
  const rentGapMonth = Math.max(0, rentMarketMonth - maxLegalRentMonth)
  const rentGapPct   = maxLegalRentMonth > 0 ? (rentGapMonth / maxLegalRentMonth * 100) : 0

  // ── 3. CALCULAR YIELDS ───────────────────────────────────────────────────
  const annualEffective = effectiveRentMonth * 12
  const annualMarket    = rentMarketMonth * 12

  const insurance    = 300
  const maintenance  = Math.round(totalInv * 0.008) // 0.8%
  const vacancy      = Math.round(annualEffective * (1 - occupancy/100))
  const annualCosts  = ibi + (comm * 12) + insurance + maintenance + vacancy

  const grossYieldMarket   = totalInv > 0 ? (annualMarket / totalInv * 100)    : 0
  const grossYieldRegul    = totalInv > 0 ? (annualEffective / totalInv * 100)  : 0
  const netYield           = totalInv > 0 ? ((annualEffective - annualCosts) / totalInv * 100) : 0
  const annualNetIncome    = annualEffective - annualCosts

  // Payback (años para recuperar inversión)
  const paybackYears = netYield > 0 ? (100 / netYield) : 0

  // Verdict
  const verdict = netYield >= 5 ? 'excelente' : netYield >= 3.5 ? 'buena' : netYield >= 2.5 ? 'moderada' : 'baja'
  const verdictColors = { excelente:'var(--sage)', buena:'var(--sky)', moderada:'var(--amber)', baja:'var(--coral)' }
  const vc = verdictColors[verdict]

  // ── 4. RENDER ─────────────────────────────────────────────────────────────
  const fmtE = n => n ? Number(n).toLocaleString('es-ES') + '€' : '—'
  const fmtP = n => n ? Number(n).toFixed(2) + '%' : '—'
  const fmtP1 = n => n ? Number(n).toFixed(1) + '%' : '—'

  yieldEl.innerHTML = `
  <div style="display:flex;flex-direction:column;gap:10px">

    <!-- BADGE REGULACIÓN -->
    <div style="background:${isRegulated?'rgba(224,86,66,.07)':'rgba(46,184,122,.07)'};border:1px solid ${isRegulated?'rgba(224,86,66,.25)':'rgba(46,184,122,.25)'};border-radius:10px;padding:12px 14px">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
        <div>
          <div style="font-size:12.5px;font-weight:700;color:var(--cream)">${isRegulated?'⚖️ Zona regulada':'✅ Sin regulación activa'}</div>
          <div style="font-size:11px;color:var(--text2);margin-top:2px">${regName}</div>
        </div>
        ${regUrl ? `<a href="${regUrl}" target="_blank" rel="noopener" style="font-size:10.5px;color:var(--sky);white-space:nowrap;text-decoration:none">Ver índice oficial →</a>` : ''}
      </div>
    </div>

    <!-- ALQUILERES -->
    <div class="card">
      <div class="card-header"><div class="card-title">💸 Alquileres estimados</div></div>
      <div style="display:grid;grid-template-columns:1fr 1fr ${isRegulated?'1fr':''};gap:8px;padding:12px 14px">
        <div style="background:var(--raised);border-radius:9px;padding:11px">
          <div style="font-size:10px;color:var(--text3);margin-bottom:4px">Precio de mercado</div>
          <div style="font-size:20px;font-weight:700;color:${isRegulated&&rentGapMonth>0?'var(--coral)':'var(--text)'}">${fmtE(rentMarketMonth)}<span style="font-size:11px;font-weight:400">/mes</span></div>
          <div style="font-size:10.5px;color:var(--text3);margin-top:2px">${marketRentM2.toFixed(2)} €/m²/mes</div>
        </div>
        ${isRegulated ? `
        <div style="background:var(--raised);border:2px solid var(--sage);border-radius:9px;padding:11px">
          <div style="font-size:10px;color:var(--sage);font-weight:600;margin-bottom:4px">🔒 MÁXIMO LEGAL${renoBonus>0?' (+10% rehab.)':''}</div>
          <div style="font-size:20px;font-weight:700;color:var(--sage)">${fmtE(maxLegalRentMonth)}<span style="font-size:11px;font-weight:400">/mes</span></div>
          <div style="font-size:10.5px;color:var(--text3);margin-top:2px">${maxLegalRentM2.toFixed(2)} €/m²/mes${irplRef>0?` · ref: ${irplRef.toFixed(2)}`:''}</div>
        </div>
        <div style="background:var(--raised);border-radius:9px;padding:11px">
          <div style="font-size:10px;color:var(--text3);margin-bottom:4px">Alquiler aplicable</div>
          <div style="font-size:20px;font-weight:700;color:var(--amber)">${fmtE(effectiveRentMonth)}<span style="font-size:11px;font-weight:400">/mes</span></div>
          <div style="font-size:10.5px;color:${rentGapMonth>0?'var(--coral)':'var(--sage)'};margin-top:2px">
            ${rentGapMonth>0
              ? `⚠️ Mercado supera el límite en ${fmtE(rentGapMonth)}/mes (${rentGapPct.toFixed(1)}%)`
              : '✅ Dentro del límite legal'}
          </div>
        </div>` : `
        <div style="background:var(--raised);border-radius:9px;padding:11px">
          <div style="font-size:10px;color:var(--text3);margin-bottom:4px">Renta aplicable</div>
          <div style="font-size:20px;font-weight:700;color:var(--sage)">${fmtE(effectiveRentMonth)}<span style="font-size:11px;font-weight:400">/mes</span></div>
          <div style="font-size:10.5px;color:var(--sage);margin-top:2px">✅ Precio libre — sin límite</div>
        </div>`}
      </div>
    </div>

    <!-- YIELDS -->
    <div class="card">
      <div class="card-header">
        <div class="card-title">📊 Rentabilidad</div>
        <span class="tag" style="background:${vc}22;color:${vc};border:1px solid ${vc}44">${verdict.toUpperCase()}</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:12px 14px">
        <div style="background:var(--raised);border-radius:9px;padding:11px;text-align:center">
          <div style="font-size:9.5px;color:var(--text3);margin-bottom:4px;text-transform:uppercase">Yield bruto</div>
          <div style="font-size:22px;font-weight:700;color:${grossYieldRegul>=5?'var(--sage)':grossYieldRegul>=3.5?'var(--gold)':'var(--coral)'}">${fmtP1(grossYieldRegul)}</div>
          ${isRegulated&&rentGapMonth>0?`<div style="font-size:10px;color:var(--text3)">libre: ${fmtP1(grossYieldMarket)}</div>`:''}
        </div>
        <div style="background:var(--raised);border:2px solid ${vc}44;border-radius:9px;padding:11px;text-align:center">
          <div style="font-size:9.5px;color:var(--text3);margin-bottom:4px;text-transform:uppercase">Yield neto est.</div>
          <div style="font-size:22px;font-weight:700;color:${vc}">${fmtP1(netYield)}</div>
          <div style="font-size:10px;color:var(--text3)">${fmtE(Math.round(annualNetIncome))}/año</div>
        </div>
        <div style="background:var(--raised);border-radius:9px;padding:11px;text-align:center">
          <div style="font-size:9.5px;color:var(--text3);margin-bottom:4px;text-transform:uppercase">Payback</div>
          <div style="font-size:22px;font-weight:700;color:var(--text)">${paybackYears>0?Math.round(paybackYears)+'a':'—'}</div>
          <div style="font-size:10px;color:var(--text3)">años recuperación</div>
        </div>
      </div>

      <!-- Desglose de gastos -->
      <div style="border-top:1px solid var(--line);padding:12px 14px">
        <div style="font-size:11px;font-weight:600;color:var(--text2);margin-bottom:8px">Desglose anual</div>
        <div style="display:grid;gap:5px">
          ${[
            ['Ingresos brutos',  fmtE(annualEffective), 'var(--sage)'],
            ['IBI',             fmtE(-ibi),              'var(--coral)'],
            ['Comunidad',       fmtE(-(comm*12)),         'var(--coral)'],
            ['Seguro hogar',    fmtE(-insurance),          'var(--coral)'],
            ['Mantenimiento',   fmtE(-maintenance),        'var(--coral)'],
            ['Vacancia est.',   fmtE(-vacancy),            'var(--amber)'],
          ].map(([l,v,c]) => `
            <div style="display:flex;justify-content:space-between;font-size:12px">
              <span style="color:var(--text2)">${l}</span>
              <span style="font-weight:600;color:${c}">${v}</span>
            </div>`).join('')}
          <div style="border-top:1px solid var(--line);margin:4px 0;padding-top:6px;display:flex;justify-content:space-between;font-size:13px;font-weight:700">
            <span style="color:var(--cream)">Ingreso neto</span>
            <span style="color:${annualNetIncome>0?'var(--sage)':'var(--coral)'}">${fmtE(Math.round(annualNetIncome))}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- AVISO REGULATORIO si hay gap -->
    ${isRegulated && rentGapMonth > 0 ? `
    <div style="background:rgba(224,86,66,.07);border:1px solid rgba(224,86,66,.25);border-radius:10px;padding:14px">
      <div style="font-size:12.5px;font-weight:700;color:var(--coral);margin-bottom:8px">⚠️ Riesgo regulatorio — No cobres por encima del límite</div>
      <div style="display:flex;flex-direction:column;gap:6px;font-size:12px;color:var(--text2)">
        <div>• La cláusula de precio sería <strong style="color:var(--coral)">NULA de pleno derecho</strong> (Art. 17.6 LAU)</div>
        <div>• El inquilino puede reclamar la devolución de todo el exceso: <strong>${fmtE(rentGapMonth * 12 * 5)}</strong> en 5 años</div>
        <div>• Multa de <strong>3.000€ a 9.000€</strong> por contrato${isLarge?' (gran tenedor: obligatorio)':''}</div>
        ${isLarge ? '<div style="color:var(--coral)">• Como <strong>gran tenedor</strong> el IRPL es obligatorio incluso si el inquilino anterior pagaba más</div>' : ''}
      </div>
      ${regUrl ? `<a href="${regUrl}" target="_blank" rel="noopener" style="display:inline-block;margin-top:8px;font-size:11px;color:var(--sky)">Consultar índice oficial →</a>` : ''}
    </div>` : ''}

    <!-- COMPARATIVA ALTERNATIVAS -->
    <div class="card">
      <div class="card-header"><div class="card-title">⚖️ vs Alternativas financieras</div></div>
      <div style="display:grid;gap:6px;padding:12px 14px">
        ${[
          ['Euribor 12M (est. 2026)',     2.8,  netYield],
          ['Letras del Tesoro 1 año',     2.7,  netYield],
          ['Bono Estado 10 años',         3.2,  netYield],
          ['IBEX 35 media anual',         8.2,  netYield],
          ['Inflación estimada',          3.0,  netYield],
        ].map(([label, ref, actual]) => {
          const delta = actual - ref
          const bar = Math.min(Math.abs(delta)*20, 100)
          return `
          <div style="display:flex;align-items:center;gap:8px;font-size:12px">
            <span style="color:var(--text2);min-width:180px;flex-shrink:0">${label}</span>
            <span style="color:var(--text3);min-width:36px">${ref.toFixed(1)}%</span>
            <div style="flex:1;height:6px;background:var(--line);border-radius:3px;overflow:hidden">
              <div style="width:${bar}%;height:100%;background:${delta>=0?'var(--sage)':'var(--coral)'};border-radius:3px"></div>
            </div>
            <span style="font-weight:600;color:${delta>=0?'var(--sage)':'var(--coral)'};min-width:48px;text-align:right">
              ${delta>=0?'+':''}${delta.toFixed(1)}%
            </span>
          </div>`
        }).join('')}
      </div>
    </div>

    <div style="font-size:10.5px;color:var(--text3);padding:4px 2px;line-height:1.5">
      * Cálculo orientativo. Yield neto incluye IBI, comunidad, seguro (300€), mantenimiento (0.8%), vacancia estimada.
      Los alquileres máximos legales se basan en los datos oficiales de cada municipio.
      Consulta siempre el índice oficial antes de firmar un contrato.
    </div>
  </div>`

  alexSay(
    `Yield neto estimado del ${fmtP1(netYield)} en ${city}${district?' ('+district+')':''}.` +
    (isRegulated && rentGapMonth > 0
      ? ` ⚠️ El mercado supera el límite legal en ${fmtE(rentGapMonth)}/mes — debes aplicar el máximo legal de ${fmtE(maxLegalRentMonth)}/mes.`
      : isRegulated ? ` ✅ Puedes alquilar a precio de mercado (${fmtE(rentMarketMonth)}/mes), dentro del límite legal.`
      : ` Sin regulación activa en ${city} — precio libre.`),
    ['¿Cómo mejorar la rentabilidad?','¿Qué pasa si cobro más del límite?']
  )
}

// Compatibilidad: renderYieldResult ya no se usa (se reemplazó por calcRentalYield inline)
function renderYieldResult(r) { /* legacy — no-op */ }


