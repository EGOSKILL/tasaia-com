// ═══════════════════════════════════════════════════════
//  ADMIN — COSTES & INVERSIÓN
// ═══════════════════════════════════════════════════════
async function renderAdminCostes() {
  const mc = document.getElementById('main-content')
  mc.innerHTML = `
  <div class="view">
    <div class="view-head">
      <div class="view-title">💰 Costes & Inversión TasaIA</div>
      <div class="view-sub">Recibos reales del proyecto · 16 mar → hoy · Solo gastos de TasaIA</div>
    </div>
    <div id="costes-body"><div class="loading-center"><div class="spinner"></div></div></div>
  </div>`

  try {
    const resp = await fetch(
      `${BASE}/rest/v1/project_costs?select=*&order=period_start.asc`,
      { headers: { apikey: ANON, Authorization: `Bearer ${TOKEN}` } }
    )
    const costs = resp.ok ? await resp.json() : []

    // Agrupar
    const byCategory = {}
    let grandTotal = 0
    for (const c of costs) {
      if (!byCategory[c.category]) byCategory[c.category] = { items: [], total: 0 }
      byCategory[c.category].items.push(c)
      byCategory[c.category].total += Number(c.amount_eur)
      grandTotal += Number(c.amount_eur)
    }

    const byService = {}
    for (const c of costs) {
      if (!byService[c.service]) byService[c.service] = 0
      byService[c.service] += Number(c.amount_eur)
    }

    const catConfig = {
      infrastructure: { icon: '🏗️', label: 'Infraestructura', color: 'var(--sky)' },
      ai_api:         { icon: '🤖', label: 'APIs de IA',       color: 'var(--sage)' },
      development:    { icon: '👨‍💻', label: 'Desarrollo (Claude.ai)', color: 'var(--gold)' },
    }

    const fmtE = n => Number(n).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '€'

    const infra  = byCategory['infrastructure']?.total || 0
    const dev    = byCategory['development']?.total || 0
    const ai     = byCategory['ai_api']?.total || 0
    const devDays = byCategory['development']?.items?.length || 0

    // ── Aviso coste declarado ──────────────────────────────────────────────
    const declared = 300
    const tracked  = grandTotal
    const untracked = Math.max(0, declared - tracked)

    document.getElementById('costes-body').innerHTML = `

      <!-- Aviso coste real declarado -->
      <div style="background:rgba(224,144,32,.07);border:1px solid rgba(224,144,32,.25);border-radius:10px;padding:14px 16px;margin-bottom:16px;display:flex;align-items:flex-start;gap:12px">
        <span style="font-size:22px">⚠️</span>
        <div style="font-size:12.5px;color:var(--text2);line-height:1.65">
          <strong style="color:var(--amber)">Coste declarado: +300€</strong> — Has indicado que el gasto real supera los 300€.
          Los <strong>${fmtE(tracked)}</strong> aquí reflejados son los costes <em>trazables por recibo</em> identificados (infraestructura, desarrollo Claude.ai).
          La diferencia estimada de <strong style="color:var(--amber)">${fmtE(untracked)}</strong> puede corresponder a llamadas a APIs de Claude durante desarrollo
          (Claude Opus por imágenes, análisis de listados, extracciones de documentos en sesiones de prueba) que no quedaron registradas en esta tabla.
          Para tenerlos exactos: consulta <strong>console.anthropic.com → Usage</strong> y filtra por marzo 2026.
        </div>
      </div>

      <!-- KPIs -->
      <div class="g4" style="margin-bottom:16px">
        <div class="card" style="padding:14px 16px">
          <div style="font-size:10px;color:var(--text3);text-transform:uppercase;letter-spacing:.7px">Rastreado aquí</div>
          <div style="font-size:24px;font-weight:700;color:var(--cream);margin:4px 0">${fmtE(grandTotal)}</div>
          <div style="font-size:11px;color:var(--text3)">16–23 mar 2026 · 8 días</div>
        </div>
        <div class="card" style="padding:14px 16px">
          <div style="font-size:10px;color:var(--text3);text-transform:uppercase;letter-spacing:.7px">Coste mensual fijo</div>
          <div style="font-size:24px;font-weight:700;color:var(--sky);margin:4px 0">${fmtE(infra)}</div>
          <div style="font-size:11px;color:var(--text3)">Supabase + Vercel + Resend + dominio</div>
        </div>
        <div class="card" style="padding:14px 16px">
          <div style="font-size:10px;color:var(--text3);text-transform:uppercase;letter-spacing:.7px">Desarrollo Claude.ai</div>
          <div style="font-size:24px;font-weight:700;color:var(--gold);margin:4px 0">${fmtE(dev)}</div>
          <div style="font-size:11px;color:var(--text3)">${devDays} sesiones · Plan Max 5× ($3.23/día)</div>
        </div>
        <div class="card" style="padding:14px 16px">
          <div style="font-size:10px;color:var(--text3);text-transform:uppercase;letter-spacing:.7px">APIs IA producción</div>
          <div style="font-size:24px;font-weight:700;color:var(--sage);margin:4px 0">${fmtE(ai)}</div>
          <div style="font-size:11px;color:var(--text3)">Gemini 2.5 Flash — gratuito ✅</div>
        </div>
      </div>

      <!-- Barras por servicio -->
      <div class="card" style="margin-bottom:14px">
        <div class="card-header"><div class="card-title">📊 Desglose por servicio (rastreado)</div></div>
        <div style="padding:14px 16px;display:flex;flex-direction:column;gap:8px">
          ${Object.entries(byService).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]).map(([svc, amt]) => {
            const pct = grandTotal > 0 ? (amt / grandTotal * 100) : 0
            const cat = costs.find(c => c.service === svc)?.category
            const col = catConfig[cat]?.color || 'var(--text3)'
            return `
            <div>
              <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:3px">
                <span style="color:var(--text2)">${svc}</span>
                <span style="font-weight:600;color:var(--cream)">${fmtE(amt)} <span style="color:var(--text3);font-weight:400">(${pct.toFixed(1)}%)</span></span>
              </div>
              <div style="height:6px;background:var(--line);border-radius:3px;overflow:hidden">
                <div style="width:${pct}%;height:100%;background:${col};border-radius:3px"></div>
              </div>
            </div>`
          }).join('')}
        </div>
      </div>

      <!-- Detalle por categoría -->
      ${Object.entries(byCategory).map(([cat, { items, total }]) => {
        const cfg = catConfig[cat] || { icon: '💼', label: cat, color: 'var(--text2)' }
        return `
        <div class="card" style="margin-bottom:12px">
          <div class="card-header">
            <div class="card-title">${cfg.icon} ${cfg.label}</div>
            <span style="font-size:13px;font-weight:700;color:${cfg.color}">${fmtE(total)}</span>
          </div>
          <div style="overflow-x:auto">
            <table style="width:100%;border-collapse:collapse;font-size:12px">
              <thead>
                <tr style="background:var(--raised)">
                  <th style="text-align:left;padding:8px 14px;color:var(--text3);font-weight:600">Servicio / Descripción</th>
                  <th style="text-align:left;padding:8px;color:var(--text3);font-weight:600">Fecha</th>
                  <th style="text-align:left;padding:8px;color:var(--text3);font-weight:600">Tipo</th>
                  <th style="text-align:right;padding:8px 14px;color:var(--text3);font-weight:600">Importe</th>
                </tr>
              </thead>
              <tbody>
                ${items.map((c, i) => `
                <tr style="border-top:1px solid var(--line);${i%2===0?'':'background:rgba(255,255,255,.02)'}">
                  <td style="padding:9px 14px">
                    <div style="font-weight:600;color:var(--cream)">${c.service}</div>
                    <div style="color:var(--text3);font-size:11px;margin-top:1px">${c.description||''}</div>
                    ${c.notes?`<div style="color:var(--text3);font-size:10.5px;margin-top:1px;font-style:italic">${c.notes}</div>`:''}
                  </td>
                  <td style="padding:9px 8px;color:var(--text2);white-space:nowrap;font-size:11px">${c.period_start}</td>
                  <td style="padding:9px 8px">
                    <span style="font-size:10.5px;padding:2px 7px;border-radius:4px;${c.billing_type==='monthly'?'background:rgba(100,149,237,.15);color:var(--sky)':c.billing_type==='usage'?'background:rgba(46,184,122,.15);color:var(--sage)':'background:rgba(200,146,58,.15);color:var(--gold)'}">
                      ${c.billing_type==='monthly'?'🔄 mensual':c.billing_type==='usage'?'📊 uso':'1× único'}
                    </span>
                  </td>
                  <td style="padding:9px 14px;text-align:right;font-weight:700;color:${Number(c.amount_eur)===0?'var(--text3)':'var(--cream)'}">${Number(c.amount_eur)===0?'€0 gratuito':fmtE(c.amount_eur)}</td>
                </tr>`).join('')}
              </tbody>
              <tfoot>
                <tr style="border-top:2px solid var(--line2)">
                  <td colspan="3" style="padding:9px 14px;font-weight:700;color:var(--text2)">Subtotal ${cfg.label}</td>
                  <td style="padding:9px 14px;text-align:right;font-weight:700;color:${cfg.color}">${fmtE(total)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>`
      }).join('')}

      <!-- Nota -->
      <div style="background:rgba(200,146,58,.06);border:1px solid rgba(200,146,58,.15);border-radius:10px;padding:14px 16px;font-size:12px;color:var(--text2);line-height:1.7">
        <div style="font-weight:700;color:var(--gold);margin-bottom:8px">📋 Metodología · Lo que está y lo que falta</div>
        <div><strong>Supabase Pro:</strong> $25/mes factura oficial.</div>
        <div><strong>Vercel Pro:</strong> $20/mes factura oficial.</div>
        <div><strong>Resend Starter:</strong> $20/mes factura oficial — dominio pendiente de verificar.</div>
        <div><strong>Claude.ai Max 5×:</strong> $100/mes ÷ 31 días = $3.23/sesión = 2.99€. 8 sesiones identificadas (16–23 mar).</div>
        <div><strong>Gemini API (producción):</strong> €0 — free tier. Migración completa 22/03/2026.</div>
        <div><strong style="color:var(--amber)">⚠️ No rastreado:</strong> Llamadas API Claude durante desarrollo (imágenes, docs, listings en pruebas). 
          Estima real en <a href="https://console.anthropic.com" target="_blank" style="color:var(--amber)">console.anthropic.com → Usage</a>.
          Con Claude Opus a $15/MTok entrada + $75/MTok salida, unas pocas decenas de llamadas largas suman fácil $100–200.
        </div>
      </div>
    `
  } catch(e) {
    document.getElementById('costes-body').innerHTML = `<div class="empty"><div class="empty-icon">⚠️</div><div>${e.message}</div></div>`
  }
}


// ══════════════════════════════════════════════════════════════════════════════

// Mapa de campos Catastro → IDs de formulario existentes
const CATASTRO_FIELD_MAP = {
  built_area_m2:        'p-m2',       // superficie útil → m² ya existente
  year_built:           'p-year',     // año construcción → campo ya existente
  municipality:         'p-district', // municipio → distrito (fallback)
  // Campos nuevos opcionales (se guardan pero no tienen input visible)
  cadastral_reference:  null,         // solo metadata
  province:             null,
  latitude:             null,
  longitude:            null,
}

// ─────────────────────────────────────────────────────────────────────────────
// FUNCIÓN PRINCIPAL — llamada por el botón "Buscar →"
// ─────────────────────────────────────────────────────────────────────────────
async function runCatastroAutofill() {
  const addrInput = document.getElementById('p-catastro-addr')
  const btn       = document.getElementById('catastro-btn')
  const resultEl  = document.getElementById('catastro-result')
  if (!addrInput || !resultEl) return

  const address = addrInput.value.trim()
  if (!address || address.length < 8) {
    showCatastroResult('error', '⚠️ Introduce una dirección completa (calle, número, ciudad)')
    return
  }

  // Loading state
  btn.disabled = true
  btn.textContent = '⏳ Consultando...'
  resultEl.style.display = 'none'

  try {
    // Leer planta/puerta/escalera si el usuario los introdujo
  const floorVal = document.getElementById('p-catastro-floor')?.value?.trim() || ''
  const doorVal  = document.getElementById('p-catastro-door')?.value?.trim()  || ''
  const escVal   = document.getElementById('p-catastro-esc')?.value?.trim()   || ''

  const res = await fn('cadastre-autofill', {data: {
        address,
        floor:     floorVal || undefined,
        door:      doorVal  || undefined,
        staircase: escVal   || undefined,
        save_to_property: false
      }})

    btn.disabled = false
    btn.textContent = 'Buscar →'

    const data = res.data
    if (!data || res.error) throw new Error(res.error?.message || 'Error de conexión')

    if (!data.success || !data.cadastre_reference) {
      showCatastroResult('warn',
        `⚠️ No se encontró referencia catastral para esa dirección.<br>
        <span style="color:var(--text3)">Puedes rellenar los datos manualmente o probar con otra dirección.</span>
        ${data.hint ? `<br><a href="https://www.sedecatastro.gob.es" target="_blank" style="color:var(--sky)">Buscar en Catastro →</a>` : ''}`)
      return
    }

    // Apply autofill to existing form fields
    const filled = applyCatastroAutofill(data)

    // Show success summary
    showCatastroResult('success', buildCatastroSummary(data, filled))

    // Save metadata for later persist
    window._catastroAutofillData = data

  } catch(e) {
    btn.disabled = false
    btn.textContent = 'Buscar →'
    showCatastroResult('error', `❌ Error al consultar Catastro: ${e.message}`)
    console.error('Catastro autofill error:', e)
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Rellena los campos existentes del formulario con los datos de Catastro
// Solo rellena si el campo está VACÍO — no sobreescribe datos manuales
// Devuelve lista de campos rellenados
// ─────────────────────────────────────────────────────────────────────────────
function applyCatastroAutofill(data) {
  const af = data.autofill || {}
  const filled = []

  for (const [catKey, fieldId] of Object.entries(CATASTRO_FIELD_MAP)) {
    if (!fieldId) continue
    const val = af[catKey]
    if (!val) continue

    const el = document.getElementById(fieldId)
    if (!el) continue

    const currentVal = el.value?.toString().trim()
    if (currentVal && currentVal !== '0') continue  // no overwrite

    el.value = val
    // Add subtle autofill highlight (fades after 3s)
    el.style.borderColor = 'var(--gold)'
    el.style.background = 'rgba(200,146,58,.06)'
    setTimeout(() => {
      el.style.borderColor = ''
      el.style.background = ''
    }, 3000)
    filled.push(catKey)
  }

  // Special: city select — try to match municipality
  if (af.municipality) {
    const cityEl = document.getElementById('p-city')
    if (cityEl && !cityEl.value) {
      const mun = af.municipality.toLowerCase()
      const options = [...cityEl.options]
      const match = options.find(o => o.value.toLowerCase().includes(mun) || mun.includes(o.value.toLowerCase()))
      if (match) { cityEl.value = match.value; filled.push('municipality→city') }
    }
  }

  // Special: district from normalized address if district is empty
  if (data.normalized_address && !document.getElementById('p-district')?.value?.trim()) {
    // Don't fill district from catastro — too imprecise (it gives municipality, not neighborhood)
  }

  return filled
}

// ─────────────────────────────────────────────────────────────────────────────
// Show result in the UI box
// ─────────────────────────────────────────────────────────────────────────────
function showCatastroResult(type, html) {
  const el = document.getElementById('catastro-result')
  if (!el) return
  const colors = {
    success: { bg: 'rgba(46,184,122,.08)',  border: 'rgba(46,184,122,.25)',  text: 'var(--sage)' },
    warn:    { bg: 'rgba(200,146,58,.08)',  border: 'rgba(200,146,58,.25)',  text: 'var(--gold)' },
    error:   { bg: 'rgba(224,86,66,.08)',   border: 'rgba(224,86,66,.25)',   text: 'var(--coral)' },
  }
  const c = colors[type] || colors.warn
  el.style.display = ''
  el.style.background = c.bg
  el.style.border = `1px solid ${c.border}`
  el.style.color = c.text
  el.style.borderRadius = '8px'
  el.style.padding = '10px 12px'
  el.style.lineHeight = '1.5'
  el.innerHTML = html
}

// ─────────────────────────────────────────────────────────────────────────────
// Build the success summary card
// ─────────────────────────────────────────────────────────────────────────────
function buildCatastroSummary(data, filled) {
  const af = data.autofill || {}
  const conf = Math.round((data.confidence || 0) * 100)
  const refShort = data.cadastre_reference
    ? data.cadastre_reference.substring(0, 7) + '...' + data.cadastre_reference.slice(-4)
    : '—'

  const pu = data.parsed_unit || {}
  const unitStr = [
    pu.floor     && `Planta ${pu.floor}`,
    pu.door      && `Puerta ${pu.door}`,
    pu.staircase && `Esc ${pu.staircase}`,
    pu.block     && `Bloque ${pu.block}`,
  ].filter(Boolean).join(' · ')

  const rows = [
    af.cadastral_reference && `<div>📋 Ref. catastral: <strong style="font-family:DM Mono,monospace">${data.cadastre_reference}</strong></div>`,
    unitStr                && `<div>🏠 Unidad: <strong>${unitStr}</strong></div>`,
    af.built_area_m2       && `<div>📐 Superficie: <strong>${af.built_area_m2} m²</strong></div>`,
    af.year_built          && `<div>📅 Año: <strong>${af.year_built}</strong> (${new Date().getFullYear() - af.year_built} años)</div>`,
    af.municipality        && `<div>📍 Municipio: <strong>${af.municipality}</strong></div>`,
    af.cadastral_use       && `<div>🏢 Uso: <strong>${af.cadastral_use}</strong></div>`,
    data.hint              && `<div style="color:var(--amber);margin-top:4px">💡 ${data.hint}</div>`,
  ].filter(Boolean).join('')

  return `
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
      <span style="font-weight:700">✅ Datos obtenidos de Catastro</span>
      <span style="font-size:10px;background:rgba(46,184,122,.15);padding:2px 7px;border-radius:10px">${conf}% confianza</span>
      ${data.warning ? `<span style="font-size:10px;color:var(--gold)">${data.warning}</span>` : ''}
    </div>
    <div style="font-size:11.5px;line-height:1.8">${rows}</div>
    ${filled.length > 0
      ? `<div style="margin-top:8px;font-size:10.5px;color:var(--text3);border-top:1px solid rgba(46,184,122,.15);padding-top:6px">
           Campos autorellenados: ${filled.map(f => f.replace('→', '→')).join(', ')} · 
           <em>Pendiente de revisión — puedes corregirlos manualmente</em>
         </div>`
      : `<div style="margin-top:6px;font-size:10.5px;color:var(--text3)">Los campos ya tenían datos — no se sobreescribieron</div>`
    }
    <div style="margin-top:6px;font-size:10px;color:var(--text3)">
      Fuente: Dirección Electrónica del Catastro (sede.catastro.gob.es) · ${new Date().toLocaleDateString('es-ES')}
    </div>`
}

// ─────────────────────────────────────────────────────────────────────────────
// Enrich property save — adds catastro metadata to the payload
// Call this from createProperty() when saving
// ─────────────────────────────────────────────────────────────────────────────
function getCatastroEnrichment() {
  const d = window._catastroAutofillData
  if (!d || !d.success) return {}
  return {
    cadastral_reference:  d.autofill?.cadastral_reference  || null,
    address_normalized:   d.normalized_address              || null,
    autofill_source:      'catastro',
    autofill_fields:      Object.keys(d.autofill || {}),
    autofill_confidence:  d.confidence                     || null,
    autofill_queried_at:  d.queried_at                     || null,
    needs_user_review:    true,
    latitude:             d.autofill?.latitude              || null,
    longitude:            d.autofill?.longitude             || null,
    province:             d.autofill?.province              || null,
    municipality:         d.autofill?.municipality          || null,
    cadastral_use:        d.autofill?.cadastral_use         || null,
    cadastral_class:      d.autofill?.cadastral_class       || null,
    plot_area_m2:         d.autofill?.plot_area_m2          || null,
  }
}
function startWithData() {
  const mc = document.getElementById('main-content')
  mc.innerHTML = `
  <div class="view">
    <div id="step-alex"></div>
    <div class="view-head"><div class="view-title">Valorar mi propiedad</div><div class="view-sub">Mr. House te guía en cada paso — autoguardado activo</div></div>
    <div class="steps" id="steps-bar">
      ${['Datos básicos','Fotos','Módulos','Resultado'].map((s,i)=>`
      <div class="step ${i===0?'active':'pending'}" id="step-dot-${i}">
        <div class="step-dot ${i===0?'active':'pending'}" id="step-circle-${i}">${i+1}</div>
        <div class="step-lbl">${s}</div>
      </div>`).join('')}
    </div>
    <div id="step-content"></div>
  </div>`
  showBubble('step-alex','Rellena los datos básicos del inmueble. Autoguardo tu progreso cada vez que cambies un campo — puedes salir y volver cuando quieras.',['¿Qué es el autoguardado?'])
  renderStep1()
  setTimeout(() => { addDraftIndicatorToForm(); hookFormAutoSave() }, 300)
}

