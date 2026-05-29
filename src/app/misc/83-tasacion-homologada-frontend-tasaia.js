// ══════════════════════════════════════════════════════════════════════════════
// TASACIÓN HOMOLOGADA — Frontend TasaIA
// ══════════════════════════════════════════════════════════════════════════════

// ── CTA discreto post-informe ─────────────────────────────────────────────────

function showHomologatedCTA(ctx = {}) {
  // No mostrar si ya hay un CTA activo
  if (document.getElementById('homologated-cta')) return

  const cta = document.createElement('div')
  cta.id = 'homologated-cta'
  cta.style.cssText = 'position:fixed;bottom:80px;right:24px;z-index:300;max-width:340px;animation:vFade .3s ease'
  cta.innerHTML = `
  <div style="background:var(--deep);border:1px solid var(--line2);border-radius:14px;padding:16px 18px;box-shadow:0 8px 32px rgba(0,0,0,.4)">
    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:10px">
      <div>
        <div style="font-size:13px;font-weight:700;color:var(--cream);margin-bottom:3px">¿Vas a seguir con la operación?</div>
        <div style="font-size:11.5px;color:var(--text2);line-height:1.5">Si ya tienes intención firme, podemos facilitarte un tasador homologado en tu zona al mejor precio disponible.</div>
      </div>
      <button onclick="document.getElementById('homologated-cta')?.remove()" style="background:transparent;border:none;color:var(--text3);font-size:18px;cursor:pointer;padding:0;flex-shrink:0;line-height:1">×</button>
    </div>
    <div style="font-size:10.5px;color:var(--text3);margin-bottom:12px">Rango habitual: 150–400€ · Sujeto a documentación final</div>
    <div style="display:flex;gap:8px">
      <button onclick="document.getElementById('homologated-cta')?.remove()" style="flex:1;padding:8px;background:var(--surface);border:1px solid var(--line2);color:var(--text3);border-radius:8px;cursor:pointer;font-size:12px">Ahora no</button>
      <button onclick="openHomologatedForm(${JSON.stringify(ctx).replace(/"/g,'&quot;')});document.getElementById('homologated-cta')?.remove()" style="flex:2;padding:8px;background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;border:none;border-radius:8px;cursor:pointer;font-size:12px;font-weight:600">Quiero que me contacten</button>
    </div>
  </div>`

  document.body.appendChild(cta)

  // Auto-dismiss después de 30 segundos
  setTimeout(() => document.getElementById('homologated-cta')?.remove(), 30000)
}

// ── Formulario de tasación homologada ─────────────────────────────────────────

async function openHomologatedForm(ctx = {}) {
  document.getElementById('homologated-modal')?.remove()

  // Pre-cargar estimación
  let estimate = { min: 150, max: 275 }
  try {
    const res = await fn('homologated-valuation', {data: {
        action: 'estimate',
        property_type:    ctx.propertyType || 'piso',
        usable_m2:        ctx.usableM2 || 80,
        condition:        ctx.condition || 'buen_estado',
        homologated:      true,
        data_completeness: 0.6,
      }})
    if (res.data?.estimate) estimate = res.data.estimate
  } catch(e) {}

  const modal = document.createElement('div')
  modal.id = 'homologated-modal'
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:2000;display:flex;align-items:center;justify-content:center;padding:20px;overflow-y:auto'
  modal.innerHTML = `
  <div style="background:var(--surface);border-radius:16px;padding:24px;width:100%;max-width:500px;border:1px solid var(--line2)">

    <!-- Header -->
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px">
      <div style="width:40px;height:40px;border-radius:50%;background:rgba(200,146,58,.15);display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0">🏛️</div>
      <div>
        <div style="font-size:15px;font-weight:700;color:var(--cream)">Tasación homologada</div>
        <div style="font-size:11.5px;color:var(--text3)">Con validez legal · Tasador colegiado de la red TasaIA</div>
      </div>
      <button onclick="document.getElementById('homologated-modal')?.remove()" style="margin-left:auto;background:transparent;border:none;color:var(--text3);font-size:20px;cursor:pointer">×</button>
    </div>

    <!-- Precio estimado -->
    <div style="background:rgba(200,146,58,.07);border:1px solid rgba(200,146,58,.2);border-radius:10px;padding:12px 16px;margin-bottom:20px">
      <div style="font-size:11px;color:var(--gold);text-transform:uppercase;letter-spacing:.5px;margin-bottom:4px">Precio orientativo estimado</div>
      <div style="font-size:22px;font-weight:700;color:var(--gold)">${estimate.min}€ – ${estimate.max}€</div>
      <div style="font-size:10.5px;color:var(--text3);margin-top:3px">Sujeto a revisión según documentación y tipología final</div>
    </div>

    <!-- Tipo de operación -->
    <div class="field" style="margin-bottom:12px">
      <label>¿Para qué necesitas la tasación?</label>
      <select id="hom-purpose" style="background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:9px;width:100%;font-size:13px">
        <option value="hipoteca">Hipoteca / Refinanciación</option>
        <option value="venta">Preparar venta</option>
        <option value="herencia">Herencia / Donación</option>
        <option value="divorcio">Divorcio / Separación</option>
        <option value="declaracion_hacienda">Declaración Hacienda</option>
        <option value="inversion">Inversión / Due diligence</option>
        <option value="litigio">Litigio judicial</option>
        <option value="otro">Otro</option>
      </select>
    </div>

    <!-- Datos del inmueble -->
    <div class="field-row" style="margin-bottom:12px">
      <div class="field">
        <label>Tipo de inmueble</label>
        <select id="hom-proptype" onchange="updateHomEstimate()" style="background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:9px;width:100%;font-size:13px">
          <option value="piso">Piso / Apartamento</option>
          <option value="atico">Ático</option>
          <option value="duplex">Dúplex</option>
          <option value="unifamiliar">Unifamiliar / Chalet</option>
          <option value="adosado">Adosado / Pareado</option>
          <option value="local">Local / Oficina</option>
          <option value="otro">Otro</option>
        </select>
      </div>
      <div class="field">
        <label>Superficie aprox. (m²)</label>
        <input type="number" id="hom-m2" name="built-area" autocomplete="off" inputmode="decimal" placeholder="80" min="20" oninput="updateHomEstimate()" style="background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:9px;width:100%;font-size:13px">
      </div>
    </div>

    <div class="field-row" style="margin-bottom:12px">
      <div class="field">
        <label>Ciudad</label>
        <input type="text" id="hom-city" name="address-level2" autocomplete="address-level2" placeholder="Barcelona, Madrid..." style="background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:9px;width:100%;font-size:13px" value="${ctx.city||''}">
      </div>
      <div class="field">
        <label>Estado del inmueble</label>
        <select id="hom-condition" style="background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:9px;width:100%;font-size:13px">
          <option value="buen_estado">Buen estado</option>
          <option value="reformado">Reformado</option>
          <option value="reforma_parcial">Reforma parcial</option>
          <option value="sin_reformar">A reformar</option>
          <option value="reforma_premium">Reforma premium</option>
        </select>
      </div>
    </div>

    <!-- Datos de contacto -->
    <div class="field-row" style="margin-bottom:12px">
      <div class="field">
        <label>Tu nombre</label>
        <input type="text" id="hom-name" name="name" autocomplete="name" placeholder="Nombre completo" value="${USER?.user_metadata?.full_name||''}" style="background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:9px;width:100%;font-size:13px">
      </div>
      <div class="field">
        <label>Teléfono</label>
        <input type="tel" id="hom-phone" name="tel" autocomplete="tel" inputmode="tel" placeholder="+34 6XX XXX XXX" style="background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:9px;width:100%;font-size:13px">
      </div>
    </div>

    <!-- Precio actualizado en tiempo real -->
    <div id="hom-estimate-live" style="display:none;background:rgba(200,146,58,.05);border:1px solid rgba(200,146,58,.15);border-radius:8px;padding:8px 12px;margin-bottom:14px;font-size:11.5px;color:var(--text3)"></div>

    <div style="font-size:10.5px;color:var(--text3);margin-bottom:16px;line-height:1.5">
      Al confirmar, buscamos el tasador homologado disponible en tu zona al mejor precio posible dentro del rango establecido. Solo te contactará si das tu consentimiento.
    </div>

    <div style="display:flex;gap:10px">
      <button onclick="document.getElementById('homologated-modal')?.remove()" style="flex:1;padding:12px;background:var(--raised);border:1px solid var(--line2);color:var(--text2);border-radius:9px;cursor:pointer;font-size:13px">Cancelar</button>
      <button onclick="submitHomologatedRequest(${JSON.stringify(ctx).replace(/"/g,'&quot;')})" style="flex:2;padding:12px;background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;border:none;border-radius:9px;cursor:pointer;font-size:13px;font-weight:700">Confirmar solicitud</button>
    </div>
  </div>`

  modal.onclick = e => { if (e.target === modal) modal.remove() }
  document.body.appendChild(modal)
}

// Update estimate in real time
async function updateHomEstimate() {
  const propType  = document.getElementById('hom-proptype')?.value || 'piso'
  const m2        = Number(document.getElementById('hom-m2')?.value) || 80
  const condition = document.getElementById('hom-condition')?.value || 'buen_estado'
  const el        = document.getElementById('hom-estimate-live')
  if (!el) return

  try {
    const res = await fn('homologated-valuation', {data: { action: 'estimate', property_type: propType, usable_m2: m2, condition, homologated: true, data_completeness: 0.65 }})
    const est = res.data?.estimate
    if (est) {
      el.style.display = ''
      el.innerHTML = `Precio orientativo actualizado: <strong style="color:var(--gold)">${est.min}€ – ${est.max}€</strong> · ${est.reasoning?.slice(-1)[0] || ''}`
    }
  } catch(e) {}
}

// Submit the homologated request
async function submitHomologatedRequest(ctx = {}) {
  const name      = document.getElementById('hom-name')?.value?.trim()
  const phone     = document.getElementById('hom-phone')?.value?.trim()
  const city      = document.getElementById('hom-city')?.value?.trim()
  const propType  = document.getElementById('hom-proptype')?.value
  const m2        = Number(document.getElementById('hom-m2')?.value) || null
  const condition = document.getElementById('hom-condition')?.value
  const purpose   = document.getElementById('hom-purpose')?.value

  if (!name || !phone) { notify('Por favor introduce nombre y teléfono'); return }

  const btn = document.querySelector('#homologated-modal button:last-child')
  if (btn) { btn.disabled = true; btn.textContent = '⏳ Enviando...' }

  try {
    const res = await fn('homologated-valuation', {data: {
        action:               'create_lead',
        contact_name:         name,
        contact_phone:        phone,
        contact_email:        USER?.email,
        property_type:        propType,
        property_city:        city,
        usable_m2:            m2,
        condition,
        purpose,
        operation_type:       purpose,
        homologated:          true,
        firm_intent_confirmed: true,
        user_accepted_contact: true,
        lead_source:          ctx.listingId ? 'report_download_flow' : 'valoracion_flow',
        source_step:          ctx.listingId ? 'report_download_end' : 'valuation_pdf_end',
        report_id:            ctx.reportId || null,
        listing_analysis_id:  ctx.listingId || null,
        property_id:          ctx.propertyId || null,
        valuation_id:         ctx.valuationId || null,
        supported_by_tasaia_report: !!(ctx.listingId || ctx.reportId),
        data_completeness:    m2 && city ? 0.75 : 0.5,
      }})

    document.getElementById('homologated-modal')?.remove()

    if (res.data?.success) {
      const match = res.data.matched_appraiser
      const est   = res.data.estimate
      notify(match
        ? `✅ Solicitud enviada. Tasador encontrado en tu zona. Te contactarán pronto.`
        : `✅ Solicitud recibida. Te contactaremos en menos de 24h con el tasador disponible en tu zona.`
      )

      // Show confirmation card in current view
      showHomologatedConfirmation(est, match)
    } else {
      notify('Error al enviar. Inténtalo de nuevo.')
    }
  } catch(e) {
    notify('Error: ' + e.message)
    if (btn) { btn.disabled = false; btn.textContent = 'Confirmar solicitud' }
  }
}

// Show post-submit confirmation
function showHomologatedConfirmation(estimate, matchedAppraiser) {
  const existing = document.getElementById('hom-confirmation')
  if (existing) existing.remove()

  const div = document.createElement('div')
  div.id = 'hom-confirmation'
  div.style.cssText = 'position:fixed;bottom:80px;right:24px;z-index:300;max-width:340px;animation:vFade .3s ease'
  div.innerHTML = `
  <div style="background:var(--deep);border:1px solid rgba(99,153,34,.3);border-radius:14px;padding:16px 18px">
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
      <span style="font-size:20px">✅</span>
      <div style="font-size:13px;font-weight:700;color:var(--cream)">Solicitud enviada</div>
      <button onclick="document.getElementById('hom-confirmation')?.remove()" style="margin-left:auto;background:transparent;border:none;color:var(--text3);font-size:18px;cursor:pointer;padding:0">×</button>
    </div>
    ${estimate ? `<div style="font-size:12px;color:var(--text2);margin-bottom:6px">Precio orientativo: <strong style="color:var(--gold)">${estimate.min}€ – ${estimate.max}€</strong></div>` : ''}
    ${matchedAppraiser ? `
    <div style="font-size:11.5px;color:var(--text3)">Tasador asignado en tu zona: <strong style="color:var(--text2)">${matchedAppraiser.name}</strong></div>
    ${matchedAppraiser.price_offer ? `<div style="font-size:11px;color:var(--text3)">Tarifa ofrecida: <strong style="color:var(--gold)">${matchedAppraiser.price_offer}€</strong></div>` : ''}
    ` : '<div style="font-size:11.5px;color:var(--text3)">Te contactaremos en menos de 24h con el tasador disponible.</div>'}
  </div>`

  document.body.appendChild(div)
  setTimeout(() => div.remove(), 10000)
}

// ── Panel Admin: Tasaciones homologadas ───────────────────────────────────────

async function renderAdminTasaciones(el) {
  if (!el) return
  el.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;padding:60px"><div class="spinner"></div></div>`
  try {
    const [reqRes, feeRes] = await Promise.all([
      supabase.from('appraiser_requests')
        .select(`*,profile:user_id(email,full_name)`)
        .order('created_at', { ascending: false })
        .limit(100),
      supabase.from('appraiser_requests')
        .select('fee_amount,fee_status,fee_applicable')
        .eq('fee_applicable', true),
    ])

    const requests = reqRes.data || []
    const fees     = feeRes.data || []

    const totalFeesPending  = fees.filter(f => f.fee_status === 'pending').reduce((a,f) => a + (f.fee_amount||0), 0)
    const totalFeesSettled  = fees.filter(f => f.fee_status === 'settled').reduce((a,f) => a + (f.fee_amount||0), 0)
    const homologated       = requests.filter(r => r.homologated)
    const highPriority      = requests.filter(r => r.admin_priority === 'high' || r.admin_priority === 'urgent')
    const pendingAssignment = requests.filter(r => r.stage === 'received' && !r.appraiser_id)

    const stageColors = {
      received: '#EF9F27', reviewing: '#EF9F27', matched: '#378ADD',
      assigned: '#378ADD', scheduled: '#7F77DD', in_progress: '#7F77DD',
      completed: '#639922', cancelled: '#888780'
    }
    const stageLabels = {
      received: 'Recibida', reviewing: 'En revisión', matched: 'Tasador asignado',
      assigned: 'Confirmado', scheduled: 'Visita programada',
      in_progress: 'En curso', completed: 'Completada', cancelled: 'Cancelada'
    }
    const feeStatusColors = {
      not_applicable: '#888780', pending: '#EF9F27',
      invoiced: '#378ADD', settled: '#639922', disputed: '#E24B4A'
    }

    el.innerHTML = `
    <div style="padding:20px 0">

      <!-- KPIs -->
      <div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-bottom:24px">
        <div style="background:var(--raised);border-radius:10px;padding:14px">
          <div style="font-size:11px;color:var(--text3);margin-bottom:4px">Total solicitudes</div>
          <div style="font-size:24px;font-weight:700;color:var(--cream)">${requests.length}</div>
        </div>
        <div style="background:var(--raised);border-radius:10px;padding:14px">
          <div style="font-size:11px;color:var(--text3);margin-bottom:4px">Homologadas</div>
          <div style="font-size:24px;font-weight:700;color:var(--gold)">${homologated.length}</div>
        </div>
        <div style="background:var(--raised);border-radius:10px;padding:14px">
          <div style="font-size:11px;color:#E24B4A;margin-bottom:4px">Sin asignar</div>
          <div style="font-size:24px;font-weight:700;color:#E24B4A">${pendingAssignment.length}</div>
        </div>
        <div style="background:var(--raised);border-radius:10px;padding:14px">
          <div style="font-size:11px;color:#EF9F27;margin-bottom:4px">Fee pendiente</div>
          <div style="font-size:24px;font-weight:700;color:#EF9F27">${fmtEur(totalFeesPending)}</div>
          <div style="font-size:10px;color:var(--text3)">${fees.filter(f=>f.fee_status==='pending').length} operaciones</div>
        </div>
        <div style="background:var(--raised);border-radius:10px;padding:14px">
          <div style="font-size:11px;color:#639922;margin-bottom:4px">Fee cobrado</div>
          <div style="font-size:24px;font-weight:700;color:#639922">${fmtEur(totalFeesSettled)}</div>
        </div>
      </div>

      <!-- Filtros -->
      <div style="display:flex;gap:6px;margin-bottom:16px;flex-wrap:wrap">
        <button onclick="filterTasaciones('all',this)" class="tas-filter" style="font-size:11px;padding:4px 12px;border-radius:20px;border:1px solid var(--line2);background:var(--raised);color:var(--cream);cursor:pointer">Todas</button>
        <button onclick="filterTasaciones('homologated',this)" class="tas-filter" style="font-size:11px;padding:4px 12px;border-radius:20px;border:1px solid var(--line2);background:transparent;color:var(--text2);cursor:pointer">Homologadas</button>
        <button onclick="filterTasaciones('unassigned',this)" class="tas-filter" style="font-size:11px;padding:4px 12px;border-radius:20px;border:1px solid var(--line2);background:transparent;color:var(--text2);cursor:pointer">Sin asignar</button>
        <button onclick="filterTasaciones('high_priority',this)" class="tas-filter" style="font-size:11px;padding:4px 12px;border-radius:20px;border:1px solid var(--line2);background:transparent;color:var(--text2);cursor:pointer">Alta prioridad</button>
        <button onclick="filterTasaciones('fee_pending',this)" class="tas-filter" style="font-size:11px;padding:4px 12px;border-radius:20px;border:1px solid var(--line2);background:transparent;color:var(--text2);cursor:pointer">Fee pendiente</button>
        <button onclick="filterTasaciones('completed',this)" class="tas-filter" style="font-size:11px;padding:4px 12px;border-radius:20px;border:1px solid var(--line2);background:transparent;color:var(--text2);cursor:pointer">Completadas</button>
      </div>

      <!-- Tabla -->
      <div style="background:var(--raised);border-radius:12px;overflow:hidden">
        <table style="width:100%;border-collapse:collapse;font-size:12px" id="tasaciones-table">
          <thead>
            <tr style="border-bottom:1px solid var(--line)">
              <th style="text-align:left;padding:10px 12px;font-size:10px;font-weight:400;color:var(--text3)">Usuario</th>
              <th style="text-align:left;padding:10px 12px;font-size:10px;font-weight:400;color:var(--text3)">Inmueble</th>
              <th style="text-align:left;padding:10px 12px;font-size:10px;font-weight:400;color:var(--text3)">Origen</th>
              <th style="text-align:left;padding:10px 12px;font-size:10px;font-weight:400;color:var(--text3)">Motivo</th>
              <th style="text-align:left;padding:10px 12px;font-size:10px;font-weight:400;color:var(--text3)">Precio estimado</th>
              <th style="text-align:left;padding:10px 12px;font-size:10px;font-weight:400;color:var(--text3)">Estado</th>
              <th style="text-align:left;padding:10px 12px;font-size:10px;font-weight:400;color:var(--text3)">Tasador</th>
              <th style="text-align:right;padding:10px 12px;font-size:10px;font-weight:400;color:var(--text3)">Fee TasaIA</th>
              <th style="padding:10px 12px"></th>
            </tr>
          </thead>
          <tbody id="tasaciones-body">
            ${requests.map(r => {
              const user    = r.profile?.full_name || r.profile?.email?.split('@')[0] || r.contact_name || '—'
              const stageLbl = stageLabels[r.stage] || r.stage
              const stageCol = stageColors[r.stage] || '#888780'
              const feeCol   = feeStatusColors[r.fee_status] || '#888780'
              const sourceLabels = { report_download_flow:'Informe PDF', valoracion_flow:'Valoración', analisis_flow:'Análisis', direct:'Directo', perfil_page:'Perfil', agent_conversation:'Agente' }
              return `<tr class="tas-row"
                data-homologated="${r.homologated}"
                data-unassigned="${!r.appraiser_id && r.stage === 'received'}"
                data-high="${r.admin_priority === 'high' || r.admin_priority === 'urgent'}"
                data-fee-pending="${r.fee_status === 'pending'}"
                data-completed="${r.stage === 'completed'}"
                style="border-bottom:1px solid var(--line)"
               
               >
                <td style="padding:9px 12px;color:var(--cream)">${user}</td>
                <td style="padding:9px 12px;color:var(--text2)">${r.property_type||'—'} · ${r.property_city||'—'}</td>
                <td style="padding:9px 12px">
                  <span style="font-size:10px;background:var(--surface);padding:2px 7px;border-radius:5px;color:var(--text3)">${sourceLabels[r.lead_source]||r.lead_source||'—'}</span>
                  ${r.supported_by_tasaia_report ? '<span style="font-size:10px;background:rgba(200,146,58,.12);padding:2px 7px;border-radius:5px;color:var(--gold);margin-left:4px">+ Informe TasaIA</span>' : ''}
                </td>
                <td style="padding:9px 12px;color:var(--text2);font-size:11px">${r.purpose||'—'}</td>
                <td style="padding:9px 12px;font-weight:600;color:var(--gold)">
                  ${r.price_estimate_min ? `${r.price_estimate_min}–${r.price_estimate_max}€` : '—'}
                  ${r.matched_price_offer ? `<div style="font-size:10px;color:#639922">Oferta: ${r.matched_price_offer}€</div>` : ''}
                </td>
                <td style="padding:9px 12px">
                  <span style="font-size:10px;padding:2px 8px;border-radius:8px;background:${stageCol}20;color:${stageCol}">${stageLbl}</span>
                  ${r.admin_priority === 'high' ? '<span style="font-size:9px;background:rgba(224,86,66,.15);color:#E24B4A;padding:1px 5px;border-radius:5px;margin-left:4px">PRIO</span>' : ''}
                </td>
                <td style="padding:9px 12px;font-size:11px;color:var(--text2)">${r.appraiser_name||'Sin asignar'}</td>
                <td style="padding:9px 12px;text-align:right">
                  ${r.fee_applicable ? `
                  <div style="font-weight:600;color:${feeCol}">${r.fee_amount ? fmtEur(r.fee_amount) : '—'}</div>
                  <div style="font-size:9px;color:${feeCol}">${r.fee_status||'—'}</div>
                  ${r.fee_status === 'pending' ? `<button onclick="settleHomologatedFee('${r.id}',this)" style="font-size:9px;padding:2px 6px;background:rgba(99,153,34,.12);color:#3B6D11;border:1px solid rgba(99,153,34,.25);border-radius:4px;cursor:pointer;margin-top:3px">Liquidar</button>` : ''}
                  ` : '<span style="color:var(--text3);font-size:11px">—</span>'}
                </td>
                <td style="padding:9px 12px">
                  <button class="btn btn-sm" onclick="showTasacionDetail('${r.id}')">Ver →</button>
                </td>
              </tr>`
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>`

    window._tasacionesData = requests

  } catch(e) {
    el.innerHTML = `<div style="color:var(--coral);padding:40px;text-align:center">Error: ${e.message}</div>`
  }
}

function filterTasaciones(filter, btn) {
  document.querySelectorAll('.tas-filter').forEach(b => {
    b.style.background = 'transparent'; b.style.color = 'var(--text2)'
  })
  btn.style.background = 'var(--raised)'; btn.style.color = 'var(--cream)'

  document.querySelectorAll('.tas-row').forEach(row => {
    let show = true
    if (filter === 'homologated')  show = row.dataset.homologated === 'true'
    if (filter === 'unassigned')   show = row.dataset.unassigned === 'true'
    if (filter === 'high_priority')show = row.dataset.high === 'true'
    if (filter === 'fee_pending')  show = row.dataset.feePending === 'true'
    if (filter === 'completed')    show = row.dataset.completed === 'true'
    row.style.display = show ? '' : 'none'
  })
}

async function settleHomologatedFee(requestId, btn) {
  btn.disabled = true; btn.textContent = '⏳'
  await supabase.from('appraiser_requests')
    .update({ fee_status: 'settled', fee_settled_at: new Date().toISOString() })
    .eq('id', requestId)
  notify('✅ Fee liquidado')
  navigate('admin-tasaciones')
}

async function showTasacionDetail(requestId) {
  const req = window._tasacionesData?.find(r => r.id === requestId)
  if (!req) return

  const { data: events } = await supabase.from('valuation_events')
    .select('*').eq('request_id', requestId).order('created_at')

  const modal = document.createElement('div')
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:2000;display:flex;align-items:center;justify-content:center;padding:20px;overflow-y:auto'
  modal.innerHTML = `
  <div style="background:var(--surface);border-radius:16px;padding:24px;width:100%;max-width:600px;max-height:90vh;overflow-y:auto;border:1px solid var(--line2)">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
      <div style="font-size:15px;font-weight:700;color:var(--cream)">🏛️ Detalle tasación</div>
      <button onclick="this.closest('div[style*=fixed]').remove()" style="background:transparent;border:none;color:var(--text3);font-size:20px;cursor:pointer">×</button>
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px;font-size:12px">
      ${[
        ['Contacto', req.contact_name + ' · ' + (req.contact_phone||'')],
        ['Inmueble', `${req.property_type||'—'} · ${req.property_city||'—'} · ${req.property_built_m2||'?'}m²`],
        ['Motivo', req.purpose || '—'],
        ['Origen lead', req.lead_source || '—'],
        ['Intención', req.lead_intent_type || '—'],
        ['Intent score', req.intent_score_at_creation || '—'],
        ['Tipo tasación', req.homologated ? '🏛️ Homologada' : 'Informativa'],
        ['Informe TasaIA', req.supported_by_tasaia_report ? '✅ Sí' : 'No'],
        ['Precio estimado', req.price_estimate_min ? `${req.price_estimate_min}€ – ${req.price_estimate_max}€` : '—'],
        ['Tasador asignado', req.appraiser_name || 'Sin asignar'],
        ['Precio ofrecido', req.matched_price_offer ? fmtEur(req.matched_price_offer) : '—'],
        ['Precio final', req.final_price ? fmtEur(req.final_price) : '—'],
        ['Fee TasaIA', req.fee_applicable ? `${fmtEur(req.fee_amount||0)} (${req.fee_pct}%) · ${req.fee_status}` : 'No aplica'],
        ['Estado', req.stage || '—'],
        ['Próxima acción', req.next_action || '—'],
      ].map(([k,v]) => `
        <div style="background:var(--raised);border-radius:7px;padding:9px 12px">
          <div style="font-size:10px;color:var(--text3)">${k}</div>
          <div style="color:var(--text2);font-size:12px;margin-top:2px">${v}</div>
        </div>`).join('')}
    </div>

    ${req.price_estimate_reasoning ? `
    <div style="background:var(--raised);border-radius:8px;padding:10px 14px;margin-bottom:14px;font-size:11.5px;color:var(--text3)">
      <div style="font-size:11px;color:var(--text2);font-weight:600;margin-bottom:4px">Razonamiento estimación precio:</div>
      ${req.price_estimate_reasoning}
    </div>` : ''}

    ${(events||[]).length > 0 ? `
    <div style="font-size:12px;font-weight:600;color:var(--text2);margin-bottom:8px">Auditoría de eventos (${events.length})</div>
    <div style="display:flex;flex-direction:column;gap:4px">
      ${(events||[]).map(ev => `
        <div style="display:flex;gap:10px;font-size:11px;padding:6px 10px;background:var(--raised);border-radius:6px">
          <span style="color:var(--text3);white-space:nowrap">${fmtDate(ev.created_at)}</span>
          <span style="color:var(--text2)">${ev.event_type.replace(/_/g,' ')}</span>
          <span style="color:var(--text3);margin-left:auto">${ev.performed_by}</span>
        </div>`).join('')}
    </div>` : ''}

    <!-- Acciones admin -->
    <div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap">
      ${req.stage !== 'completed' ? `
      <button onclick="updateTasacionStage('${req.id}','completed')" style="padding:8px 14px;background:rgba(99,153,34,.12);color:#3B6D11;border:1px solid rgba(99,153,34,.25);border-radius:7px;cursor:pointer;font-size:12px">Marcar completada</button>` : ''}
      ${req.fee_status === 'pending' ? `
      <button onclick="settleHomologatedFee('${req.id}',this)" style="padding:8px 14px;background:rgba(200,146,58,.12);color:var(--gold);border:1px solid rgba(200,146,58,.3);border-radius:7px;cursor:pointer;font-size:12px">Liquidar fee ${fmtEur(req.fee_amount||0)}</button>` : ''}
    </div>
  </div>`
  modal.onclick = e => { if (e.target === modal) modal.remove() }
  document.body.appendChild(modal)
}

async function updateTasacionStage(requestId, stage) {
  const update = { stage, updated_at: new Date().toISOString() }
  if (stage === 'completed') update.completed_at = new Date().toISOString()
  await supabase.from('appraiser_requests').update(update).eq('id', requestId)
  notify(`✅ Estado actualizado a: ${stage}`)
  document.querySelector('div[style*=fixed]')?.remove()
  navigate('admin-tasaciones')
}
