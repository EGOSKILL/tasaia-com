// ══════════════════════════════════════════════════════════════════════════════
// ASESOR DE ENCARGO — Contract Analyzer + Negotiation Engine
// ══════════════════════════════════════════════════════════════════════════════


let _ctrPdfBase64 = null

function handleCtrPdfSelect(input) {
  const file = input.files[0]
  if (!file) return
  readCtrPdf(file)
}

function handleCtrPdfDrop(event) {
  const file = event.dataTransfer.files[0]
  if (!file || file.type !== 'application/pdf') { notify('Solo se aceptan archivos PDF'); return }
  readCtrPdf(file)
}

function readCtrPdf(file) {
  const status = document.getElementById('ctr-pdf-status')
  const drop = document.getElementById('ctr-pdf-drop')
  status.style.display = 'block'
  status.textContent = '⏳ Cargando PDF...'
  status.style.color = 'var(--text3)'
  const reader = new FileReader()
  reader.onload = function(e) {
    const base64 = e.target.result.split(',')[1]
    _ctrPdfBase64 = base64
    drop.style.borderColor = 'var(--sage)'
    drop.innerHTML = '<div style="font-size:22px;margin-bottom:4px">✅</div><div style="font-size:12.5px;color:var(--sage)">' + file.name + '</div><div style="font-size:11px;color:var(--text3);margin-top:2px">PDF cargado · haz clic para cambiar</div>'
    status.textContent = '✅ PDF listo · se analizará automáticamente al enviar'
    status.style.color = 'var(--sage)'
    // Clear textarea as PDF takes precedence
    const ta = document.getElementById('ctr-text')
    if (ta) ta.placeholder = 'PDF cargado ✅ — Puedes añadir contexto adicional aquí (opcional): precio objetivo, zona, características...'
    const lbl = document.getElementById('ctr-text-label')
    if (lbl) lbl.innerHTML = 'Contexto adicional <span style="color:var(--text4)">(opcional · el PDF ya tiene toda la info)</span>'
  }
  reader.onerror = function() {
    status.textContent = '❌ Error leyendo el PDF'
    status.style.color = 'var(--coral)'
    _ctrPdfBase64 = null
  }
  reader.readAsDataURL(file)
}

let _ctrState = {
  contractText: '', contractType: 'nota_encargo', context: {},
  analysisId: null, analysis: null
}

// ─── Entry point ──────────────────────────────────────────────────────────────
function renderContratoAnalyzer() {
  const el = document.getElementById('main-content')
  _ctrState = { contractText:'', contractType:'nota_encargo', context:{}, analysisId:null, analysis:null }
  _ctrPdfBase64 = null
  el.innerHTML = `
  <div style="max-width:700px;margin:0 auto;padding:20px 16px">
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:24px">
      <button class="btn btn-ghost btn-sm" onclick="navigate('analizar')">←</button>
      <div>
        <div style="font-family:Cormorant Garamond,serif;font-size:24px;color:var(--cream)">Asesor de Encargo</div>
        <div style="font-size:12px;color:var(--text3)">Analiza contratos · Detecta cláusulas trampa · Genera contrapropuesta profesional</div>
      </div>
    </div>
    <div class="card" style="margin-bottom:20px;background:linear-gradient(135deg,rgba(200,146,58,.08),rgba(200,146,58,.03));border-color:rgba(200,146,58,.25)">
      <div class="card-body">
        <div style="display:flex;gap:14px;align-items:flex-start">
          <div style="font-size:36px">⚖️</div>
          <div>
            <div style="font-size:15px;font-weight:600;color:var(--cream);margin-bottom:6px">Negocia en igualdad de condiciones</div>
            <div style="font-size:13px;color:var(--text2);line-height:1.6">Antes de firmar con una agencia, deja que TasaIA analice el contrato. Detectamos comisiones fuera de mercado, cláusulas trampa y generamos un documento profesional de contrapropuesta.</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">
              ${['📋 Nota de encargo','📄 Propuesta de compraventa','🤝 Arras','📝 Reserva'].map(t=>`<span style="font-size:11px;padding:3px 9px;background:rgba(200,146,58,.1);border:1px solid rgba(200,146,58,.2);border-radius:12px;color:var(--gold)">${t}</span>`).join('')}
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="card" style="margin-bottom:16px">
      <div class="card-header"><div class="card-title">📎 El contrato</div></div>
      <div class="card-body">
        <div style="margin-bottom:14px">
          <label style="font-size:12px;color:var(--text3);display:block;margin-bottom:6px">Tipo de documento</label>
          <select id="ctr-type" class="form-input">
            <option value="nota_encargo">Nota de encargo</option>
            <option value="propuesta">Propuesta de compraventa</option>
            <option value="arras">Contrato de arras</option>
            <option value="reserva">Reserva</option>
            <option value="hojavisita">Hoja de visita</option>
          </select>
        </div>
        <!-- PDF upload -->
        <div style="margin-bottom:12px">
          <label style="font-size:12px;color:var(--text3);display:block;margin-bottom:6px">📎 Subir contrato en PDF <span style="color:var(--text4)">(opcional)</span></label>
          <div id="ctr-pdf-drop" style="border:1.5px dashed rgba(200,146,58,.3);border-radius:10px;padding:16px;text-align:center;cursor:pointer;background:rgba(200,146,58,.04);transition:all .15s"
            onclick="document.getElementById('ctr-pdf-input').click()"
            ondragover="event.preventDefault();this.style.borderColor='var(--gold)'"
            ondragleave="this.style.borderColor='rgba(200,146,58,.3)'"
            ondrop="event.preventDefault();handleCtrPdfDrop(event)">
            <div style="font-size:22px;margin-bottom:6px">📄</div>
            <div style="font-size:12.5px;color:var(--text2)">Arrastra el PDF aquí o haz clic para seleccionar</div>
            <div style="font-size:11px;color:var(--text3);margin-top:3px">Nota de encargo, propuesta, arras, reserva...</div>
          </div>
          <input type="file" id="ctr-pdf-input" accept=".pdf" style="display:none" onchange="handleCtrPdfSelect(this)">
          <div id="ctr-pdf-status" style="font-size:12px;color:var(--sage);margin-top:6px;display:none"></div>
        </div>
        <div>
          <label id="ctr-text-label" style="font-size:12px;color:var(--text3);display:block;margin-bottom:6px">O pega el texto / describe las condiciones <span style="color:var(--text4)">(no necesario si subes PDF)</span></label>
          <textarea id="ctr-text" class="form-input" rows="5" placeholder="Sin PDF: pega el texto del contrato o describe las condiciones clave.&#10;&#10;Ejemplo: Ethic Real Estate, exclusiva 60 días prórroga automática, comisión 4% si >1.200.000€ y 3% si <1.200.000€, penalización 50% si vendo por mi cuenta.&#10;&#10;Con PDF: puedes añadir contexto adicional aquí (opcional)." style="resize:vertical;font-size:13px;line-height:1.6"></textarea>
        </div>
      </div>
    </div>
    <div class="card" style="margin-bottom:16px">
      <div class="card-header"><div class="card-title">🏠 Contexto del inmueble <span style="font-size:11px;color:var(--text3);font-weight:400">(opcional · mejora el análisis)</span></div></div>
      <div class="card-body">
        <div class="g2" style="gap:10px;margin-bottom:10px">
          <div><label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">Valoración TasaIA (€)</label><input id="ctr-val" class="form-input" type="number" placeholder="1193000"></div>
          <div><label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">Precio objetivo (€)</label><input id="ctr-target" class="form-input" type="number" placeholder="1200000"></div>
          <div><label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">Oferta previa rechazada (€)</label><input id="ctr-prior" class="form-input" type="number" placeholder="1040000"></div>
          <div><label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">Fecha oferta previa</label><input id="ctr-prior-date" class="form-input" type="text" placeholder="ej: marzo 2025"></div>
        </div>
        <div><label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">Contexto adicional (zona, características...)</label><input id="ctr-ctx" class="form-input" type="text" placeholder="ej: Vila Olímpica, terraza excepcional, demanda internacional activa"></div>
      </div>
    </div>
    <button id="ctr-submit-btn" class="btn btn-primary" style="width:100%;padding:14px;font-size:15px;font-weight:700" onclick="submitContratoAnalysis()">⚖️ Analizar contrato y generar propuesta</button>
    <div style="font-size:11px;color:var(--text4);text-align:center;margin-top:8px">El análisis puede tardar 20-30 segundos</div>
    <div id="ctr-historial" style="margin-top:28px"></div>
  </div>`
  loadContratoHistorial()
}

async function loadContratoHistorial() {
  const el = document.getElementById('ctr-historial')
  if (!el) return
  try {
    const data = await fn('analyze-contract?action=list', {method:'GET'})
    if (!data.analyses || !data.analyses.length) return
    el.innerHTML = `
    <div style="font-size:13px;font-weight:600;color:var(--text2);margin-bottom:12px">📁 Análisis anteriores</div>
    ${data.analyses.map(a => `
    <div class="card" style="margin-bottom:8px;cursor:pointer" onclick="loadContratoResult('${a.id}')">
      <div class="card-body" style="padding:12px 16px">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div style="flex:1;min-width:0">
            <div style="font-size:13px;color:var(--cream);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${a.doc_title||a.agency_name||'Contrato'}</div>
            <div style="font-size:11px;color:var(--text3);margin-top:2px">${a.property_address||''} · ${new Date(a.created_at).toLocaleDateString('es-ES')}</div>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-shrink:0;margin-left:12px">
            <span style="font-size:18px">${a.traffic_light==='green'?'🟢':a.traffic_light==='red'?'🔴':'🟡'}</span>
          </div>
        </div>
        ${a.summary?`<div style="font-size:11.5px;color:var(--text3);margin-top:5px;line-height:1.5">${a.summary}</div>`:''}
      </div>
    </div>`).join('')}`
  } catch(e) { console.error('historial:', e) }
}

async function submitContratoAnalysis() {
  const text = (document.getElementById('ctr-text').value || '').trim()
  if (text.length < 30 && !_ctrPdfBase64) {
    notify('Sube un PDF o pega el texto del contrato')
    return
  }
  const btn = document.getElementById('ctr-submit-btn')
  btn.disabled = true; btn.textContent = '⏳ Analizando...'
  const ctx = {}
  const val = document.getElementById('ctr-val').value
  const target = document.getElementById('ctr-target').value
  const prior = document.getElementById('ctr-prior').value
  const priorDate = document.getElementById('ctr-prior-date').value
  const extra = document.getElementById('ctr-ctx').value
  const type = document.getElementById('ctr-type').value
  if (val) { ctx.tasaia_valuation = Number(val); ctx.valuation_range_min = Math.round(Number(val)*0.92); ctx.valuation_range_max = Math.round(Number(val)*1.08) }
  if (target) ctx.contract_price_target = Number(target)
  if (prior) { ctx.prior_offer = Number(prior); ctx.prior_offer_adjusted = Math.round(Number(prior)*1.153) }
  if (priorDate) ctx.prior_offer_date = priorDate
  if (extra) ctx.market_context = extra
  try {
    const payload = { contract_text: text || '(ver PDF adjunto)', contract_type: type, context: ctx }
    if (_ctrPdfBase64) payload.pdf_base64 = _ctrPdfBase64
    const data = await fn('analyze-contract', { method:'POST', body: JSON.stringify(payload) })
    if (!data || !data.analysis) throw new Error(data.error || 'Sin resultado')
    window._ctrAnalysisId = data.analysis.id
    navigate('contrato-resultado')
    // Open Mr. House with contract context after a short delay
    setTimeout(() => openAlexWithContractContext(data.analysis), 600)
  } catch(e) {
    notify('Error: ' + e.message)
    btn.disabled = false; btn.textContent = '⚖️ Analizar contrato y generar propuesta'
  }
}

async function loadContratoResult(id) {
  try {
    window._ctrAnalysisId = id
    navigate('contrato-resultado')
  } catch(e) { notify('Error: ' + e.message) }
}

// ─── Result view ─────────────────────────────────────────────────────────────
function renderContratoResultado() {
  const id = window._ctrAnalysisId
  if (!id) { navigate('contrato'); return }
  const el = document.getElementById('main-content')
  el.innerHTML = '<div style="padding:60px;text-align:center"><div style="font-size:32px;margin-bottom:12px">⏳</div><div style="color:var(--text2)">Cargando análisis...</div></div>'
  // Load contract + latest valuation in parallel
  fn('analyze-contract?action=get&id=' + id).then(async data => {
    if (!data || !data.analysis) { notify('No encontrado'); navigate('contrato'); return }
    const analysis = data.analysis
    _ctrState.analysis = analysis
    // Store full context for Mr. House (including analysis id)
    window._contractAnalysisCtx = {
      agency_name: analysis.agency_name,
      property_address: analysis.property_address,
      contract_price: analysis.contract_price,
      traffic_light: analysis.traffic_light,
      commission_problem: analysis.commission_problem,
      summary: analysis.summary,
    }
    // Try to get latest valuation range from DB
    analysis._vMin = window._lastValuationMin || null
    analysis._vMax = window._lastValuationMax || null
    try {
      const sb = window._sb || null
      if (!sb && BASE && TOKEN) {
        const vResp = await fetch(BASE + '/rest/v1/valuations?select=final_min,final_max,final_mid,created_at&order=created_at.desc&limit=1', {
          headers: { 'Authorization': 'Bearer ' + TOKEN, 'apikey': ANON, 'Content-Type': 'application/json' }
        })
        if (vResp.ok) {
          const vData = await vResp.json()
          if (vData && vData[0] && vData[0].final_min) {
            analysis._vMin = vData[0].final_min
            analysis._vMax = vData[0].final_max
            analysis._vMid = vData[0].final_mid
          }
        }
      }
    } catch(e2) { /* silent - valuation range optional */ }
    _renderContratoResultadoHTML(analysis)
  }).catch(e => { notify('Error: ' + e.message); navigate('contrato') })
}


// ─── TABLA DE NETOS POR TRAMOS (Valoración TasaIA + Fees encargo) ────────────
function _buildValuationRangeTable(analysis, vMin, vMax) {
  if (!vMin || !vMax || vMin <= 0 || vMax <= 0) return ''
  const commission = Array.isArray(analysis.commission_structure) ? analysis.commission_structure : []
  const proposed   = Array.isArray(analysis.proposed_structure)   ? analysis.proposed_structure   : []
  if (!commission.length && !proposed.length) return ''

  var fmt = function(n) { return n ? new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n) : '-' }

  var round5k = function(n) { return Math.round(n / 5000) * 5000 }
  var roundedMin = round5k(vMin)
  var roundedMax = round5k(vMax)
  var range = roundedMax - roundedMin
  var step = range <= 150000 ? 5000 : range <= 300000 ? 10000 : 25000

  function calcFee(price, tiers) {
    if (!tiers || !tiers.length) return null
    var total = 0, hasComplex = false
    for (var i = 0; i < tiers.length; i++) {
      var t = tiers[i]
      var pct = Number(t.pct) / 100
      if (!pct) continue
      var desde = Number(t.tramo_desde) || 0
      var hasta = t.tramo_hasta ? Number(t.tramo_hasta) : Infinity
      if (desde > 0 && hasta < Infinity) {
        hasComplex = true
        total += Math.max(0, Math.min(price, hasta) - desde) * pct
      } else if (desde > 0) {
        hasComplex = true
        total += Math.max(0, price - desde) * pct
      } else if (hasta < Infinity) {
        total += Math.min(price, hasta) * pct
      } else {
        total += price * pct
      }
    }
    if (total === 0 && tiers.length) total = price * (Number(tiers[0].pct) / 100)
    return Math.round(total)
  }

  var rows = []
  for (var p = roundedMin; p <= roundedMax; p += step) {
    var fC = calcFee(p, commission)
    var fP = calcFee(p, proposed)
    rows.push({ price: p, feeCurrent: fC, feeProposed: fP,
      netCurrent:  fC !== null ? p - fC : null,
      netProposed: fP !== null ? p - fP : null,
      saving: (fC !== null && fP !== null) ? fC - fP : null })
  }

  var mid = analysis._vMid || Math.round((vMin + vMax) / 2)
  var midRow = round5k(mid)
  var hasProposed = proposed.length > 0 && rows.some(function(r) { return r.feeProposed !== null && r.feeProposed !== r.feeCurrent })
  var stepLabel = step >= 25000 ? '25.000' : step >= 10000 ? '10.000' : '5.000'

  var headerExtra = hasProposed
    ? '<th style="text-align:right;padding:10px 8px;color:var(--sage)">Fee propuesta</th>' +
      '<th style="text-align:right;padding:10px 8px;color:var(--sage)">Neto propuesto</th>' +
      '<th style="text-align:right;padding:10px 8px;color:var(--gold)">Ahorro</th>'
    : ''

  var rowsHtml = rows.map(function(r) {
    var isMid = r.price === midRow
    var bg = isMid ? 'background:rgba(200,146,58,.1);border-left:3px solid var(--gold)' : ''
    var priceCell = '<td style="padding:9px 12px;' + (isMid ? 'color:var(--gold);font-weight:700' : 'color:var(--cream)') + '">' +
      fmt(r.price) + (isMid ? '<span style="font-size:10px;color:var(--gold);margin-left:6px">★ TasaIA</span>' : '') + '</td>'
    var extraCells = hasProposed
      ? '<td style="padding:9px 8px;text-align:right;color:var(--sage)">' + (r.feeProposed !== null ? fmt(r.feeProposed) : '-') + '</td>' +
        '<td style="padding:9px 8px;text-align:right;color:var(--sage);font-weight:' + (isMid?700:400) + '">' + (r.netProposed !== null ? fmt(r.netProposed) : '-') + '</td>' +
        '<td style="padding:9px 8px;text-align:right;color:var(--gold);font-weight:600">' + (r.saving && r.saving > 0 ? '+' + fmt(r.saving) : '-') + '</td>'
      : ''
    return '<tr style="border-bottom:1px solid rgba(255,255,255,.04);' + bg + '">' +
      priceCell +
      '<td style="padding:9px 8px;text-align:right;color:var(--coral)">' + (r.feeCurrent !== null ? fmt(r.feeCurrent) : '-') + '</td>' +
      '<td style="padding:9px 8px;text-align:right;' + (isMid ? 'color:var(--gold);font-weight:700' : 'color:var(--text)') + '">' + (r.netCurrent !== null ? fmt(r.netCurrent) : '-') + '</td>' +
      extraCells + '</tr>'
  }).join('')

  return '<div class="card" style="margin-bottom:20px;border-color:var(--gold)">' +
    '<div class="card-header" style="display:flex;justify-content:space-between;align-items:center">' +
    '<div class="card-title">📊 Tu neto real · escenarios de venta</div>' +
    '<div style="font-size:11px;color:var(--text4)">Rango valoración TasaIA: ' + fmt(vMin) + ' — ' + fmt(vMax) + '</div></div>' +
    '<div class="card-body" style="padding:0;overflow-x:auto">' +
    '<table style="width:100%;border-collapse:collapse;font-size:12.5px">' +
    '<thead><tr style="background:rgba(255,255,255,.04);border-bottom:1px solid rgba(255,255,255,.1)">' +
    '<th style="text-align:left;padding:10px 12px;color:var(--text4);font-weight:600">Precio venta</th>' +
    '<th style="text-align:right;padding:10px 8px;color:var(--coral)">Fee actual</th>' +
    '<th style="text-align:right;padding:10px 8px;color:var(--text4)">Tu neto</th>' +
    headerExtra +
    '</tr></thead><tbody>' + rowsHtml + '</tbody></table>' +
    '<div style="padding:10px 12px 14px;font-size:11px;color:var(--text4);line-height:1.5">' +
    '★ Precio central valoración TasaIA · Tramos de ' + stepLabel + '€ · Fee calculada sobre precio vivienda · No incluye impuestos ni gastos' +
    '</div></div></div>'
}


function _renderContratoResultadoHTML(analysis) {
  const el = document.getElementById('main-content')
  if (!el) return
  _ctrState.analysis = analysis
  _ctrState.analysisId = analysis.id

  const tl = analysis.traffic_light || 'yellow'
  const tlColor = tl==='green'?'var(--sage)':tl==='red'?'var(--coral)':'var(--amber)'
  const tlIcon = tl==='green'?'🟢':tl==='red'?'🔴':'🟡'
  const tlLabel = tl==='green'?'Contrato favorable':tl==='red'?'Revisar antes de firmar':'Aceptable con negociación'
  const flags = Array.isArray(analysis.risk_flags) ? analysis.risk_flags : []
  const favs = Array.isArray(analysis.favorable_clauses) ? analysis.favorable_clauses : []
  const proposed = Array.isArray(analysis.proposed_structure) ? analysis.proposed_structure : []
  const sim = Array.isArray(analysis.economic_simulation) ? analysis.economic_simulation : []
  const points = Array.isArray(analysis.negotiation_points) ? analysis.negotiation_points : []
  const commission = Array.isArray(analysis.commission_structure) ? analysis.commission_structure : []
  const fmtEur = n => n ? new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n) : '-'

  el.innerHTML = `
  <div style="max-width:760px;margin:0 auto;padding:20px 16px;animation:vFade .3s ease">

    <!-- Header -->
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:24px">
      <button class="btn btn-ghost btn-sm" onclick="navigate('contrato')">← Volver</button>
      <div style="flex:1">
        <div style="font-family:Cormorant Garamond,serif;font-size:22px;color:var(--cream)">Análisis de Encargo</div>
        <div style="font-size:12px;color:var(--text3)">${analysis.agency_name||''} ${analysis.property_address?'· '+analysis.property_address:''}</div>
        ${analysis.mr_house_updated_at ? `<div style="font-size:11px;color:var(--sage);margin-top:2px">✏️ Actualizado por Mr. House · v${analysis.doc_version||1}</div>` : ''}
      </div>
      <button class="btn btn-primary btn-sm" onclick="downloadContratoDoc('${analysis.id}')">📄 Descargar PDF</button>
    </div>

    <!-- Veredicto -->
    <div class="card" style="margin-bottom:20px;border-left:4px solid ${tlColor}">
      <div class="card-body" style="display:flex;gap:16px;align-items:center;padding:20px">
        <div style="font-size:42px">${tlIcon}</div>
        <div style="flex:1">
          <div style="font-size:17px;font-weight:700;color:${tlColor};margin-bottom:4px">${tlLabel}</div>
          <div style="font-size:13px;color:var(--text2);line-height:1.6">${analysis.summary||''}</div>
        </div>
      </div>
    </div>

    <!-- Datos clave -->
    <div class="card" style="margin-bottom:20px">
      <div class="card-header"><div class="card-title">📋 Datos del contrato</div></div>
      <div class="card-body">
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px">
          ${analysis.agency_name?`<div style="background:rgba(255,255,255,.04);border-radius:8px;padding:12px"><div style="font-size:10px;color:var(--text4);margin-bottom:4px">AGENCIA</div><div style="font-size:13px;color:var(--cream);font-weight:600">${analysis.agency_name}</div></div>`:''}
          ${analysis.agent_name?`<div style="background:rgba(255,255,255,.04);border-radius:8px;padding:12px"><div style="font-size:10px;color:var(--text4);margin-bottom:4px">AGENTE</div><div style="font-size:13px;color:var(--cream);font-weight:600">${analysis.agent_name}</div></div>`:''}
          ${analysis.aicat_number?`<div style="background:rgba(255,255,255,.04);border-radius:8px;padding:12px"><div style="font-size:10px;color:var(--text4);margin-bottom:4px">AICAT</div><div style="font-size:13px;color:var(--sage);font-weight:600">${analysis.aicat_number} ✓</div></div>`:''}
          ${analysis.contract_price?`<div style="background:rgba(255,255,255,.04);border-radius:8px;padding:12px"><div style="font-size:10px;color:var(--text4);margin-bottom:4px">PRECIO OBJETIVO</div><div style="font-size:13px;color:var(--gold);font-weight:600">${fmtEur(analysis.contract_price)}</div></div>`:''}
          ${analysis.exclusivity_days?`<div style="background:rgba(255,255,255,.04);border-radius:8px;padding:12px"><div style="font-size:10px;color:var(--text4);margin-bottom:4px">EXCLUSIVA</div><div style="font-size:13px;color:var(--cream);font-weight:600">${analysis.exclusivity_days} días${analysis.auto_renewal?' + prórroga auto':''}</div></div>`:''}
          ${analysis.penalty_pct?`<div style="background:rgba(255,255,255,.04);border-radius:8px;padding:12px"><div style="font-size:10px;color:var(--text4);margin-bottom:4px">PENALIZACIÓN</div><div style="font-size:13px;color:var(--coral);font-weight:600">${analysis.penalty_pct}% venta directa</div></div>`:''}
        </div>
      </div>
    </div>

    <!-- Comisión actual -->
    ${commission.length ? `
    <div class="card" style="margin-bottom:20px">
      <div class="card-header"><div class="card-title">💰 Comisión actual</div></div>
      <div class="card-body">
        ${commission.map(c=>`<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.06)"><span style="font-size:13px;color:var(--text2)">${c.label||''}</span><span style="font-size:15px;font-weight:700;color:var(--amber)">${c.pct}%</span></div>`).join('')}
        ${analysis.commission_problem?`<div style="margin-top:12px;padding:12px;background:rgba(231,76,60,.1);border-radius:8px;border-left:3px solid var(--coral)"><div style="font-size:11px;color:var(--coral);font-weight:600;margin-bottom:4px">⚠️ PROBLEMA ESTRUCTURAL</div><div style="font-size:12.5px;color:var(--text2);line-height:1.5">${analysis.commission_problem}</div></div>`:''}
      </div>
    </div>` : ''}

    <!-- Riesgos -->
    ${flags.length ? `
    <div class="card" style="margin-bottom:20px">
      <div class="card-header"><div class="card-title">⚠️ Cláusulas a negociar</div></div>
      <div class="card-body">
        ${flags.map(f=>`
        <div style="padding:12px;margin-bottom:8px;background:rgba(231,76,60,.08);border-radius:8px;border-left:3px solid ${f.severity==='alta'?'var(--coral)':f.severity==='media'?'var(--amber)':'var(--text3)'}">
          <div style="font-size:12px;font-weight:700;color:${f.severity==='alta'?'var(--coral)':f.severity==='media'?'var(--amber)':'var(--text3)'};margin-bottom:4px">${f.severity?.toUpperCase()||'MEDIA'} · ${f.type?.replace(/_/g,' ').toUpperCase()||''}</div>
          <div style="font-size:13px;color:var(--text2);line-height:1.5">${f.description||''}</div>
        </div>`).join('')}
      </div>
    </div>` : ''}

    <!-- Puntos de negociación -->
    ${points.length ? `
    <div class="card" style="margin-bottom:20px">
      <div class="card-header"><div class="card-title">🎯 Plan de negociación</div></div>
      <div class="card-body">
        ${points.map((p,i)=>`
        <div style="padding:14px;margin-bottom:10px;background:rgba(255,255,255,.03);border-radius:10px;border:1px solid rgba(255,255,255,.07)">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px">
            <div style="font-size:14px;font-weight:700;color:var(--cream)">${i+1}. ${p.point||''}</div>
            <span style="font-size:10px;padding:2px 8px;border-radius:10px;background:${p.priority==='alta'?'rgba(231,76,60,.2)':'rgba(200,146,58,.2)'};color:${p.priority==='alta'?'var(--coral)':'var(--amber)'}">${p.priority?.toUpperCase()||''}</span>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">
            <div style="font-size:12px;padding:8px;background:rgba(231,76,60,.08);border-radius:6px"><span style="color:var(--coral);font-weight:600">Actual: </span><span style="color:var(--text2)">${p.current||''}</span></div>
            <div style="font-size:12px;padding:8px;background:rgba(107,198,165,.08);border-radius:6px"><span style="color:var(--sage);font-weight:600">Propuesta: </span><span style="color:var(--text2)">${p.proposed||''}</span></div>
          </div>
          <div style="font-size:12px;color:var(--text3);line-height:1.5;font-style:italic">💡 ${p.argument||''}</div>
        </div>`).join('')}
      </div>
    </div>` : ''}

    <!-- Propuesta de comisión -->
    ${proposed.length ? `
    <div class="card" style="margin-bottom:20px">
      <div class="card-header"><div class="card-title">📊 Estructura propuesta</div></div>
      <div class="card-body">
        ${analysis.doc_proposal?`<div style="font-size:13.5px;color:var(--text2);line-height:1.7;margin-bottom:16px">${analysis.doc_proposal}</div>`:''}
        <div style="display:grid;gap:8px">
          ${proposed.map(p=>`
          <div style="display:flex;justify-content:space-between;align-items:center;padding:12px;background:rgba(107,198,165,.07);border-radius:8px;border-left:3px solid var(--sage)">
            <span style="font-size:13px;color:var(--text2)">${p.label||''}</span>
            <div style="text-align:right">
              <span style="font-size:16px;font-weight:700;color:var(--sage)">${p.pct}%</span>
              ${p.eur_example?`<div style="font-size:11px;color:var(--text4)">ej: ${fmtEur(p.eur_example)}</div>`:''}
            </div>
          </div>`).join('')}
        </div>
      </div>
    </div>` : ''}

    <!-- Simulación económica -->
    ${sim.length ? `
    <div class="card" style="margin-bottom:20px">
      <div class="card-header"><div class="card-title">🧮 Simulación económica</div></div>
      <div class="card-body" style="overflow-x:auto">
        <table style="width:100%;border-collapse:collapse;font-size:12.5px">
          <thead>
            <tr style="border-bottom:1px solid rgba(255,255,255,.1)">
              <th style="text-align:left;padding:8px 6px;color:var(--text4)">Escenario</th>
              <th style="text-align:right;padding:8px 6px;color:var(--text4)">Precio</th>
              <th style="text-align:right;padding:8px 6px;color:var(--text4)">Comisión actual</th>
              <th style="text-align:right;padding:8px 6px;color:var(--text4)">Propuesta</th>
              <th style="text-align:right;padding:8px 6px;color:var(--sage)">Ahorro</th>
            </tr>
          </thead>
          <tbody>
            ${sim.map(s=>`
            <tr style="border-bottom:1px solid rgba(255,255,255,.05)">
              <td style="padding:10px 6px;color:var(--text2)">${s.scenario||''}</td>
              <td style="padding:10px 6px;text-align:right;color:var(--cream);font-weight:600">${fmtEur(s.price)}</td>
              <td style="padding:10px 6px;text-align:right;color:var(--coral)">${fmtEur(s.current_commission_eur)}</td>
              <td style="padding:10px 6px;text-align:right;color:var(--sage)">${fmtEur(s.proposed_commission_eur)}</td>
              <td style="padding:10px 6px;text-align:right;color:var(--sage);font-weight:700">+${fmtEur(s.saving_eur)}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>` : ''}

    <!-- Tabla netos por tramo (Valoración TasaIA) -->
    ${_buildValuationRangeTable(analysis, analysis._vMin, analysis._vMax)}

    <!-- Precio mínimo -->
    ${analysis.min_price_policy ? `
    <div class="card" style="margin-bottom:20px;border-color:var(--amber)">
      <div class="card-body" style="padding:16px">
        <div style="font-size:13px;font-weight:700;color:var(--amber);margin-bottom:6px">🛡️ Política de precio mínimo recomendada</div>
        <div style="font-size:13px;color:var(--text2)">Durante los primeros <strong>${analysis.min_price_months||2} meses</strong>, no aceptar ofertas inferiores a <strong style="color:var(--gold)">${fmtEur(analysis.min_price_policy)}</strong>.</div>
        ${analysis.min_price_justification?`<div style="font-size:12px;color:var(--text3);margin-top:6px">${analysis.min_price_justification}</div>`:''}
      </div>
    </div>` : ''}

    <!-- Favorables -->
    ${favs.length ? `
    <div class="card" style="margin-bottom:20px">
      <div class="card-header"><div class="card-title">✅ Aspectos favorables</div></div>
      <div class="card-body">
        ${favs.map(f=>`<div style="display:flex;gap:8px;align-items:flex-start;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.05)"><span style="color:var(--sage);flex-shrink:0">✓</span><span style="font-size:13px;color:var(--text2);line-height:1.5">${f}</span></div>`).join('')}
      </div>
    </div>` : ''}

    <!-- Responder al agente -->
    <div class="card" style="margin-bottom:20px;border-color:var(--gold)">
      <div class="card-header"><div class="card-title">💬 Negociación con el agente</div></div>
      <div class="card-body">
        <div style="font-size:13px;color:var(--text3);margin-bottom:12px">¿El agente ya ha respondido a tu propuesta? Pega su respuesta aquí y te generaremos la contestación óptima.</div>
        <textarea id="agent-reply-text" class="form-input" rows="4" placeholder="Pega aquí la respuesta del agente (email, WhatsApp, etc.)..." style="resize:vertical;font-size:13px;margin-bottom:10px"></textarea>
        <button class="btn btn-primary" style="width:100%" onclick="analyzeAgentReply('${analysis.id}')">🧠 Analizar respuesta y generar contestación</button>
        <div id="agent-reply-result" style="margin-top:16px"></div>
        <div id="negotiation-rounds" style="margin-top:16px"></div>
      </div>
    </div>

    <!-- Doc intro/analysis/conclusion -->
    ${analysis.doc_intro||analysis.doc_analysis||analysis.doc_conclusion ? `
    <div class="card" style="margin-bottom:20px">
      <div class="card-header"><div class="card-title">📝 Informe completo</div></div>
      <div class="card-body" style="font-size:13.5px;color:var(--text2);line-height:1.8">
        ${analysis.doc_intro?`<p style="margin-bottom:14px">${analysis.doc_intro}</p>`:''}
        ${analysis.doc_analysis?`<p style="margin-bottom:14px">${analysis.doc_analysis}</p>`:''}
        ${analysis.doc_conclusion?`<p style="margin-bottom:0">${analysis.doc_conclusion}</p>`:''}
      </div>
    </div>` : ''}

    <!-- Descargar -->
    <div style="text-align:center;padding:20px 0 40px">
      <button class="btn btn-primary" style="padding:14px 32px;font-size:15px" onclick="downloadContratoDoc('${analysis.id}')">
        📄 Descargar propuesta completa en PDF
      </button>
      <div style="font-size:11px;color:var(--text4);margin-top:8px">Documento listo para enviar a la agencia</div>
    </div>
  </div>`

  loadNegotiationRounds(analysis.id)
}

function renderAgentReplyResult(round, analysisId) {
  const el = document.getElementById('ctr-rounds-' + analysisId)
  if (!el) return
  const eval_color = round.evaluation==='favorable'?'var(--sage)':round.evaluation==='desfavorable'?'var(--coral)':'var(--amber)'
  const eval_label = round.evaluation==='favorable'?'✅ Favorable':round.evaluation==='desfavorable'?'⚠️ Desfavorable':'🔵 Neutro'
  const div = document.createElement('div')
  div.innerHTML = `
  <div class="card" style="margin-bottom:14px;border-color:${eval_color};animation:vFade .3s ease">
    <div class="card-header">
      <div class="card-title">🔄 Ronda ${round.round_number||1} de negociación</div>
      <span style="font-size:12px;font-weight:600;color:${eval_color}">${eval_label}</span>
    </div>
    <div class="card-body">
      <div style="margin-bottom:14px">
        <div style="font-size:11px;color:var(--text3);font-weight:600;margin-bottom:6px">ANÁLISIS DE LA RESPUESTA DEL AGENTE</div>
        <div style="font-size:12.5px;color:var(--text2);line-height:1.6;padding:10px;background:var(--raised);border-radius:7px">${round.agent_analysis||''}</div>
      </div>
      ${round.concessions_real&&round.concessions_real.length?`
      <div style="margin-bottom:10px">
        <div style="font-size:11px;color:var(--sage);font-weight:600;margin-bottom:5px">✅ CONCESIONES REALES</div>
        ${round.concessions_real.map(c=>`<div style="font-size:12px;color:var(--sage);padding:2px 0">• ${c}</div>`).join('')}
      </div>`:''}
      ${round.concessions_cosmetic&&round.concessions_cosmetic.length?`
      <div style="margin-bottom:10px">
        <div style="font-size:11px;color:var(--amber);font-weight:600;margin-bottom:5px">⚠️ CONCESIONES APARENTES (sin impacto real)</div>
        ${round.concessions_cosmetic.map(c=>`<div style="font-size:12px;color:var(--amber);padding:2px 0">• ${c}</div>`).join('')}
      </div>`:''}
      ${round.agent_tactics&&round.agent_tactics.length?`
      <div style="margin-bottom:14px">
        <div style="font-size:11px;color:var(--coral);font-weight:600;margin-bottom:5px">🎯 TÁCTICAS DETECTADAS</div>
        ${round.agent_tactics.map(t=>`<div style="font-size:12px;color:var(--text2);padding:2px 0">• ${t}</div>`).join('')}
      </div>`:''}
      <div style="background:linear-gradient(135deg,rgba(200,146,58,.1),rgba(200,146,58,.04));border:1.5px solid rgba(200,146,58,.3);border-radius:10px;padding:14px">
        <div style="font-size:11px;color:var(--gold);font-weight:700;margin-bottom:8px;text-transform:uppercase;letter-spacing:.5px">✉️ RESPUESTA RECOMENDADA</div>
        <div style="font-size:13px;color:var(--cream);line-height:1.75;white-space:pre-wrap">${round.recommended_response||''}</div>
        <button class="btn btn-ghost btn-sm" style="margin-top:10px" onclick="copyToClipboard(this.previousElementSibling.textContent)">📋 Copiar respuesta</button>
      </div>
    </div>
  </div>`
  el.insertBefore(div, el.firstChild)
}

async function loadNegotiationRounds(analysisId) {
  const el = document.getElementById('ctr-rounds-' + analysisId)
  if (!el) return
  try {
    const data = await fn('analyze-contract?action=rounds&analysis_id=' + analysisId)
    if (!data || !data.rounds || !data.rounds.length) return
    data.rounds.forEach(r => renderAgentReplyResult(r, analysisId))
  } catch(e) { console.error('rounds:', e) }
}

// ─── PDF / Preview ────────────────────────────────────────────────────────────
async function previewContratoDoc(id) {
  try {
    const data = await fn('analyze-contract?action=get&id=' + id)
    if (!data || !data.analysis || !data.analysis.doc_content) { notify('Documento no disponible'); return }
    const w = window.open('', '_blank', 'width=820,height=920')
    w.document.write('<!DOCTYPE html><html><head><meta charset="UTF-8"><title>TasaIA · Negociación</title>' +
      '<style>body{font-family:Georgia,serif;max-width:740px;margin:40px auto;padding:24px;color:#1a1a1a;line-height:1.75}' +
      'h1{font-size:22px;border-bottom:2px solid #c8923a;padding-bottom:10px}h2{font-size:16px;margin-top:28px;border-left:3px solid #c8923a;padding-left:10px}' +
      'table{width:100%;border-collapse:collapse;margin:16px 0}td,th{padding:8px;border:1px solid #ddd;font-size:12px}th{background:#f8f5f0}' +
      'blockquote{border-left:4px solid #c8923a;margin:16px 0;padding:10px 16px;background:#fdf8f0;font-style:italic}' +
      '.footer{margin-top:40px;padding-top:16px;border-top:1px solid #ddd;color:#888;font-size:11px;text-align:center}</style></head>' +
      '<body>' + ctrMarkdownToHtml(data.analysis.doc_content) +
      '<div class="footer">Generado por TasaIA · tasaia.com</div></body></html>')
    w.document.close()
  } catch(e) { notify('Error: ' + e.message) }
}

async function downloadContratoDoc(id) {
  try {
    const data = await fn('analyze-contract?action=get&id=' + id)
    if (!data || !data.analysis || !data.analysis.doc_content) { notify('Documento no disponible'); return }
    const title = data.analysis.doc_title || 'Analisis-Contrato-TasaIA'
    const w = window.open('', '_blank', 'width=820,height=920')
    w.document.write('<!DOCTYPE html><html><head><meta charset="UTF-8"><title>' + title + '</title>' +
      '<style>@page{margin:2cm}body{font-family:Georgia,serif;max-width:740px;margin:40px auto;padding:24px;color:#1a1a1a;line-height:1.75;font-size:13px}' +
      'h1{font-size:22px;border-bottom:2px solid #c8923a;padding-bottom:10px}h2{font-size:16px;margin-top:28px;border-left:3px solid #c8923a;padding-left:10px}' +
      'table{width:100%;border-collapse:collapse;margin:16px 0}td,th{padding:8px;border:1px solid #ddd;font-size:12px;text-align:left}th{background:#f8f5f0;font-weight:600}' +
      'blockquote{border-left:4px solid #c8923a;margin:16px 0;padding:10px 16px;background:#fdf8f0;font-style:italic}' +
      '.header{display:flex;justify-content:space-between;margin-bottom:30px;padding-bottom:16px;border-bottom:1px solid #ddd}' +
      '.logo{font-size:18px;font-weight:700;color:#c8923a;letter-spacing:1px}' +
      '.footer{margin-top:40px;padding-top:16px;border-top:1px solid #ddd;color:#888;font-size:11px;text-align:center}' +
      '@media print{button{display:none}}</style></head>' +
      '<body><div class="header"><div class="logo">TASAIA</div><div style="font-size:12px;color:#666">tasaia.com</div></div>' +
      ctrMarkdownToHtml(data.analysis.doc_content) +
      '<div class="footer">Este documento ha sido generado automáticamente por TasaIA como herramienta de apoyo al propietario. No constituye asesoramiento legal.</div>' +
      '<script>setTimeout(function(){window.print()},500)</script></body></html>')
    w.document.close()
  } catch(e) { notify('Error: ' + e.message) }
}

function ctrMarkdownToHtml(md) {
  if (!md) return ''
  return md
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/^> (.+)$/gm, '<blockquote>$1</blockquote>')
    .replace(/^---$/gm, '<hr>')
    .replace(/^\| .+ \|$/gm, function(line) {
      if (line.match(/^\|[-| ]+\|$/)) return ''
      var cells = line.split('|').slice(1,-1)
      return '<tr>' + cells.map(function(c){return '<td>'+c.trim()+'</td>'}).join('') + '</tr>'
    })
    .replace(/(<tr>[\s\S]+?<\/tr>)/g, '<table>$1</table>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>[\s\S]+?<\/li>)/g, '<ul>$1</ul>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/^(?!<)/gm, '<p>')
    .replace(/<p><\/p>/g, '')
    .replace(/<p>(<h|<ul|<table|<hr|<blockquote)/g, '$1')
}

function copyToClipboard(text) {
  navigator.clipboard.writeText(text).then(() => notify('✅ Copiado al portapapeles')).catch(() => notify('Error al copiar'))
}

