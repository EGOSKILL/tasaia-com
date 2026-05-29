// ═══════════════════════════════════════════════════════
//  ANALIZAR ANUNCIO
// ═══════════════════════════════════════════════════════
function renderAnalizar() {
  const mc = document.getElementById('main-content')
  if (!mc) return

  // Country flag map
  const FLAGS = { ES:'🇪🇸', FR:'🇫🇷', IT:'🇮🇹', DE:'🇩🇪' }
  const COUNTRY_NAMES = { ES:'España', FR:'Francia', IT:'Italia', DE:'Alemania' }

  mc.innerHTML = `
  <div class="view">
    <div class="view-head">
      <div class="view-title">🔍 Analizar anuncio</div>
      <div class="view-sub">Elige el portal, visítalo, pega el link y obtenemos el análisis completo</div>
    </div>
    <div class="card" style="margin-bottom:16px;background:linear-gradient(135deg,rgba(200,146,58,.07),rgba(200,146,58,.02));border-color:rgba(200,146,58,.25);cursor:pointer" onclick="navigate('contrato')">
      <div class="card-body" style="display:flex;gap:12px;align-items:center;padding:14px 16px">
        <div style="font-size:26px">⚖️</div>
        <div style="flex:1"><div style="font-size:13px;font-weight:600;color:var(--cream)">¿Tienes un contrato de agencia para revisar?</div><div style="font-size:11.5px;color:var(--text3)">Detectamos comisiones fuera de mercado y generamos tu contrapropuesta profesional</div></div>
        <div style="font-size:12px;color:var(--gold);font-weight:600">Asesor →</div>
      </div>
    </div>

    <!-- PASO 1: Selector de país + portal -->
    <div id="analizar-step1" class="card" style="margin-bottom:16px">
      <div class="card-header">
        <div class="card-title">Paso 1 · Elige el país y portal que quieres consultar</div>
      </div>
      <div class="card-body">
        <!-- País tabs -->
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px" id="country-tabs">
          ${Object.entries(FLAGS).map(([code, flag]) => `
          <button onclick="selectCountry('${code}')" id="ctab-${code}"
            style="padding:8px 16px;border-radius:20px;border:1.5px solid var(--line2);background:transparent;color:var(--text2);cursor:pointer;font-size:13px;font-weight:600;transition:all .15s"
           
           >
            ${flag} ${COUNTRY_NAMES[code]}
          </button>`).join('')}
        </div>
        <!-- Portal grid -->
        <div id="portal-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px">
          <div style="color:var(--text3);font-size:13px;grid-column:1/-1">
            👆 Selecciona un país para ver los portales disponibles
          </div>
        </div>
      </div>
    </div>

    <!-- PASO 2: Pegar URL (aparece tras elegir portal) -->
    <div id="analizar-step2" style="display:none">
      <div class="card" style="margin-bottom:16px">
        <div class="card-header">
          <div class="card-title" id="step2-title">Paso 2 · Pega el link del anuncio</div>
          <button onclick="resetPortalSelection()" class="btn btn-ghost btn-sm" style="font-size:11px">← Cambiar portal</button>
        </div>
        <div class="card-body">
          <div id="selected-portal-banner" style="display:flex;align-items:center;gap:10px;padding:10px 14px;background:rgba(200,146,58,.07);border:1px solid rgba(200,146,58,.2);border-radius:9px;margin-bottom:14px">
            <span id="sp-flag" style="font-size:22px"></span>
            <div>
              <div id="sp-name" style="font-size:13px;font-weight:700;color:var(--cream)"></div>
              <div id="sp-notes" style="font-size:11px;color:var(--text3)"></div>
            </div>
            <a id="sp-link" href="#" target="_blank" rel="noopener"
              class="btn btn-ghost btn-sm" style="margin-left:auto;font-size:12px">
              🌐 Abrir portal →
            </a>
          </div>
          <div style="margin-bottom:10px">
            <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:5px">
              URL del anuncio que quieres analizar
            </label>
            <div style="display:flex;gap:8px">
              <input class="url-input" id="listing-url" type="url"
                placeholder="https://habitaclia.com/..." autocomplete="off"
                style="flex:1;padding:10px 14px;border:1px solid var(--line2);border-radius:8px;background:var(--surface);color:var(--text);font-size:13px"
                onkeydown="if(event.key==='Enter')startAnalysis()">
              <button class="btn btn-primary" onclick="startAnalysis()" id="analyze-btn">
                🔍 Analizar
              </button>
            </div>
          </div>
          <div style="font-size:11px;color:var(--text3)">
            💡 Ve al portal, busca el anuncio que te interese, copia la URL y pégala aquí.
          </div>
        </div>
      </div>

      <!-- Resultado -->
      <div id="listing-result"></div>
    </div>

    <!-- Mis análisis guardados -->
    <div id="saved-listings-section" style="margin-top:8px"></div>
  </div>`

  // Load portals from DB and init
  loadPortalsForSelector()
  loadSavedListings()
  showBubble('analizar-alex', 'Analiza cualquier anuncio de los portales compatibles. Te digo si el precio es justo, detecto puntos débiles del anuncio y te preparo argumentos de negociación para conseguir el mejor precio.', ['¿Cómo interpreto el veredicto?','¿Qué incluye el análisis?'])
}

// ─── Portal selector logic ────────────────────────────────────────────────

let _selectedPortal = null

async function loadPortalsForSelector() {
  try {
    // Load from Supabase directly (public read)
    const r = await fetch(`${BASE}/rest/v1/portal_sources?is_active=eq.true&scraping_status=in.(ok,partial)&tos_prohibits_scraping=eq.false&legal_risk_level=not.in.(blocked_legal,high)&select=name,domain,url_pattern,country,scraping_status,success_rate_pct,notes&order=country,success_rate_pct.desc`, {
      headers: { 'apikey': ANON, 'Authorization': `Bearer ${TOKEN}` }
    })
    _allPortals = await r.json()
    if (!Array.isArray(_allPortals)) _allPortals = []

    // Default to ES on load
    selectCountry('ES')
  } catch(e) {
    console.warn('Portal load error:', e)
    // Fallback: show hardcoded top portals
    _allPortals = [
      { name:'Habitaclia', domain:'habitaclia.com', url_pattern:'habitaclia.com/', country:'ES', scraping_status:'ok', success_rate_pct:80, notes:'Principal portal activo España' },
      { name:'Pisos.com', domain:'pisos.com', url_pattern:'pisos.com/', country:'ES', scraping_status:'partial', success_rate_pct:85, notes:'Scraping muy estable' },
      { name:'Servihabitat', domain:'servihabitat.com', url_pattern:'servihabitat.com/', country:'ES', scraping_status:'ok', success_rate_pct:80, notes:null },
      { name:'Habitaclia', domain:'habitaclia.com', url_pattern:'habitaclia.com/', country:'ES', scraping_status:'ok', success_rate_pct:80, notes:null },
    ]
    selectCountry('ES')
  }
}

function selectCountry(code) {
  // Update tab styles
  document.querySelectorAll('[id^="ctab-"]').forEach(btn => {
    const isActive = btn.id === `ctab-${code}`
    btn.style.background = isActive ? 'rgba(200,146,58,.12)' : 'transparent'
    btn.style.borderColor = isActive ? 'var(--gold)' : 'var(--line2)'
    btn.style.color = isActive ? 'var(--gold)' : 'var(--text2)'
    if (isActive) btn.classList.add('active-ctab')
    else btn.classList.remove('active-ctab')
  })

  const FLAGS = { ES:'🇪🇸', FR:'🇫🇷', IT:'🇮🇹', DE:'🇩🇪' }
  const portals = _allPortals.filter(p => p.country === code)
  const grid = document.getElementById('portal-grid')
  if (!grid) return

  if (!portals.length) {
    grid.innerHTML = `<div style="color:var(--text3);font-size:13px;grid-column:1/-1">Sin portales disponibles para este país todavía.</div>`
    return
  }

  grid.innerHTML = portals.map(p => {
    const reliability = p.scraping_status === 'ok'
      ? `<span style="color:var(--sage);font-size:10px">● Compatibilidad alta</span>`
      : `<span style="color:var(--amber,#f59e0b);font-size:10px">● Compatibilidad media</span>`
    return `
    <button onclick="selectPortal(${JSON.stringify(p).replace(/"/g,'&quot;')})"
      style="text-align:left;padding:12px;border:1.5px solid var(--line);border-radius:10px;background:var(--raised);cursor:pointer;transition:all .15s"
     
     >
      <div style="font-size:13px;font-weight:700;color:var(--cream);margin-bottom:3px">${FLAGS[code] || '🌐'} ${p.name}</div>
      <div style="font-size:11px;color:var(--text3);margin-bottom:4px">${p.domain}</div>
      ${reliability}
    </button>`
  }).join('')
}

function selectPortal(portal) {
  _selectedPortal = portal
  const FLAGS = { ES:'🇪🇸', FR:'🇫🇷', IT:'🇮🇹', DE:'🇩🇪' }

  // Show step2
  document.getElementById('analizar-step1').style.display = 'none'
  document.getElementById('analizar-step2').style.display = 'block'

  // Fill banner
  document.getElementById('sp-flag').textContent = FLAGS[portal.country] || '🌐'
  document.getElementById('sp-name').textContent = portal.name
  document.getElementById('sp-notes').textContent = portal.notes || portal.domain
  document.getElementById('sp-link').href = `https://${portal.url_pattern || portal.domain}`
  document.getElementById('step2-title').textContent = `Paso 2 · Pega el link de ${portal.name}`

  // Pre-fill placeholder with domain hint
  const input = document.getElementById('listing-url')
  if (input) {
    input.placeholder = `https://${portal.domain}/...`
    input.focus()
  }
}

function resetPortalSelection() {
  _selectedPortal = null
  document.getElementById('analizar-step1').style.display = 'block'
  document.getElementById('analizar-step2').style.display = 'none'
  document.getElementById('listing-result').innerHTML = ''
}



async function quickAnalyze() {
  const url = document.getElementById('dash-url')?.value?.trim()
  if (!url) return
  navigate('analizar')
  setTimeout(async () => {
    document.getElementById('listing-url').value = url
    await startAnalysis()
  }, 300)
}

async function startAnalysis() {
  const url = document.getElementById('listing-url')?.value?.trim()
  if (!url || !url.startsWith('http')) { notify('Introduce una URL válida (debe empezar por https://)'); return }
  const resEl = document.getElementById('listing-result')
  resEl.innerHTML = `<div class="loading-center"><div class="spinner" style="width:28px;height:28px;border-width:3px"></div><div style="margin-top:10px;color:var(--text2);font-size:13px">Analizando el anuncio...</div></div>`
  alexSay('Accediendo al anuncio y comparando con el mercado real de la zona. Dame unos 20-25 segundos.', [])
  try {
    const r = await fn('analyze-listing-v2', { method:'POST', body:JSON.stringify({
      listing_url: url,
      user_profile: USER_TYPE==='propietario'?'propietario':USER_TYPE==='inquilino'?'inquilino':'comprador'
    })})

    if (r.blocked) { showPaywall(r,'listing'); return }

    // 412 = necesita datos manuales (no pudo acceder al HTML)
    if (r.needs_manual_input || r.error === 'no_html' || r.error === 'no_price_in_html') {
      showManualInputForm(url, r)
      return
    }

    if (r.id) {
      currentListingId = r.id
      renderListingResult(r)
    } else {
      throw new Error(r.error || 'Error al analizar')
    }
  } catch(e) {
    resEl.innerHTML = `<div class="empty"><div class="empty-icon">⚠️</div><div>${e.message}</div></div>`
    alexSay('No pude analizar este anuncio automáticamente. Introduce los datos manualmente.', ['Introducir datos manualmente'])
  }
}

function showManualInputForm(url, serverResp) {
  const resEl = document.getElementById('listing-result')
  const partial = serverResp?.partial_data || {}
  alexSay('No pude acceder al contenido del anuncio automáticamente — algunos portales bloquean el acceso. Introduce los datos del anuncio y hago el análisis completo con datos reales.', [])

  resEl.innerHTML = `
  <div class="card" style="animation:vFade .3s ease">
    <div class="card-header" style="background:rgba(224,144,32,.06);border-bottom:1px solid rgba(224,144,32,.2)">
      <div>
        <div class="card-title" style="color:var(--amber)">⚠️ Acceso bloqueado — Introduce los datos del anuncio</div>
        <div class="card-sub" style="color:var(--text2)">El portal no permitió la extracción automática. Con tus datos hago el análisis completo.</div>
      </div>
    </div>
    <div class="card-body">
      <div style="font-size:12px;color:var(--text3);margin-bottom:14px;padding:8px 12px;background:var(--raised);border-radius:8px;word-break:break-all">
        🔗 ${url}
      </div>

      <div class="g2" style="gap:12px;margin-bottom:12px">
        <div class="field">
          <label>Precio del anuncio * <span style="color:var(--coral)">obligatorio</span></label>
          <div style="position:relative">
            <input type="number" id="manual-price" name="asking-price" autocomplete="off" inputmode="decimal" placeholder="940000"
              style="background:var(--surface);border:2px solid var(--gold);color:var(--text);padding:12px 40px 12px 14px;border-radius:9px;font-size:16px;width:100%;outline:none;font-weight:600">
            <span style="position:absolute;right:12px;top:50%;transform:translateY(-50%);color:var(--text3);font-size:13px">€</span>
          </div>
        </div>
        <div class="field">
          <label>Superficie útil (m²)</label>
          <input type="number" id="manual-m2" name="built-area" autocomplete="off" inputmode="decimal" placeholder="103" value="${partial.m2||''}"
            style="background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:12px;border-radius:9px;font-size:14px;width:100%;outline:none">
        </div>
      </div>

      <div class="g2" style="gap:12px;margin-bottom:12px">
        <div class="field">
          <label>Habitaciones</label>
          <input type="number" id="manual-rooms" name="bedrooms" autocomplete="off" inputmode="numeric" placeholder="3"
            style="background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:12px;border-radius:9px;font-size:14px;width:100%;outline:none">
        </div>
        <div class="field">
          <label>Ciudad</label>
          <input type="text" id="manual-city" name="address-level2" autocomplete="address-level2" placeholder="Madrid" value="${partial.city||''}"
            style="background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:12px;border-radius:9px;font-size:14px;width:100%;outline:none">
        </div>
      </div>

      <div class="field" style="margin-bottom:16px">
        <label>Distrito / Zona</label>
        <input type="text" id="manual-district" name="address-level3" autocomplete="address-level3" placeholder="Salamanca, Goya..." value="${partial.district||''}"
          style="background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:12px;border-radius:9px;font-size:14px;width:100%;outline:none">
      </div>

      <button class="btn btn-primary" onclick=\"startManualAnalysis(encodeURIComponent(url))\">
        🔍 Analizar con estos datos →
      </button>
    </div>
  </div>`

  // Focus en precio
  setTimeout(() => document.getElementById('manual-price')?.focus(), 100)
}

async function startManualAnalysis(rawUrl) {
  const url = rawUrl && rawUrl.startsWith("http") ? rawUrl : decodeURIComponent(rawUrl || "")
  const price = document.getElementById('manual-price')?.value
  if (!price || Number(price) <= 0) { notify('El precio es obligatorio'); return }

  const resEl = document.getElementById('listing-result')
  resEl.innerHTML = `<div class="loading-center"><div class="spinner" style="width:28px;height:28px;border-width:3px"></div><div style="margin-top:10px;color:var(--text2)">Analizando con datos manuales...</div></div>`

  try {
    const r = await fn('analyze-listing-v2', { method:'POST', body:JSON.stringify({
      listing_url: url,
      user_profile: USER_TYPE==='propietario'?'propietario':USER_TYPE==='inquilino'?'inquilino':'comprador',
      manual_price: Number(price),
      manual_m2: Number(document.getElementById('manual-m2')?.value||0)||null,
      manual_rooms: Number(document.getElementById('manual-rooms')?.value||0)||null,
      manual_district: document.getElementById('manual-district')?.value||null,
      manual_city: document.getElementById('manual-city')?.value||null
    })})

    if (r.id) {
      currentListingId = r.id
      renderListingResult(r)
    } else {
      throw new Error(r.error || 'Error al analizar')
    }
  } catch(e) {
    resEl.innerHTML = `<div class="empty"><div class="empty-icon">⚠️</div><div>${e.message}</div></div>`
  }
}

function renderListingResult(l) {
  currentListingData = l
  if (USER?.id) {
    callReferralFn('qualify', { referred_id: USER.id }).catch(() => {})
    if (typeof _tiEvent === 'function') _tiEvent('analysis_complete', l.extracted_price, { verdict: l.market_verdict })
  }

  const vColors = {muy_caro:'coral',caro:'amber',precio_justo:'sky',oportunidad:'sage',gran_oportunidad:'sage'}
  const vLabels = {muy_caro:'Muy caro 🔴',caro:'Caro 🟡',precio_justo:'Precio justo 🔵',oportunidad:'Oportunidad 🟢',gran_oportunidad:'Gran oportunidad 💚'}
  const verd = l.market_verdict || 'precio_justo'
  const delta = Number(l.market_delta_pct||0)
  const deltaEur = Number(l.market_delta_eur||0)
  const args = Array.isArray(l.negotiation_arguments) ? l.negotiation_arguments : []
  const flags = Array.isArray(l.visual_red_flags) ? l.visual_red_flags : []
  const costs = l.buyer_costs || {}
  const photo = l.photo_analysis || {}
  const loc = l.location_analysis || {}
  const rent = l.rental_analysis || {}
  const tension = l.tension_zone_info || {}
  const isFree = !IS_ADMIN

  const fmtE = v => v ? fmtEur(v) : '—'
  const fmtP = v => v ? fmtPct(v) : '—'
  const rowItem = (k, v, color='') => `<div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.04);font-size:12.5px"><span style="color:var(--text3)">${k}</span><span class="mono" style="color:${color||'var(--text)'};">${v}</span></div>`

  document.getElementById('listing-result').innerHTML = `
  <div style="animation:vFade .3s ease">

    <!-- ══ VEREDICTO HERO ══ -->
    <div class="verdict-banner ${verd}" style="margin-bottom:16px">
      <div class="verdict-icon">${verd.includes('oportunidad')?'🟢':verd==='precio_justo'?'🔵':verd==='caro'?'🟡':'🔴'}</div>
      <div style="flex:1">
        <div class="verdict-title">${vLabels[verd]||verd}</div>
        <div class="verdict-sub">${delta>=0?'+':''}${fmtPct(delta)} vs mercado · ${deltaEur>=0?'+':''}${fmtEur(Math.abs(deltaEur))} de diferencia</div>
      </div>
      ${l.extracted_price?`<div style="text-align:right">
        <div style="font-family:Cormorant Garamond,serif;font-size:22px;color:var(--cream)">${fmtEur(l.extracted_price)}</div>
        <div style="font-size:10px;color:var(--text3)">precio anuncio</div>
      </div>`:''}
    </div>
    <div id="afford-check-banner"></div>

    <!-- ══ POR QUÉ ESTÁ A ESTE PRECIO ══ -->
    ${l.why_above_market||l.why_below_market ? `
    <div class="card" style="margin-bottom:14px;border-color:${delta>0?'rgba(224,86,66,.3)':'rgba(46,184,122,.3)'}">
      <div class="card-header">
        <div class="card-title">${delta>0?'🔍 Por qué está por encima del mercado':'💡 Por qué está por debajo del mercado'}</div>
      </div>
      <div class="card-body">
        <div style="font-size:13.5px;color:var(--cream);line-height:1.7">${l.why_above_market||l.why_below_market}</div>
      </div>
    </div>` : ''}

    <!-- ══ GRID DATOS + NEGOCIACIÓN ══ -->
    <div class="g2" style="margin-bottom:14px">
      <div class="card">
        <div class="card-header"><div class="card-title">📋 Datos del anuncio</div></div>
        <div class="card-body">
          ${rowItem('Zona', [l.extracted_district, l.extracted_neighborhood].filter(Boolean).join(', ')||'—')}
          ${rowItem('Ciudad', l.extracted_city||'—')}
          ${rowItem('Superficie', l.extracted_m2_usable?`${l.extracted_m2_usable}m² útiles`:l.extracted_m2_built?`${l.extracted_m2_built}m² construidos`:'—')}
          ${rowItem('Habitaciones', l.extracted_rooms||'—')}
          ${rowItem('Baños', l.extracted_bathrooms||'—')}
          ${rowItem('Planta', l.extracted_floor!=null?l.extracted_floor+'ª':'—')}
          ${rowItem('Año construcción', l.extracted_year_built||'—')}
          ${rowItem('Precio/m² anuncio', l.price_per_m2_listing?`${fmtEur(l.price_per_m2_listing)}/m²`:'—')}
          ${rowItem('Precio/m² mercado', l.price_per_m2_market?`${fmtEur(l.price_per_m2_market)}/m²`:'—', 'var(--sage)')}
          <div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap">
            ${l.has_elevator?'<span class="tag ts">🛗 Ascensor</span>':''}
            ${l.has_parking?'<span class="tag tg">🚗 Parking</span>':''}
            ${l.has_terrace?'<span class="tag tg">🌿 Terraza</span>':''}
            ${l.energy_rating?`<span class="tag tz">⚡ CEE ${l.energy_rating}</span>`:''}
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title">🤝 Negociación</div>
          <span class="tag ${l.negotiation_score>=60?'ts':l.negotiation_score>=40?'tg':'tc'}">${l.negotiation_score||50}/100 margen</span>
        </div>
        <div class="card-body">
          ${l.fair_offer_eur?`
          <div style="display:flex;gap:8px;margin-bottom:14px">
            <div style="flex:1;text-align:center;padding:10px;background:rgba(46,184,122,.07);border-radius:8px">
              <div style="font-size:10px;color:var(--text3)">Oferta justa</div>
              <div style="font-family:Cormorant Garamond,serif;font-size:20px;color:var(--sage)">${fmtEur(l.fair_offer_eur)}</div>
            </div>
            <div style="flex:1;text-align:center;padding:10px;background:rgba(200,146,58,.07);border-radius:8px">
              <div style="font-size:10px;color:var(--text3)">Primera oferta</div>
              <div style="font-family:Cormorant Garamond,serif;font-size:20px;color:var(--gold)">${fmtEur(l.min_offer_eur||l.fair_offer_eur*.95)}</div>
            </div>
          </div>` : ''}
          ${args.slice(0,isFree?3:5).map((a,i)=>`
          <div class="arg-item"><div class="arg-num">${i+1}</div><div class="arg-text">${a}</div></div>`).join('')}
          ${isFree && args.length>3?`
          <div style="font-size:11.5px;color:var(--text3);margin-top:8px;padding:8px;background:rgba(200,146,58,.06);border-radius:7px;border:1px dashed rgba(200,146,58,.2)">
            🔒 ${args.length-3} argumentos más disponibles en el <strong style="color:var(--gold)">Informe Pro</strong>
          </div>`:'' }
        </div>
      </div>
    </div>

    <!-- ══ GASTOS COMPRADOR ══ -->
    ${costs.total_extra ? `
    <div class="card" style="margin-bottom:14px;border-color:rgba(224,86,66,.2)">
      <div class="card-header">
        <div class="card-title">💸 Coste real para el comprador</div>
        <span class="tag tc">+${costs.pct_of_price}% sobre precio</span>
      </div>
      <div class="card-body">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:14px">
          ${[
            [`ITP (${costs.itp_pct}%) — ${costs.itp_region}`, costs.itp_amount, 'coral'],
            ['Notaría', costs.notary, 'amber'],
            ['Registro', costs.registry, 'text'],
            ['Gestión', costs.gestor, 'text'],
            ['Tasación hipoteca', costs.mortgage_appraisal, 'text'],
          ].map(([k,v,c])=>`
          <div style="background:var(--raised);border-radius:8px;padding:10px">
            <div style="font-size:10px;color:var(--text3);margin-bottom:3px">${k}</div>
            <div style="font-family:Cormorant Garamond,serif;font-size:18px;color:var(--${c}||var(--text))">${fmtEur(v)}</div>
          </div>`).join('')}
        </div>
        <div style="background:rgba(224,86,66,.08);border:1px solid rgba(224,86,66,.2);border-radius:9px;padding:12px;margin-bottom:10px">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <div>
              <div style="font-size:10px;color:var(--text3)">COSTE TOTAL DE LA OPERACIÓN</div>
              <div style="font-family:Cormorant Garamond,serif;font-size:26px;color:var(--coral)">${fmtEur(costs.total_with_property)}</div>
            </div>
            <div style="text-align:right">
              <div style="font-size:10px;color:var(--text3)">Solo gastos</div>
              <div style="font-size:18px;font-weight:700;color:var(--amber)">+${fmtEur(costs.total_extra)}</div>
            </div>
          </div>
        </div>
        <div style="font-size:11.5px;color:var(--text3);line-height:1.6">${costs.itp_notes||''}</div>
        <div style="font-size:10.5px;color:var(--text3);margin-top:6px">ℹ️ ${costs.mortgage_tax_note||''}</div>
      </div>
    </div>` : ''}

    <!-- ══ ANÁLISIS DE FOTOS ══ -->
    ${photo.overall_condition ? `
    <div class="card" style="margin-bottom:14px">
      <div class="card-header">
        <div class="card-title">📸 Análisis de fotos con IA</div>
        <span class="tag ${photo.overall_condition==='excelente'?'ts':photo.overall_condition==='bueno'?'tg':photo.overall_condition==='aceptable'?'tg':'tc'}">${photo.overall_condition}</span>
      </div>
      <div class="card-body">
        <div class="g2" style="margin-bottom:12px;gap:8px">
          ${photo.estimated_reform_cost_eur?`<div style="background:rgba(224,86,66,.07);border-radius:8px;padding:10px">
            <div style="font-size:10px;color:var(--text3)">Coste reforma estimado</div>
            <div style="font-family:Cormorant Garamond,serif;font-size:20px;color:var(--coral)">${fmtEur(photo.estimated_reform_cost_eur)}</div>
          </div>`:''}
          ${photo.natural_light?`<div style="background:var(--raised);border-radius:8px;padding:10px">
            <div style="font-size:10px;color:var(--text3)">Luz natural</div>
            <div style="font-size:16px;font-weight:600;color:var(--text)">${photo.natural_light==='mucha'?'☀️ Mucha':photo.natural_light==='normal'?'🌤 Normal':'🌑 Poca'}</div>
          </div>`:''}
        </div>
        ${Array.isArray(photo.negotiation_inputs)&&photo.negotiation_inputs.length?`
        <div style="margin-bottom:10px">
          <div style="font-size:11px;color:var(--gold);font-weight:600;text-transform:uppercase;letter-spacing:.5px;margin-bottom:7px">🎯 Argumentos de fotos para negociar</div>
          ${photo.negotiation_inputs.map(n=>`<div style="font-size:12.5px;color:var(--coral);padding:5px 0;display:flex;gap:7px"><span>📷</span><span>${n}</span></div>`).join('')}
        </div>`:''}
        ${Array.isArray(photo.positive_elements)&&photo.positive_elements.length?`
        <div style="margin-bottom:10px">
          <div style="font-size:11px;color:var(--sage);font-weight:600;text-transform:uppercase;letter-spacing:.5px;margin-bottom:7px">✅ Puntos positivos visibles</div>
          ${photo.positive_elements.map(p=>`<div style="font-size:12.5px;color:var(--text2);padding:3px 0">• ${p}</div>`).join('')}
        </div>`:''}
        ${Array.isArray(photo.visible_issues)&&photo.visible_issues.length?`
        <div>
          <div style="font-size:11px;color:var(--coral);font-weight:600;text-transform:uppercase;letter-spacing:.5px;margin-bottom:7px">⚠️ Problemas visibles</div>
          ${photo.visible_issues.map(i=>`<div style="font-size:12.5px;color:var(--amber);padding:3px 0">• ${i}</div>`).join('')}
        </div>`:''}
        ${Array.isArray(photo.angles_missing)&&photo.angles_missing.length?`
        <div style="margin-top:10px;font-size:11.5px;color:var(--text3);background:rgba(200,146,58,.05);border-radius:7px;padding:8px">
          🔍 Fotos que faltan: ${photo.angles_missing.join(', ')}
        </div>`:''}
        ${photo.staging_detected?`<div style="margin-top:8px;font-size:11.5px;color:var(--amber)">⚠️ Posible home staging detectado. Las fotos pueden embellecer el estado real.</div>`:''}
      </div>
    </div>` : ''}

    <!-- ══ UBICACIÓN Y MERCADO LOCAL ══ -->
    ${(loc.street_type||loc.recent_sales_note) ? `
    <div class="card" style="margin-bottom:14px">
      <div class="card-header"><div class="card-title">📍 Ubicación y mercado local</div></div>
      <div class="card-body">
        <div class="g2" style="gap:8px;margin-bottom:12px">
          ${loc.street_type?`<div style="background:var(--raised);border-radius:8px;padding:10px">
            <div style="font-size:10px;color:var(--text3)">Tipo de calle</div>
            <div style="font-size:14px;font-weight:600;color:var(--text);margin-top:4px">${loc.street_type}</div>
          </div>`:''}
          ${loc.noise_level?`<div style="background:var(--raised);border-radius:8px;padding:10px">
            <div style="font-size:10px;color:var(--text3)">Nivel de ruido</div>
            <div style="font-size:14px;font-weight:600;color:${loc.noise_level==='bajo'?'var(--sage)':loc.noise_level==='medio'?'var(--amber)':'var(--coral)'}">${loc.noise_level==='bajo'?'🟢 Bajo':loc.noise_level==='medio'?'🟡 Medio':'🔴 Alto'}</div>
          </div>`:''}
          ${loc.height_premium_pct!=null&&loc.height_premium_pct!==0?`<div style="background:var(--raised);border-radius:8px;padding:10px">
            <div style="font-size:10px;color:var(--text3)">Impacto de planta</div>
            <div style="font-size:14px;font-weight:600;color:${loc.height_premium_pct>0?'var(--sage)':'var(--coral)'}">${loc.height_premium_pct>0?'+':''}${loc.height_premium_pct}%</div>
          </div>`:''}
        </div>
        ${loc.floor_impact?`<div style="font-size:12.5px;color:var(--text2);line-height:1.6;margin-bottom:10px;padding:8px;background:var(--raised);border-radius:7px">${loc.floor_impact}</div>`:''}
        ${Array.isArray(loc.proximity_points)&&loc.proximity_points.length?`
        <div style="margin-bottom:10px">
          <div style="font-size:11px;color:var(--sage);font-weight:600;letter-spacing:.5px;margin-bottom:6px">✅ PUNTOS POSITIVOS</div>
          ${loc.proximity_points.map(p=>`<div style="font-size:12px;color:var(--text2);padding:3px 0">• ${p}</div>`).join('')}
        </div>`:''}
        ${Array.isArray(loc.negative_points)&&loc.negative_points.length?`
        <div style="margin-bottom:10px">
          <div style="font-size:11px;color:var(--coral);font-weight:600;letter-spacing:.5px;margin-bottom:6px">⚠️ PUNTOS NEGATIVOS</div>
          ${loc.negative_points.map(p=>`<div style="font-size:12px;color:var(--amber);padding:3px 0">• ${p}</div>`).join('')}
        </div>`:''}
        ${loc.recent_sales_note?`
        <div style="background:rgba(61,142,240,.07);border:1px solid rgba(61,142,240,.2);border-radius:9px;padding:12px">
          <div style="font-size:11px;color:var(--sky);font-weight:600;margin-bottom:5px">📊 VENTAS RECIENTES EN LA ZONA (ESTIMACIÓN IA)</div>
          <div style="font-size:12.5px;color:var(--text2);line-height:1.6">${loc.recent_sales_note}</div>
        </div>`:''}
      </div>
    </div>` : ''}

    <!-- ══ RENTABILIDAD + ZONA TENSIONADA ══ -->
    ${(rent.estimated_rent_free_market||rent.gross_yield_free_pct) ? `
    <div class="card" style="margin-bottom:14px;${tension.active?'border-color:rgba(224,144,32,.35)':''}">
      <div class="card-header">
        <div class="card-title">📈 Rentabilidad como inversión</div>
        ${tension.active?`<span class="tag ta">⚠️ Zona tensionada</span>`:'<span class="tag ts">Alquiler libre</span>'}
      </div>
      <div class="card-body">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin-bottom:14px">
          ${rent.estimated_rent_free_market?`<div style="background:var(--raised);border-radius:8px;padding:10px;text-align:center">
            <div style="font-size:10px;color:var(--text3)">Renta libre mercado</div>
            <div style="font-family:Cormorant Garamond,serif;font-size:20px;color:var(--text)">${fmtEur(rent.estimated_rent_free_market)}/mes</div>
          </div>`:''}
          ${rent.estimated_rent_regulated!=null?`<div style="background:rgba(224,144,32,.07);border:1px solid rgba(224,144,32,.2);border-radius:8px;padding:10px;text-align:center">
            <div style="font-size:10px;color:var(--amber)">Renta regulada (límite)</div>
            <div style="font-family:Cormorant Garamond,serif;font-size:20px;color:var(--amber)">${fmtEur(rent.estimated_rent_regulated)}/mes</div>
          </div>`:''}
          ${rent.gross_yield_free_pct?`<div style="background:rgba(46,184,122,.07);border-radius:8px;padding:10px;text-align:center">
            <div style="font-size:10px;color:var(--text3)">Yield bruto libre</div>
            <div style="font-family:Cormorant Garamond,serif;font-size:20px;color:var(--sage)">${fmtPct(rent.gross_yield_free_pct)}</div>
          </div>`:''}
          ${rent.gross_yield_regulated_pct!=null?`<div style="background:rgba(224,144,32,.07);border:1px solid rgba(224,144,32,.2);border-radius:8px;padding:10px;text-align:center">
            <div style="font-size:10px;color:var(--amber)">Yield regulado</div>
            <div style="font-family:Cormorant Garamond,serif;font-size:20px;color:var(--amber)">${fmtPct(rent.gross_yield_regulated_pct)}</div>
          </div>`:''}
        </div>
        ${tension.active?`
        <div style="background:rgba(224,144,32,.08);border:1px solid rgba(224,144,32,.25);border-radius:9px;padding:12px;margin-bottom:10px">
          <div style="font-size:11px;color:var(--amber);font-weight:700;margin-bottom:5px">⚠️ ZONA TENSIONADA — ${tension.law||''}</div>
          <div style="font-size:12px;color:var(--text2);line-height:1.6">${tension.cap_note||''}</div>
          <div style="font-size:11px;color:var(--text3);margin-top:5px">Declarada: ${tension.declared||'—'}</div>
        </div>`:''}
        ${rent.roi_note?`<div style="font-size:12.5px;color:var(--text2);line-height:1.6;padding:8px;background:var(--raised);border-radius:7px">${rent.roi_note}</div>`:''}
      </div>
    </div>` : ''}

    <!-- ══ SEÑALES DE ALERTA ══ -->
    ${flags.length?`
    <div class="card" style="margin-bottom:14px;border-color:rgba(224,86,66,.2)">
      <div class="card-header"><div class="card-title">⚠️ Señales de alerta</div></div>
      <div class="card-body">${flags.map(f=>`<div style="font-size:12.5px;color:var(--coral);padding:5px 0;border-bottom:1px solid rgba(255,255,255,.04)">⚠ ${f}</div>`).join('')}</div>
    </div>`:''}

    <!-- ══ ANTI-HUMO ══ -->
    ${l.anti_smoke_analysis?`
    <div class="card" style="margin-bottom:14px;border:1px solid rgba(200,146,58,.3);background:rgba(6,7,9,.6)">
      <div class="card-header">
        <div class="card-title" style="color:var(--gold)">💣 Modo Anti-Humo</div>
        <div class="card-sub" style="color:var(--text3)">Elementos que pueden inducir a error</div>
      </div>
      <div class="card-body"><div style="font-size:13px;color:var(--text2);line-height:1.7">${l.anti_smoke_analysis}</div></div>
    </div>`:''}

    <!-- ══ PRO REPORT CTA ══ -->
    <div class="card" style="margin-bottom:16px;background:linear-gradient(135deg,rgba(200,146,58,.1),rgba(200,146,58,.04));border:1.5px solid rgba(200,146,58,.35)">
      <div class="card-body">
        <div style="display:flex;gap:14px;align-items:flex-start">
          <div style="font-size:32px;flex-shrink:0">📋</div>
          <div style="flex:1">
            <div style="font-family:Cormorant Garamond,serif;font-size:18px;font-weight:600;color:var(--cream);margin-bottom:6px">Informe Pro — Tu herramienta de negociación</div>
            ${l.pro_report_teaser?`<div style="font-size:13px;color:var(--text2);line-height:1.6;margin-bottom:12px">${l.pro_report_teaser}</div>`:`
            <div style="font-size:13px;color:var(--text2);line-height:1.6;margin-bottom:12px">
              El análisis básico te muestra el veredicto. El Informe Pro incluye: historial de bajadas de precio del anuncio, cargas y deudas de la propiedad, análisis estructural del edificio, comparables exactos de ventas registradas, e informe legal completo para negociar con argumentos sólidos.
            </div>`}
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px">
              ${['📉 Historial precio','🏛 Cargas y deudas','🔍 Comps reales','📐 Análisis estructural','⚖️ Informe legal'].map(i=>`<span style="font-size:11px;padding:3px 9px;background:rgba(200,146,58,.12);border:1px solid rgba(200,146,58,.2);border-radius:12px;color:var(--gold)">${i}</span>`).join('')}
            </div>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
              <button class="btn btn-primary" style="background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;font-weight:700"
                onclick="startInvestmentReportFull('${l.id}','${l.extracted_district||''}','${l.extracted_m2_usable||l.extracted_m2_built||70}','${l.extracted_price||0}','${l.extracted_city||l.extracted_district||''}')">
                📊 Ver informe completo →
              </button>
              <div style="font-size:11px;color:var(--text3)">1.50€ · Incluye PDF descargable</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ══ RESUMEN + RECOMENDACIÓN ══ -->
    ${l.report_summary?`
    <div class="card" style="margin-bottom:14px">
      <div class="card-header">
        <div class="card-title">📄 Resumen del análisis</div>
        <span class="tag ${l.recommendation==='comprar'?'ts':l.recommendation==='negociar'?'tg':l.recommendation==='descartar'?'tc':'ta'}">${l.recommendation==='comprar'?'✅ Comprar':l.recommendation==='negociar'?'🤝 Negociar':l.recommendation==='descartar'?'❌ Descartar':'⏳ Esperar'}</span>
      </div>
      <div class="card-body"><div style="font-size:13.5px;color:var(--cream);line-height:1.75">${l.report_summary}</div></div>
    </div>`:''}

    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn btn-ghost btn-sm" onclick="renderAnalizar()">← Analizar otro</button>
    </div>
  </div>`

  if (l.extracted_price) checkAndInjectAffordability(l.extracted_price, 'afford-check-banner')

  const alexVerd = {
    muy_caro: `Este piso está un ${Math.abs(delta).toFixed(1)}% por encima del mercado. He preparado ${args.length} argumentos sólidos para negociar. La oferta justa que te sugiero es ${fmtEur(l.fair_offer_eur||0)}. Empieza por ${fmtEur(l.min_offer_eur||l.fair_offer_eur*.95||0)}.`,
    caro: `El precio está algo alto. Tienes margen. Empieza con ${fmtEur(l.min_offer_eur||0)} y usa los argumentos que he preparado.`,
    precio_justo: `El precio está en línea con el mercado. Hay poco margen, pero siempre puedes negociar mejoras o incluir muebles.`,
    oportunidad: `¡Buena señal! Este piso está por debajo del mercado. No esperes demasiado. El margen de bajada adicional es limitado.`,
    gran_oportunidad: `Muy por debajo del mercado. Verifica que no haya cargas o problemas antes de lanzarte. Si todo está bien, es una compra muy interesante.`
  }
  alexSay(alexVerd[verd] || 'Análisis completado.', ['¿Cómo negocio?','¿Qué gastos tendré?','¿Es zona tensionada?'])
}


// Versión mejorada que usa datos ya cargados
function startInvestmentReportFull(listingId, district, m2, price, city) {
  // Usar datos del currentListingData si coincide el ID
  const listing = (currentListingData && currentListingData.id === listingId) ? currentListingData : null
  startInvestmentReport(listingId, district, m2, price, city, '', listing)
}

async function startInvestmentReport(listingId, district, m2, price, city, verdict, preloadedListing=null) {
  const mc = document.getElementById('main-content')
  mc.innerHTML = `<div class="view"><div class="loading-center" style="padding:80px"><div class="spinner" style="width:32px;height:32px;border-width:3px"></div><div style="margin-top:12px;color:var(--text2)">Calculando informe de inversión...</div></div></div>`

  const cityLower = (city||district||'').toLowerCase()
  let buyerRegion = 'Cataluña'
  if (cityLower.includes('madrid') || cityLower.includes('malasaña') || cityLower.includes('salamanca') || cityLower.includes('chamberí')) buyerRegion = 'Madrid'
  else if (cityLower.includes('valencia')) buyerRegion = 'Valencia'
  else if (cityLower.includes('sevilla') || cityLower.includes('málaga') || cityLower.includes('granada')) buyerRegion = 'Andalucía'
  else if (cityLower.includes('zaragoza')) buyerRegion = 'Aragón'
  else if (cityLower.includes('bilbao') || cityLower.includes('san sebastián') || cityLower.includes('donostia')) buyerRegion = 'País Vasco'
  else if (cityLower.includes('paris') || cityLower.includes('parís')) buyerRegion = 'Île-de-France'
  else if (cityLower.includes('berlin') || cityLower.includes('berlín')) buyerRegion = 'Berlín'
  else if (cityLower.includes('milan') || cityLower.includes('milán') || cityLower.includes('roma') || cityLower.includes('venecia')) buyerRegion = 'Italia'

  const priceNum = Number(price) || 0
  const m2Num = Number(m2) || 80

  // 1. Usar datos ya cargados o cargar de BD
  let listing = preloadedListing || currentListingData
  if (!listing || listing.id !== listingId) {
    try {
      const d = await fn('mis-analisis?id=' + listingId)
      if (d && !d.error && d.id) listing = d
    } catch {}
  }

  // 2. Calcular gastos localmente (siempre funciona)
  const inv = calcInvLocal(priceNum, buyerRegion, m2Num)

  // 3. Enriquecer inv con datos del análisis si existen
  if (listing) {
    inv.estimated_rent_month = listing.estimated_rent_month || inv.estimated_rent_month
    inv.gross_yield_pct = listing.gross_yield_pct || inv.gross_yield_pct
    inv.net_yield_pct = listing.net_yield_pct || inv.net_yield_pct
    inv.market_verdict = listing.market_verdict
    inv.fair_offer_eur = listing.fair_offer_eur
    inv.negotiation_arguments = listing.negotiation_arguments || []
    inv.visual_red_flags = listing.visual_red_flags || []
    inv.anti_smoke_analysis = listing.anti_smoke_analysis
    inv.report_summary = listing.report_summary
    inv.risk_level = listing.risk_level
    inv.recommendation = listing.recommendation
    inv.negotiation_score = listing.negotiation_score
    inv.market_delta_pct = listing.market_delta_pct
    inv.price_per_m2_market = listing.price_per_m2_market
  }

  alexSay(
    inv.recommendation === 'comprar' ? `La operación tiene sentido. Con ${fmtEur(inv.own_funds_needed)} de fondos propios y cuota de ${fmtEur(inv.monthly_mortgage)}/mes. Yield neto estimado: ${Number(inv.net_yield_pct||0).toFixed(1)}%.` :
    inv.recommendation === 'negociar' ? `El precio tiene margen. Oferta justa: ${fmtEur(inv.fair_offer_eur||priceNum*0.95)}. Con hipoteca al 80% necesitas ${fmtEur(inv.own_funds_needed)} de entrada.` :
    `Revisa el análisis completo. Fondos propios necesarios: ${fmtEur(inv.own_funds_needed)}. Cuota hipoteca: ${fmtEur(inv.monthly_mortgage)}/mes.`,
    ['¿Cómo negocio el precio?', '¿Cuánto necesito de entrada?']
  )

  renderInvestmentView(inv, null)
}

// Cálculo local del informe de inversión (fallback si la Edge Function falla)
function calcInvLocal(price, region, m2) {
  if (!price) return null
  // ITP por región
  const itpRates = { 'Cataluña':0.10, 'Madrid':0.06, 'Valencia':0.10, 'Andalucía':0.07,
    'Aragón':0.08, 'País Vasco':0.04, 'Île-de-France':0.058, 'Berlín':0.06, 'Italia':0.09 }
  const itpPct = itpRates[region] || 0.10
  const itp = Math.round(price * itpPct)
  const notary = Math.round(price * 0.005) + 800
  const registry = Math.round(price * 0.003) + 400
  const gestoria = 900
  const totalCosts = itp + notary + registry + gestoria
  const totalInvestment = price + totalCosts
  const ownFunds = Math.round(price * 0.20) + totalCosts
  // ROI estimado
  const conservative = Math.pow(1.02, 5) - 1
  const base = Math.pow(1.04, 5) - 1
  const optimistic = Math.pow(1.07, 5) - 1
  const saleCosts = 0.045
  return {
    purchase_price: price,
    buyer_region: region,
    itp_pct: itpPct * 100,
    itp_amount: itp,
    notary_amount: notary,
    registry_amount: registry,
    gestoria_amount: gestoria,
    mortgage_appraisal: 0,
    agency_fee_amount: 0,
    total_acquisition_costs: totalCosts,
    total_investment: totalInvestment,
    own_funds_needed: ownFunds,
    financing_amount: Math.round(price * 0.80),
    conservative_roi_total_pct: (conservative - saleCosts) * 100,
    base_roi_total_pct: (base - saleCosts) * 100,
    optimistic_roi_total_pct: (optimistic - saleCosts) * 100,
    base_roi_annual_pct: 4.0,
    _local_calc: true
  }
}

function renderInvestmentView(inv, yield_data) {
  const mc = document.getElementById('main-content')
  if (!inv || (!inv.total_investment && !inv.purchase_price)) {
    mc.innerHTML = `<div class="view"><div class="empty" style="padding:60px 20px"><div class="empty-icon">📊</div><div class="empty-text">No se pudo generar el informe</div><button class="btn btn-ghost btn-sm" onclick="navigate('analizar')">← Volver</button></div></div>`
    return
  }
  const yd = yield_data || {}
  const ai = inv.ai || {}
  const regulationApplies = yd.regulation?.applies
  const fmtE = (v) => v ? fmtEur(v) : '—'
  const fmtP = (v) => v ? fmtPct(v) : '—'
  const verdictColor = {muy_caro:'coral',caro:'amber',precio_justo:'sky',oportunidad:'sage',gran_oportunidad:'sage'}[inv.verdict||'precio_justo']||'sky'
  
  mc.innerHTML = `<div class="view">
    <div class="view-head">
      <div>
        <div class="view-title">📊 Informe de Inversión</div>
        <div class="view-sub">${inv.title||'Análisis completo de la operación'}</div>
      </div>
    </div>

    <!-- VEREDICTO ALEX -->
    ${ai.alex_verdict ? `
    <div style="background:linear-gradient(135deg,rgba(200,146,58,.12),rgba(200,146,58,.04));border:1px solid rgba(200,146,58,.25);border-radius:14px;padding:20px;margin-bottom:20px">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
        <div style="width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,#1a1206,#3d2a10);border:2px solid var(--gold);display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0">🏠</div>
        <div>
          <div style="font-size:11px;color:var(--gold);text-transform:uppercase;letter-spacing:1px;font-weight:600">Veredicto de Mr. House</div>
          <div style="font-size:18px;font-weight:700;color:var(--cream)">${ai.alex_verdict.action||'ANALIZAR'} <span style="font-size:13px;color:var(--text2);font-weight:400">${ai.alex_verdict.condition||''}</span></div>
        </div>
        <div style="margin-left:auto;background:rgba(200,146,58,.15);border:1px solid var(--gold);border-radius:50px;padding:6px 14px;font-size:13px;font-weight:700;color:var(--gold)">${ai.alex_verdict.score||'—'}/100</div>
      </div>
      <div style="font-size:13.5px;color:var(--text);line-height:1.6">${ai.alex_verdict.summary||''}</div>
    </div>` : ''}

    <!-- RESUMEN EJECUTIVO -->
    ${ai.executive_summary ? `
    <div class="card" style="margin-bottom:16px">
      <div class="card-header"><div class="card-title">📋 Análisis ejecutivo</div></div>
      <div class="card-body">
        <p style="font-size:13.5px;color:var(--text);line-height:1.7;margin-bottom:12px">${ai.executive_summary}</p>
        <p style="font-size:13px;color:var(--text2);line-height:1.6;font-style:italic;border-left:2px solid var(--gold);padding-left:12px">${ai.investment_thesis||''}</p>
        ${ai.market_context ? `<p style="font-size:12px;color:var(--text3);margin-top:10px;line-height:1.5">${ai.market_context}</p>` : ''}
      </div>
    </div>` : ''}

    <!-- KPIs FINANCIEROS -->
    <div class="g4" style="margin-bottom:16px">
      <div class="kpi kpi-coral"><div class="kpi-label">Inversión total</div><div class="kpi-value">${fmtE(inv.total_investment)}</div><div class="kpi-note">precio + todos los gastos</div></div>
      <div class="kpi kpi-gold"><div class="kpi-label">Fondos propios</div><div class="kpi-value">${fmtE(inv.own_funds_needed)}</div><div class="kpi-note">lo que necesitas de bolsillo</div></div>
      <div class="kpi kpi-sage"><div class="kpi-label">Yield bruto</div><div class="kpi-value">${inv.gross_yield_pct ? fmtP(inv.gross_yield_pct) : fmtP(inv.base_roi_annual_pct)}</div><div class="kpi-note">yield neto: ${inv.net_yield_pct ? fmtP(inv.net_yield_pct) : '—'}</div></div>
      <div class="kpi kpi-sky"><div class="kpi-label">ROI base 5 años</div><div class="kpi-value">${fmtP(inv.base_roi_total_pct)}</div><div class="kpi-note">+${inv.base_roi_annual_pct||4}%/año sin alquiler</div></div>
    </div>

    <div class="g2" style="margin-bottom:16px">
      <!-- GASTOS DE ADQUISICIÓN -->
      <div class="card">
        <div class="card-header"><div class="card-title">💸 Gastos de adquisición</div><span class="tag tz">ITP ${inv.buyer_region}: ${inv.itp_pct||10}%</span></div>
        <div class="card-body">
          ${[
            ['Precio de compra', fmtE(inv.purchase_price)],
            [`ITP (${inv.itp_pct||10}%)`, fmtE(inv.itp_amount), 'coral'],
            ['Notaría + Registro', fmtE((inv.notary_amount||0)+(inv.registry_amount||0))],
            ['Gestoría + Tasación', fmtE((inv.gestoria_amount||0)+(inv.mortgage_appraisal||0))],
            ['TOTAL GASTOS', fmtE(inv.total_acquisition_costs), 'coral', 'bold'],
            ['TOTAL INVERSIÓN', fmtE(inv.total_investment), 'gold', 'bold'],
          ].map(([k,v,c,w])=>`
            <div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.04);font-size:12.5px;${w==='bold'?'font-weight:600':''}">
              <span style="color:var(--text3)">${k}</span>
              <span class="mono" style="color:${c?`var(--${c})`:'var(--text)'}">${v}</span>
            </div>`).join('')}
          <div style="margin-top:12px;padding:10px;background:rgba(200,146,58,.06);border-radius:8px;font-size:12px;color:var(--text2)">
            💡 Financiación ${inv.financing_pct||80}%: <strong>${fmtE(inv.financing_amount)}</strong> — Cuota hipoteca estimada: <strong>${fmtE(Math.round((inv.financing_amount||0)*0.004))}/mes</strong>
          </div>
        </div>
      </div>

      <!-- ROI ESCENARIOS -->
      <div class="card">
        <div class="card-header"><div class="card-title">📈 ROI a 5 años</div><span class="tag tz">Sin apalancamiento</span></div>
        <div class="card-body">
          <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:16px">
            ${[
              ['Conservador', '+2%/año', inv.conservative_roi_total_pct, 'text2'],
              ['Base', '+4%/año', inv.base_roi_total_pct, 'gold'],
              ['Optimista', '+7%/año', inv.optimistic_roi_total_pct, 'sage'],
            ].map(([label, sub, val, color])=>`
              <div style="display:flex;align-items:center;gap:10px;padding:10px;background:var(--surface);border-radius:9px">
                <div style="flex:1"><div style="font-size:13px;color:var(--text)">${label}</div><div style="font-size:10px;color:var(--text3)">${sub}</div></div>
                <div style="font-size:18px;font-weight:700;color:var(--${color})">${fmtP(val)}</div>
              </div>`).join('')}
          </div>
          <div style="font-size:11px;color:var(--text3)">* Incluye gastos de venta (4.5%). Sin ingresos de alquiler.</div>
        </div>
      </div>
    </div>

    <!-- ANÁLISIS DE ALQUILER -->
    <div class="card" style="margin-bottom:16px">
      <div class="card-header"><div class="card-title">🏠 Rentabilidad del alquiler</div><span class="tag ts">Estimación de mercado</span></div>
      <div class="card-body">
        <div class="g3" style="margin-bottom:16px">
          <div style="text-align:center;padding:14px;background:var(--surface);border-radius:10px">
            <div style="font-size:11px;color:var(--text3);margin-bottom:4px">Renta mínima</div>
            <div style="font-size:20px;font-weight:700;color:var(--text2)">${fmtE(inv.monthly_rent_min)}<span style="font-size:11px">/mes</span></div>
          </div>
          <div style="text-align:center;padding:14px;background:rgba(46,184,122,.08);border:1px solid rgba(46,184,122,.2);border-radius:10px">
            <div style="font-size:11px;color:var(--sage);margin-bottom:4px">Renta recomendada</div>
            <div style="font-size:22px;font-weight:700;color:var(--sage)">${fmtE(inv.monthly_rent_estimate)}<span style="font-size:11px">/mes</span></div>
          </div>
          <div style="text-align:center;padding:14px;background:var(--surface);border-radius:10px">
            <div style="font-size:11px;color:var(--text3);margin-bottom:4px">Renta máxima</div>
            <div style="font-size:20px;font-weight:700;color:var(--text2)">${fmtE(inv.monthly_rent_max)}<span style="font-size:11px">/mes</span></div>
          </div>
        </div>
        <div class="g2" style="margin-bottom:12px">
          <div style="padding:10px;background:var(--surface);border-radius:9px;font-size:12.5px">
            <span style="color:var(--text3)">Ingreso anual bruto est.</span>
            <span class="mono" style="color:var(--gold);float:right">${fmtE(Math.round((inv.monthly_rent_estimate||0)*12))}</span>
          </div>
          <div style="padding:10px;background:var(--surface);border-radius:9px;font-size:12.5px">
            <span style="color:var(--text3)">Ingreso anual neto est.</span>
            <span class="mono" style="color:var(--sage);float:right">${fmtE(Math.round((inv.monthly_rent_estimate||0)*12*0.72))}</span>
          </div>
        </div>
        ${ai.rental_analysis?.rental_commentary ? `<p style="font-size:13px;color:var(--text2);line-height:1.6;margin-bottom:8px">${ai.rental_analysis.rental_commentary}</p>` : ''}
        ${ai.rental_analysis?.rental_tip ? `<div style="background:rgba(61,142,240,.08);border:1px solid rgba(61,142,240,.15);border-radius:8px;padding:10px;font-size:12.5px;color:var(--sky)">💡 ${ai.rental_analysis.rental_tip}</div>` : ''}
      </div>
    </div>

    <!-- ESTRATEGIA DE NEGOCIACIÓN -->
    ${ai.negotiation_strategy ? `
    <div class="card" style="margin-bottom:16px">
      <div class="card-header"><div class="card-title">🤝 Estrategia de negociación</div><span class="tag tg">${inv.neg_score||50}/100</span></div>
      <div class="card-body">
        <div class="g2" style="margin-bottom:16px">
          <div style="padding:14px;background:rgba(46,184,122,.08);border:1px solid rgba(46,184,122,.2);border-radius:10px;text-align:center">
            <div style="font-size:11px;color:var(--sage);margin-bottom:4px">Primera oferta</div>
            <div style="font-size:22px;font-weight:700;color:var(--sage)">${fmtE(ai.negotiation_strategy.recommended_first_offer)}</div>
          </div>
          <div style="padding:14px;background:rgba(224,86,66,.06);border:1px solid rgba(224,86,66,.15);border-radius:10px;text-align:center">
            <div style="font-size:11px;color:var(--coral);margin-bottom:4px">Precio máximo</div>
            <div style="font-size:22px;font-weight:700;color:var(--coral)">${fmtE(ai.negotiation_strategy.walk_away_price)}</div>
          </div>
        </div>
        ${ai.negotiation_strategy.what_to_say ? `
        <div style="background:rgba(200,146,58,.08);border-left:3px solid var(--gold);padding:12px;border-radius:0 8px 8px 0;margin-bottom:14px;font-size:13px;color:var(--cream);font-style:italic;line-height:1.6">
          "${ai.negotiation_strategy.what_to_say}"
        </div>` : ''}
        <div style="margin-bottom:12px">
          ${(ai.negotiation_strategy.tactics||[]).map((t,i)=>`
          <div style="display:flex;gap:10px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.04);font-size:12.5px">
            <span style="width:20px;height:20px;background:rgba(200,146,58,.15);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;color:var(--gold);flex-shrink:0">${i+1}</span>
            <span style="color:var(--text2)">${t}</span>
          </div>`).join('')}
        </div>
        ${ai.negotiation_strategy.timing_advice ? `<div style="font-size:12px;color:var(--text3);padding:8px;background:var(--surface);border-radius:7px">⏱️ ${ai.negotiation_strategy.timing_advice}</div>` : ''}
      </div>
    </div>` : ''}

    <!-- DUE DILIGENCE + RIESGOS + OPORTUNIDADES -->
    <div class="g2" style="margin-bottom:16px">
      ${ai.due_diligence ? `
      <div class="card">
        <div class="card-header"><div class="card-title">✅ Due diligence</div></div>
        <div class="card-body">
          ${(ai.due_diligence||[]).map(c=>`
          <div style="display:flex;gap:8px;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.04);font-size:12.5px;color:var(--text2)">
            <span style="color:var(--sky);flex-shrink:0">□</span> ${c}
          </div>`).join('')}
        </div>
      </div>` : ''}
      <div class="card">
        <div class="card-header"><div class="card-title">⚖️ Riesgos y oportunidades</div></div>
        <div class="card-body">
          ${(ai.risks||[]).map(r=>`<div style="display:flex;gap:8px;padding:6px 0;font-size:12.5px;color:var(--coral)"><span>⚠️</span>${r}</div>`).join('')}
          <div style="height:1px;background:var(--line);margin:8px 0"></div>
          ${(ai.opportunities||[]).map(o=>`<div style="display:flex;gap:8px;padding:6px 0;font-size:12.5px;color:var(--sage)"><span>✨</span>${o}</div>`).join('')}
        </div>
      </div>
    </div>

    ${ai.comparable_alternatives ? `
    <div style="background:rgba(61,142,240,.06);border:1px solid rgba(61,142,240,.15);border-radius:10px;padding:14px;margin-bottom:16px;font-size:13px;color:var(--sky)">
      🔍 <strong>Alternativas:</strong> ${ai.comparable_alternatives}
    </div>` : ''}

    <div style="display:flex;gap:10px;margin-top:8px">
      <button class="btn btn-primary" onclick="downloadFullReportFromInvestment()" style="flex:2">📄 Descargar informe PDF completo</button>
      <button class="btn btn-ghost" onclick="navigate('analizar')" style="flex:1">← Volver</button>
    </div>

    <!-- DATOS DEL ANÁLISIS (prompt master) -->
    ${inv.report_summary ? `
    <div class="card" style="margin-top:16px;border:1px solid rgba(200,146,58,.2);background:rgba(200,146,58,.03)">
      <div class="card-header"><div class="card-title" style="color:var(--gold)">📋 Resumen ejecutivo</div></div>
      <div class="card-body"><div style="font-size:13.5px;color:var(--text);line-height:1.75">${inv.report_summary}</div></div>
    </div>` : ''}

    ${inv.negotiation_arguments?.length ? `
    <div class="card" style="margin-top:14px">
      <div class="card-header"><div class="card-title">⚡ Argumentos de negociación</div><div class="card-sub">Úsalos en este orden</div></div>
      <div class="card-body">
        ${inv.negotiation_arguments.map((a,i)=>`
        <div style="display:flex;gap:12px;padding:10px 0;border-bottom:1px solid var(--line)">
          <div style="width:22px;height:22px;border-radius:50%;background:var(--deep);border:1.5px solid var(--gold);color:var(--gold);font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0">${i+1}</div>
          <div style="font-size:13px;color:var(--text);line-height:1.65">${a}</div>
        </div>`).join('')}
      </div>
    </div>` : ''}

    ${inv.visual_red_flags?.length ? `
    <div class="card" style="margin-top:14px;border:1px solid rgba(224,144,32,.2)">
      <div class="card-header"><div class="card-title">⚠️ Señales de alerta</div></div>
      <div class="card-body">
        ${inv.visual_red_flags.map(f=>`
        <div style="display:flex;gap:10px;padding:8px 0;border-bottom:1px solid var(--line);font-size:13px;color:var(--amber)">
          <span style="flex-shrink:0">⚠</span><span style="color:var(--text2)">${f}</span>
        </div>`).join('')}
      </div>
    </div>` : ''}

    ${inv.anti_smoke_analysis ? `
    <div style="background:#060709;border:1px solid rgba(200,146,58,.2);border-radius:10px;padding:16px;margin-top:14px">
      <div style="font-size:10px;color:var(--gold);text-transform:uppercase;letter-spacing:1.5px;font-weight:700;margin-bottom:8px">💣 Modo Anti-Humo</div>
      <div style="font-size:13px;color:var(--text2);line-height:1.7">${inv.anti_smoke_analysis}</div>
    </div>` : ''}
  </div>`
  mc.innerHTML = `
  <div class="view">
    <div class="view-head">
      <div class="view-title">Informe de Inversión</div>
      <div class="view-sub">ITP + gastos + ROI + rentabilidad alquiler</div>
    </div>
    <div class="g4" style="margin-bottom:20px">
      <div class="kpi kpi-coral"><div class="kpi-label">Inversión total</div><div class="kpi-value">${fmtEur(inv.total_investment)}</div><div class="kpi-note">precio + todos los gastos</div></div>
      <div class="kpi kpi-gold"><div class="kpi-label">Fondos propios</div><div class="kpi-value">${fmtEur(inv.own_funds_needed)}</div><div class="kpi-note">lo que necesitas de bolsillo</div></div>
      <div class="kpi kpi-sage"><div class="kpi-label">ROI base 5 años</div><div class="kpi-value">${fmtPct(inv.base_roi_total_pct)}</div><div class="kpi-note">${fmtPct(inv.base_roi_annual_pct)}/año</div></div>
      <div class="kpi kpi-sky"><div class="kpi-label">Yield alquiler</div><div class="kpi-value">${inv.gross_yield_pct?fmtP(inv.gross_yield_pct):yd.yields?.gross_regulated_pct?fmtPct(yd.yields.gross_regulated_pct):'—'}</div><div class="kpi-note">neto: ${inv.net_yield_pct?fmtP(inv.net_yield_pct):yd.yields?.net_yield_pct?fmtPct(yd.yields.net_yield_pct):'—'}</div></div>
    </div>
    <div class="g2" style="margin-bottom:16px">
      <div class="card">
        <div class="card-header"><div class="card-title">💸 Gastos de adquisición</div><span class="tag tz">ITP ${inv.buyer_region||'Cataluña'}: ${inv.itp_pct||10}%</span></div>
        <div class="card-body">
          ${[['Precio de compra',fmtEur(inv.purchase_price||0)],
             [`ITP (${inv.itp_pct||10}%)`,fmtEur(inv.itp_amount||0),'coral'],
             ['Notaría + Registro',fmtEur((inv.notary_amount||0)+(inv.registry_amount||0))],
             ['Gestoría + Tasación',fmtEur((inv.gestoria_amount||0)+(inv.mortgage_appraisal||0))],
             inv.agency_fee_amount>0?['Comisión agencia',fmtEur(inv.agency_fee_amount)]:[null],
             ['TOTAL GASTOS',fmtEur(inv.total_acquisition_costs||0),'coral','bold']
           ].filter(r=>r[0]).map(([k,v,c,w])=>`
           <div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.04);font-size:12.5px;${w?'font-weight:600':''}">
             <span style="color:var(--text3)">${k}</span>
             <span class="mono" style="color:${c?'var(--'+c+')':'var(--text)'}">${v}</span>
           </div>`).join('')}
        </div>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">📈 Escenarios ROI (5 años)</div></div>
        <div class="card-body">
          <div class="scenario-row cons"><div class="scenario-label">Conservador (+2%/año)</div><div class="scenario-pct" style="color:var(--text2)">${fmtPct(inv.conservative_roi_total_pct)}</div></div>
          <div class="scenario-row base"><div class="scenario-label">Base (+4%/año)</div><div class="scenario-pct" style="color:var(--gold)">${fmtPct(inv.base_roi_total_pct)}</div></div>
          <div class="scenario-row opt"><div class="scenario-label">Optimista (+7%/año)</div><div class="scenario-pct" style="color:var(--sage)">${fmtPct(inv.optimistic_roi_total_pct)}</div></div>
          <div style="margin-top:14px;font-size:11px;color:var(--text3)">* Incluye gastos de venta estimados (4.5%). Sin apalancamiento.</div>
        </div>
      </div>
    </div>

    <!-- RENTABILIDAD ALQUILER -->
    ${yd.yields ? `
    <div class="yield-card" style="margin-bottom:16px">
      <div class="yield-header">
        <div>
          <div style="font-size:13.5px;font-weight:600;color:var(--text)">🏠 Rentabilidad del alquiler</div>
          <div style="font-size:11px;color:var(--text3);margin-top:2px">${yd.regulation?.name||'Sin regulación activa'}</div>
        </div>
        <span class="tag ${yd.verdict==='excelente'?'ts':yd.verdict==='buena'?'tg':yd.verdict==='moderada'?'tk':yd.verdict==='baja'?'ta':'tc'}">${yd.verdict?.toUpperCase()||'—'}</span>
      </div>
      <div class="yield-grid">
        <div class="yield-cell">
          <div class="yield-cell-label">Renta mercado libre</div>
          <div class="yield-cell-val" style="color:${regulationApplies?'var(--coral)':'var(--sage)'}">${fmtEur(yd.rental?.market_rent_per_month)}/mes</div>
          <div style="font-size:10px;color:var(--text3);margin-top:3px">${yd.rental?.market_rent_per_m2?.toFixed(1)||'—'} €/m²/mes</div>
        </div>
        <div class="yield-cell">
          <div class="yield-cell-label">${regulationApplies?'Renta MÁXIMA legal':'Renta estimada'}</div>
          <div class="yield-cell-val" style="color:var(--sage)">${fmtEur(yd.rental?.regulated_rent_per_month)}/mes</div>
          <div style="font-size:10px;color:var(--text3);margin-top:3px">${yd.regulation?.max_legal_rent_per_m2?.toFixed(1)||'—'} €/m²/mes</div>
        </div>
        <div class="yield-cell">
          <div class="yield-cell-label">Yield bruto real</div>
          <div class="yield-cell-val" style="color:${yd.yields.gross_regulated_pct>=5?'var(--sage)':yd.yields.gross_regulated_pct>=3.5?'var(--gold)':'var(--coral)'}">${fmtPct(yd.yields.gross_regulated_pct)}</div>
          <div style="font-size:10px;color:var(--text3);margin-top:3px">neto est. ${fmtPct(yd.yields.net_regulated_pct)}</div>
        </div>
      </div>
      ${regulationApplies && yd.rental?.rent_gap_pct > 0 ? `
      <div style="padding:12px 16px;background:rgba(224,86,66,.05);border-top:1px solid var(--line);display:flex;align-items:center;gap:10px">
        <span style="font-size:18px">⚠️</span>
        <div style="font-size:12px;color:var(--text2)"><strong style="color:var(--coral)">Regulación activa:</strong> El precio de mercado libre (${fmtEur(yd.rental?.market_rent_per_month)}/mes) supera el máximo legal (${fmtEur(yd.rental?.regulated_rent_per_month)}/mes) en un <strong style="color:var(--coral)">${yd.rental?.rent_gap_pct?.toFixed(1)}%</strong>. Cobrar por encima tiene consecuencias legales.</div>
      </div>` : ''}
      ${yd.overpricing_consequences?.length > 0 ? `
      <div style="border-top:1px solid var(--line)">
        <div style="padding:12px 16px;font-size:12px;font-weight:700;color:var(--text2);text-transform:uppercase;letter-spacing:.8px">Consecuencias de cobrar por encima del límite legal</div>
        ${yd.overpricing_consequences.filter(c=>c.tipo!=='cumplimiento').map(c=>`
        <div class="yield-consequence ${c.severidad||'media'}">
          <div class="yield-consequence-type" style="color:${c.severidad==='critica'?'var(--coral)':c.severidad==='alta'?'var(--amber)':'var(--sky)'}">${(c.tipo||'').replace(/_/g,' ')}</div>
          <div>
            <div class="yield-consequence-text">${c.descripcion||''}</div>
            ${c.impacto_eur_min?`<div style="font-size:11px;color:var(--coral);margin-top:4px">Multa potencial: ${fmtEur(c.impacto_eur_min)} – ${fmtEur(c.impacto_eur_max)}</div>`:''}
            ${c.impacto_eur_potential_5yr?`<div style="font-size:11px;color:var(--coral);margin-top:4px">Devolución potencial 5 años: ${fmtEur(c.impacto_eur_potential_5yr)}</div>`:''}
          </div>
        </div>`).join('')}
      </div>` : ''}
      ${yd.compliance_recommendations?.length > 0 ? `
      <div style="padding:12px 16px;border-top:1px solid var(--line)">
        <div style="font-size:12px;font-weight:700;color:var(--text2);margin-bottom:8px">✅ Recomendaciones de cumplimiento</div>
        ${yd.compliance_recommendations.map(r=>`<div style="display:flex;gap:8px;font-size:12px;margin-bottom:6px">
          <span class="tag ${r.prioridad==='obligatorio'?'tc':'ts'}" style="font-size:9px;padding:1px 6px;flex-shrink:0">${r.prioridad?.toUpperCase()}</span>
          <span style="color:var(--text2);line-height:1.4">${r.accion}</span>
        </div>`).join('')}
      </div>` : ''}
      ${yd.vs_alternatives ? `
      <div style="padding:12px 16px;border-top:1px solid var(--line)">
        <div style="font-size:12px;font-weight:700;color:var(--text2);margin-bottom:8px">Comparativa con alternativas</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${[
            ['vs Euribor',yd.vs_alternatives.vs_euribor_delta],
            ['vs Letras Tesoro',yd.vs_alternatives.vs_letras_delta],
            ['vs IBEX',yd.vs_alternatives.vs_ibex_delta]
          ].map(([l,v])=>`<div class="tag ${v>0?'ts':v>-1?'tg':'tc'}">${l}: ${v>=0?'+':''}${Number(v).toFixed(2)}pp</div>`).join('')}
        </div>
        <div style="font-size:11px;color:var(--text3);margin-top:6px">${yd.vs_alternatives.note||''}</div>
      </div>` : ''}
    </div>` : ''}

    ${inv.report_recommendation ? `
    <div class="card" style="margin-bottom:16px">
      <div class="card-body" style="display:flex;align-items:center;gap:12px">
        <div style="font-size:24px">📋</div>
        <div>
          <div style="font-size:13.5px;font-weight:600;color:var(--cream)">${inv.report_recommendation?.replace(/_/g,' ')}</div>
          ${inv.report_executive_summary?`<div style="font-size:12.5px;color:var(--text2);margin-top:4px;line-height:1.5">${inv.report_executive_summary?.substring(0,200)}...</div>`:''}
        </div>
      </div>
    </div>` : ''}

    <div style="display:flex;gap:10px;flex-wrap:wrap">
      <button class="btn btn-primary" onclick="downloadFullReportFromInvestment()">📄 Descargar informe PDF completo</button>
      <button class="btn btn-ghost btn-sm" onclick="navigate('analizar')">← Volver</button>
    </div>
  </div>`

  alexSay(`Informe de inversión listo. Necesitas ${fmtEur(inv.own_funds_needed||0)} de fondos propios. En el escenario base, el ROI a 5 años es del ${fmtPct(inv.base_roi_total_pct)}. ${regulationApplies?'⚠️ Hay regulación de alquiler activa en esta zona — revisa bien los límites legales antes de fijar el precio.':'La zona no tiene limitación de alquiler activa — puedes fijar el precio libremente.'}`,[])
}
