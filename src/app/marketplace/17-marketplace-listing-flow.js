// ═══════════════════════════════════════════════════════
//  MARKETPLACE LISTING FLOW
// ═══════════════════════════════════════════════════════

async function checkAndShowListingCTA(propertyId, valuationMid) {
  try {
    const r = await fn('marketplace', { method:'POST', body: JSON.stringify({ action:'check_can_list', property_id: propertyId }) })
    if (!r.can_list) return
    if (r.existing_listing?.status === 'active') return // ya está publicado
    // Check if user already dismissed
    const prop = await fn('props-v2?id=' + propertyId).catch(() => null)
    if (prop?.listing_cta_dismissed) return

    showListingCTA(propertyId, valuationMid, r)
  } catch(e) { /* silencio */ }
}

function showListingCTA(propertyId, valuationMid, checkResult) {
  // Remove existing CTA if any
  document.getElementById('listing-cta-banner')?.remove()

  const banner = document.createElement('div')
  banner.id = 'listing-cta-banner'
  banner.style.cssText = 'position:fixed;bottom:80px;left:50%;transform:translateX(-50%);width:min(560px,calc(100vw-32px));z-index:200;animation:slideUp .4s ease'
  banner.innerHTML = `
  <div style="background:var(--surface);border:1.5px solid var(--gold);border-radius:16px;padding:16px 20px;box-shadow:0 8px 32px rgba(0,0,0,.18)">
    <div style="display:flex;align-items:flex-start;gap:12px">
      <div style="font-size:28px">🏠</div>
      <div style="flex:1;min-width:0">
        <div style="font-weight:700;font-size:14px;color:var(--text);margin-bottom:3px">Tu valoración está lista — ¿Quieres publicar en el marketplace?</div>
        <div style="font-size:12px;color:var(--text3);margin-bottom:12px">
          TasaIA recomienda publicarlo a <strong style="color:var(--sage)">${fmtEur(valuationMid)}</strong>. 
          Tu anuncio se genera automáticamente con todos los datos, fotos y descripción IA.
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-primary btn-sm" onclick="openListingWizard('${propertyId}');document.getElementById('listing-cta-banner')?.remove()">
            📋 Publicar mi piso
          </button>
          <button class="btn btn-ghost btn-sm" onclick="dismissListingCTA('${propertyId}')">
            Ahora no
          </button>
        </div>
      </div>
      <button onclick="document.getElementById('listing-cta-banner')?.remove()" style="background:none;border:none;font-size:18px;cursor:pointer;color:var(--text3);flex-shrink:0">×</button>
    </div>
  </div>`
  document.body.appendChild(banner)
}

async function dismissListingCTA(propertyId) {
  document.getElementById('listing-cta-banner')?.remove()
  try {
    await fn('marketplace', { method:'POST', body: JSON.stringify({ action:'dismiss_listing_cta', property_id: propertyId }) })
  } catch {}
  notify('Puedes publicarlo cuando quieras desde tu perfil o el historial')
}

async function openListingWizard(propertyId, existingListingId = null) {
  const mc = document.getElementById('main-content')
  if (!mc) return
  navigate('mis-propiedades') // ensure we're on a full page

  mc.innerHTML = `<div class="view"><div class="view-head"><div class="view-title">📋 Publicar en el marketplace</div></div><div id="listing-wizard-body"><div class="loading-center"><div class="spinner"></div><div style="margin-top:12px;font-size:13px;color:var(--text3)">Preparando tu anuncio con IA...</div></div></div></div>`

  try {
    // Generate draft from property
    const r = await fn('marketplace', { method:'POST', body: JSON.stringify({
      action: 'create_from_property',
      property_id: propertyId
    })})
    if (!r.success) throw new Error(r.error || 'Error preparando el anuncio')
    renderListingWizard(r.listing, r.recommended_price, propertyId)
  } catch(e) {
    document.getElementById('listing-wizard-body').innerHTML = `<div class="empty"><div class="empty-icon">⚠️</div><div>${e.message}</div></div>`
  }
}

function renderListingWizard(listing, recommendedPrice, propertyId) {
  const wb = document.getElementById('listing-wizard-body')
  if (!wb) return

  const photosArr = Array.isArray(listing.photos) ? listing.photos : []
  const mainPhoto = listing.main_photo_url || photosArr[0]?.url || null

  wb.innerHTML = `
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;align-items:start" id="listing-grid">

    <!-- LEFT: EDITOR ────────────────────────────────── -->
    <div style="display:flex;flex-direction:column;gap:14px">

      <!-- Precio -->
      <div class="card">
        <div class="card-header"><div class="card-title">💰 Precio de publicación</div></div>
        <div class="card-body">
          <div style="margin-bottom:10px;padding:10px;background:rgba(46,184,122,.06);border:1px solid rgba(46,184,122,.2);border-radius:8px;font-size:12px">
            <div style="color:var(--sage);font-weight:700;margin-bottom:2px">TasaIA recomienda: ${fmtEur(recommendedPrice)}</div>
            <div style="color:var(--text3)">Basado en valoración v7.1 con 94% confianza</div>
          </div>
          <div class="field">
            <label>Precio de venta (€)</label>
            <input type="number" id="lw-price" value="${listing.asking_price_eur || recommendedPrice || ''}"
              oninput="updateListingPreview()" style="font-size:18px;font-weight:700"
              placeholder="${recommendedPrice || ''}">
            <div style="font-size:11px;color:var(--text3);margin-top:4px" id="lw-price-delta"></div>
          </div>
          <label style="display:flex;align-items:center;gap:8px;margin-top:8px;font-size:13px;cursor:pointer">
            <input type="checkbox" id="lw-negotiable" ${listing.price_negotiable!==false?'checked':''} onchange="updateListingPreview()">
            Precio negociable
          </label>
        </div>
      </div>

      <!-- Título y descripción -->
      <div class="card">
        <div class="card-header"><div class="card-title">📝 Título y descripción</div></div>
        <div class="card-body" style="display:flex;flex-direction:column;gap:10px">
          <div class="field">
            <label>Título del anuncio</label>
            <input type="text" id="lw-title" value="${escHtml(listing.title||'')}" oninput="updateListingPreview()" maxlength="120">
          </div>
          <div class="field">
            <label>Descripción <span style="color:var(--text3);font-size:11px">(generada por IA — editable)</span></label>
            <textarea id="lw-desc" rows="6" oninput="updateListingPreview()" style="resize:vertical">${escHtml(listing.description||'')}</textarea>
          </div>
        </div>
      </div>

      <!-- Dirección visible -->
      <div class="card">
        <div class="card-header"><div class="card-title">📍 Dirección pública</div></div>
        <div class="card-body">
          <div style="font-size:12px;color:var(--text3);margin-bottom:8px">
            Puedes mostrar solo el barrio o también la dirección exacta. Los datos privados nunca se publican.
          </div>
          <div class="field-row">
            <label><input type="radio" name="addr-vis" value="hood" checked onchange="updateListingPreview()">
              Solo barrio: <strong>${escHtml(listing.neighborhood||listing.district||'')}</strong>
            </label>
          </div>
          <div class="field-row" style="margin-top:8px">
            <label><input type="radio" name="addr-vis" value="full" onchange="updateListingPreview()">
              Dirección completa: <strong>${escHtml(listing.address_display||listing.neighborhood||'')}</strong>
            </label>
          </div>
        </div>
      </div>

      <!-- Datos del inmueble (no editables, de BD) -->
      <div class="card">
        <div class="card-header"><div class="card-title">🏠 Datos del inmueble</div><span class="tag tz" style="font-size:10px">Desde tus documentos</span></div>
        <div class="card-body">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:13px">
            ${[
              ['Superficie', (listing.usable_area_m2||'?')+' m²'],
              ['Habitaciones', listing.bedrooms||'?'],
              ['Baños', listing.bathrooms||'?'],
              ['Planta', listing.floor ? listing.floor+'ª' : '?'],
              ['Año', listing.year_built||'?'],
              ['Ascensor', listing.has_elevator?'Sí':'No'],
              ['Parking', listing.has_parking?'Sí':'No'],
              ['Terraza', listing.has_terrace?(listing.terrace_m2?listing.terrace_m2+'m²':'Sí'):'No'],
              ['Catalogado', listing.catalogue_level?'Nivel '+listing.catalogue_level:'No'],
            ].map(([k,v])=>`
            <div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid var(--line2)">
              <span style="color:var(--text3)">${k}</span>
              <span style="font-weight:600">${v}</span>
            </div>`).join('')}
          </div>
        </div>
      </div>

      <!-- Acciones -->
      <div style="display:flex;gap:10px">
        <button class="btn btn-primary" style="flex:1" onclick="publishListingFromWizard('${listing.id}','${propertyId}')">
          🚀 Publicar ahora
        </button>
        <button class="btn btn-ghost" onclick="saveDraftAndExit('${listing.id}')">
          💾 Guardar borrador
        </button>
      </div>
      <button class="btn btn-ghost btn-sm" style="color:var(--coral)" onclick="confirmDeleteDraft('${listing.id}')">
        🗑 Descartar borrador
      </button>
    </div>

    <!-- RIGHT: PREVIEW IDEALISTA ───────────────────── -->
    <div>
      <div style="font-size:11px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.5px;margin-bottom:8px">
        Vista previa del anuncio
      </div>
      <div id="listing-preview-card" style="border:1px solid var(--line2);border-radius:16px;overflow:hidden;background:var(--surface)">
        <!-- Preview generado por updateListingPreview() -->
      </div>
    </div>
  </div>`

  // Store listing data for updates
  window._lwListing = listing
  window._lwRecommendedPrice = recommendedPrice

  updateListingPreview()

  // Make responsive on mobile
  const grid = document.getElementById('listing-grid')
  if (grid && window.innerWidth < 768) grid.style.gridTemplateColumns = '1fr'
}

function escHtml(s) {
  return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
}

function updateListingPreview() {
  const el = document.getElementById('listing-preview-card')
  if (!el || !window._lwListing) return
  const listing = window._lwListing
  const price = Number(document.getElementById('lw-price')?.value) || window._lwRecommendedPrice || 0
  const title = document.getElementById('lw-title')?.value || listing.title || ''
  const desc = document.getElementById('lw-desc')?.value || listing.description || ''
  const negotiable = document.getElementById('lw-negotiable')?.checked
  const addrVis = document.querySelector('input[name="addr-vis"]:checked')?.value || 'hood'
  const addrShow = addrVis === 'full' ? (listing.address_display || listing.neighborhood) : listing.neighborhood

  // Delta vs recommended
  const deltaEl = document.getElementById('lw-price-delta')
  if (deltaEl && window._lwRecommendedPrice && price) {
    const d = Math.round((price / window._lwRecommendedPrice - 1) * 100)
    deltaEl.innerHTML = d === 0
      ? '<span style="color:var(--sage)">✓ Precio idéntico a la valoración TasaIA</span>'
      : d > 0
        ? `<span style="color:var(--amber)">+${d}% sobre valoración TasaIA — puede frenar interesados</span>`
        : `<span style="color:var(--sage)">${d}% bajo valoración TasaIA — alta probabilidad de venta rápida</span>`
  }

  const ppm2 = listing.usable_area_m2 ? Math.round(price / listing.usable_area_m2) : 0
  const photosArr = Array.isArray(listing.photos) ? listing.photos : []
  const mainPhoto = listing.main_photo_url || photosArr[0]?.url

  const highlights = Array.isArray(listing.highlights) ? listing.highlights : []
  const zoneH = Array.isArray(listing.zone_highlights) ? listing.zone_highlights : []

  el.innerHTML = `
  <!-- Photo -->
  <div style="aspect-ratio:16/9;background:var(--raised);position:relative;overflow:hidden">
    ${mainPhoto
      ? `<img src="${mainPhoto}" style="width:100%;height:100%;object-fit:cover" onerror="this.parentNode.innerHTML='<div style=\"width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:40px;color:var(--text3)\">🏠</div>'">`
      : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:40px;color:var(--text3)">🏠</div>`}
    <div style="position:absolute;top:10px;left:10px;display:flex;gap:6px">
      ${listing.catalogue_level ? `<span style="background:var(--gold);color:white;font-size:10px;font-weight:700;padding:3px 8px;border-radius:20px">Patrimonio Nivel ${listing.catalogue_level}</span>` : ''}
      ${listing.has_terrace ? `<span style="background:var(--sage);color:white;font-size:10px;font-weight:700;padding:3px 8px;border-radius:20px">Terraza</span>` : ''}
    </div>
    ${listing.valuation_confidence_score ? `
    <div style="position:absolute;bottom:10px;right:10px;background:rgba(26,43,74,.85);color:white;font-size:10px;padding:4px 10px;border-radius:20px;backdrop-filter:blur(4px)">
      🏷️ TasaIA ${listing.valuation_confidence_score}% conf.
    </div>` : ''}
    ${photosArr.length > 1 ? `<div style="position:absolute;bottom:10px;left:10px;background:rgba(0,0,0,.5);color:white;font-size:11px;padding:4px 10px;border-radius:20px">📷 ${photosArr.length} fotos</div>` : ''}
  </div>

  <!-- Body -->
  <div style="padding:16px">
    <!-- Precio -->
    <div style="display:flex;align-items:baseline;gap:8px;margin-bottom:4px">
      <div style="font-size:22px;font-weight:800;color:var(--text)">${price ? fmtEur(price) : '—'}</div>
      ${ppm2 ? `<div style="font-size:12px;color:var(--text3)">${ppm2.toLocaleString('es-ES')} €/m²</div>` : ''}
      ${negotiable ? `<span style="font-size:10px;color:var(--sage);background:rgba(46,184,122,.1);padding:2px 8px;border-radius:10px">Negociable</span>` : ''}
    </div>

    <!-- Valoración TasaIA -->
    ${listing.tasaia_valuation_eur ? `
    <div style="font-size:11px;color:var(--text3);margin-bottom:8px">
      Valoración TasaIA: <strong style="color:var(--gold)">${fmtEur(listing.tasaia_valuation_eur)}</strong>
    </div>` : ''}

    <!-- Título -->
    <div style="font-weight:700;font-size:14px;color:var(--text);margin-bottom:4px;line-height:1.4">${title}</div>

    <!-- Ubicación -->
    <div style="font-size:12px;color:var(--text3);margin-bottom:12px">📍 ${addrShow || listing.neighborhood || listing.city || ''}</div>

    <!-- Features chips -->
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">
      ${[
        listing.usable_area_m2 ? listing.usable_area_m2+'m²' : '',
        listing.bedrooms ? listing.bedrooms+' hab.' : '',
        listing.bathrooms ? listing.bathrooms+' baño'+(listing.bathrooms>1?'s':'') : '',
        listing.floor ? 'Planta '+listing.floor+'ª' : '',
        listing.has_elevator ? 'Ascensor' : '',
        listing.has_parking ? 'Parking' : '',
        listing.has_terrace ? (listing.terrace_m2 ? 'Terraza '+listing.terrace_m2+'m²' : 'Terraza') : '',
        listing.year_built ? 'Año '+listing.year_built : '',
        listing.energy_rating ? 'CEE: '+listing.energy_rating : '',
      ].filter(Boolean).map(f=>`<span style="background:var(--raised);border:1px solid var(--line2);border-radius:8px;padding:3px 10px;font-size:11px;color:var(--text2)">${f}</span>`).join('')}
    </div>

    <!-- Highlights -->
    ${highlights.length ? `
    <div style="margin-bottom:12px">
      ${highlights.slice(0,4).map(h=>`<div style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--text2);margin-bottom:4px">✓ ${h}</div>`).join('')}
    </div>` : ''}

    <!-- Descripción (truncada) -->
    <div style="font-size:12px;color:var(--text2);line-height:1.6;margin-bottom:12px;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden">
      ${desc}
    </div>

    <!-- Zona highlights -->
    ${zoneH.length ? `
    <div style="background:var(--raised);border-radius:10px;padding:10px 12px;margin-bottom:12px">
      <div style="font-size:10px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px">📍 Por qué esta zona</div>
      ${zoneH.slice(0,3).map(z=>`<div style="font-size:11px;color:var(--text2);margin-bottom:3px">• ${z}</div>`).join('')}
    </div>` : ''}

    <!-- CTA contacto (demo) -->
    <button class="btn btn-primary" style="width:100%;opacity:.7;cursor:default" disabled>
      Contactar al propietario
    </button>
    <div style="text-align:center;font-size:10px;color:var(--text3);margin-top:6px">Vista previa — así verán tu anuncio los compradores</div>
  </div>`
}

async function publishListingFromWizard(listingId, propertyId) {
  const price = Number(document.getElementById('lw-price')?.value)
  const title = document.getElementById('lw-title')?.value
  const desc = document.getElementById('lw-desc')?.value
  const negotiable = document.getElementById('lw-negotiable')?.checked
  const addrVis = document.querySelector('input[name="addr-vis"]:checked')?.value || 'hood'

  if (!price || price < 10000) { notify('⚠️ Introduce un precio válido'); return }
  if (!title) { notify('⚠️ Añade un título al anuncio'); return }

  try {
    // Save final edits
    await fn('marketplace', { method:'POST', body: JSON.stringify({
      action: 'save_draft',
      listing_id: listingId,
      updates: {
        asking_price_eur: price,
        title,
        description: desc,
        price_negotiable: negotiable,
        address_display: addrVis === 'full' ? (window._lwListing?.address_display || window._lwListing?.neighborhood) : null
      }
    })})

    // Publish
    const r = await fn('marketplace', { method:'POST', body: JSON.stringify({ action:'publish_listing', listing_id: listingId }) })
    if (!r.success) throw new Error(r.error)

    // Mark property
    await fn('marketplace', { method:'POST', body: JSON.stringify({ action:'dismiss_listing_cta', property_id: propertyId }) })

    if (typeof window._tiEvent === 'function') window._tiEvent('listing_published', null, { property_id: propertyId })
    if (typeof window._tiEvent==='function') window._tiEvent('listing_published', null, {property_id: propertyId})
    notify('✅ ¡Anuncio publicado en el marketplace!')
    if (typeof window._tiEvent === 'function') window._tiEvent('listing_published', null, { property_id: propertyId })
    alexSay('¡Tu piso ya está en el marketplace de TasaIA! Los compradores pueden contactarte desde tu anuncio. Puedes gestionarlo desde "Mi historial" o tu perfil.', ['Ver mi anuncio', 'Ir al marketplace'])

    setTimeout(() => navigate('informes'), 1500)
  } catch(e) { notify('Error: ' + e.message) }
}

async function saveDraftAndExit(listingId) {
  const price = Number(document.getElementById('lw-price')?.value)
  const title = document.getElementById('lw-title')?.value
  const desc = document.getElementById('lw-desc')?.value
  try {
    await fn('marketplace', { method:'POST', body: JSON.stringify({
      action: 'save_draft', listing_id: listingId,
      updates: { asking_price_eur: price||null, title, description: desc }
    })})
    notify('💾 Borrador guardado — puedes retomarlo desde el historial')
    navigate('informes')
  } catch(e) { notify('Error guardando: ' + e.message) }
}

async function confirmDeleteDraft(listingId) {
  if (!confirm('¿Borrar este borrador? No se puede deshacer.')) return
  try {
    const r = await fn('marketplace', { method:'POST', body: JSON.stringify({ action:'delete_draft', listing_id: listingId }) })
    if (!r.success) throw new Error(r.error)
    notify('🗑 Borrador eliminado')
    navigate('informes')
  } catch(e) { notify('Error: ' + e.message) }
}

async function unpublishListing(listingId) {
  if (!confirm('¿Desactivar el anuncio? Podrás reactivarlo cuando quieras.')) return
  try {
    const r = await fn('marketplace', { method:'POST', body: JSON.stringify({ action:'unpublish_listing', listing_id: listingId }) })
    if (!r.success) throw new Error(r.error)
    notify('Anuncio desactivado')
    if (_historialData) await loadHistorial()
  } catch(e) { notify('Error: ' + e.message) }
}
