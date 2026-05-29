// ═══════════════════════════════════════════════════════════════════════════
//  RENDER PRINCIPAL — tarjeta ITE en la calculadora
// ═══════════════════════════════════════════════════════════════════════════
async function renderIteModule(container, { address, municipality, province, postalCode, cadastralRef, propertyId, buildingYear } = {}) {
  if (!container) return

  // Estado inicial — formulario de consulta
  container.innerHTML = `
  <div style="background:var(--surface);border:1px solid var(--line);border-radius:13px;overflow:hidden">

    <!-- Header -->
    <div style="background:linear-gradient(135deg,rgba(26,195,226,.08),rgba(46,184,122,.05));border-bottom:1px solid var(--line);padding:14px 16px;display:flex;align-items:center;gap:10px">
      <div style="width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,var(--sky),#0ea5e9);display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0">🏛️</div>
      <div style="flex:1">
        <div style="font-size:14px;font-weight:700;color:var(--cream)">Riesgo ITE / IEE</div>
        <div style="font-size:11.5px;color:var(--text3)">Inspección Técnica de Edificios · Fuentes oficiales</div>
      </div>
      <div id="ite-status-badge" style="font-size:10.5px;color:var(--text3);background:var(--raised);padding:3px 9px;border-radius:20px">Sin consultar</div>
    </div>

    <!-- Formulario de consulta -->
    <div style="padding:14px 16px" id="ite-form-section">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">
        <div style="grid-column:1/-1">
          <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:3px">Dirección del edificio *</label>
          <input type="text" id="ite-address" value="${address||''}" placeholder="Ej: Calle Espriu 45, Barcelona"
            style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:8px 11px;border-radius:8px;font-size:13px;outline:none;font-family:DM Sans,sans-serif">
        </div>
        <div>
          <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:3px">Municipio *</label>
          <input type="text" id="ite-municipality" value="${municipality||''}" placeholder="Barcelona, Madrid..."
            style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:8px 11px;border-radius:8px;font-size:13px;outline:none;font-family:DM Sans,sans-serif">
        </div>
        <div>
          <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:3px">Año construcción</label>
          <input type="number" id="ite-year" value="${buildingYear||''}" placeholder="1975"
            style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:8px 11px;border-radius:8px;font-size:13px;outline:none;font-family:DM Sans,sans-serif">
        </div>
      </div>

      <!-- Advertencia clave -->
      <div style="background:rgba(239,159,39,.07);border:1px solid rgba(239,159,39,.2);border-radius:8px;padding:9px 11px;margin-bottom:12px;font-size:11.5px;color:var(--text2);line-height:1.5">
        ⚖️ <strong style="color:var(--amber)">Regla ITE:</strong> La ausencia de dato oficial <strong>nunca</strong> se trata como favorable. Edificios &gt;45 años tienen ITE obligatoria.
      </div>

      <div style="display:flex;gap:8px">
        <button onclick="runIteQuery()" id="ite-query-btn"
          style="flex:1;padding:10px;background:linear-gradient(135deg,var(--sky),#0ea5e9);border:none;border-radius:8px;font-size:13px;font-weight:700;color:#fff;cursor:pointer;font-family:DM Sans,sans-serif">
          🔍 Consultar ITE oficial
        </button>
        <button onclick="showIteManualForm()" id="ite-manual-btn"
          style="padding:10px 14px;background:transparent;border:1px solid var(--line2);border-radius:8px;font-size:12px;color:var(--text2);cursor:pointer;font-family:DM Sans,sans-serif"
          title="Introducir datos manualmente desde documento">
          📄 Tengo el informe
        </button>
      </div>

      <div id="ite-error" style="display:none;margin-top:8px;padding:8px 10px;background:rgba(224,86,66,.1);border-radius:7px;font-size:12px;color:var(--coral)"></div>
    </div>

    <!-- Resultado (oculto hasta consulta) -->
    <div id="ite-result-section" style="display:none"></div>

    <!-- Formulario manual (oculto) -->
    <div id="ite-manual-section" style="display:none;padding:14px 16px;border-top:1px solid var(--line)">
      ${renderIteManualForm()}
    </div>

  </div>`

  // Store params for query
  window._iteParams = { address, municipality, province, postalCode, cadastralRef, propertyId, buildingYear }

  // Auto-load if ya tenemos property_id con registro
  if (propertyId) {
    try {
      const existing = await iteFetch({ action:'get_record', property_id: propertyId })
      if (existing?.record?.status && existing.record.status !== 'sin_dato') {
        displayIteResult(container, existing.record)
      }
    } catch {}
  }
}

// ── Formulario de validación manual ──────────────────────────────────────
function renderIteManualForm() {
  return `
  <div style="font-size:12.5px;font-weight:600;color:var(--cream);margin-bottom:10px">📄 Validación por documento</div>
  <div style="font-size:11.5px;color:var(--text2);margin-bottom:12px;line-height:1.5">
    Si tienes el informe ITE oficial, indícanos el resultado. Lo registraremos con origen "documento usuario" (confianza 70%).
  </div>
  <div style="display:grid;gap:8px;margin-bottom:12px">
    <div>
      <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:3px">Estado ITE según tu documento</label>
      <select id="ite-manual-status"
        style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:8px 11px;border-radius:8px;font-size:13px;outline:none;font-family:DM Sans,sans-serif">
        <option value="">— Selecciona —</option>
        <option value="favorable">✅ Favorable</option>
        <option value="favorable_leve">⚠️ Favorable con deficiencias leves</option>
        <option value="desfavorable">🔴 Desfavorable (deficiencias graves)</option>
        <option value="pendiente">⏳ Pendiente / no presentada</option>
        <option value="vencimiento_proximo">📅 Próxima a vencer</option>
        <option value="no_aplica">ℹ️ Edificio exento / no aplica</option>
      </select>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
      <div>
        <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:3px">Fecha inspección</label>
        <input type="date" id="ite-manual-date"
          style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:8px 11px;border-radius:8px;font-size:12px;outline:none">
      </div>
      <div>
        <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:3px">Nº expediente (opcional)</label>
        <input type="text" id="ite-manual-exp" placeholder="Ej: ITE/2022/001234"
          style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:8px 11px;border-radius:8px;font-size:12px;outline:none;font-family:DM Sans,sans-serif">
      </div>
    </div>
  </div>
  <div style="display:flex;gap:8px">
    <button onclick="submitIteManual()"
      style="flex:1;padding:10px;background:linear-gradient(135deg,var(--gold),var(--gold2));border:none;border-radius:8px;font-size:13px;font-weight:700;color:#000;cursor:pointer;font-family:DM Sans,sans-serif">
      Guardar validación manual
    </button>
    <button onclick="document.getElementById('ite-manual-section').style.display='none'"
      style="padding:10px 12px;background:transparent;border:1px solid var(--line2);border-radius:8px;font-size:12px;color:var(--text3);cursor:pointer">
      Cancelar
    </button>
  </div>`
}

// ── Ejecutar consulta ─────────────────────────────────────────────────────
async function runIteQuery() {
  const btn   = document.getElementById('ite-query-btn')
  const err   = document.getElementById('ite-error')
  const addr  = document.getElementById('ite-address')?.value?.trim()
  const muni  = document.getElementById('ite-municipality')?.value?.trim()
  const year  = parseInt(document.getElementById('ite-year')?.value || '0') || null

  if (!addr) { if(err){ err.style.display='block'; err.textContent='La dirección es obligatoria' }; return }
  if (!muni) { if(err){ err.style.display='block'; err.textContent='El municipio es obligatorio' }; return }
  if (err) err.style.display = 'none'
  if (btn) { btn.disabled=true; btn.textContent='⏳ Consultando fuentes oficiales...' }

  try {
    const params = window._iteParams || {}
    const result = await iteFetch({
      action: 'query',
      address: addr,
      municipality: muni,
      province: params.province || null,
      postal_code: params.postalCode || null,
      cadastral_reference: params.cadastralRef || null,
      property_id: params.propertyId || null,
      building_year: year || params.buildingYear || null,
    })

    if (result?.error) throw new Error(result.error)

    const container = document.getElementById('ite-form-section')?.closest('[style*="border-radius:13px"]')
    displayIteResult(container, result)

  } catch(e) {
    if (btn) { btn.disabled=false; btn.textContent='🔍 Consultar ITE oficial' }
    if (err) { err.style.display='block'; err.textContent='Error: '+(e.message||'desconocido') }
  }
}

// ── Mostrar resultado ─────────────────────────────────────────────────────
function displayIteResult(container, data) {
  const resultEl = container?.querySelector('#ite-result-section') || document.getElementById('ite-result-section')
  const formEl   = container?.querySelector('#ite-form-section')   || document.getElementById('ite-form-section')
  const badgeEl  = container?.querySelector('#ite-status-badge')   || document.getElementById('ite-status-badge')

  if (!resultEl) return

  const status   = data.status || 'sin_dato'
  const meta     = ITE_STATUS_META[status] || ITE_STATUS_META.sin_dato
  const score    = data.ite_risk_score ?? 50
  const riskC    = RISK_COLORS(score)
  const conf     = data.confidence_score ?? 0

  // Actualizar badge
  if (badgeEl) {
    badgeEl.textContent = meta.label
    badgeEl.style.background = meta.bg
    badgeEl.style.color = meta.color
  }

  // Colapsar formulario
  if (formEl) formEl.style.display = 'none'

  resultEl.style.display = 'block'
  resultEl.innerHTML = `
  <div style="padding:14px 16px">

    <!-- Estado principal -->
    <div style="background:${meta.bg};border:1px solid ${meta.color}40;border-radius:10px;padding:14px 16px;margin-bottom:14px">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
        <span style="font-size:26px">${meta.icon}</span>
        <div style="flex:1">
          <div style="font-size:15px;font-weight:700;color:${meta.color}">${meta.label}</div>
          <div style="font-size:11.5px;color:var(--text2)">${data.municipality || '—'} · ${data.address || '—'}</div>
        </div>
        ${data.from_cache ? '<span style="font-size:9.5px;background:rgba(255,255,255,.08);color:var(--text3);padding:2px 8px;border-radius:5px">📦 Caché</span>' : ''}
      </div>

      <!-- Detalles fecha / expediente -->
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:6px">
        ${data.inspection_date ? `
        <div style="background:rgba(0,0,0,.15);border-radius:7px;padding:8px 10px">
          <div style="font-size:9.5px;color:var(--text3)">Fecha inspección</div>
          <div style="font-size:12px;font-weight:600;color:var(--text)">${new Date(data.inspection_date).toLocaleDateString('es-ES')}</div>
        </div>` : ''}
        ${data.expiry_date ? `
        <div style="background:rgba(0,0,0,.15);border-radius:7px;padding:8px 10px">
          <div style="font-size:9.5px;color:var(--text3)">Vencimiento</div>
          <div style="font-size:12px;font-weight:600;color:${new Date(data.expiry_date)<new Date()?'var(--coral)':'var(--text)'}">${new Date(data.expiry_date).toLocaleDateString('es-ES')}</div>
        </div>` : ''}
        ${data.expedient_number ? `
        <div style="background:rgba(0,0,0,.15);border-radius:7px;padding:8px 10px">
          <div style="font-size:9.5px;color:var(--text3)">Expediente</div>
          <div style="font-size:11px;font-weight:600;color:var(--text);font-family:DM Mono,monospace">${data.expedient_number}</div>
        </div>` : ''}
        ${data.inspection_type ? `
        <div style="background:rgba(0,0,0,.15);border-radius:7px;padding:8px 10px">
          <div style="font-size:9.5px;color:var(--text3)">Tipo</div>
          <div style="font-size:12px;font-weight:600;color:var(--sky)">${data.inspection_type}</div>
        </div>` : ''}
      </div>

      ${data.obligatory ? `
      <div style="margin-top:8px;font-size:11.5px;color:var(--amber)">
        ⚖️ ${data.obligatory_reason}
      </div>` : ''}
    </div>

    <!-- Score de riesgo ITE -->
    <div style="background:var(--raised);border:1px solid var(--line);border-radius:10px;padding:12px 14px;margin-bottom:14px">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
        <div style="font-size:12px;font-weight:600;color:var(--text2)">Score de riesgo ITE</div>
        <div style="display:flex;align-items:center;gap:6px">
          <span style="font-family:'Cormorant Garamond',Georgia,serif;font-size:24px;font-weight:700;color:${riskC.bar}">${score}</span>
          <span style="font-size:11px;color:${riskC.text}">/100 · ${riskC.label}</span>
        </div>
      </div>
      <!-- Barra de riesgo -->
      <div style="height:8px;background:var(--line);border-radius:4px;overflow:hidden;margin-bottom:10px">
        <div style="width:${score}%;height:100%;background:${riskC.bar};border-radius:4px;transition:width .6s ease"></div>
      </div>
      <!-- Escala -->
      <div style="display:flex;justify-content:space-between;font-size:9.5px;color:var(--text3)">
        <span>0 · Sin riesgo</span><span>25 · Bajo</span><span>50 · Moderado</span><span>75 · Alto</span><span>100</span>
      </div>
    </div>

    <!-- Impacto sobre la valoración -->
    <div style="background:var(--raised);border:1px solid var(--line);border-radius:10px;padding:12px 14px;margin-bottom:14px">
      <div style="font-size:11.5px;font-weight:600;color:var(--text2);margin-bottom:10px">💰 Impacto en la operación</div>
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px">

        <div style="background:var(--deep);border-radius:8px;padding:10px">
          <div style="font-size:9.5px;color:var(--text3);margin-bottom:3px">Ajuste valoración IA</div>
          <div style="font-size:16px;font-weight:700;color:${data.valuation_impact_pct>=0?'var(--sage)':'var(--coral)'}">
            ${data.valuation_impact_pct>=0?'+':''}${data.valuation_impact_pct?.toFixed(1)||'0'}%
          </div>
          <div style="font-size:10px;color:var(--text3)">${data.valuation_impact_pct>0?'ITE reciente aumenta confianza':data.valuation_impact_pct<0?'Penalización por riesgo constructivo':'Sin ajuste'}</div>
        </div>

        <div style="background:var(--deep);border-radius:8px;padding:10px">
          <div style="font-size:9.5px;color:var(--text3);margin-bottom:3px">Margen negociación extra</div>
          <div style="font-size:16px;font-weight:700;color:${data.negotiation_margin_add>0?'var(--gold)':'var(--text2)'}">
            ${data.negotiation_margin_add>0?'+':''}${data.negotiation_margin_add?.toFixed(1)||'0'}%
          </div>
          <div style="font-size:10px;color:var(--text3)">${data.negotiation_margin_add>0?'Argumento negociador del comprador':'Sin impacto en negociación'}</div>
        </div>

        <div style="background:var(--deep);border-radius:8px;padding:10px">
          <div style="font-size:9.5px;color:var(--text3);margin-bottom:3px">Liquidez del activo</div>
          <div style="font-size:13px;font-weight:600;color:${
            data.liquidity_impact==='positivo'?'var(--sage)':
            data.liquidity_impact==='muy_negativo'?'var(--coral)':
            data.liquidity_impact==='negativo'?'var(--amber)':'var(--text2)'}">${
            data.liquidity_impact==='positivo'?'📈 Positiva':
            data.liquidity_impact==='negativo'?'📉 Negativa':
            data.liquidity_impact==='muy_negativo'?'🚫 Muy negativa':'➡️ Neutra'}</div>
        </div>

        <div style="background:var(--deep);border-radius:8px;padding:10px">
          <div style="font-size:9.5px;color:var(--text3);margin-bottom:3px">Riesgo comprador</div>
          <div style="font-size:13px;font-weight:600;color:${
            data.buyer_risk_level==='bajo'?'var(--sage)':
            data.buyer_risk_level==='muy_alto'?'var(--coral)':
            data.buyer_risk_level==='alto'?'var(--amber)':'var(--text2)'}">${
            {'bajo':'🟢 Bajo','medio':'🟡 Medio','alto':'🟠 Alto','muy_alto':'🔴 Muy alto'}[data.buyer_risk_level]||'—'}</div>
        </div>
      </div>

      <!-- Deficiencias si hay -->
      ${data.deficiencies?.length ? `
      <div style="margin-top:10px;padding:8px 10px;background:rgba(224,86,66,.07);border:1px solid rgba(224,86,66,.2);border-radius:7px">
        <div style="font-size:11px;font-weight:600;color:var(--coral);margin-bottom:5px">⚠️ Deficiencias registradas (${data.deficiencies.length})</div>
        ${data.deficiencies.slice(0,3).map(d=>
          `<div style="font-size:11px;color:var(--text2);padding:2px 0;border-bottom:1px solid rgba(255,255,255,.04)">${d.desc||d.tipo||JSON.stringify(d)}</div>`
        ).join('')}
        ${data.deficiencies.length>3?`<div style="font-size:10.5px;color:var(--text3);margin-top:3px">+${data.deficiencies.length-3} más...</div>`:''}
      </div>` : ''}
    </div>

    <!-- Fuente de datos -->
    <div style="background:rgba(255,255,255,.02);border:1px solid var(--line);border-radius:9px;padding:10px 12px;margin-bottom:12px">
      <div style="font-size:10.5px;color:var(--text3);margin-bottom:6px">📡 Trazabilidad de la consulta</div>
      <div style="display:flex;flex-direction:column;gap:3px">
        ${[
          ['Fuente', data.source_name||'—'],
          ['Método', data.source_method||'—'],
          ['Confianza', `${data.confidence_score||0}% — ${data.confidence_reason||'—'}`],
          ['Consultado', data.queried_at ? new Date(data.queried_at).toLocaleString('es-ES') : '—'],
        ].map(([k,v])=>`
          <div style="display:flex;gap:6px;font-size:11px">
            <span style="color:var(--text3);min-width:70px">${k}:</span>
            <span style="color:var(--text2);flex:1">${v}</span>
          </div>`).join('')}
        ${data.source_url ? `
          <div style="font-size:10.5px;margin-top:3px">
            <a href="${data.source_url}" target="_blank" rel="noopener"
              style="color:var(--sky);text-decoration:none">🔗 Ver fuente oficial →</a>
          </div>` : ''}
      </div>
    </div>

    <!-- Acciones -->
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button onclick="window._iteShowForm=true;document.getElementById('ite-form-section').style.display='';document.getElementById('ite-result-section').style.display='none'"
        style="flex:1;padding:9px;background:transparent;border:1px solid var(--line2);border-radius:8px;font-size:12.5px;color:var(--text2);cursor:pointer;font-family:DM Sans,sans-serif">
        🔄 Nueva consulta
      </button>
      <button onclick="showIteManualForm()"
        style="flex:1;padding:9px;background:transparent;border:1px solid var(--line2);border-radius:8px;font-size:12.5px;color:var(--text2);cursor:pointer;font-family:DM Sans,sans-serif">
        📄 Tengo el informe
      </button>
    </div>

    <!-- Aviso sin dato -->
    ${status === 'sin_dato' ? `
    <div style="margin-top:12px;padding:10px 12px;background:rgba(239,159,39,.07);border:1px solid rgba(239,159,39,.2);border-radius:8px;font-size:11.5px;color:var(--text2);line-height:1.5">
      ❓ <strong style="color:var(--amber)">Sin dato oficial verificado.</strong>
      Esto no equivale a estado favorable. Si el edificio es &gt;45 años la ITE es obligatoria.
      Puedes aportar el informe ITE con el botón "Tengo el informe".
    </div>` : ''}
  </div>`
}

function showIteManualForm() {
  const manual = document.getElementById('ite-manual-section')
  if (manual) {
    manual.style.display = manual.style.display === 'none' ? '' : 'none'
  }
}

async function submitIteManual() {
  const status   = document.getElementById('ite-manual-status')?.value
  const date     = document.getElementById('ite-manual-date')?.value || null
  const expedient= document.getElementById('ite-manual-exp')?.value || null
  if (!status) { notify('Selecciona el estado ITE'); return }

  const params = window._iteParams || {}
  const result = await iteFetch({
    action: 'manual_validate',
    property_id:   params.propertyId || null,
    address:       document.getElementById('ite-address')?.value || params.address || '',
    municipality:  document.getElementById('ite-municipality')?.value || params.municipality || '',
    manual_status: status,
    building_year: parseInt(document.getElementById('ite-year')?.value||'0') || params.buildingYear || null,
  })

  if (result?.success) {
    document.getElementById('ite-manual-section').style.display = 'none'
    notify('✅ Validación manual guardada')
    const container = document.getElementById('ite-form-section')?.closest('[style*="border-radius:13px"]')
    displayIteResult(container, { ...result.record, address: params.address, municipality: params.municipality })
  } else {
    notify('❌ Error: '+(result?.error||'desconocido'))
  }
}
