// ═══════════════════════════════════════════════════════════════════════════
//  MODAL — Crear listing
// ═══════════════════════════════════════════════════════════════════════════
async function showListingModal(valuationData = {}) {
  const { valuationMid, district, propertyId, valuationId } = valuationData

  // ── GATE: solo se puede publicar si hay una valoración TasaIA ──────────
  if (!valuationId) {
    // Buscar si el usuario tiene alguna valoración completada
    let hasValuation = false
    let latestVal = null
    try {
      const props = await fn('props-v2').catch(() => [])
      if (Array.isArray(props)) {
        for (const p of props) {
          if (p.completion_step >= 4 || p.status === 'complete') {
            // Buscar la valoración de esta propiedad
            const vData = await fetch(`${BASE}/rest/v1/valuations?property_id=eq.${p.id}&order=created_at.desc&limit=1`, {
              headers: { apikey: ANON, Authorization: `Bearer ${TOKEN}` }
            }).then(r => r.json()).catch(() => [])
            if (Array.isArray(vData) && vData.length > 0) {
              hasValuation = true
              latestVal = { ...vData[0], propertyTitle: p.title || p.city || 'Mi piso' }
              break
            }
          }
        }
      }
    } catch {}

    if (!hasValuation) {
      // Sin ninguna valoración — redirigir a valorar
      let gate = document.getElementById('listing-gate-modal')
      if (!gate) { gate = document.createElement('div'); gate.id = 'listing-gate-modal'; document.body.appendChild(gate) }
      gate.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.87);z-index:3001;display:flex;align-items:center;justify-content:center;padding:20px'
      gate.innerHTML = `
      <div style="background:var(--deep);border:1px solid rgba(200,146,58,.3);border-radius:18px;padding:32px 28px;width:100%;max-width:480px;text-align:center">
        <div style="font-size:48px;margin-bottom:16px">🏠</div>
        <div style="font-size:20px;font-weight:700;color:var(--cream);margin-bottom:10px">Valoración obligatoria</div>
        <div style="font-size:14px;color:var(--text2);margin-bottom:8px;line-height:1.6">
          Para publicar tu piso en TasaIA, primero debes realizar una <strong style="color:var(--gold)">valoración con nuestra IA</strong>.
        </div>
        <div style="font-size:13px;color:var(--text3);margin-bottom:24px;line-height:1.6;padding:10px 14px;background:rgba(200,146,58,.06);border-radius:9px;border:1px solid rgba(200,146,58,.15)">
          Esto garantiza que todos los pisos del marketplace tienen un precio validado de forma independiente, 
          lo que genera más confianza en los compradores y protege al vendedor.
        </div>
        <div style="display:flex;gap:10px;flex-direction:column">
          <button class="btn btn-primary" style="padding:14px;font-size:14px;font-weight:700"
            onclick="document.getElementById('listing-gate-modal').remove();navigate('valorar')">
            ✨ Valorar mi piso ahora — gratis
          </button>
          <button class="btn btn-ghost btn-sm"
            onclick="document.getElementById('listing-gate-modal').remove()">
            Cancelar
          </button>
        </div>
      </div>`
      return
    }

    // Tiene valoración pero llegó sin datos — preguntar cuál usar
    let picker = document.getElementById('listing-gate-modal')
    if (!picker) { picker = document.createElement('div'); picker.id = 'listing-gate-modal'; document.body.appendChild(picker) }
    picker.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.87);z-index:3001;display:flex;align-items:center;justify-content:center;padding:20px'
    picker.innerHTML = `
    <div style="background:var(--deep);border:1px solid rgba(200,146,58,.3);border-radius:18px;padding:28px;width:100%;max-width:460px">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:18px">
        <div>
          <div style="font-size:16px;font-weight:700;color:var(--cream)">🏠 Publicar con valoración</div>
          <div style="font-size:12px;color:var(--text3);margin-top:2px">Selecciona la propiedad que quieres publicar</div>
        </div>
        <button onclick="document.getElementById('listing-gate-modal').remove()" style="background:none;border:none;color:var(--text3);font-size:22px;cursor:pointer">×</button>
      </div>
      <div style="padding:12px 14px;background:rgba(46,184,122,.06);border:1px solid rgba(46,184,122,.15);border-radius:9px;margin-bottom:16px;font-size:12.5px;color:var(--sage)">
        ✅ Tienes valoraciones completadas. Abre la propiedad que quieres publicar y usa el botón <strong>"Publicar en marketplace"</strong> desde la pantalla de resultado de valoración.
      </div>
      <div style="display:flex;gap:8px">
        <button class="btn btn-primary" style="flex:1"
          onclick="document.getElementById('listing-gate-modal').remove();navigate('mis-propiedades')">
          Ver mis propiedades
        </button>
        <button class="btn btn-ghost btn-sm"
          onclick="document.getElementById('listing-gate-modal').remove()">
          Cancelar
        </button>
      </div>
    </div>`
    return
  }

  let modal = document.getElementById('listing-modal')
  if (!modal) {
    modal = document.createElement('div')
    modal.id = 'listing-modal'
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.85);z-index:3000;display:flex;align-items:flex-start;justify-content:center;padding:20px;overflow-y:auto'
    document.body.appendChild(modal)
  }

  modal.innerHTML = `
  <div style="background:var(--deep);border:1px solid var(--line2);border-radius:16px;padding:28px;width:100%;max-width:560px;margin:auto">
    <!-- Header -->
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:24px">
      <div>
        <div style="font-size:17px;font-weight:700;color:var(--cream)">🏠 Publicar mi inmueble</div>
        <div style="font-size:12px;color:var(--sage);margin-top:2px">✅ Valoración TasaIA verificada · Conecta con compradores reales</div>
      </div>
      <button onclick="document.getElementById('listing-modal').remove()"
        style="background:transparent;border:none;color:var(--text3);font-size:24px;cursor:pointer;line-height:1;padding:4px">×</button>
    </div>

    <!-- Pasos indicador -->
    <div style="display:flex;align-items:center;gap:6px;margin-bottom:24px">
      <div style="display:flex;align-items:center;gap:3px;flex:1"><div style="width:22px;height:22px;border-radius:50%;background:var(--gold);display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;color:#000;flex-shrink:0">1</div><div style="font-size:10.5px;color:var(--text);white-space:nowrap">Inmueble</div><div style="flex:1;height:1px;background:var(--line)"></div></div>
      <div style="display:flex;align-items:center;gap:3px;flex:1"><div style="width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.08);display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;color:var(--text3);flex-shrink:0">2</div><div style="font-size:10.5px;color:var(--text3);white-space:nowrap">Precio</div><div style="flex:1;height:1px;background:var(--line)"></div></div>
      <div style="display:flex;align-items:center;gap:3px;flex:1"><div style="width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.08);display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;color:var(--text3);flex-shrink:0">3</div><div style="font-size:10.5px;color:var(--text3);white-space:nowrap">Profesional</div><div style="flex:1;height:1px;background:var(--line)"></div></div>
      <div style="display:flex;align-items:center;gap:3px"><div style="width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.08);display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;color:var(--text3);flex-shrink:0">4</div><div style="font-size:10.5px;color:var(--text3);white-space:nowrap">Publicar</div></div>
    </div>

    <!-- Formulario -->
    <div id="listing-form-body">
      ${renderListingFormStep1({valuationMid, district, propertyId, valuationId})}
    </div>
  </div>`

  modal.style.display = 'flex'
}

function renderListingFormStep1({ valuationMid, district, propertyId, valuationId }) {
  return `
  <div id="lf-step-1">

    <!-- BADGE VALORACIÓN VERIFICADA -->
    <div style="display:flex;align-items:center;gap:10px;padding:10px 14px;background:rgba(46,184,122,.07);border:1px solid rgba(46,184,122,.25);border-radius:10px;margin-bottom:16px">
      <div style="font-size:22px;flex-shrink:0">✅</div>
      <div>
        <div style="font-size:12.5px;font-weight:700;color:var(--sage)">Valoración TasaIA verificada</div>
        <div style="font-size:11px;color:var(--text3)">
          ${valuationMid ? 'Valor estimado: <strong style="color:var(--cream)">' + fmtEur(valuationMid) + '</strong> · Tu anuncio mostrará el precio independiente TasaIA' : 'Valoración vinculada a este inmueble'}
        </div>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px">
      <div class="field" style="grid-column:1/-1">
        <label style="font-size:11.5px;color:var(--text2);display:block;margin-bottom:5px">Título del anuncio *</label>
        <input type="text" id="lf-title" placeholder="Ej: Piso luminoso con terraza en Eixample"
          style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:10px 13px;border-radius:9px;font-size:13px;outline:none;font-family:DM Sans,sans-serif">
      </div>
      <div class="field">
        <label style="font-size:11.5px;color:var(--text2);display:block;margin-bottom:5px">Zona / Barrio *</label>
        <input type="text" id="lf-district" value="${district||''}" placeholder="Eixample, Gràcia..."
          style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:10px 13px;border-radius:9px;font-size:13px;outline:none;font-family:DM Sans,sans-serif">
      </div>
      <div class="field">
        <label style="font-size:11.5px;color:var(--text2);display:block;margin-bottom:5px">Dirección (o referencia)</label>
        <input type="text" id="lf-address" placeholder="Calle... (número opcional)"
          style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:10px 13px;border-radius:9px;font-size:13px;outline:none;font-family:DM Sans,sans-serif">
      </div>
      <div class="field">
        <label style="font-size:11.5px;color:var(--text2);display:block;margin-bottom:5px">m² construidos *</label>
        <input type="number" id="lf-m2" placeholder="85"
          style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:10px 13px;border-radius:9px;font-size:13px;outline:none;font-family:DM Sans,sans-serif">
      </div>
      <div class="field">
        <label style="font-size:11.5px;color:var(--text2);display:block;margin-bottom:5px">Habitaciones</label>
        <select id="lf-beds" style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:10px 13px;border-radius:9px;font-size:13px;outline:none;font-family:DM Sans,sans-serif">
          <option value="">—</option>${[1,2,3,4,5,6].map(n=>`<option value="${n}">${n}</option>`).join('')}
        </select>
      </div>
      <div class="field">
        <label style="font-size:11.5px;color:var(--text2);display:block;margin-bottom:5px">Baños</label>
        <select id="lf-baths" style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:10px 13px;border-radius:9px;font-size:13px;outline:none;font-family:DM Sans,sans-serif">
          <option value="">—</option>${[1,2,3].map(n=>`<option value="${n}">${n}</option>`).join('')}
        </select>
      </div>
    </div>
    <div class="field" style="margin-bottom:14px">
      <label style="font-size:11.5px;color:var(--text2);display:block;margin-bottom:5px">Descripción</label>
      <textarea id="lf-desc" rows="3" placeholder="Describe los puntos fuertes: orientación, reforma reciente, vistas, zona tranquila..."
        style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:10px 13px;border-radius:9px;font-size:13px;outline:none;font-family:DM Sans,sans-serif;resize:vertical"></textarea>
    </div>

    <!-- Precio -->
    <div style="background:rgba(200,146,58,.07);border:1px solid rgba(200,146,58,.2);border-radius:10px;padding:14px;margin-bottom:18px">
      <div style="font-size:12px;font-weight:600;color:var(--cream);margin-bottom:10px">💰 Precio de venta</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <div>
          <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">Tu precio de venta (€) *</label>
          <input type="number" id="lf-price" placeholder="${valuationMid||0}"
            style="width:100%;background:var(--deep);border:1px solid rgba(200,146,58,.3);color:var(--cream);padding:10px 13px;border-radius:8px;font-size:14px;font-weight:700;outline:none;font-family:DM Sans,sans-serif"
            oninput="updatePriceDelta()">
        </div>
        <div style="display:flex;flex-direction:column;justify-content:center">
          <div style="font-size:10.5px;color:var(--text3)">Valoración TasaIA</div>
          <div style="font-size:18px;font-weight:700;color:var(--gold);font-family:'Cormorant Garamond',Georgia,serif">${valuationMid ? formatPrice(valuationMid) : '—'}</div>
          <div id="price-delta-badge" style="font-size:11px;margin-top:2px;color:var(--text3)"></div>
        </div>
      </div>
      <label style="display:flex;align-items:center;gap:8px;margin-top:10px;cursor:pointer">
        <input type="checkbox" id="lf-negotiable" checked style="accent-color:var(--gold)">
        <span style="font-size:12px;color:var(--text2)">Precio negociable</span>
      </label>
    </div>

    <!-- Motivación de venta -->
    <div class="field" style="margin-bottom:18px">
      <label style="font-size:11.5px;color:var(--text2);display:block;margin-bottom:6px">¿Por qué vendes?</label>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        ${['Cambio de residencia','Inversión','Herencia','Separación','Urgente','Otros'].map(m=>`
          <button onclick="this.style.background=this.classList.toggle('sel')?'var(--gold)':'var(--raised)';this.style.color=this.classList.contains('sel')?'#000':'var(--text2)';document.getElementById('lf-motivation').value='${m}'"
            style="padding:6px 12px;border-radius:20px;font-size:12px;border:1px solid var(--line2);background:var(--raised);color:var(--text2);cursor:pointer;font-family:DM Sans,sans-serif">${m}</button>`).join('')}
      </div>
      <input type="hidden" id="lf-motivation">
    </div>

    <!-- RGPD consent -->
    <label style="display:flex;align-items:flex-start;gap:10px;cursor:pointer;margin-bottom:20px">
      <input type="checkbox" id="lf-consent" style="margin-top:2px;accent-color:var(--gold);flex-shrink:0">
      <span style="font-size:11.5px;color:var(--text2);line-height:1.5">Acepto que TasaIA use mis datos para conectarme con profesionales inmobiliarios verificados y que mi inmueble aparezca en el marketplace de TasaIA. <a href="/privacidad" style="color:var(--sky)">Ver política de privacidad</a>.</span>
    </label>

    <div id="lf-error" style="display:none;padding:9px 12px;background:rgba(224,86,66,.1);border:1px solid rgba(224,86,66,.2);border-radius:8px;font-size:12.5px;color:var(--coral);margin-bottom:12px"></div>

    <div style="display:flex;gap:10px">
      <button onclick="document.getElementById('listing-modal').remove()"
        style="flex:1;padding:12px;background:transparent;border:1px solid var(--line2);color:var(--text2);border-radius:9px;font-size:13px;cursor:pointer;font-family:DM Sans,sans-serif">
        Cancelar
      </button>
      <button id="lf-submit-btn" onclick="submitListing(${JSON.stringify({propertyId,valuationId,valuationMid}).replace(/"/g,'&quot;')})"
        style="flex:2;padding:12px;background:linear-gradient(135deg,var(--gold),var(--gold2));border:none;border-radius:9px;font-size:14px;font-weight:700;color:#000;cursor:pointer;font-family:DM Sans,sans-serif">
        🏠 Publicar mi piso
      </button>
    </div>
  </div>`
}

function updatePriceDelta() {
  const price = parseFloat(document.getElementById('lf-price')?.value || 0)
  const badge = document.getElementById('price-delta-badge')
  // Get valuation from the CTA data stored in the input placeholder
  const valInput = document.getElementById('lf-price')
  const valuation = parseFloat(valInput?.placeholder || 0)
  if (!badge || !price || !valuation) return
  const delta = Math.round((price / valuation - 1) * 100)
  badge.textContent = delta > 5 ? `+${delta}% sobre valoración IA` : delta < -5 ? `${delta}% bajo valoración IA` : 'Alineado con valoración IA ✅'
  badge.style.color = delta > 10 ? 'var(--amber)' : delta < -10 ? 'var(--coral)' : 'var(--sage)'
}

async function submitListing({ propertyId, valuationId, valuationMid } = {}) {
  const btn = document.getElementById('lf-submit-btn')
  const err = document.getElementById('lf-error')

  const title    = document.getElementById('lf-title')?.value?.trim()
  const district = document.getElementById('lf-district')?.value?.trim()
  const price    = parseFloat(document.getElementById('lf-price')?.value || 0)
  const m2       = parseFloat(document.getElementById('lf-m2')?.value || 0)
  const consent  = document.getElementById('lf-consent')?.checked

  // ── VALIDACIÓN PRINCIPAL: valoración obligatoria ─────────────────────
  if (!valuationId) {
    if(err){err.style.display='block';err.textContent='❌ No puedes publicar sin una valoración TasaIA. Ve a "Valorar mi piso", completa la valoración y usa el botón Publicar desde el resultado.'}
    return
  }
  if (!title)    { if(err){err.style.display='block';err.textContent='El título es obligatorio'}; return }
  if (!district) { if(err){err.style.display='block';err.textContent='La zona es obligatoria'}; return }
  if (!price)    { if(err){err.style.display='block';err.textContent='El precio de venta es obligatorio'}; return }
  if (!consent)  { if(err){err.style.display='block';err.textContent='Debes aceptar el consentimiento para publicar'}; return }

  if (btn) { btn.disabled=true; btn.textContent='⏳ Publicando...' }
  if (err) err.style.display = 'none'

  const listing = {
    title, district,
    address_display: document.getElementById('lf-address')?.value?.trim() || null,
    built_area_m2:   m2 || null,
    bedrooms:        parseInt(document.getElementById('lf-beds')?.value||0) || null,
    bathrooms:       parseInt(document.getElementById('lf-baths')?.value||0) || null,
    description:     document.getElementById('lf-desc')?.value?.trim() || null,
    asking_price_eur: price,
    price_negotiable: document.getElementById('lf-negotiable')?.checked || true,
    tasaia_valuation_eur: valuationMid || null,
    property_id:     propertyId || null,
    valuation_id:    valuationId || null,
  }

  const res = await mktFetch('create_listing', { listing })

  if (res?.success) {
    document.getElementById('listing-modal').remove()
    notify('✅ ¡Tu piso ya está publicado en TasaIA!')
    // Mostrar pantalla de éxito
    showListingSuccess(res.listing)
  } else {
    if (btn) { btn.disabled=false; btn.textContent='🏠 Publicar mi piso' }
    if (err) { err.style.display='block'; err.textContent=res?.error||'Error al publicar' }
  }
}

function showListingSuccess(listing) {
  let modal = document.getElementById('listing-modal')
  if (!modal) { modal = document.createElement('div'); modal.id='listing-modal'; modal.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.85);z-index:3000;display:flex;align-items:center;justify-content:center;padding:20px'; document.body.appendChild(modal) }

  modal.innerHTML = `
  <div style="background:var(--deep);border:1px solid rgba(46,184,122,.3);border-radius:16px;padding:32px;width:100%;max-width:480px;text-align:center">
    <div style="font-size:64px;margin-bottom:16px">🎉</div>
    <div style="font-size:20px;font-weight:700;color:var(--cream);margin-bottom:8px">¡Piso publicado!</div>
    <div style="font-size:13.5px;color:var(--text2);margin-bottom:24px;line-height:1.6">
      Tu inmueble en <strong style="color:var(--gold)">${listing.district}</strong> ya está en el marketplace de TasaIA.<br>
      Nuestro equipo asignará un agente especializado en la zona en las próximas <strong style="color:var(--text)">24-48 horas</strong>.
    </div>

    <div style="background:rgba(46,184,122,.07);border:1px solid rgba(46,184,122,.2);border-radius:10px;padding:14px;margin-bottom:24px;text-align:left">
      <div style="font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:.8px;margin-bottom:10px">Próximos pasos</div>
      ${[
        ['1️⃣','Te asignamos un agente verificado de la zona'],
        ['2️⃣','El agente contacta contigo en 24-48h para concertar visita'],
        ['3️⃣','Recibirás notificaciones de cada interesado en tu piso'],
        ['4️⃣','Cuando haya oferta, te acompañamos hasta notaría'],
      ].map(([n,t])=>`<div style="display:flex;align-items:flex-start;gap:8px;padding:5px 0;font-size:12.5px;color:var(--text2)"><span>${n}</span><span>${t}</span></div>`).join('')}
    </div>

    <div style="display:flex;gap:10px">
      <button onclick="document.getElementById('listing-modal').remove();navigate('marketplace')"
        style="flex:1;padding:12px;background:transparent;border:1px solid var(--line2);color:var(--text2);border-radius:9px;font-size:13px;cursor:pointer;font-family:DM Sans,sans-serif">
        Ver marketplace
      </button>
      <button onclick="document.getElementById('listing-modal').remove();navigate('perfil')"
        style="flex:2;padding:12px;background:linear-gradient(135deg,var(--gold),var(--gold2));border:none;border-radius:9px;font-size:13.5px;font-weight:700;color:#000;cursor:pointer;font-family:DM Sans,sans-serif">
        Ver mis pisos →
      </button>
    </div>
  </div>`
  modal.style.display = 'flex'
}

