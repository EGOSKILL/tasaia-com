// ═══════════════════════════════════════════════════════
//  HISTORIAL UNIFICADO v2 — valoraciones + análisis
// ═══════════════════════════════════════════════════════

var _historialData = null  // cache para preview rápido

async function renderInformes() {
  const mc = document.getElementById('main-content')
  if (!mc) return
  _historialData = null

  mc.innerHTML = `
  <div class="view">
    <div class="view-head" style="margin-bottom:0">
      <div>
        <div class="view-title">🗂️ Mi historial</div>
        <div class="view-sub">Valoraciones e informes numerados — haz clic para ver la vista previa al instante</div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-ghost btn-sm" id="hist-filter-all"  onclick="histFilter('all')"   style="opacity:1">Todos</button>
        <button class="btn btn-ghost btn-sm" id="hist-filter-val"  onclick="histFilter('val')"   style="opacity:.5">Valoraciones</button>
        <button class="btn btn-ghost btn-sm" id="hist-filter-ana"  onclick="histFilter('ana')"   style="opacity:.5">Análisis</button>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:1fr;gap:0" id="hist-wrap">
      <!-- lista -->
      <div id="hist-list" style="min-height:200px">
        <div class="loading-center"><div class="spinner"></div></div>
      </div>
    </div>

    <!-- preview panel (slide-in) -->
    <div id="hist-preview" style="display:none;position:fixed;right:0;top:0;bottom:0;width:min(540px,100vw);background:var(--surface);border-left:1px solid var(--line2);z-index:300;overflow-y:auto;padding:20px 24px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
        <div id="hist-prev-title" style="font-weight:700;font-size:15px"></div>
        <button onclick="closeHistPreview()" style="background:none;border:none;font-size:22px;cursor:pointer;color:var(--text3)">×</button>
      </div>
      <div id="hist-prev-body"></div>
    </div>
  </div>`

  await loadHistorial()
}

async function loadHistorial() {
  try {
    // Cargar en paralelo: propiedades+valoraciones y análisis de anuncios
    const [propsR, analysisR] = await Promise.all([
      fn('props-v2'),
      fn('mis-analisis').catch(() => [])
    ])
    const props    = Array.isArray(propsR) ? propsR : (propsR?.properties || [])
    const analyses = Array.isArray(analysisR) ? analysisR : []

    // Construir lista unificada con número de referencia
    const items = []
    let n = 1

    // Valoraciones (propietario) — también cargar listings activos/draft
    let myListings = []
    try {
      const lr = await fn('marketplace', { method:'POST', body: JSON.stringify({ action:'my_listings' }) })
      myListings = lr.listings || []
    } catch {}
    const listingByPropId = {}
    for (const l of myListings) { if (l.property_id) listingByPropId[l.property_id] = l }

    for (const p of props) {
      if (!p.id) continue
      const hasVal = p.last_valuation_mid || p.final_mid
      const myListing = listingByPropId[p.id]
      items.push({
        n,
        ref: 'VAL-' + String(n).padStart(3,'0'),
        type: 'val',
        id: p.id,
        val_id: p.valuation_id,
        title: p.title || p.address || 'Propiedad sin título',
        subtitle: [p.neighborhood, p.city].filter(Boolean).join(' · '),
        meta: p.usable_area_m2 ? p.usable_area_m2 + ' m²' : '',
        amount: hasVal ? fmtEur(hasVal) : null,
        conf: p.confidence_score || null,
        status: p.status || 'draft',
        date: p.last_saved_at || p.created_at,
        badge: hasVal ? 'ts' : (p.status === 'complete' ? 'tk' : 'tz'),
        badge_label: hasVal ? 'Valorado' : (p.status === 'complete' ? 'Completo' : 'Borrador'),
        calc_version: p.calc_version,
        icon: hasVal ? '🏠' : '📋',
        listing_status: myListing?.status || null,
        listing_id: myListing?.id || null,
        data: p
      })
      n++
    }

    // Análisis de anuncios (comprador)
    const vLabels = {muy_caro:'Muy caro',caro:'Caro',precio_justo:'Precio justo',oportunidad:'Oportunidad',gran_oportunidad:'Gran oportunidad'}
    const vColors = {muy_caro:'tc',caro:'ta',precio_justo:'tk',oportunidad:'ts',gran_oportunidad:'ts'}
    for (const a of analyses) {
      items.push({
        n,
        ref: 'ANA-' + String(n).padStart(3,'0'),
        type: 'ana',
        id: a.id,
        title: a.extracted_title || a.portal || 'Anuncio sin título',
        subtitle: [a.extracted_district, a.extracted_city].filter(Boolean).join(' · '),
        meta: a.extracted_m2_usable ? a.extracted_m2_usable + ' m²' : '',
        amount: a.extracted_price ? fmtEur(a.extracted_price) : null,
        fair_offer: a.fair_offer_eur ? fmtEur(a.fair_offer_eur) : null,
        status: a.market_verdict || 'pending',
        date: a.created_at,
        badge: vColors[a.market_verdict] || 'tz',
        badge_label: vLabels[a.market_verdict] || 'Pendiente',
        icon: '🔍',
        data: a
      })
      n++
    }

    _historialData = items
    renderHistList(items, 'all')
  } catch(e) {
    document.getElementById('hist-list').innerHTML = `<div class="empty"><div class="empty-icon">⚠️</div><div>Error cargando historial</div></div>`
  }
}

function renderHistList(items, filter) {
  const el = document.getElementById('hist-list')
  if (!el) return
  const filtered = filter === 'all' ? items
    : filter === 'val' ? items.filter(i => i.type === 'val')
    : items.filter(i => i.type === 'ana')

  if (!filtered.length) {
    el.innerHTML = `<div class="empty" style="padding:40px 0">
      <div class="empty-icon">${filter==='val'?'🏠':'🔍'}</div>
      <div class="empty-text">${filter==='val'?'Aún no has valorado ningún inmueble':'Aún no has analizado ningún anuncio'}</div>
      <button class="btn btn-primary" style="max-width:200px;margin-top:12px"
        onclick="navigate('${filter==='ana'?'analizar':'valorar'}')">${filter==='ana'?'Analizar anuncio':'Valorar inmueble'}</button>
    </div>`
    return
  }

  el.innerHTML = `
  <!-- HEADER tabla -->
  <div style="display:grid;grid-template-columns:52px 1fr auto auto;gap:12px;align-items:center;padding:10px 16px;border-bottom:1px solid var(--line2);font-size:11px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.5px;position:sticky;top:0;background:var(--bg);z-index:2">
    <div>Ref.</div>
    <div>Inmueble / Anuncio</div>
    <div style="text-align:right">Valor</div>
    <div style="text-align:right;min-width:80px">Estado</div>
  </div>
  ${filtered.map(item => `
  <div class="hist-row" onclick="showHistPreview('${item.ref}')"
    style="display:grid;grid-template-columns:52px 1fr auto auto;gap:12px;align-items:center;padding:13px 16px;border-bottom:1px solid var(--line2);cursor:pointer;transition:background .15s"
   >

    <!-- Ref + icono -->
    <div style="display:flex;flex-direction:column;align-items:center;gap:3px">
      <div style="font-size:17px">${item.icon}</div>
      <div style="font-size:9px;font-weight:700;color:var(--text3);font-family:monospace">${item.ref}</div>
    </div>

    <!-- Título + meta -->
    <div style="min-width:0">
      <div style="font-weight:600;font-size:13px;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${item.title}</div>
      <div style="font-size:11px;color:var(--text3);margin-top:2px;display:flex;gap:8px;flex-wrap:wrap">
        ${item.subtitle ? `<span>${item.subtitle}</span>` : ''}
        ${item.meta ? `<span>${item.meta}</span>` : ''}
        <span style="opacity:.6">${fmtDate(item.date)}</span>
        ${item.calc_version ? `<span style="opacity:.5;font-family:monospace;font-size:10px">${item.calc_version}</span>` : ''}
      </div>
    </div>

    <!-- Valor -->
    <div style="text-align:right;min-width:100px">
      ${item.amount ? `<div style="font-weight:700;font-size:14px;color:var(--text);font-family:var(--font-mono,monospace)">${item.amount}</div>` : '<div style="color:var(--text3);font-size:12px">—</div>'}
      ${item.fair_offer ? `<div style="font-size:11px;color:var(--sage)">Justo: ${item.fair_offer}</div>` : ''}
      ${item.conf ? `<div style="font-size:10px;color:var(--text3)">${item.conf}% conf.</div>` : ''}
    </div>

    <!-- Badge estado -->
    <div style="text-align:right;min-width:80px">
      <span class="tag ${item.badge}">${item.badge_label}</span>
      <div style="font-size:10px;color:var(--text3);margin-top:4px;text-align:right">Ver →</div>
    </div>
  </div>`).join('')}`
}

function histFilter(f) {
  // Update button styles
  ;['all','val','ana'].forEach(k => {
    const btn = document.getElementById('hist-filter-' + k)
    if (btn) btn.style.opacity = k === f ? '1' : '.5'
  })
  if (_historialData) renderHistList(_historialData, f)
}

function showHistPreview(ref) {
  if (!_historialData) return
  const item = _historialData.find(i => i.ref === ref)
  if (!item) return

  const panel = document.getElementById('hist-preview')
  const titleEl = document.getElementById('hist-prev-title')
  const bodyEl = document.getElementById('hist-prev-body')
  if (!panel || !titleEl || !bodyEl) return

  titleEl.innerHTML = `<span style="font-family:monospace;font-size:12px;color:var(--text3);margin-right:8px">${item.ref}</span>${item.icon} ${item.title}`

  if (item.type === 'val') {
    // Valoración preview — datos del cache, sin llamada al server
    const p = item.data || {}
    const v = p.last_valuation_mid || p.final_mid
    const vMin = p.final_min || (v ? Math.round(v * 0.92) : null)
    const vMax = p.final_max || (v ? Math.round(v * 1.08) : null)
    const ine_evo = p.ine_evolution_pct
    const offer = p.recent_offer_price
    const offerAdj = p.ine_adjusted_anchor

    bodyEl.innerHTML = `
    <!-- KPIs -->
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px">
      ${v ? `<div style="background:var(--sage-bg,rgba(46,184,122,.08));border:1px solid var(--sage);border-radius:10px;padding:12px 14px">
        <div style="font-size:10px;color:var(--text3);text-transform:uppercase;letter-spacing:.5px;margin-bottom:4px">Valoración</div>
        <div style="font-size:20px;font-weight:800;color:var(--sage);font-family:monospace">${fmtEur(v)}</div>
        ${vMin && vMax ? `<div style="font-size:11px;color:var(--text3);margin-top:2px">${fmtEur(vMin)} — ${fmtEur(vMax)}</div>` : ''}
      </div>` : ''}
      ${p.confidence_score ? `<div style="background:var(--surface2);border:1px solid var(--line2);border-radius:10px;padding:12px 14px">
        <div style="font-size:10px;color:var(--text3);text-transform:uppercase;letter-spacing:.5px;margin-bottom:4px">Confianza</div>
        <div style="font-size:20px;font-weight:800;color:var(--text);font-family:monospace">${p.confidence_score}%</div>
        <div style="font-size:11px;color:var(--text3)">${p.calc_version || ''}</div>
      </div>` : ''}
    </div>

    <!-- Señal de mercado -->
    ${offer ? `<div style="background:var(--gold-bg,rgba(200,146,58,.08));border-left:3px solid var(--gold);padding:10px 14px;border-radius:0 8px 8px 0;margin-bottom:12px">
      <div style="font-size:11px;font-weight:700;color:var(--gold);margin-bottom:4px">📊 Oferta rechazada (${fmtDate(p.recent_offer_date||'')})</div>
      <div style="font-size:13px;font-weight:700">${fmtEur(offer)}</div>
      ${ine_evo ? `<div style="font-size:11px;color:var(--text3);margin-top:2px">Ajustado INE +${ine_evo}% → <strong>${fmtEur(offerAdj||offer)}</strong> hoy</div>` : ''}
    </div>` : ''}

    <!-- Datos clave -->
    <div style="background:var(--surface2);border-radius:10px;overflow:hidden;margin-bottom:12px">
      ${[
        ['Dirección', p.address || (p.neighborhood ? p.neighborhood + ', ' + (p.city||'') : '—')],
        ['Superficie', p.usable_area_m2 ? p.usable_area_m2 + ' m²' : '—'],
        ['Planta', p.floor ? p.floor + 'ª' : '—'],
        ['Año', p.year_built || '—'],
        ['Referencia catastral', p.cadastral_reference || '—'],
        ['Catalogación', p.catalogue_level ? 'Nivel ' + p.catalogue_level + ' — ' + (p.catalogue_entity||'') : 'No catalogado'],
      ].map(([k,v2], i) => `
      <div style="display:flex;justify-content:space-between;padding:8px 12px;${i%2===0?'background:var(--surface2)':'background:var(--surface)'}">
        <span style="font-size:11px;color:var(--text3)">${k}</span>
        <span style="font-size:12px;font-weight:600;text-align:right;max-width:60%">${v2}</span>
      </div>`).join('')}
    </div>

    <!-- Acciones -->
    <div style="display:flex;flex-direction:column;gap:8px">
      ${v ? `<button class="btn btn-primary" onclick="openProperty('${item.id}');closeHistPreview()">Ver valoración completa</button>` : ''}
      <button class="btn btn-ghost btn-sm" onclick="openProperty('${item.id}');closeHistPreview()">🏠 Ver propiedad</button>
    </div>`

  } else {
    // Análisis de anuncio preview
    const a = item.data || {}
    const vLabels2 = {muy_caro:'Muy caro',caro:'Caro',precio_justo:'Precio justo',oportunidad:'Oportunidad',gran_oportunidad:'Gran oportunidad'}
    const vColors2 = {muy_caro:'var(--coral)',caro:'var(--amber)',precio_justo:'var(--sky)',oportunidad:'var(--sage)',gran_oportunidad:'var(--sage)'}
    const vc = vColors2[a.market_verdict] || 'var(--text3)'

    bodyEl.innerHTML = `
    <!-- Veredicto -->
    ${a.market_verdict ? `<div style="background:${vc}15;border:1.5px solid ${vc};border-radius:10px;padding:12px 14px;margin-bottom:14px;text-align:center">
      <div style="font-size:10px;color:var(--text3);text-transform:uppercase;letter-spacing:.5px;margin-bottom:4px">Veredicto</div>
      <div style="font-size:18px;font-weight:800;color:${vc}">${vLabels2[a.market_verdict]||a.market_verdict}</div>
      ${a.market_delta_pct ? `<div style="font-size:12px;color:var(--text3);margin-top:2px">${a.market_delta_pct > 0 ? '+' : ''}${a.market_delta_pct}% vs mercado</div>` : ''}
    </div>` : ''}

    <!-- Precios -->
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px">
      ${a.extracted_price ? `<div style="background:var(--surface2);border-radius:8px;padding:10px 12px">
        <div style="font-size:10px;color:var(--text3);margin-bottom:3px">Precio anuncio</div>
        <div style="font-size:16px;font-weight:700;font-family:monospace">${fmtEur(a.extracted_price)}</div>
      </div>` : ''}
      ${a.fair_offer_eur ? `<div style="background:var(--sage-bg,rgba(46,184,122,.08));border:1px solid var(--sage);border-radius:8px;padding:10px 12px">
        <div style="font-size:10px;color:var(--text3);margin-bottom:3px">Oferta justa</div>
        <div style="font-size:16px;font-weight:700;color:var(--sage);font-family:monospace">${fmtEur(a.fair_offer_eur)}</div>
      </div>` : ''}
    </div>

    <!-- Datos del anuncio -->
    <div style="background:var(--surface2);border-radius:10px;overflow:hidden;margin-bottom:12px">
      ${[
        ['Zona', [a.extracted_district, a.extracted_city].filter(Boolean).join(', ') || '—'],
        ['Superficie', a.extracted_m2_usable ? a.extracted_m2_usable + ' m²' : '—'],
        ['Habitaciones', a.extracted_rooms ? a.extracted_rooms + ' hab.' : '—'],
        ['Portal', a.portal || a.source_url?.split('/')[2] || '—'],
        ['Yield estimado', a.gross_yield_pct ? a.gross_yield_pct.toFixed(1) + '%' : '—'],
        ['Riesgo', a.risk_level ? a.risk_level.toUpperCase() : '—'],
      ].map(([k,v2],i) => `
      <div style="display:flex;justify-content:space-between;padding:8px 12px;${i%2===0?'background:var(--surface2)':'background:var(--surface)'}">
        <span style="font-size:11px;color:var(--text3)">${k}</span>
        <span style="font-size:12px;font-weight:600">${v2}</span>
      </div>`).join('')}
    </div>

    <!-- Argumentos de negociación (si los hay) -->
    ${Array.isArray(a.negotiation_arguments) && a.negotiation_arguments.length ? `
    <div style="margin-bottom:12px">
      <div style="font-size:11px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.5px;margin-bottom:8px">Argumentos de negociación</div>
      ${a.negotiation_arguments.slice(0,3).map((arg,i) => `
      <div style="display:flex;gap:8px;padding:7px 0;border-bottom:1px solid var(--line2)">
        <div style="width:20px;height:20px;background:var(--navy,#1A2B4A);color:var(--gold,#C8923A);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;flex-shrink:0">${i+1}</div>
        <div style="font-size:12px;color:var(--text2)">${arg}</div>
      </div>`).join('')}
    </div>` : ''}

    <!-- Acciones -->
    <div style="display:flex;flex-direction:column;gap:8px">
      <button class="btn btn-primary" onclick="openListing('${item.id}');closeHistPreview()">Ver análisis completo</button>
      ${a.source_url ? `<button class="btn btn-ghost btn-sm" onclick="window.open('${a.source_url}','_blank')">🔗 Ver anuncio original</button>` : ''}
    </div>`
  }

  panel.style.display = 'block'
  // Dim background
  let overlay = document.getElementById('hist-overlay')
  if (!overlay) {
    overlay = document.createElement('div')
    overlay.id = 'hist-overlay'
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.3);z-index:299'
    overlay.onclick = closeHistPreview
    document.body.appendChild(overlay)
  }
  overlay.style.display = 'block'
}

function closeHistPreview() {
  const panel = document.getElementById('hist-preview')
  const overlay = document.getElementById('hist-overlay')
  if (panel) panel.style.display = 'none'
  if (overlay) overlay.style.display = 'none'
}

async function generatePDF(type, propertyId = '', listingId = '') {
  // 'full_buyer' y 'full_report' usan generate-full-report (nuevo con prompt master)
  if (type === 'full_buyer' || type === 'full_report') {
    const lid = listingId || currentListingId
    const l = currentListingData
    await downloadFullReport(
      lid,
      l?.extracted_price || 0,
      l?.extracted_city || l?.extracted_district || '',
      l?.extracted_district || ''
    )
    return
  }
  // 'valuation' usa generate-pdf (propietario)
  notify('Generando PDF...')
  try {
    const body = { type }
    if (propertyId) body.property_id = propertyId
    if (listingId) body.listing_analysis_id = listingId
    const r = await fn('generate-pdf', { method:'POST', body:JSON.stringify(body) })
    if (r.download_url) {
      window.open(r.download_url, '_blank')
      notify('✅ PDF listo')
      // Mostrar CTA de tasación homologada post-valoración
      showHomologatedCTA({ propertyId, type })
    } else throw new Error(r.error || 'Error generando PDF')
  } catch(e) { notify('Error: ' + e.message) }
}

async function downloadReport(id) {
  await downloadFullReport(id, 0, '', '')
}
