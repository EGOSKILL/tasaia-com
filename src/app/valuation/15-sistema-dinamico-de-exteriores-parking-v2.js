// ══════════════════════════════════════════════════════════════════════
//  SISTEMA DINÁMICO DE EXTERIORES + PARKING — v2
//  - Un único punto de entrada (Paso 3 — Módulos)
//  - Múltiples elementos con tipo, m², orientación, forma, cantidad
//  - Lógica inteligente: norte no penaliza si hay sur ≥ norte
//  - Bonus lujo: 2+ terrazas
//  - Parking valorado individualmente
// ══════════════════════════════════════════════════════════════════════

// ── Coeficientes base por tipo y orientación ──────────────────────────
const EXT_BASE = {
  terraza: { sur:55, suroeste:50, sureste:48, este:38, oeste:35, norte:22, '':42 },
  balcon:  { sur:40, suroeste:35, sureste:33, este:28, oeste:25, norte:18, '':28 },
  patio:   { sur:32, suroeste:28, sureste:26, este:22, oeste:20, norte:14, '':22 },
  jardin:  { sur:25, suroeste:22, sureste:22, este:20, oeste:18, norte:15, '':20 },
  trastero:{ '':50 }, // Trastero no depende de orientación
}

// Bonus por forma (irregular o en L valen menos porque parte no es usable)
const EXT_SHAPE_BONUS = { rectangular:0, cuadrada:2, 'l':-5, irregular:-8, redonda:-3 }

// Valores de referencia parking por tipología (en Barcelona/Madrid/Valencia)
const PARKING_VALUES = {
  moto:       { label:'Moto',              min:5000,   max:12000,  ref:8000  },
  simple:     { label:'Plaza simple',      min:15000,  max:35000,  ref:22000 },
  grande:     { label:'Plaza grande',      min:22000,  max:50000,  ref:32000 },
  doble:      { label:'Plaza doble',       min:25000,  max:55000,  ref:35000 },
  box:        { label:'Box/Garaje cerrado',min:30000,  max:70000,  ref:45000 },
  exterior:   { label:'Plaza exterior',    min:8000,   max:20000,  ref:12000 },
}

// ── Estado global exteriores ──────────────────────────────────────────
window._extElements  = []  // [{id, type, m2, qty, orient, shape, isPrivate}]
window._extParking   = []  // [{id, type, qty, valueEur}]
let _extElemId = 0, _extParkId = 0

// ── Añadir elemento exterior ──────────────────────────────────────────
function addExtElement(type) {
  const id = ++_extElemId
  window._extElements.push({ id, type, m2:'', qty:1, orient: type==='trastero'?'':'' , shape:'rectangular', isPrivate:true })
  renderExtElements()
}

// ── Añadir parking ────────────────────────────────────────────────────
function addParkingElement() {
  const id = ++_extParkId
  window._extParking.push({ id, type:'simple', qty:1, valueEur: PARKING_VALUES.simple.ref })
  renderParkingElements()
}

// ── Render elementos exteriores ───────────────────────────────────────
function renderExtElements() {
  const list = document.getElementById('ext-elements-list')
  const empty = document.getElementById('ext-elements-empty')
  if (!list) return

  if (window._extElements.length === 0) {
    list.innerHTML = ''
    if (empty) empty.style.display = 'block'
    calcSmartExterior()
    return
  }
  if (empty) empty.style.display = 'none'

  const ICONS = { terraza:'🌿', balcon:'🏛️', patio:'🏡', jardin:'🌳', trastero:'📦' }
  const LABELS = { terraza:'Terraza', balcon:'Balcón', patio:'Patio', jardin:'Jardín', trastero:'Trastero' }
  const ORIENTS = ['sur','suroeste','sureste','este','oeste','norte']
  const SHAPES  = ['rectangular','cuadrada','l','irregular','redonda']

  list.innerHTML = window._extElements.map(el => `
  <div style="background:var(--raised);border-radius:10px;padding:12px 14px;border:1px solid rgba(46,184,122,.15);position:relative">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
      <div style="font-size:13px;font-weight:700;color:var(--sage)">${ICONS[el.type]||'🌿'} ${LABELS[el.type]||el.type}</div>
      <button onclick="removeExtElement(${el.id})" style="background:none;border:none;color:var(--text3);cursor:pointer;font-size:16px;padding:2px 6px" title="Eliminar">✕</button>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px">
      <div>
        <label style="font-size:10px;color:var(--text3);display:block;margin-bottom:3px">Superficie total (m²)</label>
        <input type="number" min="1" max="500" placeholder="47" value="${el.m2}"
          style="width:100%;padding:7px 10px;border:1px solid var(--line2);border-radius:7px;background:var(--surface);color:var(--text);font-size:13px"
          oninput="updateExtElement(${el.id},'m2',this.value)">
      </div>
      <div>
        <label style="font-size:10px;color:var(--text3);display:block;margin-bottom:3px">Cantidad</label>
        <select style="width:100%;padding:7px 10px;border:1px solid var(--line2);border-radius:7px;background:var(--surface);color:var(--text);font-size:13px"
          onchange="updateExtElement(${el.id},'qty',this.value)">
          ${[1,2,3,4].map(n=>`<option value="${n}" ${el.qty==n?'selected':''}>${n}</option>`).join('')}
        </select>
      </div>
      ${el.type !== 'trastero' ? `
      <div>
        <label style="font-size:10px;color:var(--text3);display:block;margin-bottom:3px">Orientación</label>
        <select style="width:100%;padding:7px 10px;border:1px solid var(--line2);border-radius:7px;background:var(--surface);color:var(--text);font-size:13px"
          onchange="updateExtElement(${el.id},'orient',this.value)">
          <option value="">— Sin datos</option>
          ${ORIENTS.map(o=>`<option value="${o}" ${el.orient===o?'selected':''}>${o.charAt(0).toUpperCase()+o.slice(1)} ${o==='sur'?'☀️':o==='norte'?'🌧️':''}</option>`).join('')}
        </select>
      </div>
      <div>
        <label style="font-size:10px;color:var(--text3);display:block;margin-bottom:3px">Forma</label>
        <select style="width:100%;padding:7px 10px;border:1px solid var(--line2);border-radius:7px;background:var(--surface);color:var(--text);font-size:13px"
          onchange="updateExtElement(${el.id},'shape',this.value)">
          ${SHAPES.map(s=>`<option value="${s}" ${el.shape===s?'selected':''}>${{rectangular:'Rectangular',cuadrada:'Cuadrada',l:'En L',irregular:'Irregular',redonda:'Redonda'}[s]||s}</option>`).join('')}
        </select>
      </div>` : ''}
      <div style="display:flex;align-items:flex-end;padding-bottom:2px">
        <label style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--text2);cursor:pointer">
          <input type="checkbox" ${el.isPrivate?'checked':''} onchange="updateExtElement(${el.id},'isPrivate',this.checked)">
          Privado/exclusivo
        </label>
      </div>
    </div>
    <div id="ext-coeff-${el.id}" style="margin-top:8px;font-size:11px;color:var(--text3)"></div>
  </div>`).join('')

  calcSmartExterior()
}

// ── Render parking ────────────────────────────────────────────────────
function renderParkingElements() {
  const list = document.getElementById('ext-parking-list')
  if (!list) return

  if (window._extParking.length === 0) {
    list.innerHTML = ''
    document.getElementById('ext-parking-summary').style.display = 'none'
    return
  }

  list.innerHTML = window._extParking.map(pk => `
  <div style="display:grid;grid-template-columns:1fr 80px 120px auto;gap:8px;align-items:center;background:rgba(61,142,240,.05);border:1px solid rgba(61,142,240,.15);border-radius:9px;padding:10px 12px">
    <div>
      <select style="width:100%;padding:7px 10px;border:1px solid var(--line2);border-radius:7px;background:var(--surface);color:var(--text);font-size:13px"
        onchange="updateParking(${pk.id},'type',this.value)">
        ${Object.entries(PARKING_VALUES).map(([k,v])=>`
          <option value="${k}" ${pk.type===k?'selected':''}>${v.label}</option>`).join('')}
      </select>
    </div>
    <div>
      <select style="width:100%;padding:7px 10px;border:1px solid var(--line2);border-radius:7px;background:var(--surface);color:var(--text);font-size:13px"
        onchange="updateParking(${pk.id},'qty',this.value)">
        ${[1,2,3].map(n=>`<option value="${n}" ${pk.qty==n?'selected':''}>${n}×</option>`).join('')}
      </select>
    </div>
    <div style="font-size:12px;color:var(--sky);font-weight:600;text-align:center">
      +${fmtEur(pk.valueEur * pk.qty)}
      <div style="font-size:10px;color:var(--text3);font-weight:400">${fmtEur(PARKING_VALUES[pk.type].min)}–${fmtEur(PARKING_VALUES[pk.type].max)}</div>
    </div>
    <button onclick="removeParking(${pk.id})" style="background:none;border:none;color:var(--text3);cursor:pointer;font-size:16px">✕</button>
  </div>`).join('')

  // Summary parking
  const totalPark = window._extParking.reduce((s,p) => s + p.valueEur * p.qty, 0)
  const sumEl = document.getElementById('ext-parking-summary')
  sumEl.style.display = 'block'
  sumEl.innerHTML = `🚗 Parking: <strong>${fmtEur(totalPark)}</strong> de valoración adicional estimada`
}

// ── Actualizar elemento ───────────────────────────────────────────────
function updateExtElement(id, field, value) {
  const el = window._extElements.find(e => e.id === id)
  if (!el) return
  if (field === 'isPrivate') el[field] = value === true || value === 'true'
  else if (field === 'qty') el[field] = parseInt(value) || 1
  else el[field] = value
  calcSmartExterior()
  // Update coefficient display
  const coeffEl = document.getElementById(`ext-coeff-${id}`)
  if (coeffEl && el.type !== 'trastero') {
    const c = getSmartCoeff(el)
    coeffEl.innerHTML = `Coeficiente calculado: <strong style="color:var(--sage)">${c}%</strong> del m² interior`
  }
}

function updateParking(id, field, value) {
  const pk = window._extParking.find(p => p.id === id)
  if (!pk) return
  if (field === 'qty') pk.qty = parseInt(value) || 1
  if (field === 'type') {
    pk.type = value
    pk.valueEur = PARKING_VALUES[value]?.ref || 22000
  }
  renderParkingElements()
}

function removeExtElement(id) {
  window._extElements = window._extElements.filter(e => e.id !== id)
  renderExtElements()
}

function removeParking(id) {
  window._extParking = window._extParking.filter(p => p.id !== id)
  renderParkingElements()
}

// ── Coeficiente INTELIGENTE ───────────────────────────────────────────
function getSmartCoeff(el) {
  const base = EXT_BASE[el.type] || EXT_BASE.terraza
  let coeff = base[el.orient] ?? base[''] ?? 40

  // Bonus forma
  const shapeBonus = EXT_SHAPE_BONUS[el.shape] || 0
  coeff = Math.max(10, coeff + shapeBonus)

  // Penalización privacidad (compartido = −10%)
  if (!el.isPrivate) coeff = Math.round(coeff * 0.75)

  return Math.round(coeff)
}

// ── Cálculo principal INTELIGENTE ─────────────────────────────────────
function calcSmartExterior() {
  const elems = window._extElements
  if (elems.length === 0) {
    const s = document.getElementById('ext-smart-summary')
    if (s) s.style.display = 'none'
    return
  }

  // ── Regla 1: Norte no penaliza si hay sur ≥ norte ────────────────────
  const surM2  = elems.filter(e=>e.orient==='sur'&&e.type!=='trastero').reduce((s,e)=>s+(parseFloat(e.m2)||0)*e.qty,0)
  const norteM2 = elems.filter(e=>e.orient==='norte'&&e.type!=='trastero').reduce((s,e)=>s+(parseFloat(e.m2)||0)*e.qty,0)
  const norteCompensated = surM2 >= norteM2 && norteM2 > 0

  // ── Regla 2: Bonus de lujo por múltiples terrazas ────────────────────
  const numTerrazas = elems.filter(e=>e.type==='terraza').length
  const luxuryBonus  = numTerrazas >= 2  // dos o más terrazas = luxury flag

  let totalRawM2 = 0, totalWeightedM2 = 0
  const details = []

  for (const el of elems) {
    const m2 = parseFloat(el.m2) || 0
    if (m2 === 0) continue
    const qty = el.qty || 1
    const totalM2 = m2 * qty

    let coeff = getSmartCoeff(el)

    // Compensar norte si hay sur equivalente
    if (norteCompensated && el.orient === 'norte' && el.type !== 'trastero') {
      coeff = Math.max(coeff, (EXT_BASE[el.type]?.este || 35)) // al menos como este
    }

    // Bonus lujo: +5% a todas las terrazas si hay 2+
    if (luxuryBonus && el.type === 'terraza') coeff = Math.min(65, coeff + 5)

    const weighted = totalM2 * coeff / 100
    totalRawM2 += totalM2
    totalWeightedM2 += weighted

    details.push({ ...el, totalM2, coeff, weighted })
  }

  // Renderizar resumen
  const summary = document.getElementById('ext-smart-summary')
  if (!summary) return
  summary.style.display = 'block'

  const ppm2 = window._currentPropertyData?.price_per_m2 || 5000
  const impactEur = Math.round(totalWeightedM2 * ppm2)

  document.getElementById('ext-smart-grid').innerHTML = `
    <div style="text-align:center;background:var(--surface);padding:10px;border-radius:8px">
      <div style="font-size:10px;color:var(--text3)">m² exteriores brutos</div>
      <div style="font-size:20px;font-weight:700;color:var(--cream)">${totalRawM2.toFixed(0)}</div>
    </div>
    <div style="text-align:center;background:var(--surface);padding:10px;border-radius:8px">
      <div style="font-size:10px;color:var(--text3)">m² equivalentes pond.</div>
      <div style="font-size:20px;font-weight:700;color:var(--sage)">${totalWeightedM2.toFixed(1)}</div>
    </div>
    <div style="text-align:center;background:var(--surface);padding:10px;border-radius:8px;border:1px solid rgba(46,184,122,.2)">
      <div style="font-size:10px;color:var(--sage)">Impacto estimado</div>
      <div style="font-size:20px;font-weight:700;color:var(--sage)">+${fmtEur(impactEur)}</div>
    </div>`

  // Luxury badge
  const luxBadge = document.getElementById('ext-luxury-badge')
  if (luxuryBonus) {
    luxBadge.style.display = 'block'
    luxBadge.innerHTML = `⭐ <strong>Bonus de Lujo — ${numTerrazas} terrazas</strong> · Dos terrazas son un elemento diferencial que incrementa la valoración. Coeficiente mejorado +5% en todas las terrazas.`
  } else {
    luxBadge.style.display = 'none'
  }

  // Détail por elemento
  const LABELS2 = {terraza:'Terraza',balcon:'Balcón',patio:'Patio',jardin:'Jardín',trastero:'Trastero'}
  let detailHtml = details.map(d => {
    const notes = []
    if (norteCompensated && d.orient === 'norte') notes.push('norte compensado por terraza sur')
    if (luxuryBonus && d.type === 'terraza') notes.push('+5% bonus lujo')
    if (!d.isPrivate) notes.push('−25% por compartido')
    return `${LABELS2[d.type]||d.type} ${d.orient?d.orient+' ':''} ${d.qty>1?d.qty+'×':''} ${d.totalM2}m² → ${d.coeff}% → <strong>${d.weighted.toFixed(1)}m²eq</strong>${notes.length?' <span style="color:var(--gold)">('+notes.join(', ')+')</span>':''}`
  }).join('<br>')

  if (norteCompensated) detailHtml = `<span style="color:var(--gold)">ℹ️ Norte compensado: la terraza sur (${surM2}m²) es ≥ la norte (${norteM2}m²), sin penalización.</span><br>` + detailHtml

  document.getElementById('ext-smart-detail').innerHTML = detailHtml

  // Store for valuation
  window._extCalcResult = { totalRawM2, totalWeightedM2, impactEur, details, luxuryBonus, numTerrazas }
}

// ── Guardar exteriores + parking ──────────────────────────────────────
async function saveExteriorsAndParking() {
  if (!currentPropId) { notify('Guarda primero los datos del inmueble'); return }

  calcSmartExterior()
  const calc = window._extCalcResult || {}
  const elements = window._extElements.filter(e => parseFloat(e.m2) > 0)
  const parking  = window._extParking

  try {
    // Guardar elementos exteriores
    if (elements.length > 0) {
      // Borrar anteriores
      await fetch(`${BASE}/rest/v1/property_exterior_spaces?property_id=eq.${currentPropId}`, {
        method: 'DELETE',
        headers: { apikey: ANON, Authorization: `Bearer ${TOKEN}` }
      })
      // Insertar nuevos
      for (const el of elements) {
        const coeff = getSmartCoeff(el)
        await fetch(`${BASE}/rest/v1/property_exterior_spaces`, {
          method: 'POST',
          headers: { apikey: ANON, Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
          body: JSON.stringify({
            property_id: currentPropId,
            space_type: el.type,
            m2: parseFloat(el.m2),
            quantity: el.qty,
            orientation: el.orient,
            shape: el.shape,
            is_private: el.isPrivate,
            smart_coeff: coeff,
            luxury_flag: !!(window._extCalcResult?.luxuryBonus && el.type === 'terraza'),
            sort_order: window._extElements.indexOf(el),
          })
        })
      }
    }

    // Calcular valor parking
    const parkingTotal = parking.reduce((s,p) => s + (p.valueEur||0) * (p.qty||1), 0)

    // Actualizar properties con resumen
    await fn('property-api?id=' + currentPropId, {
      method: 'PATCH',
      body: JSON.stringify({
        exterior_spaces_count: elements.length,
        exterior_weighted_m2: calc.totalWeightedM2 || 0,
        total_exterior_m2: calc.totalRawM2 || 0,
        exterior_spaces_summary: elements.map(e=>({type:e.type,m2:parseFloat(e.m2),qty:e.qty,orient:e.orient,coeff:getSmartCoeff(e)})),
        terrace_m2: elements.filter(e=>e.type==='terraza').reduce((s,e)=>s+(parseFloat(e.m2)||0)*e.qty,0) || null,
        has_terrace: elements.some(e=>e.type==='terraza'),
        has_parking: parking.length > 0,
        parking_count: parking.reduce((s,p)=>s+p.qty,0),
        parking_value_eur: parkingTotal || null,
        parking_notes: parking.map(p=>`${p.qty}× ${PARKING_VALUES[p.type]?.label||p.type}`).join(', ') || null,
      })
    })

    notify('✅ Exteriores y parking guardados')
    showBubble('step-alex', `Perfecto. He guardado ${elements.length} espacio(s) exterior(es)${parking.length>0?' y '+parking.length+' parking(s)':''}.${calc.luxuryBonus?' ⭐ Bonus de lujo activado por '+calc.numTerrazas+' terrazas.':''}`)
  } catch(e) {
    notify('Error al guardar: ' + e.message)
  }
}

// ── Trigger análisis IA exteriores ────────────────────────────────────
async function triggerExtAIAnalysis() {
  if (!currentPropId) { notify('Guarda primero los datos del inmueble'); return }
  try {
    const imgs = await fn('imgs-v2?property_id=' + currentPropId).catch(()=>({data:[]}))
    const terracePaths = (Array.isArray(imgs?.data) ? imgs.data : [])
      .filter(i => ['terraza','exterior','jardin'].includes(i.room_type))
      .map(i => i.file_url).slice(0, 4)

    if (!terracePaths.length) {
      notify('📷 Sube primero fotos de terraza/jardín (Paso 2)')
      return
    }
    notify(`🤖 Analizando ${terracePaths.length} foto(s) con IA...`)
    await analyzeExteriorPhoto(currentPropId, terracePaths[0], 'terraza')
    notify('✅ Análisis IA completado — ajusta los coeficientes si es necesario')
  } catch(e) {
    notify('Error análisis IA: ' + e.message)
  }
}

// ── Backwards compat — funciones antiguas que pueden llamarse ──────────
function calcExteriorWeighted() { calcSmartExterior() }
function saveExteriorSpaces() { saveExteriorsAndParking() }
function initExteriorRows() {
  window._extElements = []
  window._extParking = []
  _extElemId = 0
  _extParkId = 0
  renderExtElements()
  renderParkingElements()
}


window._extRows = []
let _extRowId = 0

const EXT_COEFF = {
  terraza: { sur: 55, suroeste: 50, sureste: 48, este: 38, oeste: 35, norte: 25, default: 40 },
  balcon:  { sur: 40, suroeste: 35, sureste: 33, este: 28, oeste: 25, norte: 20, default: 28 },
  patio:   { sur: 35, suroeste: 30, sureste: 28, este: 22, oeste: 20, norte: 15, default: 22 },
  jardin:  { default: 20 },
  trastero:{ default: 50 },
}

const EXT_NOTES = {
  terraza: { sur: 'Terraza sur — máxima valoración', norte: 'Terraza norte — menor valoración', default: 'Terraza estándar' },
  balcon:  { default: 'Balcón' },
  patio:   { default: 'Patio' },
}

