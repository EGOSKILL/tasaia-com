// ═══════════════════════════════════════════════════════════════════════════
//  VISTA MARKETPLACE — Página de listados
// ═══════════════════════════════════════════════════════════════════════════
async function renderMarketplace() {
  const mc = document.getElementById('main-content')
  mc.innerHTML = `
  <div class="view">
    <div class="view-head">
      <div>
        <div class="view-title">🏠 Marketplace TasaIA</div>
        <div class="view-sub">Inmuebles en venta · Valorados con IA</div>
      </div>
      ${USER?.id ? `<button onclick="showListingModal()" class="btn btn-primary" style="background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;font-weight:700">🏠 Publicar mi piso</button>` : ''}
    </div>
    <div id="mkt-body"><div class="loading-center"><div class="spinner"></div></div></div>
  </div>`

  try {
    // Cargar listings de usuarios y curados en paralelo
    const [userRes, curatedRes] = await Promise.all([
      mktFetch('list_active').catch(() => ({ listings: [] })),
      fetch(BASE + '/rest/v1/property_listings?is_curated=eq.true&curated_active=eq.true&status=eq.published&order=created_at.desc&limit=50', {
        headers: { apikey: ANON, Authorization: 'Bearer ' + TOKEN }
      }).then(r => r.json()).catch(() => [])
    ])
    const userListings    = (userRes?.listings || []).map(l => ({ ...l, _type: 'user' }))
    const curatedListings = (Array.isArray(curatedRes) ? curatedRes : []).map(l => ({ ...l, _type: 'curated' }))
    // User listings first, then curated
    const listings = [...userListings, ...curatedListings]
    renderMarketplaceListings(listings)
  } catch(e) {
    document.getElementById('mkt-body').innerHTML = `<div class="empty"><div class="empty-icon">⚠️</div><div class="empty-text">${e.message}</div></div>`
  }
}

function renderMarketplaceListings(listings) {
  const body = document.getElementById('mkt-body')
  if (!body) return

  // Separate for display order: real first, then curated at bottom
  const realListings    = listings.filter(l => l._type !== 'curated')
  const curatedListings = listings.filter(l => l._type === 'curated')
  const allListings     = [...realListings, ...curatedListings]

  if (!allListings.length) {
    body.innerHTML = `
    <div style="text-align:center;padding:60px 20px">
      <div style="font-size:56px;margin-bottom:16px">🏠</div>
      <div style="font-size:18px;font-weight:700;color:var(--cream);margin-bottom:8px">Marketplace en construcción</div>
      <div style="font-size:14px;color:var(--text2);margin-bottom:24px">Sé el primero en publicar tu piso con valoración IA verificada</div>
      <div style="font-size:12px;color:var(--text3);margin-top:8px;max-width:340px;margin-left:auto;margin-right:auto;line-height:1.6">
        Necesitas haber completado una valoración con TasaIA para publicar. 
        Garantiza transparencia y precio justo para compradores y vendedores.
      </div>
      ${USER?.id ? `<button onclick="showListingModal()" class="btn btn-primary" style="background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;font-weight:700;padding:13px 28px;font-size:14px">🏠 Publicar mi piso</button>` : '<button data-nav="auth" onclick="navigate(this.dataset.nav)" class="btn btn-primary">Regístrate gratis →</button>'}
    </div>`
    return
  }

  body.innerHTML = `
  <!-- Filtros -->
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:20px;align-items:center">
    <div style="flex:1;min-width:180px;max-width:280px;position:relative">
      <input type="text" id="mkt-search" placeholder="🔍 Zona, barrio..." oninput="filterMarketplace()"
        style="width:100%;background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:9px 13px;border-radius:9px;font-size:13px;outline:none;font-family:DM Sans,sans-serif">
    </div>
    <select id="mkt-beds" onchange="filterMarketplace()" style="background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:9px 11px;border-radius:9px;font-size:13px;outline:none;font-family:DM Sans,sans-serif">
      <option value="">Hab.</option>${[1,2,3,4,5].map(n=>`<option value="${n}">${n}+</option>`).join('')}
    </select>
    <select id="mkt-price" onchange="filterMarketplace()" style="background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:9px 11px;border-radius:9px;font-size:13px;outline:none;font-family:DM Sans,sans-serif">
      <option value="">Precio</option>
      <option value="200000">Hasta 200k€</option>
      <option value="350000">Hasta 350k€</option>
      <option value="500000">Hasta 500k€</option>
      <option value="999999999">Sin límite</option>
    </select>
    <div style="font-size:12px;color:var(--text3);margin-left:auto" id="mkt-count">${listings.length} inmuebles</div>
  </div>

  <!-- Grid -->
  <div id="mkt-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px">
    ${listings.map(l => renderListingCard(l)).join('')}
  </div>`

  // Store data for filtering
  window._mktListings = listings
}

function renderListingCard(l) {
  const delta = l.price_vs_valuation_pct
  const deltaStr = delta != null ? (delta > 0 ? `+${delta}%` : `${delta}%`) : null
  const deltaColor = delta == null ? 'var(--text3)' : delta > 10 ? 'var(--amber)' : delta < -10 ? 'var(--sage)' : 'var(--sky)'

  return `
  <div onclick="${l._type==='curated' && l.source_url ? 'window.open(this.dataset.url,\'_blank\')' : 'openListingDetail(this.dataset.id)'}" data-url="${l.source_url||''}" data-id="${l.id}"
    style="background:var(--surface);border:1px solid ${l._type==='curated' ? 'rgba(61,142,240,.2)' : 'var(--line)'};border-radius:13px;overflow:hidden;cursor:pointer;transition:border-color .15s,transform .15s"
   
   >
    ${l._type==='curated' ? `<div style="background:rgba(61,142,240,.12);border-bottom:1px solid rgba(61,142,240,.2);padding:5px 10px;font-size:10px;font-weight:600;color:var(--sky);display:flex;align-items:center;justify-content:space-between"><span>🔗 ${l.source_portal||'Portal externo'}</span><span style="opacity:.7">Ver anuncio →</span></div>` : ''}

    <!-- Foto / placeholder -->
    <div style="height:160px;background:linear-gradient(135deg,#1a2030,#0c1420);display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden">
      ${(()=>{
        const photoUrl = l.main_photo_url || (Array.isArray(l.photos) && l.photos[0]?.url) || null
        const isStorageUrl = photoUrl && photoUrl.includes('supabase.co/storage')
        const isExternalImg = photoUrl && (photoUrl.includes('.jpg') || photoUrl.includes('.jpeg') || photoUrl.includes('.png') || photoUrl.includes('.webp') || photoUrl.includes('images.'))
        if (photoUrl && (isStorageUrl || isExternalImg)) {
          return `<img src="${photoUrl}" style="width:100%;height:100%;object-fit:cover" loading="lazy" onerror="this.parentElement.innerHTML='<div style='font-size:48px;opacity:.3;display:flex;align-items:center;justify-content:center;height:100%'>🏠</div>'">`
        }
        return `<div style="font-size:48px;opacity:.3">🏠</div>`
      })()}
      <!-- Badges -->
      <div style="position:absolute;top:10px;left:10px;display:flex;gap:5px">
        ${l.featured ? '<span style="background:var(--gold);color:#000;font-size:9.5px;font-weight:700;padding:2px 7px;border-radius:5px">⭐ DESTACADO</span>' : ''}
        ${deltaStr && l.tasaia_valuation_eur ? `<span style="background:rgba(0,0,0,.7);color:${deltaColor};font-size:9.5px;font-weight:700;padding:2px 7px;border-radius:5px">${deltaStr} IA</span>` : ''}
      </div>
      <div style="position:absolute;bottom:10px;right:10px;background:rgba(0,0,0,.7);color:var(--text3);font-size:10px;padding:2px 6px;border-radius:4px">👁 ${l.views_count||0}</div>
    </div>

    <!-- Info -->
    <div style="padding:14px">
      <div style="font-size:13.5px;font-weight:600;color:var(--cream);margin-bottom:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${l.title}</div>
      <div style="font-size:11.5px;color:var(--text3);margin-bottom:10px">📍 ${l.district||'—'}</div>

      <!-- Atributos -->
      <div style="display:flex;gap:12px;font-size:12px;color:var(--text2);margin-bottom:12px;flex-wrap:wrap">
        ${l.built_area_m2 ? `<span>📐 ${l.built_area_m2}m²</span>` : ''}
        ${l.bedrooms ? `<span>🛏 ${l.bedrooms} hab.</span>` : ''}
        ${l.bathrooms ? `<span>🚿 ${l.bathrooms} baños</span>` : ''}
      </div>

      <!-- Precio -->
      <div style="display:flex;align-items:baseline;justify-content:space-between">
        <div>
          <div style="font-family:'Cormorant Garamond',Georgia,serif;font-size:22px;font-weight:700;color:var(--gold)">${formatPrice(l.asking_price_eur)}</div>
          ${l.tasaia_valuation_eur ? `<div style="font-size:10.5px;color:var(--text3)">Valoración IA: ${formatPrice(l.tasaia_valuation_eur)}</div>` : ''}
        </div>
        <div style="text-align:right">
          ${l.leads_count>0 ? `<div style="font-size:11px;color:var(--amber)">🔥 ${l.leads_count} interesados</div>` : ''}
          <div style="font-size:10.5px;color:var(--text3)">${l.built_area_m2 ? Math.round(l.asking_price_eur/l.built_area_m2).toLocaleString('es-ES')+'€/m²' : ''}</div>
        </div>
      </div>
    </div>
  </div>`
}

function filterMarketplace() {
  const search = (document.getElementById('mkt-search')?.value||'').toLowerCase()
  const beds   = parseInt(document.getElementById('mkt-beds')?.value||0)
  const price  = parseInt(document.getElementById('mkt-price')?.value||999999999)
  const listings = window._mktListings || []

  const filtered = listings.filter(l => {
    const matchSearch = !search || l.district?.toLowerCase().includes(search) || l.title?.toLowerCase().includes(search)
    const matchBeds   = !beds || (l.bedrooms||0) >= beds
    const matchPrice  = !price || l.asking_price_eur <= price
    return matchSearch && matchBeds && matchPrice
  })

  const grid = document.getElementById('mkt-grid')
  const count = document.getElementById('mkt-count')
  if (grid) grid.innerHTML = filtered.map(l => renderListingCard(l)).join('') || '<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--text3)">Sin resultados para estos filtros</div>'
  if (count) count.textContent = `${filtered.length} inmuebles`
}

async function openListingDetail(listingId) {
  const res = await mktFetch('get_listing', { listing_id: listingId })
  const l = res?.listing
  if (!l) { notify('Error cargando el inmueble'); return }

  let modal = document.getElementById('listing-detail-modal')
  if (!modal) { modal = document.createElement('div'); modal.id='listing-detail-modal'; modal.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.9);z-index:3000;display:flex;align-items:flex-start;justify-content:center;padding:20px;overflow-y:auto'; document.body.appendChild(modal) }

  const delta = l.price_vs_valuation_pct
  const deltaStr = delta != null ? (delta >= 0 ? `+${delta}%` : `${delta}%`) : null
  const isOwner = l.user_id === USER?.id

  modal.innerHTML = `
  <div style="background:var(--deep);border:1px solid var(--line2);border-radius:16px;width:100%;max-width:620px;margin:auto;overflow:hidden">
    <!-- Hero foto -->
    <div style="height:220px;background:linear-gradient(135deg,#1a2030,#0c1420);display:flex;align-items:center;justify-content:center;position:relative">
      ${l.main_photo_url ? `<img src="${l.main_photo_url}" style="width:100%;height:100%;object-fit:cover">` : '<div style="font-size:80px;opacity:.15">🏠</div>'}
      <button onclick="document.getElementById('listing-detail-modal').remove()" style="position:absolute;top:12px;right:12px;background:rgba(0,0,0,.6);border:none;color:#fff;font-size:20px;width:34px;height:34px;border-radius:50%;cursor:pointer">×</button>
    </div>

    <div style="padding:22px">
      <!-- Header -->
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:16px;flex-wrap:wrap">
        <div>
          <div style="font-size:18px;font-weight:700;color:var(--cream);margin-bottom:4px">${l.title}</div>
          <div style="font-size:12.5px;color:var(--text3)">📍 ${l.district||'—'} ${l.address_display?'· '+l.address_display:''}</div>
        </div>
        <div style="text-align:right">
          <div style="font-family:'Cormorant Garamond',Georgia,serif;font-size:28px;font-weight:700;color:var(--gold)">${formatPrice(l.asking_price_eur)}</div>
          ${l.price_negotiable ? '<div style="font-size:10.5px;color:var(--sage)">✓ Negociable</div>' : ''}
        </div>
      </div>

      <!-- Atributos -->
      <div style="display:flex;gap:16px;flex-wrap:wrap;margin-bottom:16px;padding:12px;background:var(--surface);border-radius:10px">
        ${[
          l.built_area_m2 && ['📐',`${l.built_area_m2} m²`,'Construidos'],
          l.bedrooms      && ['🛏',`${l.bedrooms}`,'Habitaciones'],
          l.bathrooms     && ['🚿',`${l.bathrooms}`,'Baños'],
          l.energy_rating && ['⚡',l.energy_rating,'Energía'],
          l.condition     && ['🔧',l.condition,'Estado'],
        ].filter(Boolean).map(([ic,vl,lb])=>`
          <div style="text-align:center;flex:1;min-width:60px">
            <div style="font-size:18px">${ic}</div>
            <div style="font-size:13.5px;font-weight:700;color:var(--cream)">${vl}</div>
            <div style="font-size:10px;color:var(--text3)">${lb}</div>
          </div>`).join('')}
      </div>

      ${l.tasaia_valuation_eur ? `
      <div style="background:rgba(200,146,58,.07);border:1px solid rgba(200,146,58,.2);border-radius:10px;padding:12px 14px;margin-bottom:16px;display:flex;align-items:center;justify-content:space-between">
        <div>
          <div style="font-size:10px;color:var(--text3);text-transform:uppercase;letter-spacing:.8px">Respaldado por valoración TasaIA</div>
          <div style="font-size:15px;font-weight:600;color:var(--gold);margin-top:2px">${formatPrice(l.tasaia_valuation_eur)}</div>
        </div>
        ${deltaStr ? `<div style="background:rgba(0,0,0,.2);border-radius:8px;padding:6px 10px;text-align:center"><div style="font-size:14px;font-weight:700;color:${delta>10?'var(--amber)':delta<-10?'var(--sage)':'var(--sky)'}">${deltaStr}</div><div style="font-size:9.5px;color:var(--text3)">vs. IA</div></div>` : ''}
      </div>` : ''}

      ${l.description ? `<div style="font-size:13px;color:var(--text2);line-height:1.7;margin-bottom:16px">${l.description}</div>` : ''}

      <!-- CTA -->
      ${isOwner
        ? `<div style="text-align:center;padding:12px;background:var(--surface);border-radius:10px;font-size:13px;color:var(--text2)">
            <strong style="color:var(--gold)">Este es tu inmueble</strong> · ${l.contact_requests||0} solicitudes de contacto · ${l.views_count||0} visitas
          </div>`
        : `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
            <button onclick="showContactForm('${l.id}','visit_request')" class="btn btn-ghost" style="padding:12px;font-size:13px">🗓️ Solicitar visita</button>
            <button onclick="showContactForm('${l.id}','interest')" style="padding:12px;background:linear-gradient(135deg,var(--gold),var(--gold2));border:none;border-radius:9px;font-size:13.5px;font-weight:700;color:#000;cursor:pointer;font-family:DM Sans,sans-serif">📞 Contactar</button>
          </div>`}
    </div>
  </div>`
  modal.style.display = 'flex'
}

function showContactForm(listingId, type='interest') {
  const modal = document.getElementById('listing-detail-modal')
  if (!modal) return
  const footer = modal.querySelector('div[style*="grid-template-columns:1fr 1fr"]')
  if (!footer) return

  footer.outerHTML = `
  <div id="contact-form">
    <div style="font-size:13px;font-weight:600;color:var(--cream);margin-bottom:12px">${type==='visit_request'?'🗓️ Solicitar visita':'📞 Contactar con el vendedor'}</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">
      <input type="text" id="cf-name" placeholder="Tu nombre" value="${USER?.user_metadata?.full_name||USER?.email?.split('@')[0]||''}"
        style="background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:9px 12px;border-radius:8px;font-size:12.5px;outline:none;font-family:DM Sans,sans-serif">
      <input type="tel" id="cf-phone" placeholder="Teléfono"
        style="background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:9px 12px;border-radius:8px;font-size:12.5px;outline:none;font-family:DM Sans,sans-serif">
    </div>
    <input type="email" id="cf-email" placeholder="Email" value="${USER?.email||''}"
      style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:9px 12px;border-radius:8px;font-size:12.5px;outline:none;font-family:DM Sans,sans-serif;margin-bottom:8px">
    <textarea id="cf-msg" rows="2" placeholder="${type==='visit_request'?'¿Cuándo te va bien? (horario preferido)':'Tu mensaje...'}"
      style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:9px 12px;border-radius:8px;font-size:12.5px;outline:none;font-family:DM Sans,sans-serif;resize:none;margin-bottom:10px"></textarea>
    <button onclick="submitContactForm('${listingId}','${type}')"
      style="width:100%;padding:12px;background:linear-gradient(135deg,var(--gold),var(--gold2));border:none;border-radius:9px;font-size:13.5px;font-weight:700;color:#000;cursor:pointer;font-family:DM Sans,sans-serif">
      📤 Enviar solicitud
    </button>
  </div>`
}

async function submitContactForm(listingId, type) {
  const name  = document.getElementById('cf-name')?.value?.trim()
  const email = document.getElementById('cf-email')?.value?.trim()
  const phone = document.getElementById('cf-phone')?.value?.trim()
  const msg   = document.getElementById('cf-msg')?.value?.trim()
  if (!name || !email) { notify('Nombre y email son obligatorios'); return }

  const res = await mktFetch('contact_listing', { listing_id:listingId, contact_name:name, contact_email:email, contact_phone:phone, message:msg, contact_type:type })
  if (res?.success) {
    document.getElementById('contact-form').innerHTML = `<div style="text-align:center;padding:16px"><div style="font-size:32px;margin-bottom:8px">✅</div><div style="font-size:14px;font-weight:600;color:var(--cream)">¡Solicitud enviada!</div><div style="font-size:12px;color:var(--text2);margin-top:4px">El vendedor recibirá tu contacto y te responderá pronto.</div></div>`
  } else {
    notify('Error: ' + (res?.error||'desconocido'))
  }
}

// Formato precio helper
function formatPrice(n) {
  if (!n) return '—'
  if (n >= 1000000) return (n/1000000).toFixed(1).replace('.0','') + 'M€'
  if (n >= 1000) return Math.round(n/1000) + '.000€'
  return n + '€'
}

