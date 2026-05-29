// ═══════════════════════════════════════════════════════════════════════════
//  INTEGRACIÓN EN SUPERCALCULADORA
//  Añadir el módulo ITE como tab/sección dentro del renderPropiedadCard
// ═══════════════════════════════════════════════════════════════════════════
function injectIteIntoValoracion(propertyData) {
  // Se llama después de renderizar la valoración de un inmueble
  const container = document.getElementById('ite-module-container')
  if (!container || !propertyData) return

  renderIteModule(container, {
    address:        propertyData.address || propertyData.address_normalized || '',
    municipality:   propertyData.municipality || '',
    province:       propertyData.province || '',
    postalCode:     propertyData.postal_code || '',
    cadastralRef:   propertyData.cadastral_reference || '',
    propertyId:     propertyData.id || null,
    buildingYear:   propertyData.year_built || null,
  })
}

// Panel admin: lista de consultas ITE
async function renderAdminIte() {
  const mc = document.getElementById('main-content')
  mc.innerHTML = `
  <div class="view">
    <div class="view-head">
      <div>
        <div class="view-title">🏛️ ITE / IEE</div>
        <div class="view-sub">Consultas de Inspección Técnica de Edificios</div>
      </div>
    </div>
    <div id="ite-admin-body"><div class="loading-center"><div class="spinner"></div></div></div>
  </div>`

  try {
    const { data: records } = await supabase
      .from('ite_iee_records')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100)

    const { data: sources } = await supabase.from('ite_sources').select('*')

    const body = document.getElementById('ite-admin-body')
    if (!body) return

    // KPIs
    const statusCount = {}
    for (const r of (records||[])) statusCount[r.status] = (statusCount[r.status]||0)+1

    body.innerHTML = `
    <!-- KPIs -->
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;margin-bottom:18px">
      ${Object.entries(ITE_STATUS_META).map(([k,v])=>`
        <div style="background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:10px 12px">
          <div style="font-size:9.5px;color:var(--text3)">${v.icon} ${v.label.replace(/[✅⚠️🔴⏳📅❓ℹ️]/g,'').trim()}</div>
          <div style="font-family:'Cormorant Garamond',Georgia,serif;font-size:24px;font-weight:700;color:${v.color}">${statusCount[k]||0}</div>
        </div>`).join('')}
    </div>

    <!-- Fuentes -->
    <div class="card" style="margin-bottom:14px">
      <div class="card-header"><div class="card-title">📡 Fuentes municipales</div></div>
      <div style="overflow-x:auto">
        <table style="width:100%;border-collapse:collapse;min-width:500px">
          <thead><tr style="border-bottom:2px solid var(--line)">
            ${['Municipio','Tipo fuente','Estado','API','Open Data','Sede'].map(h=>`<th style="text-align:left;padding:7px 10px;font-size:10px;color:var(--text3);text-transform:uppercase">${h}</th>`).join('')}
          </tr></thead>
          <tbody>
            ${(sources||[]).map(s=>`
            <tr style="border-bottom:1px solid var(--line)">
              <td style="padding:8px 10px;font-size:12.5px;font-weight:500;color:var(--text)">${s.municipality}</td>
              <td style="padding:8px 10px;font-size:11.5px;color:var(--sky)">${s.best_source_type||'—'}</td>
              <td style="padding:8px 10px"><span style="font-size:10px;padding:2px 7px;border-radius:5px;background:${s.integration_status==='activa'?'rgba(46,184,122,.15)':'rgba(255,255,255,.05)'};color:${s.integration_status==='activa'?'var(--sage)':'var(--text3)'}">${s.integration_status}</span></td>
              <td style="padding:8px 10px;font-size:12px;color:${s.has_api?'var(--sage)':'var(--text3)'}">${s.has_api?'✅':'—'}</td>
              <td style="padding:8px 10px;font-size:12px;color:${s.has_open_data?'var(--sage)':'var(--text3)'}">${s.has_open_data?'✅':'—'}</td>
              <td style="padding:8px 10px;font-size:12px;color:${s.has_sede?'var(--sage)':'var(--text3)'}">${s.has_sede?'✅':'—'}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <!-- Registros -->
    <div class="card">
      <div class="card-header"><div class="card-title">📋 Consultas realizadas (${(records||[]).length})</div></div>
      ${(records||[]).length ? `<div style="overflow-x:auto">
        <table style="width:100%;border-collapse:collapse;min-width:600px">
          <thead><tr style="border-bottom:2px solid var(--line)">
            ${['Dirección','Municipio','Estado','Score','Confianza','Fuente','Fecha'].map(h=>`<th style="text-align:left;padding:7px 10px;font-size:10px;color:var(--text3);text-transform:uppercase">${h}</th>`).join('')}
          </tr></thead>
          <tbody>
            ${(records||[]).map(r=>{
              const m = ITE_STATUS_META[r.status]||ITE_STATUS_META.sin_dato
              const rc = RISK_COLORS(r.ite_risk_score||50)
              return `<tr style="border-bottom:1px solid var(--line)">
                <td style="padding:8px 10px;font-size:12px;color:var(--text);max-width:160px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${r.address}</td>
                <td style="padding:8px 10px;font-size:12px;color:var(--text2)">${r.municipality}</td>
                <td style="padding:8px 10px"><span style="font-size:10px;color:${m.color}">${m.icon} ${r.status}</span></td>
                <td style="padding:8px 10px;font-size:12px;font-weight:600;color:${rc.bar}">${r.ite_risk_score??50}</td>
                <td style="padding:8px 10px;font-size:12px;color:var(--text2)">${r.confidence_score??0}%</td>
                <td style="padding:8px 10px;font-size:11px;color:var(--text3)">${r.source_type||'—'}</td>
                <td style="padding:8px 10px;font-size:11px;color:var(--text3)">${r.created_at?new Date(r.created_at).toLocaleDateString('es-ES'):'—'}</td>
              </tr>`
            }).join('')}
          </tbody>
        </table>
      </div>` : `<div style="text-align:center;padding:40px;color:var(--text3)">Sin consultas ITE todavía</div>`}
    </div>`
  } catch(e) {
    document.getElementById('ite-admin-body').innerHTML =
      `<div class="empty"><div class="empty-icon">⚠️</div><div>${e.message}</div></div>`
  }
}


// Deep link params
const _deepViewParam = new URLSearchParams(window.location.search).get('view')
const _deepView = _deepViewParam || null
const _shareUrl = new URLSearchParams(window.location.search).get('share') || null

// Auto-login si hay token guardado
if (TOKEN && USER) {
  showApp().then(() => {
    if (_deepView && !_shareUrl) {
      setTimeout(() => navigate(_deepView), 600)
    }
  })
} else {
  const _as2=document.getElementById('auth-screen'); if(_as2) _as2.style.display='block'
  const _ap2=document.getElementById('app'); if(_ap2) _ap2.style.display='none'
}

// Detectar retorno de pago
if (new URLSearchParams(window.location.search).get('payment') === 'success') {
  setTimeout(() => alexSay('¡Pago completado! Tus créditos están activos. Puedes empezar a usar tu plan ahora mismo.', ['Ir a valorar','Analizar un anuncio']), 800)
}


// ── INTENT SCORE SYSTEM ──────────────────────────────────────────────
