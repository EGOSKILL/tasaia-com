// ═══════════════════════════════════════════════════════════════════════════
//  SMART UPLOAD FLOW — Detección automática de inmueble por documentos
// ═══════════════════════════════════════════════════════════════════════════

let _packId = null          // UUID del pack activo
let _packPaid = false       // pagado o bypass admin
var _packDocs = []          // { file, name, status, result }
let _packPropId = null      // property_id creado/detectado
let _packAddress = null     // dirección detectada

async function renderValorarChoice() {
  const mc = document.getElementById('main-content')
  if (!mc) return
  mc.innerHTML = `
  <div class="view">
    <div class="view-head">
      <div class="view-title">🏠 Valorar mi piso</div>
      <div class="view-sub">Mr. House analiza precio de mercado, rentabilidad y riesgos con IA</div>
    </div>

    <!-- ══ OPCIÓN A: SMART UPLOAD ══════════════════════════════════════════ -->
    <div class="card" style="margin-bottom:14px;border:2px solid rgba(200,146,58,.4);background:linear-gradient(135deg,rgba(200,146,58,.06) 0%,rgba(200,146,58,.02) 100%)">
      <div class="card-body" style="padding:20px">
        <div style="display:flex;align-items:flex-start;gap:14px;margin-bottom:16px">
          <div style="font-size:36px;line-height:1">📎</div>
          <div style="flex:1">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
              <span style="font-size:16px;font-weight:700;color:var(--gold)">Pack de documentos</span>
              <span id="pack-price-badge" style="font-size:12px;padding:2px 10px;background:rgba(200,146,58,.15);border:1px solid rgba(200,146,58,.3);border-radius:20px;color:var(--gold);font-weight:700">1€</span>
            </div>
            <div style="font-size:13px;color:var(--text2);line-height:1.5">
              Sube hasta <b>5 documentos</b> (PDF divididos en partes cuentan como uno).
              Mr. House crea la ficha automáticamente. ¿Tienes más de 5? Sube hasta <b>10 por 1,50€</b>.
            </div>
          </div>
        </div>

        <!-- Documentos óptimos -->
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px;margin-bottom:16px">
          ${[
            {icon:'📋', name:'Nota simple', stars:5, desc:'Titularidad, cargas, ref. catastral'},
            {icon:'📜', name:'Escritura', stars:5, desc:'Precio compra, hipoteca, superficie'},
            {icon:'🏛️', name:'Catastro', stars:4, desc:'Superficie, año, valor catastral'},
            {icon:'💰', name:'Recibo IBI', stars:4, desc:'Valor catastral, IBI anual'},
            {icon:'⚡', name:'Cert. Energético', stars:3, desc:'Calificación energética'},
          ].map(d => `
          <div style="padding:10px;background:var(--raised);border-radius:9px;border:1px solid var(--line)">
            <div style="font-size:20px;margin-bottom:4px">${d.icon}</div>
            <div style="font-size:12px;font-weight:600;color:var(--text);margin-bottom:2px">${d.name}</div>
            <div style="font-size:10px;color:var(--gold);margin-bottom:3px">${'★'.repeat(d.stars)}${'☆'.repeat(5-d.stars)}</div>
            <div style="font-size:10px;color:var(--text3)">${d.desc}</div>
          </div>`).join('')}
        </div>

        <!-- Drop zone -->
        <div id="smart-dropzone"
          style="border:2px dashed rgba(200,146,58,.4);border-radius:12px;padding:28px;text-align:center;background:rgba(200,146,58,.03);transition:all .2s;cursor:pointer"
          onclick="document.getElementById('smart-file-input').click()"
          ondragover="event.preventDefault();this.style.borderColor='var(--gold)';this.style.background='rgba(200,146,58,.08)'"
          ondragleave="this.style.borderColor='rgba(200,146,58,.4)';this.style.background='rgba(200,146,58,.03)'"
          ondrop="event.preventDefault();this.style.borderColor='rgba(200,146,58,.4)';smartHandleDrop(event)">
          <div style="font-size:32px;margin-bottom:8px">📁</div>
          <div style="font-size:14px;font-weight:600;color:var(--gold);margin-bottom:4px">Arrastra aquí tus documentos</div>
          <div style="font-size:12px;color:var(--text3)">PDF, JPG o PNG · hasta 10 archivos · máx 20MB c/u</div>
          <div style="margin-top:10px;display:flex;gap:8px;justify-content:center">
            <button onclick="event.stopPropagation();document.getElementById('smart-file-input').click()" style="font-size:11px;padding:4px 12px;background:rgba(200,146,58,.1);border:1px solid rgba(200,146,58,.3);border-radius:20px;color:var(--gold);cursor:pointer">📄 Documentos</button>
            <button onclick="event.stopPropagation();document.getElementById('plano-file-input').click()" style="font-size:11px;padding:4px 12px;background:rgba(61,142,240,.1);border:1px solid rgba(61,142,240,.3);border-radius:20px;color:#3D8EF0;cursor:pointer">📐 Planos</button>
          </div>
          <input type="file" id="plano-file-input" accept=".pdf,.jpg,.jpeg,.png" style="display:none"
            onchange="smartHandleFiles(this.files, true)">
          <input type="file" id="smart-file-input" multiple accept=".pdf,.jpg,.jpeg,.png"
            style="display:none" onchange="smartHandleFiles(this.files)">
        </div>

        <!-- Lista de docs subidos -->
        <div id="smart-docs-list" style="margin-top:12px"></div>

        <!-- Ficha detectada -->
        <div id="smart-property-card" style="display:none;margin-top:14px"></div>

        <!-- CTA pagar -->
        <div id="smart-cta" style="display:none;margin-top:14px">
          <button class="btn btn-primary" onclick="smartStartAnalysis()" style="width:100%;padding:14px;font-size:15px;font-weight:700">
            🚀 ${IS_ADMIN ? '🔓 Analizar · MODO TEST' : (_packDocs.filter(d=>d.status==='done').length > 5 ? 'Analizar con Mr. House · 1,50€' : 'Analizar con Mr. House · 1€')}
          </button>
          <div id="smart-cta-completeness" style="font-size:11px;color:var(--text3);text-align:center;margin-top:6px">
            Revisa la ficha · Puedes añadir datos manuales después
          </div>
        </div>
      </div>
    </div>

    <!-- ══ OPCIÓN B: MANUAL ══════════════════════════════════════════════ -->
    <div class="card" style="margin-bottom:14px">
      <div class="card-body" style="padding:16px">
        <div style="display:flex;align-items:center;gap:12px">
          <div style="font-size:28px">✏️</div>
          <div style="flex:1">
            <div style="font-size:14px;font-weight:600;color:var(--text)">Introducir datos manualmente</div>
            <div style="font-size:12px;color:var(--text3)">Rellena tú mismo la dirección, superficie y características</div>
          </div>
          <button class="btn btn-ghost" onclick="renderValorarManual()" style="font-size:13px;white-space:nowrap">
            Empezar →
          </button>
        </div>
      </div>
    </div>

    <!-- ══ BORRADORES PENDIENTES ══════════════════════════════════════════ -->
    <div id="vc-drafts-panel"></div>
  </div>`

  // Reset pack state
  _packId = null; _packDocs = []; _packPropId = null; _packAddress = null; _packPaid = false

  setTimeout(loadDraftsIntoChoicePanel, 200)
}

// Debounced exterior analysis when exterior photos added
let _extAnalysisTimer = null
function scheduleExteriorAnalysis() {
  clearTimeout(_extAnalysisTimer)
  _extAnalysisTimer = setTimeout(async () => {
    const extImgs = uploadedImages.filter(u => ['fachada','terraza','exterior','portal'].includes(u.type))
    if (!extImgs.length || !currentPropId) return
    try {
      const imgIds = extImgs.map(u => u.id)
      const r = await fn('analyze-exterior-v2', {
        method: 'POST',
        body: JSON.stringify({ property_id: currentPropId, image_ids: imgIds })
      })
      if (r.exterior_score) {
        notify(`🌳 Análisis exterior completado · Puntuación: ${r.exterior_score}/10`)
        // Update property with exterior data
        if (currentPropId) {
          await fetch(`${BASE}/rest/v1/properties?id=eq.${currentPropId}`, {
            method: 'PATCH',
            headers: { 'Authorization': `Bearer ${TOKEN}`, 'apikey': ANON, 'Content-Type': 'application/json' },
            body: JSON.stringify({
              exterior_spaces_summary: r.summary || null,
              noise_level: r.noise_level || null,
              traffic_level: r.traffic_level || null
            })
          })
        }
      }
    } catch(e) { console.warn('Exterior analysis:', e) }
  }, 2000) // wait 2s after last photo upload
}

function smartHandleDrop(e) {
  smartHandleFiles(e.dataTransfer.files)
}

function smartHandleFiles(files, isPlano = false) {
  if (!files || files.length === 0) return
  // Dynamic limit based on count
  const maxFiles = 10  // absolute max
  const TIER1_MAX = 5   // 1€
  const TIER2_MAX = 10  // 1.50€
  const existing = _packDocs.length
  let added = 0
  for (const file of files) {
    if (existing + added >= TIER2_MAX) { notify(`Máximo 10 documentos por pack`); break }
    const ext = file.name.split('.').pop().toLowerCase()
    if (!['pdf','jpg','jpeg','png'].includes(ext)) { notify(`Formato no válido: ${file.name}`); continue }
    if (file.size > 20 * 1024 * 1024) { notify(`${file.name} supera 20MB`); continue }
    _packDocs.push({ file, name: file.name, status: 'pending', result: null, isPlano: isPlano })
    added++
  }
  renderSmartDocList()
  if (added > 0) smartUploadAndAnalyze()
}

function renderSmartDocList() {
  const el = document.getElementById('smart-docs-list')
  if (!el || !_packDocs.length) return

  const QUALITY_COLORS = { excelente:'var(--sage)', bueno:'var(--sage)', aceptable:'var(--gold)', limitado:'var(--coral)', no_util:'var(--coral)' }
  const STATUS_ICONS = { pending:'⏳', uploading:'⏳', processing:'🔍', done:'✅', error:'❌' }

  el.innerHTML = `
  <div style="display:flex;flex-direction:column;gap:6px">
    ${_packDocs.map((doc, i) => `
    <div id="doc-item-${i}" style="display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--raised);border-radius:9px;border:1px solid var(--line)">
      <div style="font-size:20px;flex-shrink:0">${STATUS_ICONS[doc.status] || '📄'}</div>
      <div style="flex:1;min-width:0">
        <div style="font-size:12px;font-weight:600;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${doc.isPlano ? '📐 ' : '📄 '}${doc.name}</div>
        ${doc.status === 'processing' ? `<div style="font-size:11px;color:var(--text3)">🔍 Mr. House analizando...</div>` :
          doc.status === 'done' && doc.result ? `
          <div style="font-size:11px;color:${QUALITY_COLORS[doc.result.quality?.label]||'var(--text3)'}">
            ${doc.result.quality?.label || ''} · ${doc.result.fields_extracted?.length || 0} campos
            ${doc.result.address?.address ? `· 📍 ${doc.result.address.address.substring(0,40)}...` : ''}
          </div>` :
          doc.status === 'error' ? `<div style="font-size:11px;color:var(--coral)">${doc.errorMsg || 'Error procesando'}</div>` :
          `<div style="font-size:11px;color:var(--text3)">Preparando...</div>`
        }
      </div>
      <button onclick="smartRemoveDoc(${i})" style="background:none;border:none;color:var(--text3);cursor:pointer;font-size:16px;padding:2px 6px">×</button>
    </div>`).join('')}
  </div>
  <div style="margin-top:8px">
    ${_packDocs.length < 10 ? `
    <button onclick="document.getElementById('smart-file-input').click()"
      style="background:none;border:1px dashed var(--line2);border-radius:7px;padding:6px 14px;color:var(--text3);font-size:12px;cursor:pointer;width:100%">
      + Añadir más documentos (${_packDocs.length}/10)
      ${_packDocs.length >= 5 ? '<span style="color:var(--gold);font-size:11px;margin-left:6px">· Pack extendido 1,50€</span>' : ''}
    </button>` : ''}
    ${_packDocs.length > 5 ? `
    <div style="margin-top:6px;padding:6px 10px;background:rgba(200,146,58,.08);border-radius:7px;font-size:11px;color:var(--gold)">
      📦 Pack extendido: ${_packDocs.length} documentos · 1,50€
    </div>` : ''}
  </div>`

  // Update price badge
  const badge = document.getElementById('pack-price-badge')
  if (badge) badge.textContent = _packDocs.length > 5 ? '1,50€' : '1€'
}

function smartRemoveDoc(idx) {
  _packDocs.splice(idx, 1)
  renderSmartDocList()
  if (_packDocs.length === 0) {
    const card = document.getElementById('smart-property-card')
    if (card) card.style.display = 'none'
    const cta = document.getElementById('smart-cta')
    if (cta) cta.style.display = 'none'
  }
}

async function smartUploadAndAnalyze() {
  // Create pack in DB if not exists
  if (!_packId) {
    try {
      const r = await fetch(`${BASE}/rest/v1/doc_upload_packs`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${TOKEN}`, 'apikey': ANON, 'Content-Type': 'application/json', 'Prefer': 'return=representation' },
        body: JSON.stringify({ user_id: USER?.id, status: 'processing', doc_count: 0 })
      })
      const pack = await r.json()
      _packId = Array.isArray(pack) ? pack[0]?.id : pack?.id
    } catch(e) { console.warn('Pack create failed:', e) }
  }

  // Upload each pending doc
  for (let i = 0; i < _packDocs.length; i++) {
    const doc = _packDocs[i]
    if (!doc || doc.status !== 'pending') continue
    doc.status = 'uploading'      // use local ref, not index (index can shift)
    renderSmartDocList()

    try {
      // 1. Upload to Storage
      const ext = doc.file.name.split('.').pop().toLowerCase()
      const path = `${USER?.id}/pack_${Date.now()}_${i}.${ext}`
      const bucket = 'property-documents'

      const uploadRes = await fetch(`${BASE}/storage/v1/object/${bucket}/${path}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${TOKEN}`, 'apikey': ANON, 'Content-Type': doc.file.type || 'application/octet-stream', 'x-upsert': 'true' },
        body: doc.file
      })
      if (!uploadRes.ok) throw new Error('Upload failed: ' + uploadRes.status)

      // 2. Extract with AI
      doc.status = 'processing'
      renderSmartDocList()

      const extractRes = await fetch(`${BASE}/functions/v1/extract-doc-v2`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          file_path: path,
          file_name: doc.file.name,
          file_type: ext,
          doc_type: doc.isPlano ? 'plano' : 'auto',
          is_plano: doc.isPlano || false,
          bucket,
          property_id: _packPropId || null,
          pack_id: _packId
        })
      })
      const result = await extractRes.json()
      doc.status = 'done'
      doc.result = result

      // Detect address from this doc
      const addr = result.address?.address || result.extracted_data?.address
      if (addr && (!_packAddress || (result.address?.address_confidence || 0) > 50)) {
        _packAddress = addr
        smartUpdatePropertyCard(result)
      } else if (!_packAddress && result.extracted_data) {
        smartUpdatePropertyCard(result)
      }

    } catch(e) {
      if (doc) { doc.status = 'error'; doc.errorMsg = e.message }
    }
    renderSmartDocList()
  }

  // Show CTA when all done
  const allDone = _packDocs.every(d => d.status === 'done' || d.status === 'error')
  if (allDone && _packDocs.some(d => d.status === 'done')) {
    const completeness = window._smartCompleteness || 0
    const cta = document.getElementById('smart-cta')
    if (cta) cta.style.display = 'block'
    // Update CTA text based on completeness
    const ctaNote = document.getElementById('smart-cta-completeness')
    if (ctaNote) {
      ctaNote.innerHTML = completeness >= 80
        ? '✅ Ficha completa · Continúa a valorar'
        : completeness >= 60
        ? `⚡ ${completeness}% de datos · Suficiente para valorar — añade el resto manualmente`
        : `⚠️ Solo ${completeness}% · Añade más documentos o continúa y completa manualmente`
      ctaNote.style.color = completeness >= 60 ? 'var(--text3)' : 'var(--coral)'
    }
  }
}

function smartUpdatePropertyCard(latestResult) {
  const card = document.getElementById('smart-property-card')
  if (!card) return

  // Merge all extracted data from all docs (no overwrite with null/0)
  const merged = {}
  for (const doc of _packDocs) {
    if (!doc.result?.extracted_data) continue
    for (const [k, v] of Object.entries(doc.result.extracted_data)) {
      if (v !== null && v !== '' && v !== 0) {
        // IBI: don't overwrite parking with inmueble or vice versa
        if (k === 'ibi_annual' && merged.ibi_subject !== doc.result.ibi_subject) continue
        merged[k] = v
      }
    }
  }
  if (latestResult.extracted_data) {
    for (const [k, v] of Object.entries(latestResult.extracted_data)) {
      if (v !== null && v !== '' && v !== 0) merged[k] = v
    }
  }

  // Collect IBI by subject from all docs
  const ibiInmueble = { annual: 0, period: '', period_amount: 0 }
  const ibiParking  = { annual: 0, period: '', period_amount: 0 }
  for (const doc of _packDocs) {
    if (!doc.result?.ibi) continue
    if (doc.result.ibi_subject === 'parking') {
      ibiParking.annual = doc.result.ibi.annual || ibiParking.annual
      ibiParking.period = doc.result.ibi.period || ibiParking.period
      ibiParking.period_amount = doc.result.ibi.period_amount || ibiParking.period_amount
    } else {
      ibiInmueble.annual = doc.result.ibi.annual || ibiInmueble.annual
      ibiInmueble.period = doc.result.ibi.period || ibiInmueble.period
      ibiInmueble.period_amount = doc.result.ibi.period_amount || ibiInmueble.period_amount
    }
  }
  const ibiTotal = (ibiInmueble.annual || 0) + (ibiParking.annual || 0)
  window._smartIbi = { inmueble: ibiInmueble, parking: ibiParking, total: ibiTotal }

  // Collect floor plan rooms
  const rooms = []
  let parkingData = null
  for (const doc of _packDocs) {
    if (doc.result?.rooms_detail?.length) rooms.push(...doc.result.rooms_detail)
    if (doc.result?.extracted_data?.parking_m2) {
      parkingData = {
        m2: doc.result.extracted_data.parking_m2,
        size: doc.result.extracted_data.parking_size
      }
    }
  }
  window._smartRooms = rooms
  window._smartParking = parkingData

  const addr = merged.address || _packAddress || '—'
  const m2 = merged.usable_area_m2 || merged.built_area_m2
  const rooms_n = merged.bedrooms || (rooms.filter(r => r.tipo === 'dormitorio').length)
  const baths = merged.bathrooms || (rooms.filter(r => r.tipo === 'bano').length)
  const year = merged.year_built
  const price = merged.purchase_price
  const catRef = merged.cadastral_reference
  const addrConf = latestResult.address?.address_confidence || 0

  // Completeness calculation (required fields)
  const REQUIRED = ['address','usable_area_m2','bedrooms','bathrooms','year_built',
    'energy_rating','cadastral_reference','ibi_annual_confirmed']
  const IMPORTANT = ['purchase_price','built_area_m2','floor','district','cadastral_value']
  const allKeys = Object.keys(merged)
  const reqOk = REQUIRED.filter(f => allKeys.includes(f) && merged[f]).length
  const impOk = IMPORTANT.filter(f => allKeys.includes(f) && merged[f]).length
  const completeness = Math.round((reqOk / REQUIRED.length) * 70 + (impOk / IMPORTANT.length) * 30)
  window._smartCompleteness = completeness
  const canProceed = completeness >= 60

  const ibiTag = (ibi, label) => {
    if (!ibi.annual) return ''
    const periodStr = ibi.period && ibi.period !== 'anual' && ibi.period !== 'desconocido'
      ? ` <span style="font-size:10px;opacity:.7">(${ibi.period}: ${ibi.period_amount}€ x${ibi.annual/ibi.period_amount|0})</span>` : ''
    return `<span style="font-size:12px;padding:4px 10px;background:rgba(200,146,58,.1);border-radius:20px;color:var(--gold)">
      IBI ${label} ${ibi.annual}€/año${periodStr}
    </span>`
  }

  card.style.display = 'block'
  card.innerHTML = `
  <div style="background:var(--raised);border:1px solid rgba(200,146,58,.3);border-radius:12px;padding:16px">
    <!-- Header -->
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">
      <span style="font-size:16px">📍</span>
      <span style="font-size:13px;font-weight:700;color:var(--gold)">Inmueble detectado</span>
      ${addrConf > 75 ? `<span style="font-size:10px;padding:2px 7px;background:rgba(46,184,122,.15);color:var(--sage);border-radius:20px">Alta confianza</span>` :
        addrConf > 40 ? `<span style="font-size:10px;padding:2px 7px;background:rgba(200,146,58,.15);color:var(--gold);border-radius:20px">Revisar</span>` : ''}
    </div>
    <div style="font-size:13px;font-weight:600;color:var(--text);margin-bottom:10px">${addr}</div>

    <!-- Chips datos básicos -->
    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px">
      ${m2 ? `<span style="font-size:12px;padding:4px 10px;background:var(--deep);border-radius:20px;color:var(--text2)">${m2} m²</span>` : ''}
      ${rooms_n ? `<span style="font-size:12px;padding:4px 10px;background:var(--deep);border-radius:20px;color:var(--text2)">${rooms_n} hab.</span>` : ''}
      ${baths ? `<span style="font-size:12px;padding:4px 10px;background:var(--deep);border-radius:20px;color:var(--text2)">${baths} baños</span>` : ''}
      ${year ? `<span style="font-size:12px;padding:4px 10px;background:var(--deep);border-radius:20px;color:var(--text2)">${year}</span>` : ''}
      ${price ? `<span style="font-size:12px;padding:4px 10px;background:var(--deep);border-radius:20px;color:var(--text2)">${fmtEur(price)}</span>` : ''}
      ${catRef ? `<span style="font-size:11px;padding:4px 10px;background:var(--deep);border-radius:20px;color:var(--text3);font-family:monospace">${String(catRef).substring(0,14)}</span>` : ''}
    </div>

    <!-- IBI diferenciado -->
    ${ibiInmueble.annual || ibiParking.annual ? `
    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px">
      ${ibiTag(ibiInmueble, 'vivienda')}
      ${ibiTag(ibiParking, 'parking')}
      ${ibiTotal > 0 && ibiParking.annual > 0 ? `<span style="font-size:11px;padding:4px 10px;background:rgba(61,142,240,.1);color:var(--sky,#3D8EF0);border-radius:20px">IBI total: ${ibiTotal}€/año</span>` : ''}
    </div>` : ''}

    <!-- Distribución plano si disponible -->
    ${rooms.length > 0 ? `
    <div style="border-top:1px solid var(--line);margin:8px 0;padding-top:8px">
      <div style="font-size:11px;color:var(--text3);margin-bottom:5px">🏠 Distribución detectada en plano</div>
      <div style="display:flex;flex-wrap:wrap;gap:4px">
        ${rooms.slice(0,8).map(r => `<span style="font-size:10px;padding:2px 8px;background:var(--deep);border-radius:12px;color:var(--text2)">${r.nombre}${r.m2?' '+r.m2+'m²':''}</span>`).join('')}
      </div>
    </div>` : ''}

    <!-- Plaza parking si detectada -->
    ${parkingData ? `
    <div style="font-size:11px;color:var(--gold);margin-top:6px">
      🅿️ Plaza parking: ${parkingData.m2}m² · ${parkingData.size === 'grande' ? 'Grande' : parkingData.size === 'muy_grande' ? 'Muy grande' : 'Normal'}
    </div>` : ''}

    <!-- Barra de completitud -->
    <div style="margin-top:12px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
        <span style="font-size:11px;color:var(--text3)">Completitud de datos</span>
        <span style="font-size:11px;font-weight:700;color:${completeness>=60?'var(--sage)':'var(--coral)'}">${completeness}%</span>
      </div>
      <div style="height:4px;background:var(--line);border-radius:4px;overflow:hidden">
        <div style="height:100%;width:${completeness}%;background:${completeness>=80?'var(--sage)':completeness>=60?'var(--gold)':'var(--coral)'};border-radius:4px;transition:width .4s"></div>
      </div>
      <div style="font-size:10px;color:var(--text3);margin-top:3px">
        ${completeness >= 80 ? '✅ Datos excelentes para valoración' :
          completeness >= 60 ? '⚡ Suficiente para valorar · Puedes añadir más datos' :
          '⚠️ Faltan datos clave · Añade más documentos o rellena manualmente'}
      </div>
    </div>

    <div style="font-size:11px;color:var(--text3);margin-top:8px">
      ✅ Ficha creada automáticamente · Revisa y completa antes de valorar
    </div>
    ${completeness < 100 ? `
    <div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--line)">
      <div style="font-size:11px;color:var(--text3);margin-bottom:6px">
        Campos no detectados: ${[
          !merged.bedrooms&&'Habitaciones', !merged.bathrooms&&'Baños',
          !merged.energy_rating&&'Cert. energético', !merged.ibi_annual&&'IBI',
          !merged.community_fee_monthly&&'Cuota comunidad', !merged.floor&&'Planta'
        ].filter(Boolean).join(' · ')||'—'}
      </div>
      <button onclick="smartShowManualFields()" style="font-size:11px;padding:4px 12px;background:rgba(200,146,58,.1);border:1px solid rgba(200,146,58,.3);border-radius:20px;color:var(--gold);cursor:pointer">
        ✏️ Añadir datos manualmente
      </button>
    </div>` : ''}
  </div>`

  // Update CTA
  const cta = document.getElementById('smart-cta')
  if (cta && canProceed) cta.style.display = 'block'
  window._smartExtractedData = merged
}


function smartShowManualFields() {
  // Show a quick inline form for missing fields
  const merged = window._smartExtractedData || {}
  const card = document.getElementById('smart-property-card')
  if (!card) return
  const existing = card.querySelector('#smart-manual-fields')
  if (existing) { existing.style.display = existing.style.display === 'none' ? 'block' : 'none'; return }

  const div = document.createElement('div')
  div.id = 'smart-manual-fields'
  div.style.cssText = 'margin-top:12px;padding:12px;background:var(--raised);border-radius:9px;border:1px solid var(--line)'
  div.innerHTML = `
    <div style="font-size:12px;font-weight:600;color:var(--text);margin-bottom:10px">✏️ Completar datos manualmente</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
      ${!merged.bedrooms ? `<div><div style="font-size:10px;color:var(--text3)">Habitaciones</div><input type="number" id="mf-rooms" min="1" max="10" placeholder="3" style="width:100%;padding:6px;background:var(--deep);border:1px solid var(--line2);border-radius:6px;color:var(--text);font-size:12px"></div>` : ''}
      ${!merged.bathrooms ? `<div><div style="font-size:10px;color:var(--text3)">Baños</div><input type="number" id="mf-baths" min="1" max="5" placeholder="2" style="width:100%;padding:6px;background:var(--deep);border:1px solid var(--line2);border-radius:6px;color:var(--text);font-size:12px"></div>` : ''}
      ${!merged.floor ? `<div><div style="font-size:10px;color:var(--text3)">Planta</div><input type="number" id="mf-floor" min="0" max="30" placeholder="1" style="width:100%;padding:6px;background:var(--deep);border:1px solid var(--line2);border-radius:6px;color:var(--text);font-size:12px"></div>` : ''}
      ${!merged.energy_rating ? `<div><div style="font-size:10px;color:var(--text3)">Cert. Energético</div><select id="mf-energy" style="width:100%;padding:6px;background:var(--deep);border:1px solid var(--line2);border-radius:6px;color:var(--text);font-size:12px"><option value="">—</option><option>A</option><option>B</option><option>C</option><option>D</option><option>E</option><option>F</option><option>G</option></select></div>` : ''}
      ${!merged.ibi_annual ? `<div><div style="font-size:10px;color:var(--text3)">IBI vivienda (€/año)</div><input type="number" id="mf-ibi" placeholder="1200" style="width:100%;padding:6px;background:var(--deep);border:1px solid var(--line2);border-radius:6px;color:var(--text);font-size:12px"></div>` : ''}
      ${!merged.community_fee_monthly ? `<div><div style="font-size:10px;color:var(--text3)">Cuota comunidad (€/mes)</div><input type="number" id="mf-fee" placeholder="120" style="width:100%;padding:6px;background:var(--deep);border:1px solid var(--line2);border-radius:6px;color:var(--text);font-size:12px"></div>` : ''}
    </div>
    <button onclick="smartSaveManualFields()" style="margin-top:10px;width:100%;padding:8px;background:var(--gold);border:none;border-radius:8px;color:#000;font-size:12px;font-weight:700;cursor:pointer">
      💾 Guardar y actualizar ficha
    </button>`
  card.appendChild(div)
}

function smartSaveManualFields() {
  const extra = {}
  const get = id => document.getElementById(id)?.value
  if (get('mf-rooms'))  extra.bedrooms = parseInt(get('mf-rooms'))
  if (get('mf-baths'))  extra.bathrooms = parseInt(get('mf-baths'))
  if (get('mf-floor'))  extra.floor = parseInt(get('mf-floor'))
  if (get('mf-energy')) extra.energy_rating = get('mf-energy')
  if (get('mf-ibi'))    extra.ibi_annual = parseFloat(get('mf-ibi'))
  if (get('mf-fee'))    extra.community_fee_monthly = parseFloat(get('mf-fee'))

  if (Object.keys(extra).length) {
    window._smartExtractedData = { ...(window._smartExtractedData||{}), ...extra }
    notify('✅ Datos guardados en la ficha')
    const mf = document.getElementById('smart-manual-fields')
    if (mf) mf.style.display = 'none'
    // Re-render card with updated data
    const fakeResult = { extracted_data: extra, address: { address_confidence: 0 }, ibi: null }
    smartUpdatePropertyCard(fakeResult)
  }
}

async function smartStartAnalysis() {
  // Admin bypass: sergi can test for free
  const isTestMode = IS_ADMIN || (USER?.email === ['sergi.sorribas01','gmail.com'].join('@'))
  const docCount = _packDocs.filter(d => d.status === 'done').length
  const price = docCount > 5 ? 1.50 : 1.00
  const tier = docCount > 5 ? 'extended' : 'basic'

  if (!isTestMode && !_packPaid) {
    // TODO: Stripe payment gate — for now proceed (Stripe not yet configured)
    // When Stripe is ready: checkout(price <= 1.00 ? 'doc_pack_basic' : 'doc_pack_extended')
    // For now just log and proceed
    console.log(`[DocPack] ${tier} pack · ${price}€ · ${docCount} docs · TEST MODE (Stripe pending)`)
  }

  // Update pack tier/price in DB
  if (_packId) {
    fetch(`${BASE}/rest/v1/doc_upload_packs?id=eq.${_packId}`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${TOKEN}`, 'apikey': ANON, 'Content-Type': 'application/json' },
      body: JSON.stringify({ tier, price_eur: isTestMode ? 0 : price, is_test: isTestMode, paid: isTestMode })
    }).catch(() => {})
  }

  const mergedData = window._smartExtractedData || {}

  // Create property from extracted data
  try {
    const propData = {
      user_id: USER?.id,
      address: mergedData.address || _packAddress || '',
      city: mergedData.city || mergedData.address_city || '',
      district: mergedData.district || '',
      usable_area_m2: mergedData.usable_area_m2 || null,
      built_area_m2: mergedData.built_area_m2 || null,
      bedrooms: mergedData.bedrooms || null,
      bathrooms: mergedData.bathrooms || null,
      floor: mergedData.floor || null,
      year_built: mergedData.year_built || null,
      cadastral_reference: mergedData.cadastral_reference || null,
      energy_rating: mergedData.energy_rating || null,
      ibi_annual_confirmed: mergedData.ibi_annual || null,
      title: mergedData.title || (mergedData.address ? `Piso en ${mergedData.city || mergedData.address_city || ''}` : 'Mi propiedad'),
      status: 'draft',
      autofill_source: 'doc_pack',
      parking_m2: (window._smartParking?.m2) || null,
      parking_size: (window._smartParking?.size) || null,
      ibi_inmueble_annual: window._smartIbi?.inmueble?.annual || null,
      ibi_inmueble_period: window._smartIbi?.inmueble?.period || null,
      ibi_parking_annual: window._smartIbi?.parking?.annual || null,
      ibi_parking_period: window._smartIbi?.parking?.period || null,
      rooms_detail: (window._smartRooms?.length ? window._smartRooms : null)
    }

    if (!_packPropId) {
      const r = await fetch(`${BASE}/rest/v1/properties`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${TOKEN}`, 'apikey': ANON, 'Content-Type': 'application/json', 'Prefer': 'return=representation' },
        body: JSON.stringify(propData)
      })
      const prop = await r.json()
      _packPropId = Array.isArray(prop) ? prop[0]?.id : prop?.id
    }

    // Update pack with property_id
    if (_packId && _packPropId) {
      await fetch(`${BASE}/rest/v1/doc_upload_packs?id=eq.${_packId}`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${TOKEN}`, 'apikey': ANON, 'Content-Type': 'application/json' },
        body: JSON.stringify({ property_id: _packPropId, status: 'complete' })
      })
    }
  } catch(e) { console.warn('Property create from pack:', e) }

  // Navigate to valuation form pre-filled
  currentPropId = _packPropId || ''
  valorStep = 1
  uploadedImages = []
  // Render wizard shell first (creates #step-content), then fill step 1
  startWithData()
  setTimeout(() => renderStep1(_packPropId, window._smartExtractedData), 50)
}

function renderValorarManual() {
  valorStep = 1
  uploadedImages = []
  currentPropId = ''
  // Must render wizard shell first (creates #step-content container)
  startWithData()
  // Then fill step 1 after shell is in DOM
  setTimeout(() => renderStep1(null, null), 50)
}



function toggleDocGuide() {
  const content = document.getElementById('doc-guide-content')
  const chevron = document.getElementById('doc-guide-chevron')
  if (!content) return
  const open = content.style.display === 'none'
  content.style.display = open ? 'block' : 'none'
  if (chevron) chevron.textContent = open ? '▾' : '▸'
}

async function loadDraftsIntoChoicePanel() {
  const panel = document.getElementById('vc-drafts-panel')
  if (!panel) return
  try {
    const resp = await fetch(`${BASE}/rest/v1/properties?select=id,title,city,district,completion_pct,last_saved_at,status&status=eq.draft&order=last_saved_at.desc&limit=3`,
      { headers: { apikey: ANON, Authorization: `Bearer ${TOKEN}` } })
    const drafts = resp.ok ? await resp.json() : []
    if (!drafts.length) return

    panel.innerHTML = `
    <div class="card" style="margin-bottom:16px;border:1px solid var(--sky-dim,rgba(100,149,237,.25))">
      <div class="card-header">
        <div class="card-title">📂 Borradores pendientes</div>
        <span style="font-size:11px;color:var(--text3)">${drafts.length} sin terminar</span>
      </div>
      <div style="padding:0 16px 12px;display:flex;flex-direction:column;gap:8px">
        ${drafts.map(d => `
        <div style="display:flex;align-items:center;gap:12px;padding:10px 12px;background:var(--raised);border-radius:9px">
          <div style="flex:1;min-width:0">
            <div style="font-size:13px;font-weight:600;color:var(--cream);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${d.title || (d.district || d.city || 'Sin título')}</div>
            <div style="font-size:11px;color:var(--text3);margin-top:2px">${d.city || ''}${d.district ? ' · '+d.district : ''} · Guardado ${d.last_saved_at ? new Date(d.last_saved_at).toLocaleDateString('es-ES') : 'antes'}</div>
            <div style="height:4px;background:var(--line);border-radius:2px;margin-top:6px;overflow:hidden">
              <div style="width:${d.completion_pct||0}%;height:100%;background:var(--gold);border-radius:2px;transition:width .5s"></div>
            </div>
          </div>
          <button class="btn btn-ghost btn-sm" onclick="resumeDraft('${d.id}')" style="flex-shrink:0;font-size:11px">
            Continuar →
          </button>
        </div>`).join('')}
      </div>
    </div>`
  } catch(e) { /* no drafts */ }
}

async function handleDocUploadAndStart(event) {
  // Start the form shell first, then upload
  startWithData()
  await new Promise(r => setTimeout(r, 350))
  // Trigger doc upload in the form
  const docInput = document.getElementById('doc-upload-step1')
  const docLabel = document.getElementById('doc-upload-label')
  if (docInput && event.target.files[0]) {
    // Simulate file selection in step1 uploader
    const dt = new DataTransfer()
    dt.items.add(event.target.files[0])
    docInput.files = dt.files
    docInput.dispatchEvent(new Event('change', { bubbles: true }))
  }
}
