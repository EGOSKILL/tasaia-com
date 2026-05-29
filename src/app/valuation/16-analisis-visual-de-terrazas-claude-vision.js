// ══════════════════════════════════════════════════
//  ANÁLISIS VISUAL DE TERRAZAS — Claude Vision
// ══════════════════════════════════════════════════
let _terraceAnalysisResults = {} // { spaceIndex: analysisResult }

async function analyzeExteriorPhoto(propertyId, imagePath, type) {
  try {
    // Find matching space rows
    const rows = window._extRows?.filter(r => r.type === 'terraza' || r.type === 'balcon') || []
    if (!rows.length) return

    // Show analyzing indicator on all terraza rows
    rows.forEach((r, idx) => {
      const el = document.getElementById('ext-m2-' + r.id)?.closest('div[style]')
      if (el) {
        let badge = document.getElementById('ext-ai-badge-' + r.id)
        if (!badge) {
          badge = document.createElement('div')
          badge.id = 'ext-ai-badge-' + r.id
          badge.style.cssText = 'font-size:10px;color:var(--gold);margin-top:4px;display:flex;align-items:center;gap:4px'
          badge.innerHTML = '<div class="spinner" style="width:10px;height:10px;border-width:2px"></div> IA analizando foto...'
          el.appendChild(badge)
        }
      }
    })

    // Call analyze-exterior-v2 with the image
    const result = await fn('analyze-exterior-v2', {
      method: 'POST',
      body: JSON.stringify({
        property_id: propertyId,
        space_id: null,
        image_urls: [imagePath],
        space_type: type
      })
    })

    if (!result?.coeff_recommended) return

    const coeff = result.coeff_recommended
    const analysis = result.analysis

    // Store result
    _terraceAnalysisResults[type] = result

    // Update ALL terraza rows that don't have a photo-based coeff yet
    rows.forEach((r, idx) => {
      // Adjust coeff based on orientation if detected
      let adjustedCoeff = coeff
      if (analysis?.orientation_detected) {
        const orient = analysis.orientation_detected.toLowerCase()
        // If user set orientation and AI detected different, trust user but adjust
        if (r.orient === 'norte' && !orient.includes('norte')) {
          adjustedCoeff = Math.max(coeff - 10, 25)
        } else if (r.orient === 'sur' && orient.includes('norte')) {
          adjustedCoeff = Math.min(coeff + 10, 60)
        }
      }

      // Update row in memory
      r.ai_coeff = adjustedCoeff
      r.ai_analysis = analysis

      // Update UI badge
      const badge = document.getElementById('ext-ai-badge-' + r.id)
      if (badge) {
        const positives = analysis?.positives?.slice(0,3).join(', ') || ''
        const negatives = analysis?.negatives?.slice(0,2).join(', ') || ''
        badge.innerHTML = `
          <div style="width:100%">
            <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px">
              <span style="font-size:16px">🤖</span>
              <span style="color:var(--sage);font-weight:700">IA sugiere ${adjustedCoeff}%</span>
              <button onclick="applyAICoeff(${r.id}, ${adjustedCoeff})" 
                style="padding:2px 8px;border-radius:4px;border:none;background:rgba(46,184,122,.2);color:var(--sage);cursor:pointer;font-size:10px;font-weight:700">
                Aplicar
              </button>
              <button onclick="this.closest('[id^=ext-ai-badge]').style.display='none'"
                style="padding:2px 6px;border-radius:4px;border:none;background:transparent;color:var(--text3);cursor:pointer;font-size:10px">
                ✕
              </button>
            </div>
            ${analysis?.views_quality ? `<div style="font-size:10px;color:var(--text3)">Vistas: ${analysis.views_quality}</div>` : ''}
            ${positives ? `<div style="font-size:10px;color:var(--sage)">✓ ${positives}</div>` : ''}
            ${negatives ? `<div style="font-size:10px;color:var(--coral)">✗ ${negatives}</div>` : ''}
            ${analysis?.reasoning ? `<div style="font-size:10px;color:var(--text2);margin-top:3px;line-height:1.4;font-style:italic">"${analysis.reasoning.substring(0,150)}${analysis.reasoning.length>150?'...':''}"</div>` : ''}
          </div>
        `
      }
    })

    // Show global notification
    notify(`🤖 IA evaluó la foto de ${type}: coeficiente sugerido ${coeff}% — ${analysis?.reasoning?.substring(0,80)||''}`)

  } catch(e) {
    console.error('Exterior analysis error:', e)
    // Remove spinners silently
    ;(window._extRows||[]).forEach(r => {
      const b = document.getElementById('ext-ai-badge-' + r.id)
      if (b) b.remove()
    })
  }
}

function applyAICoeff(rowId, coeff) {
  const row = window._extRows?.find(r => r.id === rowId)
  if (!row) return
  row.valuation_pct = coeff

  // Update the select dropdown to closest matching value
  const select = document.querySelector(`[id="ext-coeff-${rowId}"]`)
  if (select) {
    // Find closest option
    let closest = null, minDiff = Infinity
    for (const opt of select.options) {
      const diff = Math.abs(parseInt(opt.value) - coeff)
      if (diff < minDiff) { minDiff = diff; closest = opt.value }
    }
    if (closest) select.value = closest
  }

  // Force re-render to show new weighted value
  renderExtRows()

  // Remove the suggestion badge
  const badge = document.getElementById('ext-ai-badge-' + rowId)
  if (badge) {
    badge.innerHTML = `<span style="color:var(--sage)">✅ Coeficiente IA aplicado: ${coeff}%</span>`
    setTimeout(() => badge?.remove(), 3000)
  }
  notify(`✅ Coeficiente actualizado al ${coeff}% según análisis visual IA`)
}

// Trigger manual analysis for a specific space
async function triggerExteriorAnalysis(rowId) {
  if (!currentPropId) { notify('Guarda primero los datos del inmueble'); return }
  // Get terraza photos from storage
  const { data: imgs } = await fn('imgs-v2?property_id=' + currentPropId).catch(()=>({data:[]}))
  const terracePaths = (Array.isArray(imgs) ? imgs : [])
    .filter(i => i.room_type === 'terraza' || i.room_type === 'exterior')
    .map(i => i.file_url)
    .slice(0, 4)

  if (!terracePaths.length) {
    notify('📷 Sube primero fotos de la terraza (Paso 2 → 📷 Terraza)')
    return
  }
  notify(`🤖 Analizando ${terracePaths.length} foto(s) de terraza con IA...`)
  await analyzeExteriorPhoto(currentPropId, terracePaths[0], 'terraza')
}

function getCoeff(type, orient) {
  const map = EXT_COEFF[type] || EXT_COEFF.terraza
  return map[orient] || map['default'] || 40
}

function initExteriorRows() {
  window._extRows = []
  _extRowId = 0
  renderExtRows()
}

function addExteriorRow(type='terraza', m2='', orient='sur', shape='rectangular', priv=true) {
  const id = ++_extRowId
  window._extRows.push({ id, type, m2, orient, shape, priv })
  renderExtRows()
  // Focus on the m2 input of the new row
  setTimeout(() => document.getElementById('ext-m2-'+id)?.focus(), 50)
}

function removeExtRow(id) {
  window._extRows = window._extRows.filter(r => r.id !== id)
  renderExtRows()
}

function updateExtRow(id, field, value) {
  const row = window._extRows.find(r => r.id === id)
  if (row) { row[field] = value; updateExtSummary() }
}

function renderExtRows() {
  const c = document.getElementById('ext-rows-container')
  if (!c) return

  if (window._extRows.length === 0) {
    c.innerHTML = `<div style="text-align:center;padding:8px;font-size:12px;color:var(--text3)">Sin espacios exteriores — pulsa + Añadir</div>`
    updateExtSummary()
    return
  }

  c.innerHTML = window._extRows.map(row => {
    const coeff = getCoeff(row.type, row.orient)
    const weighted = row.m2 ? Math.round(parseFloat(row.m2) * coeff / 100 * 10) / 10 : 0
    const typeIcon = {terraza:'🌿', balcon:'🏛️', patio:'🏡', jardin:'🌳', trastero:'📦'}[row.type] || '🌿'
    return `
    <div style="display:grid;grid-template-columns:90px 70px 110px 110px auto 32px;gap:6px;align-items:center;margin-bottom:8px;padding:10px;background:var(--raised);border-radius:9px;border:1px solid var(--line)">
      <select onchange="updateExtRow(${row.id},'type',this.value);renderExtRows()" style="font-size:12px;padding:5px 4px;border-radius:6px;border:1px solid var(--line);background:var(--surface);color:var(--text)">
        <option value="terraza" ${row.type==='terraza'?'selected':''}>🌿 Terraza</option>
        <option value="balcon"  ${row.type==='balcon'?'selected':''}>🏛️ Balcón</option>
        <option value="patio"   ${row.type==='patio'?'selected':''}>🏡 Patio</option>
        <option value="jardin"  ${row.type==='jardin'?'selected':''}>🌳 Jardín</option>
        <option value="trastero"${row.type==='trastero'?'selected':''}>📦 Trastero</option>
      </select>
      <div style="position:relative">
        <input type="number" id="ext-m2-${row.id}" value="${row.m2}" placeholder="m²" min="0" step="0.5"
          oninput="updateExtRow(${row.id},'m2',this.value)"
          style="width:100%;padding:5px 22px 5px 6px;border-radius:6px;border:1px solid var(--line);background:var(--surface);color:var(--text);font-size:12px">
        <span style="position:absolute;right:5px;top:50%;transform:translateY(-50%);font-size:9px;color:var(--text3)">m²</span>
      </div>
      <select onchange="updateExtRow(${row.id},'orient',this.value);renderExtRows()" style="font-size:11px;padding:5px 4px;border-radius:6px;border:1px solid var(--line);background:var(--surface);color:var(--text)">
        <option value="sur"       ${row.orient==='sur'?'selected':''}>☀️ Sur</option>
        <option value="suroeste"  ${row.orient==='suroeste'?'selected':''}>↙ Suroeste</option>
        <option value="sureste"   ${row.orient==='sureste'?'selected':''}>↘ Sureste</option>
        <option value="este"      ${row.orient==='este'?'selected':''}>→ Este</option>
        <option value="oeste"     ${row.orient==='oeste'?'selected':''}>← Oeste</option>
        <option value="norte"     ${row.orient==='norte'?'selected':''}>❄️ Norte</option>
      </select>
      <select onchange="updateExtRow(${row.id},'shape',this.value)" style="font-size:11px;padding:5px 4px;border-radius:6px;border:1px solid var(--line);background:var(--surface);color:var(--text)">
        <option value="rectangular"  ${row.shape==='rectangular'?'selected':''}>▭ Rectangular</option>
        <option value="l_shape"      ${row.shape==='l_shape'?'selected':''}>⌐ En L</option>
        <option value="corrida"      ${row.shape==='corrida'?'selected':''}>— Corrida</option>
        <option value="irregular"    ${row.shape==='irregular'?'selected':''}>◇ Irregular</option>
      </select>
      <div style="font-size:11px;text-align:center">
        <div style="color:var(--sage);font-weight:700;font-family:DM Mono,monospace">${weighted>0?weighted+'m² eq':''}</div>
        <div style="color:var(--text3)">${weighted>0?coeff+'%':''}</div>
      </div>
      <button onclick="removeExtRow(${row.id})" style="padding:4px 6px;border-radius:5px;border:none;background:rgba(224,86,66,.12);color:var(--coral);cursor:pointer;font-size:13px">✕</button>
    </div>
    <div id="ext-ai-badge-${row.id}"></div>`
  }).join('')

  updateExtSummary()
}

function updateExtSummary() {
  const s = document.getElementById('ext-weighted-summary')
  if (!s) return
  const rows = window._extRows.filter(r => r.m2 > 0)
  if (!rows.length) { s.style.display='none'; return }

  const totalRaw = rows.reduce((sum,r) => sum + parseFloat(r.m2||0), 0)
  const totalWeighted = rows.reduce((sum,r) => sum + parseFloat(r.m2||0) * getCoeff(r.type, r.orient) / 100, 0)
  const interiorM2 = parseFloat(document.getElementById('p-m2')?.value || 0)
  const totalEq = interiorM2 + totalWeighted

  s.style.display = 'block'
  s.innerHTML = `
    <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:center">
      <div><span style="color:var(--text3);font-size:10px">M² exteriores brutos</span><br><strong style="font-family:DM Mono,monospace">${totalRaw.toFixed(1)} m²</strong></div>
      <span style="color:var(--text3)">→</span>
      <div><span style="color:var(--text3);font-size:10px">M² eq. ponderados</span><br><strong style="color:var(--sage);font-family:DM Mono,monospace">${totalWeighted.toFixed(1)} m² eq.</strong></div>
      ${interiorM2 ? `<span style="color:var(--text3)">+</span>
      <div><span style="color:var(--text3);font-size:10px">M² útiles interior</span><br><strong style="font-family:DM Mono,monospace">${interiorM2} m²</strong></div>
      <span style="color:var(--text3)">=</span>
      <div><span style="color:var(--text3);font-size:10px">Total eq. valoración</span><br><strong style="color:var(--gold);font-family:DM Mono,monospace">${totalEq.toFixed(1)} m² eq.</strong></div>` : ''}
    </div>
    <div style="font-size:10px;color:var(--text3);margin-top:6px">${rows.map(r=>`${r.type} ${r.orient} ${r.m2}m² → ${Math.round(parseFloat(r.m2)*getCoeff(r.type,r.orient)/100*10)/10}m² eq. (${getCoeff(r.type,r.orient)}%)`).join(' · ')}</div>
  `
}

async function saveExteriorSpaces() {
  if (!currentPropId) { notify('Guarda primero los datos del inmueble'); return }
  const rows = window._extRows.filter(r => parseFloat(r.m2) > 0)
  if (!rows.length) { notify('Añade al menos un espacio exterior'); return }
  try {
    // Save each space
    for (const r of rows) {
      await fetch(BASE + '/rest/v1/property_exterior_spaces', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + TOKEN,
          'apikey': ANON,
          'Content-Type': 'application/json',
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify({
          property_id: currentPropId,
          space_type: r.type,
          m2: parseFloat(r.m2),
          orientation: r.orient,
          shape: r.shape,
          is_private: r.priv !== false,
          valuation_pct: getCoeff(r.type, r.orient),
          sort_order: window._extRows.indexOf(r)
        })
      })
    }
    // Update summary on properties table
    const totalW = rows.reduce((s,r) => s + parseFloat(r.m2) * getCoeff(r.type, r.orient) / 100, 0)
    await fn('property-api?id=' + currentPropId, {
      method: 'PATCH',
      body: JSON.stringify({
        exterior_spaces_count: rows.length,
        exterior_spaces_summary: rows.map(r=>({type:r.type,m2:parseFloat(r.m2),orient:r.orient,coeff:getCoeff(r.type,r.orient)})),
        terrace_m2: rows.filter(r=>r.type==='terraza').reduce((s,r)=>s+parseFloat(r.m2),0) || null,
        balcony_m2: rows.filter(r=>r.type==='balcon').reduce((s,r)=>s+parseFloat(r.m2),0) || null,
        has_terrace: rows.some(r=>r.type==='terraza')
      })
    })
    notify(`✅ ${rows.length} espacio(s) exterior(es) guardados — impacto incluido en valoración`)
  } catch(e) { notify('Error: ' + e.message) }
}

function renderStep1(propId = null, extractedData = null) {
  if (propId) currentPropId = propId
  setStep(0)
  document.getElementById('step-content').innerHTML = `

  <!-- ══ BLOQUE 1: SUBIR DOCUMENTO ══ -->
  <div class="card" style="margin-bottom:14px;border:1px solid rgba(200,146,58,.3);background:rgba(200,146,58,.03)">
    <div style="padding:14px 16px">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
        <span style="font-size:22px">📎</span>
        <div>
          <div style="font-size:13px;font-weight:700;color:var(--gold)">Sube un documento y Mr. House rellena los datos</div>
          <div style="font-size:11px;color:var(--text3)">Nota simple · Escritura · Catastro · IBI · CEE</div>
        </div>
      </div>
      <label id="doc-upload-label" style="cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px;padding:12px;background:var(--raised);border:2px dashed rgba(200,146,58,.4);border-radius:10px;font-size:13px;font-weight:600;color:var(--gold);transition:all .2s;width:100%"
       
       >
        <input type="file" accept=".pdf,.jpg,.jpeg,.png,.heic" id="doc-upload-step1" style="display:none" onchange="handleDocUploadStep1(event)">
        <span>📤 Subir documento</span>
        <span style="font-weight:400;font-size:11px;color:var(--text3)">PDF, JPG, PNG</span>
      </label>
      <div id="doc-extract-result" style="display:none;margin-top:10px"></div>
      <div id="linked-docs-container" style="display:none"></div>
    </div>
  </div>

  <!-- ══ BLOQUE 2: FORMULARIO GUIADO ══ -->
  <div class="card">
    <div class="card-header">
      <div class="card-title">📝 Datos básicos</div>
      <span class="tag tz">Paso 1 de 4</span>
    </div>
    <div class="card-body">

      <!-- Campos esenciales primero -->
      <!-- CATASTRO AUTOFILL -->
      <div id="catastro-autofill-box" style="background:rgba(200,146,58,.05);border:1px solid rgba(200,146,58,.18);border-radius:11px;padding:12px 14px;margin-bottom:14px">
        <div style="font-size:11px;color:var(--gold);text-transform:uppercase;letter-spacing:1px;font-weight:600;margin-bottom:8px">🏛️ Autocompletar desde Catastro</div>
        <div style="display:flex;gap:8px;align-items:flex-end">
          <div class="field" style="flex:1;margin:0">
            <input type="text" id="p-catastro-addr" name="street-address" autocomplete="street-address" inputmode="text"
              placeholder="Ej: Calle de Alcalá 123, Madrid"
              style="background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:9px 12px;border-radius:8px;width:100%;font-size:13px"
              onkeydown="if(event.key==='Enter'){event.preventDefault();runCatastroAutofill()}"
            >
          </div>
          <button onclick="runCatastroAutofill()" id="catastro-btn"
            style="padding:9px 14px;background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;border:none;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;flex-shrink:0">
            Buscar →
          </button>
        </div>

        <!-- ITE / IEE Risk Module -->
        <div id="ite-module-container" style="margin-top:14px"></div>

        <!-- Planta / Puerta / Escalera — opcionales para mayor precisión -->
        <div style="display:flex;gap:6px;margin-top:6px" id="catastro-detail-row">
          <div style="flex:1">
            <input type="text" id="p-catastro-floor" placeholder="Planta (ej: 1, 3, PB, AT)"
              style="background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:7px 10px;border-radius:7px;width:100%;font-size:12px"
              title="Planta o piso (opcional — mejora la precisión en edificios con múltiples pisos)">
          </div>
          <div style="flex:1">
            <input type="text" id="p-catastro-door" placeholder="Puerta (ej: 1, 2, A, IZDA)"
              style="background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:7px 10px;border-radius:7px;width:100%;font-size:12px"
              title="Número o letra de puerta (opcional)">
          </div>
          <div style="flex:1">
            <input type="text" id="p-catastro-esc" placeholder="Escalera (ej: A, 1)"
              style="background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:7px 10px;border-radius:7px;width:100%;font-size:12px"
              title="Escalera (opcional)">
          </div>
        </div>
        <div style="font-size:10.5px;color:var(--text3);margin-top:3px">
          💡 Planta y puerta mejoran la precisión en edificios con múltiples viviendas
        </div>

        <div id="catastro-result" style="display:none;margin-top:10px;font-size:12px"></div>
      </div>

      <div style="font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:1px;margin-bottom:10px;font-weight:600">Ubicación</div>
      <div class="field-row">
        <div class="field">
          <label for="p-city">Ciudad *</label>
          <select id="p-city">
            <option>Barcelona</option><option>Madrid</option><option>Valencia</option>
            <option>San Sebastián</option><option>Zaragoza</option>
            <option disabled>──────────</option>
            <option>París</option><option>Milán</option><option>Roma</option>
            <option>Venecia</option><option>Berlín</option>
          </select>
        </div>
        <div class="field">
          <label for="p-district">Distrito *</label>
          <input type="text" id="p-district" name="address-level3" autocomplete="address-level3" placeholder="Ej: Eixample, Salamanca, Mitte...">
        </div>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="p-nb" style="color:var(--text3)">Barrio <span style="font-weight:400">(opcional)</span></label>
          <input type="text" id="p-nb" name="address-level4" autocomplete="off" placeholder="Ej: Eixample Dret, Goya...">
        </div>
        <div class="field">
          <label for="p-title" style="color:var(--text3)">Nombre <span style="font-weight:400">(opcional)</span></label>
          <input type="text" id="p-title" name="property-title" autocomplete="off" placeholder="Ej: Piso luminoso 3h con terraza">
        </div>
      </div>

      <div style="font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:1px;margin:14px 0 10px;font-weight:600">El piso</div>
      <div class="field-row">
        <div class="field">
          <label for="p-m2">Superficie útil (m²) *</label>
          <input type="number" id="p-m2" name="built-area" autocomplete="off" inputmode="decimal" placeholder="80">
        </div>
        <div class="field">
          <label for="p-rooms">Habitaciones</label>
          <input type="number" id="p-rooms" name="bedrooms" autocomplete="off" inputmode="numeric" placeholder="3">
        </div>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="p-baths">Baños</label>
          <input type="number" id="p-baths" name="bathrooms" autocomplete="off" inputmode="numeric" placeholder="2">
        </div>
        <div class="field">
          <label for="p-floor">Planta</label>
          <input type="number" id="p-floor" name="floor-number" autocomplete="off" inputmode="numeric" placeholder="4">
        </div>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="p-year">Año construcción</label>
          <input type="number" id="p-year" name="year-built" autocomplete="off" inputmode="numeric" placeholder="1975">
        </div>
        <div class="field">
          <label for="p-yreno">Año reforma (si aplica)</label>
          <input type="number" id="p-yreno" name="year-renovated" autocomplete="off" inputmode="numeric" placeholder="2019">
        </div>
      </div>

      <!-- Precio compra — colapsable -->
      <div style="font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:1px;margin:14px 0 6px;font-weight:600;display:flex;align-items:center;justify-content:space-between;cursor:pointer" onclick="toggleS1Section('s1-compra')">
        <span>¿Lo compraste tú? <span style="font-weight:400;text-transform:none;letter-spacing:0">Opcional · para calcular tu ROI</span></span>
        <span id="s1-compra-chevron" style="opacity:.5">▸</span>
      </div>
      <div id="s1-compra" style="display:none">
      <div class="field-row">
        <div class="field">
          <label for="p-purchase">Precio de compra (€)</label>
          <input type="number" id="p-purchase" name="purchase-price" autocomplete="off" inputmode="decimal" placeholder="380.000">
        </div>
        <div class="field">
          <label for="p-pdate">Fecha de compra</label>
          <input type="date" id="p-pdate" name="purchase-date" autocomplete="off">
        </div>
      </div>
      </div>

      <div style="font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:1px;margin:14px 0 10px;font-weight:600">Extras</div>
      <div class="checkrow">
        <label><input type="checkbox" id="p-elev"> Ascensor</label>
        <label><input type="checkbox" id="p-park"> Parking</label>
        <label><input type="checkbox" id="p-ext" checked> Exterior</label>
        <label><input type="checkbox" id="p-ac"> Aire acondicionado</label>
        <label><input type="checkbox" id="p-store"> Trastero</label>
      </div>

      <!-- Espacios exteriores → se gestionan en el Paso 3 (Módulos) -->
      <div style="margin-top:12px;padding:10px 12px;background:rgba(46,184,122,.04);border:1px solid rgba(46,184,122,.15);border-radius:9px;font-size:12px;color:var(--sage);display:flex;align-items:center;gap:8px">
        <span>🌿</span>
        <span>¿Tiene terrazas, balcones, jardín o parking? Los añadirás con detalle en el <strong>Paso 3 — Módulo de exteriores</strong> para que el análisis IA sea preciso.</span>
      </div>

      <div style="display:flex;gap:10px;margin-top:16px">
        <button class="btn btn-ghost btn-sm" onclick="navigate('dashboard')">← Cancelar</button>
        <button class="btn btn-primary" onclick="createPropertyAndGoToPhotos()" style="flex:1" id="step1-next-btn">
          Continuar → Fotos del piso
        </button>
      </div>
    </div>
  </div>`

  // Attachar Mr. House tips y focus guidance
  setTimeout(() => {
    attachMrHouseTips()
    showFeedbackBtn()
    initExteriorRows()
    setTimeout(() => {
      const distEl = document.getElementById('p-district')
      // tip eliminado
    }, 600)
  }, 150)

  // Auto-fill from smart doc pack extraction
  if (extractedData && Object.keys(extractedData).length > 0) {
    setTimeout(() => smartFillForm(extractedData), 300)
  }
}

function smartFillForm(data) {
  // Map extracted fields to form element IDs
  const MAP = {
    'address':          'p-address',
    'address_city':     'p-city',
    'city':             'p-city',
    'district':         'p-district',
    'usable_area_m2':   'p-m2',
    'built_area_m2':    'p-m2-built',
    'bedrooms':         'p-rooms',
    'bathrooms':        'p-baths',
    'floor':            'p-floor',
    'year_built':       'p-year',
    'address_postal_code': 'p-cp',
    'cadastral_reference': 'p-catref',
  }
  let filled = 0
  for (const [key, elId] of Object.entries(MAP)) {
    if (data[key] != null && data[key] !== '' && data[key] !== 0) {
      const el = document.getElementById(elId)
      if (el && !el.value) {
        el.value = data[key]
        el.style.borderColor = 'rgba(200,146,58,.5)'
        el.style.background = 'rgba(200,146,58,.04)'
        filled++
      }
    }
  }

  // Fill address parts (street type + name + number)
  const addrEl = document.getElementById('p-address')
  if (addrEl && !addrEl.value && data.address_street_name) {
    const fullAddr = [
      data.address_street_type, data.address_street_name,
      data.address_number, data.address_floor, data.address_door
    ].filter(Boolean).join(' ')
    addrEl.value = fullAddr
    addrEl.style.borderColor = 'rgba(200,146,58,.5)'
    filled++
  }

  if (filled > 0) {
    notify(`📍 ${filled} campos rellenados automáticamente desde tus documentos`)
    // Show agent note
    const banner = document.createElement('div')
    banner.style.cssText = 'margin:10px 0;padding:10px 14px;background:rgba(200,146,58,.08);border:1px solid rgba(200,146,58,.2);border-radius:9px;font-size:12px;color:var(--text2)'
    banner.innerHTML = `✅ <strong>Mr. House</strong> ha rellenado ${filled} campos desde tus documentos. Los campos resaltados en dorado son datos extraídos — revísalos antes de continuar.`
    const stepContent = document.getElementById('step-content')
    if (stepContent) stepContent.insertBefore(banner, stepContent.firstChild)
  }
}

// Manejo del upload en paso 1 (antes de tener property_id)
async function handleDocUploadStep1(event) {
  const file = event.target.files[0]
  if (!file) return
  const resultEl = document.getElementById('doc-extract-result')
  const label    = document.getElementById('doc-upload-label')
  if (!resultEl) return

  // ── UI loading ─────────────────────────────────────────────────────────
  resultEl.style.display = 'block'
  resultEl.innerHTML = `
    <div style="display:flex;align-items:center;gap:10px;padding:12px;background:var(--raised);border-radius:9px;font-size:13px;color:var(--text2)">
      <div class="spinner" style="width:16px;height:16px;border-width:2px"></div>
      🏡 Mr. House analizando <strong>${file.name}</strong>...
    </div>`

  try {
    if (!USER?.id) throw new Error('Debes iniciar sesión para subir documentos')

    // ── PASO 1: Subir archivo a Supabase Storage (legal-documents) ────────
    const ext  = file.name.split('.').pop()?.toLowerCase() || 'pdf'
    const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
    const path = `${USER.id}/inmueble/${Date.now()}_${safe}`

    // Usar Storage REST API directamente (el shim no implementa .storage)
    const uploadResp = await fetch(
      `${BASE}/storage/v1/object/legal-documents/${path}`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${TOKEN}`,
          'apikey': ANON,
          'x-upsert': 'false',
          'Content-Type': file.type || 'application/pdf',
        },
        body: file
      }
    )
    if (!uploadResp.ok) {
      const uploadErr = await uploadResp.json().catch(() => ({}))
      throw new Error('Error subiendo archivo: ' + (uploadErr.message || uploadErr.error || `HTTP ${uploadResp.status}`))
    }

    const filePath = path

    // ── PASO 2: Llamar a extract-doc-v2 con file_path ─────────────────────
    resultEl.innerHTML = `
      <div style="display:flex;align-items:center;gap:10px;padding:12px;background:var(--raised);border-radius:9px;font-size:13px;color:var(--text2)">
        <div class="spinner" style="width:16px;height:16px;border-width:2px"></div>
        🧠 Extrayendo datos con IA...
      </div>`

    const extRes = await fetch(`${BASE}/functions/v1/extract-doc-v2`, {
      method: 'POST',
      headers: { 'Content-Type':'application/json', apikey: ANON, Authorization: `Bearer ${TOKEN}` },
      body: JSON.stringify({
        file_path:  filePath,
        file_name:  file.name,
        file_type:  ext,
        doc_type:   'auto',
        bucket:     'legal-documents',
        property_id: currentPropId || null,
      })
    })

    if (!extRes.ok) {
      const errBody = await extRes.json().catch(() => ({}))
      const diagStep = errBody?.diag?.step || 'unknown'
      const diagErr  = errBody?.diag?.global_error || errBody?.diag?.processing_error || errBody?.diag?.db_error || errBody?.error || ''
      throw new Error(`HTTP ${extRes.status} en paso [${diagStep}]: ${diagErr}`)
    }
    const data = await extRes.json()
    if (data.status === 'failed') throw new Error(data.message || 'Error en extracción')

    const ed = data.extracted_data || {}

    // ── PASO 3: Mapear campos extraídos → inputs del formulario ───────────
    // Soportar tanto nombres en español (Gemini) como inglés (Claude)
    const fieldMap = [
      [['usable_area_m2','superficie_util_m2','superficie_total_m2'],  'p-m2',       'Superficie m²'],
      [['bedrooms','num_habitaciones','habitaciones'],                   'p-rooms',    'Habitaciones'],
      [['bathrooms','num_banos','banos'],                                'p-baths',    'Baños'],
      [['floor','planta'],                                               'p-floor',    'Planta'],
      [['year_built','anio_construccion','año_construccion'],            'p-year',     'Año construcción'],
      [['ibi_annual','ibi_anual'],                                       'b-ibi',      'IBI anual'],
      [['community_fee_monthly','cuota_comunidad'],                      'b-fee',      'Cuota comunidad'],
      [['district','distrito'],                                          'p-district', 'Distrito'],
      [['purchase_price','precio_compra'],                               'p-purchase', 'Precio compra'],
      [['address','direccion'],                                          'p-address',  'Dirección'],
      [['cadastral_reference'],                                          'p-catref',   'Ref. catastral'],
    ]

    let filled = []
    for (const [keys, elId, label] of fieldMap) {
      for (const key of keys) {
        const val = ed[key]
        if (val != null && val !== '' && val !== 0) {
          const el = document.getElementById(elId)
          if (el) {
            el.value = val
            el.style.borderColor = 'var(--sage)'
            el.style.background  = 'rgba(46,184,122,.05)'
            filled.push(label)
            break // primer key que tenga valor, siguiente campo
          }
        }
      }
    }

    // Ciudad si viene
    const city = ed.city || ed.ciudad
    if (city) {
      const cityEl = document.getElementById('p-city')
      if (cityEl) {
        const opts = Array.from(cityEl.options)
        const match = opts.find(o => o.value.toLowerCase().includes(city.toLowerCase().split(' ')[0]))
        if (match) cityEl.value = match.value
      }
    }

    // Mostrar resultado
    if (filled.length > 0) {
      // ── Calidad del documento ──────────────────────────────────────
      const q = data.quality || {}
      const qScore = q.score || 0
      const qLabel = q.label || 'aceptable'
      const qColors = { excelente:'var(--sage)', bueno:'var(--sky)', aceptable:'var(--gold)', limitado:'var(--amber)', no_util:'var(--coral)' }
      const qIcons  = { excelente:'🟢', bueno:'🔵', aceptable:'🟡', limitado:'🟠', no_util:'🔴' }
      const qColor  = qColors[qLabel] || 'var(--text2)'
      const qIcon   = qIcons[qLabel] || '⚪'

      // Cifras clave del documento
      const kf = data.doc_key_figures || {}
      const keyFiguresHtml = (() => {
        const items = []
        if (kf.precio_compra?.valor > 0) items.push(`<span>💶 <strong>${fmtEur(kf.precio_compra.valor)}</strong>${kf.precio_compra.fecha ? ' ('+kf.precio_compra.fecha+')' : ''}</span>`)
        if (kf.superficie?.util > 0)     items.push(`<span>📐 <strong>${kf.superficie.util}m²</strong> útiles${kf.superficie.construida > 0 ? ' / '+kf.superficie.construida+'m² construidos' : ''}</span>`)
        if (kf.ibi?.anual > 0)           items.push(`<span>🏛️ IBI <strong>${fmtEur(kf.ibi.anual)}/año</strong>${kf.ibi.ano ? ' ('+kf.ibi.ano+')' : ''}</span>`)
        if (kf.valor_catastral?.total > 0) items.push(`<span>📊 Catastral <strong>${fmtEur(kf.valor_catastral.total)}</strong></span>`)
        if (kf.hipoteca?.capital > 0)    items.push(`<span>🏦 Hipoteca <strong>${fmtEur(kf.hipoteca.capital)}</strong>${kf.hipoteca.entidad ? ' · '+kf.hipoteca.entidad : ''}</span>`)
        return items.length ? `
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin:10px 0;padding:10px 12px;background:var(--surface);border-radius:8px;font-size:12px;color:var(--text2)">
            ${items.join('')}
          </div>` : ''
      })()

      // Fechas relevantes
      const datesHtml = (() => {
        const dates = data.doc_dates || []
        if (!dates.length) return ''
        return `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">
          ${dates.slice(0,4).map((d) => `<span style="font-size:11px;background:rgba(100,149,237,.12);color:var(--sky);padding:2px 8px;border-radius:4px">📅 ${d.tipo}: ${d.fecha}${d.descripcion ? ' — '+d.descripcion : ''}</span>`).join('')}
        </div>`
      })()

      // Campos que faltan
      const missingHtml = q.missing?.length ? `
        <div style="margin-top:8px;font-size:11.5px;color:var(--text3)">
          <span style="color:var(--amber)">⚠️ Sin datos de:</span> ${q.missing.slice(0,5).join(', ')}
        </div>` : ''

      resultEl.innerHTML = `
        <div style="border-radius:12px;overflow:hidden;border:1px solid var(--line2)">

          <!-- Header: tipo + calidad -->
          <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:var(--raised);gap:10px">
            <div>
              <div style="font-size:13px;font-weight:700;color:var(--cream)">
                ✅ ${filled.length} campos extraídos
                <span style="font-size:10.5px;font-weight:400;color:var(--text3);margin-left:6px">${data.ai_model||'IA'} · ${data.confidence_score||0}%</span>
              </div>
              <div style="font-size:11px;color:var(--text3);margin-top:2px">
                Tipo detectado: <strong style="color:var(--cream)">${(data.doc_type_detected||'auto').replace(/_/g,' ')}</strong>
              </div>
            </div>
            <div style="text-align:center;flex-shrink:0">
              <div style="font-size:22px">${qIcon}</div>
              <div style="font-size:10px;font-weight:700;color:${qColor};text-transform:uppercase">${qLabel}</div>
              <div style="font-size:11px;color:var(--text3)">${qScore}/100</div>
            </div>
          </div>

          <!-- Resumen del documento -->
          ${data.doc_summary ? `
          <div style="padding:12px 14px;border-top:1px solid var(--line);background:var(--surface)">
            <div style="font-size:10.5px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.7px;margin-bottom:6px">📄 Resumen del documento</div>
            <div style="font-size:12.5px;color:var(--text2);line-height:1.6">${data.doc_summary}</div>
            ${keyFiguresHtml}
            ${datesHtml}
          </div>` : ''}

          <!-- Utilidad para la valoración -->
          <div style="padding:11px 14px;border-top:1px solid var(--line);background:${qScore>=70?'rgba(46,184,122,.05)':qScore>=50?'rgba(200,146,58,.05)':'rgba(224,86,66,.05)'}">
            <div style="font-size:10.5px;font-weight:700;color:${qColor};text-transform:uppercase;letter-spacing:.7px;margin-bottom:5px">
              🎯 Utilidad para la valoración
            </div>
            <div style="font-size:12px;color:var(--text2);line-height:1.5">${q.reason || 'Documento procesado.'}</div>
            ${missingHtml}
          </div>

          <!-- Mr. House habla -->
          ${data.agent_notes ? `
          <div style="padding:11px 14px;border-top:1px solid var(--line);display:flex;gap:10px;align-items:flex-start">
            <div style="width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,#1a1206,#3d2a10);border:1.5px solid var(--gold);display:flex;align-items:center;justify-content:center;font-size:14px;flex-shrink:0">🏠</div>
            <div style="font-size:12px;color:var(--cream);line-height:1.5;font-style:italic">${data.agent_notes}</div>
          </div>` : ''}

          <!-- Campos rellenados -->
          <div style="padding:10px 14px;border-top:1px solid var(--line)">
            <div style="display:flex;flex-wrap:wrap;gap:4px">
              ${filled.map(f => `<span style="background:rgba(46,184,122,.12);color:var(--sage);font-size:11px;padding:2px 8px;border-radius:4px">✓ ${f}</span>`).join('')}
            </div>
          </div>
        </div>`

      if (label) { label.style.borderColor = 'var(--sage)'; label.style.color = 'var(--sage)' }

      // Notificar a Alex
      alexSay(
        (data.agent_notes || ('He extraído ' + filled.length + ' datos. Calidad del documento: ' + qLabel + '. ' + (q.reason||''))) ,
        q.missing?.length ? ['¿Qué documentos me faltan?', 'Subir otro documento'] : ['¿Qué fotos son más importantes?', 'Continuar sin fotos']
      )
    } else {
      resultEl.innerHTML = `
        <div style="background:rgba(239,159,39,.08);border:1px solid rgba(239,159,39,.25);border-radius:10px;padding:12px">
          <div style="font-size:13px;font-weight:600;color:var(--amber);margin-bottom:4px">⚠️ Documento subido pero sin datos extraíbles</div>
          <div style="font-size:12px;color:var(--text2)">
            El documento se guardó correctamente. Puedes rellenar los datos manualmente
            o subir otro documento más legible (nota simple, escritura, IBI).
          </div>
        </div>`
    }

    // Subir fotos si continúa
    alexSay('Perfecto, he rellenado lo que pude. Revisa los datos y cuando estés listo pulsa "Siguiente" para continuar con las fotos.', ['¿Qué fotos son más importantes?', 'Continuar sin fotos'])

  } catch(e) {
    resultEl.innerHTML = `
      <div style="background:rgba(224,86,66,.08);border:1px solid rgba(224,86,66,.25);border-radius:10px;padding:12px">
        <div style="font-size:13px;font-weight:600;color:var(--coral);margin-bottom:4px">❌ Error procesando el documento</div>
        <div style="font-size:12px;color:var(--text2)">${e.message}</div>
        <div style="font-size:11.5px;color:var(--text3);margin-top:6px">Puedes rellenar los datos manualmente o intentarlo de nuevo.</div>
      </div>`
    console.error('handleDocUploadStep1:', e)
  }
}


function renderStep2() {
  setStep(1)
  const types = [
    {t:'salon',n:'Salón',i:'🛋️',h:'La más importante'},
    {t:'cocina',n:'Cocina',i:'🍳',h:'Estado y calidad'},
    {t:'dormitorio',n:'Dormitorio',i:'🛏️',h:'Principal'},
    {t:'bano',n:'Baño',i:'🚿',h:'Estado'},
    {t:'fachada',n:'Fachada edificio',i:'🏢',h:'Estado exterior'},
    {t:'terraza',n:'Terraza/Balcón',i:'🌿',h:'Si la hay'},
    {t:'salon',n:'Más fotos',i:'📸',h:'Salón/comedor'},
    {t:'exterior',n:'Exterior',i:'🌳',h:'Entorno'},
    {t:'otro',n:'Otras',i:'🖼️',h:'Habitaciones adicionales'},
  ]
  document.getElementById('step-content').innerHTML = `
  <div class="card">
    <div class="card-header"><div class="card-title">📸 Fotos del inmueble</div><span class="tag tz">Paso 2 de 4</span></div>
    <div class="card-body">

      <!-- INPUTS OCULTOS — uno galería, uno cámara, por tipo -->
      <div style="position:absolute;opacity:0;pointer-events:none;width:0;height:0;overflow:hidden">
        ${types.map(t=>`
          <input type="file" id="fi-gal-${t.t}" accept="image/*" multiple onchange="uploadImage(event,'${t.t}')">
          <input type="file" id="fi-cam-${t.t}" accept="image/*" capture="environment" onchange="uploadImage(event,'${t.t}')">
        `).join('')}
      </div>

      <!-- GRID DE ESTANCIAS -->
      <div style="font-size:12px;color:var(--text3);margin-bottom:12px">Toca una estancia para añadir foto. Cada card tiene dos botones: 📷 cámara y 🖼️ galería.</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px;margin-bottom:14px">
        ${types.map(t=>`
        <div id="pt-${t.t}" style="border:1px solid var(--line);border-radius:10px;padding:12px 8px;text-align:center;background:var(--raised);transition:border-color .15s">
          <div style="font-size:26px;margin-bottom:4px">${t.i}</div>
          <div style="font-size:12px;font-weight:600;color:var(--cream);margin-bottom:2px">${t.n}</div>
          <div style="font-size:10px;color:var(--text3);margin-bottom:8px">${t.h}</div>
          <div style="display:flex;gap:6px;justify-content:center">
            <button onclick="triggerPhoto('cam','${t.t}')"
              style="flex:1;padding:6px 4px;border-radius:6px;border:none;background:rgba(200,146,58,.15);color:var(--gold);font-size:13px;cursor:pointer;font-weight:700"
              title="Hacer foto">📷</button>
            <button onclick="triggerPhoto('gal','${t.t}')"
              style="flex:1;padding:6px 4px;border-radius:6px;border:none;background:rgba(61,142,240,.15);color:var(--sky);font-size:13px;cursor:pointer;font-weight:700"
              title="Subir desde galería">🖼️</button>
          </div>
          <div id="pt-done-${t.t}" style="display:none;font-size:10px;color:var(--sage);margin-top:6px;font-weight:600">✅ Subida</div>
        </div>`).join('')}
      </div>

      <div id="img-grid" class="img-grid" style="display:none;margin-bottom:10px"></div>
      <div id="upload-status" style="display:none;margin:8px 0;padding:10px 14px;border-radius:8px;font-size:13px;font-weight:500"></div>

      <div style="display:flex;gap:10px;margin-top:4px">
        <button class="btn btn-ghost btn-sm" onclick="renderStep1()">← Atrás</button>
        <button class="btn btn-primary" onclick="renderStep3()" style="flex:1">Continuar → Módulos adicionales</button>
      </div>
    </div>
  </div>`
}

function triggerPhoto(mode, type) {
  // mode: 'cam' = cámara, 'gal' = galería
  const inputId = mode === 'cam' ? 'fi-cam-' + type : 'fi-gal-' + type
  const input = document.getElementById(inputId)
  if (!input) { notify('Error: input no encontrado'); return }
  input.value = '' // reset para permitir subir el mismo archivo
  input.click()
}




async function uploadImage(event, type) {
  const files = Array.from(event.target.files || [])
  if (!files.length) return
  if (!currentPropId) {
    notify('❌ Guarda primero los datos del inmueble (paso 1)')
    return
  }
  // Enforce photo limits: 2 per interior room, 6 for exterior types
  const EXTERIOR_TYPES = ['fachada','terraza','exterior','portal']
  const maxPerType = EXTERIOR_TYPES.includes(type) ? 6 : 2
  const existing = uploadedImages.filter(u => u.type === type).length
  if (existing >= maxPerType) {
    notify(`Máximo ${maxPerType} fotos para "${type}". Elimina alguna primero.`)
    return
  }
  const toUpload = files.slice(0, maxPerType - existing)

  // Auto-refresh si el token ha expirado
  if (!TOKEN) {
    const refreshed = await doRefreshToken()
    if (!refreshed) { notify('❌ Sesión expirada — cierra sesión y vuelve a entrar'); doLogout(); return }
  }

  const statusEl = document.getElementById('upload-status')
  if (statusEl) { statusEl.style.display='block'; statusEl.style.background=''; statusEl.style.color=''; statusEl.textContent = `⏳ Subiendo ${files.length} foto(s)...` }

  let uploaded = 0
  for (const file of files) {
    try {
      // Comprimir si > 3MB
      let uploadFile = file
      if (file.size > 3*1024*1024 && file.type.startsWith('image/')) {
        uploadFile = await compressImage(file, 0.75)
      }

      // ── Subir via Edge Function (bypassa RLS + token expiry) ──
      const formData = new FormData()
      formData.append('file', uploadFile, file.name || `photo_${Date.now()}.jpg`)
      formData.append('property_id', currentPropId)
      formData.append('room_type', type)

      let r = await fetch(`${BASE}/functions/v1/upload-image`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${TOKEN}` },
        body: formData
      })

      // Si 401 → intentar refresh y reintentar
      if (r.status === 401) {
        const refreshed = await doRefreshToken()
        if (refreshed) {
          r = await fetch(`${BASE}/functions/v1/upload-image`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${TOKEN}` },
            body: formData
          })
        } else {
          notify('❌ Sesión expirada. Cierra sesión y vuelve a entrar.')
          doLogout(); return
        }
      }

      let result = {}
      try { result = await r.json() } catch(e) {}

      if (!r.ok) {
        console.error('Upload error:', r.status, result)
        if (statusEl) {
          statusEl.style.background = 'rgba(224,86,66,.1)'
          statusEl.style.color = 'var(--coral)'
          statusEl.textContent = `❌ Error ${r.status}: ${result.error || 'No se pudo subir la foto'}`
        }
        continue
      }

      if (result.success || result.path) {
        uploaded++
        const regId = result.id || ('tmp_' + Date.now())
        uploadedImages.push({id: regId, type})
        // Trigger exterior analysis when exterior photos uploaded
        if (['fachada','terraza','exterior','portal'].includes(type)) {
          scheduleExteriorAnalysis()
        }

        const grid = document.getElementById('img-grid')
        if (grid) {
          grid.style.display = 'grid'
          const previewUrl = URL.createObjectURL(file)
          grid.insertAdjacentHTML('beforeend', `
            <div class="img-thumb" id="thumb-${regId}" style="position:relative;overflow:hidden">
              <img src="${previewUrl}" style="width:100%;height:100%;object-fit:cover;border-radius:8px" onerror="this.style.display='none'">
              <div style="position:absolute;bottom:0;left:0;right:0;background:rgba(0,0,0,.7);font-size:10px;color:#fff;padding:3px 6px;text-align:center">${typeIcon(type)} ${type}</div>
              <div id="ia-${regId}" style="position:absolute;top:4px;right:4px;background:rgba(200,146,58,.9);border-radius:4px;width:20px;height:20px;display:flex;align-items:center;justify-content:center"><div class="spinner" style="width:10px;height:10px;border-width:2px"></div></div>
            </div>`)
        }

        const doneEl = document.getElementById('pt-done-' + type)
        if (doneEl) doneEl.style.display = 'block'
        const card = document.getElementById('pt-' + type)
        if (card) card.style.borderColor = 'var(--sage)'

        fn('analyze-v2', { method:'POST', body:JSON.stringify({ property_id: currentPropId }) })
          .then(() => { const el = document.getElementById(`ia-${regId}`); if(el) el.remove() })
          .catch(() => { const el = document.getElementById(`ia-${regId}`); if(el) el.remove() })

        if (type === 'terraza' || type === 'exterior') {
          analyzeExteriorPhoto(currentPropId, result.path || '', type)
        }
      }

    } catch(e) {
      console.error('Upload exception:', e)
      if (statusEl) {
        statusEl.style.background = 'rgba(224,86,66,.1)'
        statusEl.style.color = 'var(--coral)'
        statusEl.textContent = '❌ Error inesperado. Comprueba tu conexión e inténtalo de nuevo.'
      }
    }
  }

  if (statusEl) {
    if (uploaded > 0) {
      statusEl.style.background = 'rgba(46,184,122,.1)'
      statusEl.style.color = 'var(--sage)'
      statusEl.textContent = `✅ ${uploaded} foto(s) subidas — IA analizando en segundo plano`
      setTimeout(() => { statusEl.style.display='none' }, 4000)
    } else if (!statusEl.textContent.includes('❌')) {
      statusEl.textContent = '❌ No se pudieron subir. Cierra sesión, vuelve a entrar e inténtalo.'
    }
  }
}

async function compressImage(file, quality = 0.75) {
  return new Promise(resolve => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const canvas = document.createElement('canvas')
      const maxSize = 1920
      let w = img.width, h = img.height
      if (w > maxSize) { h = Math.round(h*maxSize/w); w = maxSize }
      if (h > maxSize) { w = Math.round(w*maxSize/h); h = maxSize }
      canvas.width = w; canvas.height = h
      canvas.getContext('2d').drawImage(img, 0, 0, w, h)
      canvas.toBlob(blob => {
        URL.revokeObjectURL(url)
        resolve(blob || file)
      }, 'image/jpeg', quality)
    }
    img.onerror = () => { URL.revokeObjectURL(url); resolve(file) }
    img.src = url
  })
}

function typeIcon(t) {
  const m = {salon:'🛋️',cocina:'🍳',dormitorio:'🛏️',bano:'🚿',fachada:'🏢',terraza:'🌿',exterior:'🌳'}
  return m[t] || '📸'
}

function renderStep3() {
  setStep(2)
  document.getElementById('step-content').innerHTML = `
  <div class="g2" style="margin-bottom:14px">
    <div class="card">
      <div class="card-header"><div class="card-title">⚙️ Módulo técnico</div><span class="tag tg">±20% precisión</span></div>
      <div class="card-body">
        <div class="field-row">
          <div class="field"><label>Orientación</label>
            <select id="t-orient"><option value="">—</option><option>N</option><option>NE</option><option>E</option><option>SE</option><option>S</option><option>SW</option><option>W</option><option>NW</option></select></div>
          <div class="field"><label>Calidad</label>
            <select id="t-qual"><option value="">—</option><option value="lujo">Lujo</option><option value="alta">Alta</option><option value="media">Media</option><option value="economica">Económica</option></select></div>
        </div>
        <div class="field-row">
          <div class="field"><label>Calefacción</label>
            <select id="t-heat"><option value="">—</option><option value="aerotermia">Aerotermia</option><option value="central_gas">Gas central</option><option value="bomba_calor">Bomba calor</option><option value="radiadores">Radiadores eléct.</option><option value="sin">Sin calefacción</option></select></div>
          <div class="field"><label>Ventanas</label>
            <select id="t-win"><option value="">—</option><option value="doble_climalit">Doble climalit</option><option value="doble">Doble</option><option value="simple">Simple</option></select></div>
        </div>
        <button class="btn btn-sage btn-sm" onclick="saveTech()">Guardar módulo técnico</button>
      </div>
    </div>

    <!-- ══ MÓDULO EXTERIORES + PARKING ══════════════════════════════════ -->
    <div class="card" style="grid-column:1/-1;border:1px solid rgba(46,184,122,.25);background:rgba(46,184,122,.02)">
      <div class="card-header" style="background:rgba(46,184,122,.05)">
        <div>
          <div class="card-title" style="color:var(--sage)">🌿 Espacios exteriores & 🚗 Parking</div>
          <div class="card-sub">Añade cada elemento con detalle · La IA calcula el coeficiente según orientación, forma y contexto</div>
        </div>
        <span class="tag ts">Impacta en valoración</span>
      </div>
      <div class="card-body">

        <!-- Instrucción -->
        <div style="font-size:12px;color:var(--text2);background:var(--raised);border-radius:8px;padding:10px 12px;margin-bottom:14px;line-height:1.6">
          Añade <strong>cada espacio individualmente</strong>. Dos terrazas = bonus de lujo. Norte no penaliza si hay una sur de igual o mayor tamaño.
          Sube fotos de terraza/jardín en el Paso 2 y pulsa <em>"Evaluar con IA"</em> para autodetectar orientación y forma.
        </div>

        <!-- Botones añadir -->
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">
          ${['terraza','balcon','patio','jardin','trastero'].map(t=>`
          <button class="btn btn-ghost btn-sm" onclick="addExtElement('${t}')" style="font-size:12px;border-color:rgba(46,184,122,.3);color:var(--sage)">
            ${{terraza:'🌿 Terraza',balcon:'🏛️ Balcón',patio:'🏡 Patio',jardin:'🌳 Jardín',trastero:'📦 Trastero'}[t]}
          </button>`).join('')}
        </div>

        <!-- Elementos dinámicos -->
        <div id="ext-elements-list" style="display:flex;flex-direction:column;gap:10px;margin-bottom:14px"></div>
        <div id="ext-elements-empty" style="font-size:12px;color:var(--text3);padding:12px;text-align:center;border:1px dashed var(--line);border-radius:8px">
          Ningún espacio exterior añadido · Pulsa los botones de arriba
        </div>

        <!-- Resumen inteligente -->
        <div id="ext-smart-summary" style="display:none;margin-bottom:14px;padding:14px;background:rgba(46,184,122,.07);border:1px solid rgba(46,184,122,.2);border-radius:10px">
          <div style="font-size:10px;color:var(--sage);font-weight:700;text-transform:uppercase;letter-spacing:1px;margin-bottom:10px">Resumen exteriores</div>
          <div id="ext-smart-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px"></div>
          <div id="ext-luxury-badge" style="display:none;margin-top:10px;padding:8px 12px;background:rgba(200,146,58,.1);border:1px solid rgba(200,146,58,.3);border-radius:7px;font-size:12px;color:var(--gold)"></div>
          <div id="ext-smart-detail" style="margin-top:8px;font-size:11px;color:var(--text3);line-height:1.6"></div>
        </div>

        <!-- PARKING ────────────────────────────────────────────────────── -->
        <div style="border-top:1px solid var(--line);padding-top:14px;margin-bottom:14px">
          <div style="font-size:12px;font-weight:700;color:var(--text);margin-bottom:10px;display:flex;align-items:center;gap:8px">
            🚗 Parking
            <span style="font-size:10px;color:var(--text3);font-weight:400">· El parking puede aportar entre 15.000€ y 60.000€ según tipología y ciudad</span>
          </div>
          <div id="ext-parking-list" style="display:flex;flex-direction:column;gap:8px;margin-bottom:10px"></div>
          <button class="btn btn-ghost btn-sm" onclick="addParkingElement()" style="font-size:12px">🚗 Añadir parking</button>
          <div id="ext-parking-summary" style="display:none;margin-top:10px;padding:10px 12px;background:rgba(61,142,240,.06);border:1px solid rgba(61,142,240,.2);border-radius:8px;font-size:12px;color:var(--sky)"></div>
        </div>

        <!-- Botones acción -->
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-sage btn-sm" onclick="saveExteriorsAndParking()" style="flex:1">✅ Guardar exteriores & parking</button>
          <button class="btn btn-ghost btn-sm" onclick="triggerExtAIAnalysis()" style="flex:1;border-color:rgba(200,146,58,.4);color:var(--gold)">
            🤖 Evaluar fotos con IA
          </button>
        </div>
        <div style="font-size:10px;color:var(--text3);margin-top:6px">
          💡 Sube fotos de terraza/jardín en el Paso 2 antes de evaluar con IA
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header"><div class="card-title">🏢 Edificio</div><span class="tag tk">±10% precisión</span></div>
      <div class="card-body">
        <div class="field-row">
          <div class="field"><label>Estado edificio</label>
            <select id="b-state"><option value="">—</option><option value="excelente">Excelente</option><option value="bueno">Bueno</option><option value="regular">Regular</option><option value="malo">Malo</option></select></div>
          <div class="field"><label>Portal</label>
            <select id="b-portal"><option value="">—</option><option value="lujo">Lujo</option><option value="alto">Alto</option><option value="medio">Medio</option><option value="basico">Básico</option></select></div>
        </div>
        <div class="field-row">
          <div class="field"><label>Comunidad €/mes</label><input type="number" id="b-fee" placeholder="120"></div>
          <div class="field"><label>IBI anual €</label><input type="number" id="b-ibi" placeholder="850"></div>
        </div>
        <div class="checkrow">
          <label><input type="checkbox" id="b-pool"> Piscina</label>
          <label><input type="checkbox" id="b-gym"> Gimnasio</label>
          <label><input type="checkbox" id="b-door"> Portero</label>
        </div>
        <button class="btn btn-sage btn-sm" onclick="saveBuilding()">Guardar módulo edificio</button>
      </div>
    </div>
    <div class="card">
      <div class="card-header"><div class="card-title">📍 Ubicación</div><span class="tag tg">±20% precisión</span></div>
      <div class="card-body">
        <div class="field-row">
          <div class="field"><label>Metro (metros)</label><input type="number" id="l-metro" placeholder="300"></div>
          <div class="field"><label>Supermercado (m)</label><input type="number" id="l-super" placeholder="150"></div>
        </div>
        <div class="field-row">
          <div class="field"><label>Nivel de ruido</label>
            <select id="l-noise"><option value="">—</option><option value="bajo">Bajo</option><option value="medio">Medio</option><option value="alto">Alto</option><option value="muy_alto">Muy alto</option></select></div>
          <div class="field"><label>Tráfico</label>
            <select id="l-traf"><option value="">—</option><option value="bajo">Bajo</option><option value="medio">Medio</option><option value="alto">Alto</option></select></div>
        </div>
        <button class="btn btn-sage btn-sm" onclick="saveLocation()">Guardar módulo ubicación</button>
      </div>
    </div>
    <div class="card">
      <div class="card-header"><div class="card-title">⚠️ Comunidad & Riesgos</div><span class="tag tc">Nuevo</span></div>
      <div class="card-body">
        <div class="field-row">
          <div class="field"><label>¿Tiene ITE?</label>
            <select id="c-ite"><option value="">Desconocido</option><option value="true">Sí</option><option value="false">No</option></select></div>
          <div class="field"><label>Resultado ITE</label>
            <select id="c-iter"><option value="desconocido">Desconocido</option><option value="favorable">Favorable</option><option value="con_deficiencias_leves">Deficiencias leves</option><option value="con_deficiencias_graves">Deficiencias graves</option><option value="desfavorable">Desfavorable</option></select></div>
        </div>
        <div class="field-row">
          <div class="field"><label>¿Obras aprobadas?</label>
            <select id="c-works"><option value="false">No</option><option value="true">Sí</option></select></div>
          <div class="field"><label>Cuota participación (%)</label>
            <input type="number" id="c-pct" placeholder="Ej: 5.5" step="0.1"></div>
        </div>
        <button class="btn btn-sage btn-sm" onclick="saveCommunity()">Analizar riesgo comunidad</button>
      </div>
    </div>
  </div>
  <div style="display:flex;gap:10px">
    <button class="btn btn-ghost btn-sm" onclick="renderStep2()">← Atrás</button>
    <button class="btn btn-primary" onclick="doValuation()" style="flex:1">🏦 Obtener valoración</button>
  </div>`
}

async function saveTech() {
  try {
    await fn('technical-v2', { method:'POST', body:JSON.stringify({
      property_id: currentPropId,
      orientation_main: document.getElementById('t-orient').value||undefined,
      construction_quality: document.getElementById('t-qual').value||undefined,
      heating_type: document.getElementById('t-heat').value||undefined,
      windows_type: document.getElementById('t-win').value||undefined,
      terrace_m2: Number(document.getElementById('ext-terr-m2')?.value)||0,
      terrace_type: Number(document.getElementById('ext-terr-m2')?.value)>0?'terraza_grande':'sin_terraza'
    })})
    notify('✅ Módulo técnico guardado')
  } catch { notify('Error guardando módulo técnico') }
}

function calcExteriorWeighted() {
  const terrM2 = Number(document.getElementById('ext-terr-m2')?.value)||0
  const terrPct = Number(document.getElementById('ext-terr-pct')?.value)||45
  const balcM2 = Number(document.getElementById('ext-balc-m2')?.value)||0
  const balcPct = Number(document.getElementById('ext-balc-pct')?.value)||30
  const patioM2 = Number(document.getElementById('ext-patio-m2')?.value)||0
  const patioPct = Number(document.getElementById('ext-patio-pct')?.value)||25
  const gardM2 = Number(document.getElementById('ext-gard-m2')?.value)||0
  const gardPct = Number(document.getElementById('ext-gard-pct')?.value)||20
  const storM2 = Number(document.getElementById('ext-stor-m2')?.value)||0

  const totalRaw = terrM2 + balcM2 + patioM2 + gardM2 + storM2
  const weighted = Math.round(
    (terrM2 * terrPct/100) +
    (balcM2 * balcPct/100) +
    (patioM2 * patioPct/100) +
    (gardM2 * gardPct/100) +
    (storM2 * 0.50)
  )

  const summary = document.getElementById('ext-summary')
  if (!summary) return
  if (totalRaw === 0) { summary.style.display = 'none'; return }
  summary.style.display = 'block'

  document.getElementById('ext-total-raw').textContent = totalRaw + ' m²'
  document.getElementById('ext-total-weighted').textContent = weighted + ' m² eq.'

  // Estimación impacto en valor (precio mercado por defecto ~5000€/m² interior)
  const pricePerM2 = 5000 // se podría leer del contexto
  const impact = Math.round(weighted * pricePerM2)
  document.getElementById('ext-value-impact').textContent = '+' + impact.toLocaleString('es-ES') + ' €'

  // Detalle
  const parts = []
  if (terrM2 > 0) parts.push(`Terraza ${terrM2}m² → ${Math.round(terrM2*terrPct/100)}m² eq. (${terrPct}%)`)
  if (balcM2 > 0) parts.push(`Balcón ${balcM2}m² → ${Math.round(balcM2*balcPct/100)}m² eq. (${balcPct}%)`)
  if (patioM2 > 0) parts.push(`Patio ${patioM2}m² → ${Math.round(patioM2*patioPct/100)}m² eq. (${patioPct}%)`)
  if (gardM2 > 0) parts.push(`Jardín ${gardM2}m² → ${Math.round(gardM2*gardPct/100)}m² eq. (${gardPct}%)`)
  if (storM2 > 0) parts.push(`Trastero ${storM2}m² → ${Math.round(storM2*0.5)}m² eq. (50%)`)
  document.getElementById('ext-detail-text').textContent = parts.join(' · ')
}

async function saveExteriorSpaces() {
  if (!currentPropId) { notify('Guarda primero los datos del inmueble'); return }
  try {
    const data = {
      terrace_m2: Number(document.getElementById('ext-terr-m2')?.value)||null,
      terrace_shape: document.getElementById('ext-terr-shape')?.value||null,
      terrace_orientation: document.getElementById('ext-terr-orient')?.value||null,
      terrace_is_private: document.getElementById('ext-terr-priv')?.checked,
      terrace_valuation_pct: Number(document.getElementById('ext-terr-pct')?.value)||45,
      balcony_m2: Number(document.getElementById('ext-balc-m2')?.value)||null,
      balcony_count: Number(document.getElementById('ext-balc-count')?.value)||null,
      balcony_orientation: document.getElementById('ext-balc-orient')?.value||null,
      balcony_valuation_pct: Number(document.getElementById('ext-balc-pct')?.value)||30,
      patio_m2: Number(document.getElementById('ext-patio-m2')?.value)||null,
      patio_shape: document.getElementById('ext-patio-shape')?.value||null,
      patio_is_private: document.getElementById('ext-patio-priv')?.checked,
      patio_valuation_pct: Number(document.getElementById('ext-patio-pct')?.value)||25,
      garden_m2: Number(document.getElementById('ext-gard-m2')?.value)||null,
      garden_valuation_pct: Number(document.getElementById('ext-gard-pct')?.value)||20,
      storage_m2: Number(document.getElementById('ext-stor-m2')?.value)||null,
      parking_type: document.getElementById('ext-park-type')?.value||null,
      parking_size: document.getElementById('ext-park-size')?.value||null,
      parking_m2: parseFloat(document.getElementById('ext-park-m2')?.value)||null
    }
    // Limpiar nulls y ceros
    Object.keys(data).forEach(k => { if (data[k] === null || data[k] === 0) delete data[k] })
    await fn('property-api?id=' + currentPropId, { method:'PATCH', body:JSON.stringify(data) })
    notify('✅ Espacios exteriores guardados — impacto incluido en la valoración')
    calcExteriorWeighted()
  } catch(e) { notify('Error: ' + e.message) }
}

async function saveBuilding() {
  try {
    await fn('building-v2', { method:'POST', body:JSON.stringify({
      property_id: currentPropId,
      building_state: document.getElementById('b-state').value||undefined,
      portal_quality: document.getElementById('b-portal').value||undefined,
      community_fees_monthly: Number(document.getElementById('b-fee').value)||undefined,
      ibi_annual: Number(document.getElementById('b-ibi').value)||undefined,
      has_pool: document.getElementById('b-pool').checked,
      has_gym: document.getElementById('b-gym').checked,
      has_doorman: document.getElementById('b-door').checked
    })})
    notify('✅ Módulo edificio guardado')
  } catch { notify('Error guardando edificio') }
}

async function saveLocation() {
  try {
    await fn('location-v2', { method:'POST', body:JSON.stringify({
      property_id: currentPropId,
      metro_distance_m: Number(document.getElementById('l-metro').value)||undefined,
      supermarket_distance_m: Number(document.getElementById('l-super').value)||undefined,
      noise_level: document.getElementById('l-noise').value||undefined,
      traffic_level: document.getElementById('l-traf').value||undefined
    })})
    notify('✅ Módulo ubicación guardado')
  } catch { notify('Error guardando ubicación') }
}

async function saveCommunity() {
  try {
    await fn('community-risk', { method:'POST', body:JSON.stringify({
      property_id: currentPropId,
      ownership_regime: 'division_horizontal',
      has_ite: document.getElementById('c-ite').value==='true'?true:document.getElementById('c-ite').value==='false'?false:null,
      ite_result: document.getElementById('c-iter').value,
      has_approved_works: document.getElementById('c-works').value==='true',
      participation_pct: Number(document.getElementById('c-pct').value)||null
    })})
    notify('✅ Riesgo comunidad analizado')
  } catch { notify('Error analizando comunidad') }
}

async function doValuation() {
  setStep(3)
  document.getElementById('step-content').innerHTML = `<div class="loading-center" style="padding:80px"><div class="spinner" style="width:32px;height:32px;border-width:3px"></div><div style="margin-top:12px;color:var(--text2);font-size:13px">Calculando valoración...</div></div>`
  showBubble('step-alex','Estoy cruzando todos los datos con los precios del mercado de tu zona...', [])
  try {
    // Paywall check
    const perm = await fn('user-plan', { method:'POST', body:JSON.stringify({action:'valuation'}) })
    if (perm?.blocked || (perm && !perm.allowed && perm.reason !== 'free_tier' && perm.reason !== 'paid_credits' && perm.reason !== 'monthly_plan')) {
      showPaywall(perm, 'valuation'); return
    }
    const r = await fn('valuation-v6', { method:'POST', body:JSON.stringify({property_id:currentPropId}) })
    if (r.blocked) { showPaywall(r, 'valuation'); return }
    if (r.result) renderValuationResult(r)
    else throw new Error(r.error || 'Error en valoración')
  } catch(e) {
    document.getElementById('step-content').innerHTML = `<div class="empty"><div class="empty-icon">⚠️</div><div>${e.message}</div><button class="btn btn-ghost btn-sm" onclick="renderStep3()" style="margin-top:12px">← Intentar de nuevo</button></div>`
  }
}

function renderValuationResult(r) {
  const res = r.result
  const adj = r.adjustments
  const prof = r.profitability
  const mods = r.modules
  // Store globally so contract result can use the range
  if (res) {
    window._lastValuationMin = res.final_min
    window._lastValuationMax = res.final_max
    window._lastValuationMid = res.final_mid
  }
  document.getElementById('step-content').innerHTML = `
  <div style="animation:vFade .3s ease">
    <div class="price-hero">
      <div class="price-hero-label">Valoración TasaIA</div>
      <div class="price-hero-value">${fmtEur(res.final_mid)}</div>
      <div class="price-hero-range">${fmtEur(res.final_min)} — ${fmtEur(res.final_max)}</div>
      <div class="price-hero-conf">
        <span class="tag ${res.confidence==='high'?'ts':res.confidence==='medium'?'tg':'tc'}">${res.confidence==='high'?'Alta confianza':res.confidence==='medium'?'Confianza media':'Confianza baja'} · ${res.confidence_score}/100</span>
        <span class="tag tz" style="margin-left:6px">${res.modules_available}/4 módulos</span>
      </div>
    </div>
    <div class="g2">
      <div class="card">
        <div class="card-header"><div class="card-title">Desglose por módulo</div></div>
        <div class="card-body">
          <div style="margin-bottom:10px;font-size:12px;color:var(--text3)">Precio base zona: <strong style="color:var(--text)">${fmtEur(adj?.base_price_eur)}</strong></div>
          ${(adj?.table||[]).map(m=>`
          <div class="score-bar-row">
            <div class="score-bar-label">${m.module}</div>
            <div class="score-bar-track"><div class="score-bar-fill" style="width:${Math.min(100,Math.abs((m.pct||0)*3))}%;background:${(m.eur||0)>=0?'var(--sage)':'var(--coral)'}"></div></div>
            <div class="score-bar-val" style="color:${(m.eur||0)>=0?'var(--sage)':'var(--coral)'}">${(m.eur||0)>=0?'+':''}${fmtEur(m.eur)}</div>
          </div>`).join('')}
          <div style="display:flex;justify-content:space-between;margin-top:12px;padding-top:10px;border-top:1px solid var(--line);font-size:12px">
            <span style="color:var(--text3)">Ajustes módulos</span>
            <span class="mono" style="color:${(adj?.total_adj_eur||0)>=0?'var(--sage)':'var(--coral)'}">
              ${(adj?.total_adj_eur||0)>=0?'+':''}${fmtEur(adj?.total_adj_eur)}
            </span>
          </div>
          ${r.exterior_breakdown ? `
          <div style="margin-top:8px;padding:10px;background:rgba(46,184,122,.05);border-radius:8px;border:1px solid rgba(46,184,122,.15)">
            <div style="font-size:10px;color:var(--sage);text-transform:uppercase;letter-spacing:.7px;font-weight:700;margin-bottom:6px">🌿 Exteriores</div>
            ${(r.exterior_breakdown.details||[]).map(d=>`
            <div style="display:flex;justify-content:space-between;font-size:11.5px;margin-bottom:3px">
              <span style="color:var(--text2)">${{terraza:'Terraza',balcon:'Balcón',patio:'Patio',jardin:'Jardín',trastero:'Trastero'}[d.type]||d.type} ${d.orient||''} ${d.qty>1?d.qty+'×':''} ${d.totalM2||d.m2}m²</span>
              <span style="color:var(--sage);font-weight:600">${d.coeff}% → ${(d.weighted||0).toFixed(1)}m²eq</span>
            </div>`).join('')}
            ${r.exterior_breakdown.luxuryBonus ? '<div style="font-size:11px;color:var(--gold);margin-top:4px">⭐ Bonus lujo — '+r.exterior_breakdown.numTerrazas+' terrazas</div>' : ''}
            <div style="display:flex;justify-content:space-between;font-size:12px;margin-top:6px;padding-top:6px;border-top:1px solid rgba(46,184,122,.15)">
              <span style="color:var(--sage)">Impacto exteriores</span>
              <span style="color:var(--sage);font-weight:700">+${fmtEur(r.exterior_breakdown.impactEur||0)}</span>
            </div>
          </div>` : ''}
          ${r.parking_breakdown?.length ? `
          <div style="margin-top:8px;padding:10px;background:rgba(61,142,240,.05);border-radius:8px;border:1px solid rgba(61,142,240,.15)">
            <div style="font-size:10px;color:var(--sky);text-transform:uppercase;letter-spacing:.7px;font-weight:700;margin-bottom:6px">🚗 Parking</div>
            ${r.parking_breakdown.map(p=>`
            <div style="display:flex;justify-content:space-between;font-size:11.5px;margin-bottom:3px">
              <span style="color:var(--text2)">${p.qty}× ${p.label}</span>
              <span style="color:var(--sky);font-weight:600">+${fmtEur(p.total)}</span>
            </div>`).join('')}
            <div style="display:flex;justify-content:space-between;font-size:12px;margin-top:6px;padding-top:6px;border-top:1px solid rgba(61,142,240,.15)">
              <span style="color:var(--sky)">Total parking</span>
              <span style="color:var(--sky);font-weight:700">+${fmtEur(r.parking_breakdown.reduce((s,p)=>s+p.total,0))}</span>
            </div>
          </div>` : ''}
          <div style="display:flex;justify-content:space-between;margin-top:10px;padding-top:10px;border-top:2px solid var(--line2);font-size:13px;font-weight:700">
            <span style="color:var(--text)">Total ajustes</span>
            <span class="mono" style="color:${((adj?.total_adj_eur||0)+(r.exterior_breakdown?.impactEur||0))>=0?'var(--sage)':'var(--coral)'}">
              +${fmtEur((adj?.total_adj_eur||0)+(r.exterior_breakdown?.impactEur||0)+(r.parking_breakdown?.reduce((s,p)=>s+p.total,0)||0))}
            </span>
          </div>
      </div>
      ${prof ? `
      <div class="card">
        <div class="card-header"><div class="card-title">📈 Tu inversión</div></div>
        <div class="card-body">
          <div style="text-align:center;padding:14px;background:${prof.gross_roi_pct>=0?'rgba(46,184,122,.07)':'rgba(224,86,66,.07)'};border-radius:10px;margin-bottom:14px">
            <div style="font-family:Cormorant Garamond,serif;font-size:32px;font-weight:700;color:${prof.gross_roi_pct>=0?'var(--sage)':'var(--coral)'};">${fmtPct(prof.gross_roi_pct)}</div>
            <div style="font-size:11px;color:var(--text3)">rentabilidad bruta total</div>
            <div style="font-size:13px;margin-top:4px;color:${prof.gross_roi_pct>=0?'var(--sage)':'var(--coral)'};">${prof.gross_roi_pct>=0?'+':''}${fmtEur(prof.gross_profit_eur)}</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:7px">
            ${[['Precio compra + gastos',fmtEur(prof.purchase_total)],['Años en cartera',prof.years_held?.toFixed(1)+' años'],['ROI anual',fmtPct(prof.annual_roi_pct)]].map(([l,v])=>`
            <div style="display:flex;justify-content:space-between;font-size:12.5px"><span style="color:var(--text3)">${l}</span><span class="mono">${v}</span></div>`).join('')}
          </div>
          <div style="margin-top:12px;padding:10px;background:var(--raised);border-radius:8px;font-size:12px;color:var(--cream);font-style:italic;line-height:1.5">${prof.market_note||''}</div>
        </div>
      </div>` : `
      <div class="card">
        <div class="card-header"><div class="card-title">Módulos completados</div></div>
        <div class="card-body">
          ${['técnico','visual IA','ubicación','edificio'].map((m,i)=>{
            const scores=[mods?.technical?.score,mods?.visual?.score,mods?.location?.score,mods?.building?.score]
            const avail=[mods?.technical?.available,mods?.visual?.available,mods?.location?.available,mods?.building?.available]
            return `<div class="score-bar-row">
              <div class="score-bar-label" style="text-transform:capitalize">${m}</div>
              <div class="score-bar-track"><div class="score-bar-fill" style="width:${avail[i]?(scores[i]||0):0}%;background:${avail[i]?'var(--gold)':'var(--line2)'}"></div></div>
              <div class="score-bar-val">${avail[i]?(scores[i]||0)+'/100':'—'}</div>
            </div>`}).join('')}
          <div style="margin-top:12px;font-size:12px;color:var(--text3)">${res.modules_available}/4 módulos · Añade precio de compra para calcular rentabilidad</div>
        </div>
      </div>`}
    </div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px">
      <button class="btn btn-primary" onclick="generatePDF('valuation','${currentPropId}')">📄 Descargar PDF</button>
      <button class="btn btn-ghost btn-sm" onclick="renderStep3()">← Mejorar datos</button>
      <button class="btn btn-ghost btn-sm" onclick="navigate('dashboard')">Ir al inicio</button>
    </div>

    <!-- PANEL DOCUMENTOS USADOS EN LA VALORACIÓN -->
    ${r.documents?.count > 0 ? `
    <div style="margin-top:16px;border:1px solid var(--line2);border-radius:12px;overflow:hidden">
      <div style="padding:12px 14px;background:var(--raised);display:flex;align-items:center;justify-content:space-between">
        <div style="font-size:13px;font-weight:700;color:var(--cream)">
          📎 Documentación aportada (${r.documents.count} doc${r.documents.count>1?'s':''})
        </div>
        <div style="font-size:11.5px;color:var(--sage);font-weight:600">
          +${r.documents.confidence_bonus||0}pts de confianza
        </div>
      </div>
      ${r.documents.summaries?.map(d => `
        <div style="padding:11px 14px;border-top:1px solid var(--line);display:flex;gap:10px;align-items:flex-start">
          <div style="flex-shrink:0">
            <div style="font-size:18px">${d.quality_score>=70?'🟢':d.quality_score>=50?'🟡':d.quality_score>=20?'🟠':'🔴'}</div>
          </div>
          <div style="flex:1">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:3px">
              <span style="font-size:12px;font-weight:600;color:var(--cream)">${(d.type||'documento').replace(/_/g,' ')}</span>
              <span style="font-size:10.5px;color:var(--text3)">${d.file_name||''}</span>
              <span style="font-size:10px;background:rgba(100,149,237,.15);color:var(--sky);padding:1px 7px;border-radius:4px">${d.quality_label||''} ${d.quality_score||0}/100</span>
            </div>
            ${d.summary ? `<div style="font-size:12px;color:var(--text2);line-height:1.5">${d.summary}</div>` : ''}
            ${d.agent_notes ? `<div style="font-size:11.5px;color:var(--gold);margin-top:4px;font-style:italic">🏠 ${d.agent_notes}</div>` : ''}
          </div>
        </div>`).join('')}
      ${r.documents.data_enriched?.length > 0 ? `
      <div style="padding:9px 14px;border-top:1px solid var(--line);background:rgba(46,184,122,.04);font-size:11.5px;color:var(--sage)">
        ✅ Datos enriquecidos con documentos: ${r.documents.data_enriched.map(f => f.replace(/_/g,' ')).join(', ')}
      </div>` : ''}
    </div>` : ''}

    ${/* ── PLANTA ── */ r.floor_signal ? `
    <div class="card" style="margin-top:14px;border:1px solid ${r.floor_signal.factor>0?'rgba(46,184,122,.25)':'rgba(224,86,66,.2)'};background:${r.floor_signal.factor>0?'rgba(46,184,122,.03)':'rgba(224,86,66,.03)'}">
      <div class="card-header">
        <div class="card-title">🏢 Factor planta</div>
        <span class="tag" style="background:${r.floor_signal.factor>0?'rgba(46,184,122,.12)':'rgba(224,86,66,.12)'};color:${r.floor_signal.factor>0?'var(--sage)':'var(--coral)'}">
          Planta ${r.floor_signal.floor}º · ${r.floor_signal.factor>0?'+':''}${(r.floor_signal.factor*100).toFixed(0)}%
        </span>
      </div>
      <div style="padding:12px 16px">
        <div style="font-size:12.5px;color:var(--text2)">${r.floor_signal.note}</div>
        <div style="display:flex;justify-content:space-between;margin-top:8px;padding-top:8px;border-top:1px solid var(--line);font-size:12px">
          <span style="color:var(--text3)">Ajuste por planta</span>
          <span style="font-weight:700;color:${r.floor_signal.factor>0?'var(--sage)':'var(--coral)'}">
            ${r.floor_signal.factor>0?'+':''}${fmtEur(r.floor_signal.adj_eur)}
          </span>
        </div>
      </div>
    </div>` : ''}

    ${/* ── CARGAS FINANCIERAS ── */ r.burden_signal ? `
    <div class="card" style="margin-top:14px;border:1px solid ${r.burden_signal.factor<0?'rgba(224,86,66,.2)':'rgba(46,184,122,.25)'};background:${r.burden_signal.factor<0?'rgba(224,86,66,.03)':'rgba(46,184,122,.03)'}">
      <div class="card-header">
        <div class="card-title">🧾 Cargas financieras</div>
        <span class="tag" style="background:${r.burden_signal.factor<0?'rgba(224,86,66,.12)':'rgba(46,184,122,.12)'};color:${r.burden_signal.factor<0?'var(--coral)':'var(--sage)'}">
          ${r.burden_signal.burden_pct}% del valor · ${r.burden_signal.factor<0?'penalización':'bonus'}
        </span>
      </div>
      <div style="padding:12px 16px">
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px">
          <div style="text-align:center;padding:8px;background:var(--raised);border-radius:8px">
            <div style="font-size:10px;color:var(--text3)">IBI anual</div>
            <div style="font-size:15px;font-weight:700;color:var(--cream)">${fmtEur(r.burden_signal.total_burden_eur - (r.burden_signal.community_monthly_x12||0))}</div>
          </div>
          <div style="text-align:center;padding:8px;background:var(--raised);border-radius:8px">
            <div style="font-size:10px;color:var(--text3)">Comunidad/año</div>
            <div style="font-size:15px;font-weight:700;color:var(--cream)">${fmtEur(r.burden_signal.community_monthly_x12||0)}</div>
          </div>
          <div style="text-align:center;padding:8px;background:var(--raised);border-radius:8px;border:1px solid ${r.burden_signal.factor<0?'rgba(224,86,66,.2)':'rgba(46,184,122,.2)'}">
            <div style="font-size:10px;color:${r.burden_signal.factor<0?'var(--coral)':'var(--sage)'}">Total anual</div>
            <div style="font-size:15px;font-weight:700;color:${r.burden_signal.factor<0?'var(--coral)':'var(--sage)'}">${fmtEur(r.burden_signal.total_burden_eur)}</div>
          </div>
        </div>
        <div style="font-size:12px;color:var(--text2)">${r.burden_signal.note}</div>
        <div style="display:flex;justify-content:space-between;margin-top:8px;padding-top:8px;border-top:1px solid var(--line);font-size:12px">
          <span style="color:var(--text3)">Ajuste por cargas</span>
          <span style="font-weight:700;color:${r.burden_signal.factor<0?'var(--coral)':'var(--sage)'}">
            ${r.burden_signal.factor<0?'':'+'}${fmtEur(r.burden_signal.adj_eur)}
          </span>
        </div>
      </div>
    </div>` : ''}

    ${/* ── RATIO CATASTRAL ── */ r.cadastral_signal?.ratio > 0 ? `
    <div class="card" style="margin-top:14px;border:1px solid ${r.cadastral_signal.alert?'rgba(224,144,32,.25)':'var(--line)'}">
      <div class="card-header">
        <div class="card-title">🏛️ Ratio mercado / catastral</div>
        <span class="tag" style="background:${r.cadastral_signal.alert?'rgba(224,144,32,.12)':'rgba(100,100,100,.1)'};color:${r.cadastral_signal.alert?'var(--amber)':'var(--text3)'}">
          ${r.cadastral_signal.ratio}× el valor catastral
        </span>
      </div>
      <div style="padding:10px 16px 12px">
        <div style="font-size:12px;color:var(--text2)">${r.cadastral_signal.signal}</div>
      </div>
    </div>` : ''}

    ${/* ── PRECIO ANCLA INE ── */ r.anchor ? `
    <div class="card" style="margin-top:14px;border:1px solid rgba(200,146,58,.25);background:rgba(200,146,58,.03)">
      <div class="card-header">
        <div class="card-title">🏛️ Evolución precio desde compra — INE</div>
        <span class="tag" style="background:rgba(200,146,58,.12);color:var(--gold);font-size:10px">${r.anchor.zone}</span>
      </div>
      <div class="card-body">
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:14px">
          <div style="text-align:center;padding:12px;background:var(--raised);border-radius:9px">
            <div style="font-size:10px;color:var(--text3);text-transform:uppercase;letter-spacing:.7px;margin-bottom:4px">Precio compra</div>
            <div style="font-size:18px;font-weight:700;color:var(--cream);font-family:DM Mono,monospace">${fmtEur(r.anchor.original_price)}</div>
            <div style="font-size:10.5px;color:var(--text3)">${r.anchor.original_date?.slice(0,7) || ''} · ${r.anchor.years_held?.toFixed(1)} años</div>
          </div>
          <div style="text-align:center;padding:12px;background:var(--raised);border-radius:9px">
            <div style="font-size:10px;color:var(--text3);text-transform:uppercase;letter-spacing:.7px;margin-bottom:4px">Evolución INE</div>
            <div style="font-size:18px;font-weight:700;color:${r.anchor.ine_evolution_pct>=0?'var(--sage)':'var(--coral)'};font-family:DM Mono,monospace">${r.anchor.ine_evolution_pct>=0?'+':''}${r.anchor.ine_evolution_pct?.toFixed(1)}%</div>
            <div style="font-size:10.5px;color:var(--text3)">${r.anchor.ine_at_purchase?.toFixed(1)} → ${r.anchor.ine_current?.toFixed(1)}</div>
          </div>
          <div style="text-align:center;padding:12px;background:var(--raised);border-radius:9px;border:1px solid rgba(200,146,58,.2)">
            <div style="font-size:10px;color:var(--gold);text-transform:uppercase;letter-spacing:.7px;margin-bottom:4px">Valor ajustado INE</div>
            <div style="font-size:18px;font-weight:700;color:var(--gold);font-family:DM Mono,monospace">${fmtEur(r.anchor.ine_adjusted_value)}</div>
            <div style="font-size:10.5px;color:var(--text3)">precio compra × evolución</div>
          </div>
        </div>
        ${r.anchor.divergence_warning ? `<div style="padding:10px 12px;background:rgba(224,144,32,.08);border:1px solid rgba(224,144,32,.25);border-radius:8px;font-size:11.5px;color:var(--amber)">⚠️ ${r.anchor.divergence_warning}</div>` : ''}
        <div style="font-size:11px;color:var(--text3);margin-top:8px">
          Fuente: INE Índice de Precios de Vivienda (IPV) · Base 100 = Q1 2015 · Confianza <strong style="color:var(--text2)">${r.anchor.confidence}</strong>
        </div>
      </div>
    </div>` : ''}

    ${/* ── ANÁLISIS IA PREMIUM ── */ r.supercalc?.ai_analysis ? `
    <div class="card" style="margin-top:14px">
      <div class="card-header">
        <div class="card-title">🧠 Análisis Premium — Supercalculadora IA</div>
        <span class="tag ts" style="font-size:10px">Gemini 2.5 Flash</span>
      </div>
      <div class="card-body" style="font-size:13px;line-height:1.7">
        ${r.supercalc.ai_analysis}
      </div>
    </div>` : ''}

  </div>`
  if (typeof window._tiEvent === 'function') window._tiEvent('valuation_complete', res.final_mid, {
    confidence: res.confidence_score, version: res.version, modules: res.modules_available
  })
  if (typeof window._tiEvent==='function') window._tiEvent('valuation_complete', res.final_mid, {confidence:res.confidence_score,modules:res.modules_available})
  alexSay(`Valoración completada. El precio central estimado es ${fmtEur(res.final_mid)} con ${res.confidence==='high'?'alta':res.confidence==='medium'?'media':'baja'} confianza. ${prof?`Tu inversión ha generado un ROI de ${fmtPct(prof.gross_roi_pct)}.`:res.modules_available<4?`Completando los ${4-res.modules_available} módulos pendientes puedes mejorar la precisión.`:''}`, ['Descargar PDF','¿Cómo mejorar la valoración?'])

  // Check if user can now list on marketplace
  if (currentPropId) setTimeout(() => checkAndShowListingCTA(currentPropId, res.final_mid), 800)
}
