// ═══════════════════════════════════════════════════════
//  TasaIA — Frontend v53
//  Globals & Supabase config
// ═══════════════════════════════════════════════════════
const BASE = 'https://hlwhwfctrilqbysgrqke.supabase.co'
const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhsd2h3ZmN0cmlscWJ5c2dycWtlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM5MTEzMzAsImV4cCI6MjA4OTQ4NzMzMH0.Cd7fpJ8Wc0GNbhCSHqMgY0Gtz7LG9IbJiFXG6MAHiK4'

let TOKEN = ''
let USER  = null
let USER_TYPE = 'propietario'
let currentView = 'dashboard'
let currentPropId = null
let alexHistory = []
let _activeAddr = null
let alexOpen = false
let _emailTab = 'send'
let _mhHistory = []
let _mhStreaming = false
let _mhHistoryLoaded = false
let _allPortals = []
let alexUnread = 0
let currentListingId = null
let currentListingData = null
let creatifyId = null
let myListings = []
let hasValuation = false
let latestVal = null

// Supabase JS client shim — wraps REST API for legacy code
const supabase = {
  from: function(table) {
    const q = { _table: table, _filters: [], _select: '*', _limit: null, _order: null }
    const chain = {
      select: function(cols) { q._select = cols || '*'; return chain },
      eq: function(col, val) { q._filters.push(col + '=eq.' + encodeURIComponent(val)); return chain },
      neq: function(col, val) { q._filters.push(col + '=neq.' + encodeURIComponent(val)); return chain },
      gt: function(col, val) { q._filters.push(col + '=gt.' + val); return chain },
      gte: function(col, val) { q._filters.push(col + '=gte.' + val); return chain },
      lt: function(col, val) { q._filters.push(col + '=lt.' + val); return chain },
      lte: function(col, val) { q._filters.push(col + '=lte.' + val); return chain },
      ilike: function(col, val) { q._filters.push(col + '=ilike.' + encodeURIComponent(val)); return chain },
      in: function(col, vals) { q._filters.push(col + '=in.(' + vals.join(',') + ')'); return chain },
      is: function(col, val) { q._filters.push(col + '=is.' + val); return chain },
      order: function(col, opts) { q._order = col + (opts && opts.ascending === false ? '.desc' : '.asc'); return chain },
      limit: function(n) { q._limit = n; return chain },
      single: function() { q._single = true; return chain },
      maybeSingle: function() { q._single = true; q._maybe = true; return chain },
      insert: async function(row) { return supabase._mutate(q._table, 'POST', row) },
      update: function(patch) {
        return {
          eq: async function(col, val) { return supabase._mutate(q._table, 'PATCH', patch, col + '=eq.' + encodeURIComponent(val)) },
          match: async function(conds) { return supabase._mutate(q._table, 'PATCH', patch, Object.entries(conds).map(([k,v])=>k+'=eq.'+encodeURIComponent(v)).join('&')) }
        }
      },
      delete: function() {
        return { eq: async function(col,val) { return supabase._mutate(q._table,'DELETE',null,col+'=eq.'+encodeURIComponent(val)) } }
      },
      then: async function(resolve, reject) {
        try {
          let url = BASE + '/rest/v1/' + q._table + '?select=' + encodeURIComponent(q._select)
          if (q._filters.length) url += '&' + q._filters.join('&')
          if (q._order) url += '&order=' + q._order
          if (q._limit) url += '&limit=' + q._limit
          const res = await fetch(url, { headers: { 'Authorization': 'Bearer ' + TOKEN, 'apikey': ANON } })
          let data = await res.json()
          if (q._single) data = Array.isArray(data) ? (data[0] || null) : data
          resolve({ data, error: null })
        } catch(e) { resolve({ data: null, error: e }) }
      }
    }
    return chain
  },
  _mutate: async function(table, method, body, filter) {
    let url = BASE + '/rest/v1/' + table + (filter ? '?' + filter : '')
    const res = await fetch(url, {
      method, headers: { 'Authorization': 'Bearer ' + TOKEN, 'apikey': ANON, 'Content-Type': 'application/json', 'Prefer': 'return=representation' },
      body: body ? JSON.stringify(body) : undefined
    })
    const data = await res.json().catch(() => null)
    return { data: Array.isArray(data) ? data[0] : data, error: res.ok ? null : data }
  },
  auth: {
    getUser: async function() { return { data: { user: USER }, error: null } }
  }
}

// Global currency formatter
function fmtPct(n, decimals=1) {
  if (n == null || isNaN(n)) return '-'
  const sign = n > 0 ? '+' : ''
  return sign + Number(n).toFixed(decimals) + '%'
}

function fmtEur(n) {
  if (!n && n !== 0) return '-'
  return new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n)
}

// Switch user profile type
function switchProfile(type) {
  USER_TYPE = type
  try { localStorage.setItem('ti_type', type) } catch(e) {}
  const dot = document.getElementById('user-type-dot')
  const lbl = document.getElementById('user-type-label')
  const labels = { propietario:'Propietario', comprador:'Comprador', profesional:'Profesional' }
  if (dot) { dot.className = 'top-pill-dot ' + (type==='propietario'?'prop':type==='comprador'?'comp':'pro') }
  if (lbl) lbl.textContent = labels[type] || type
  closeProfileSwitcher()
  navigate('dashboard')
}
// Supabase REST helper
async function fn(path, opts = {}) {
  const url = path.startsWith('http') ? path : BASE + '/functions/v1/' + path
  const res = await fetch(url, {
    method: opts.method || 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + TOKEN,
      'apikey': ANON,
      ...(opts.headers || {})
    },
    body: opts.body !== undefined ? opts.body : (opts.method === 'GET' ? undefined : JSON.stringify(opts.data || {})),
    signal: opts.signal
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    if (res.status === 401) { showSessionExpiredBanner(); throw new Error('Session expired') }
    throw new Error(err.error || err.message || 'Error ' + res.status)
  }
  return res.json()
}

// Supabase Auth REST helper
async function api(path, opts = {}) {
  const res = await fetch(BASE + path, {
    method: opts.method || 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': ANON,
      'Authorization': 'Bearer ' + (TOKEN || ANON),
      ...(opts.headers || {})
    },
    body: typeof opts.body === 'string' ? opts.body : (opts.body ? JSON.stringify(opts.body) : undefined)
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error_description || data.msg || data.error || 'Auth error ' + res.status)
  return data
}



// ── Cargar borrador en formulario ─────────────────────────────────────────
async function loadDraftIntoForm(propId) {
  if (!propId) return null
  try {
    const prop = await fn('property-api?id=' + propId)
    if (!prop?.id) return null
    currentPropId = prop.id
    window._currentPropertyData = prop
    const set = (id, val) => { const el = document.getElementById(id); if (el && val != null) el.value = val }
    const setBool = (id, val) => { const el = document.getElementById(id); if (el) el.checked = !!val }
    set('p-title',    prop.title);      set('p-city',     prop.city)
    set('p-district', prop.district);   set('p-nb',       prop.neighborhood)
    set('p-address',  prop.address);    set('p-catastro-addr', prop.address || prop.address_normalized)
    set('p-m2',       prop.usable_area_m2); set('p-rooms',  prop.bedrooms)
    set('p-baths',    prop.bathrooms);  set('p-floor',    prop.floor)
    set('p-year',     prop.year_built); set('p-yreno',    prop.year_renovated)
    set('p-purchase', prop.purchase_price); set('p-cond',  prop.declared_condition)
    set('p-energy',   prop.energy_rating);  set('p-ext',   prop.exterior_interior)
    set('b-ibi',      prop.ibi_annual_confirmed); set('b-fee', prop.community_fee_monthly)
    setBool('p-elev', prop.has_elevator); setBool('p-park', prop.has_parking)
    setBool('p-ac',   prop.has_air_conditioning); setBool('p-store', prop.has_storage)
    document.querySelectorAll('#step-content input, #step-content select').forEach(el => {
      if (el.value && el.value !== '') { el.style.borderColor='var(--gold)'; el.style.background='rgba(200,146,58,.05)' }
    })
    await loadLinkedDocuments(propId)
    notify('📂 Borrador recuperado — ' + (prop.completion_pct||0) + '% completado')
    return prop
  } catch(e) { console.warn('loadDraft:', e); return null }
}

// Cargar documentos vinculados al inmueble
async function loadLinkedDocuments(propId) {
  if (!propId) return
  try {
    const resp = await fetch(
      BASE + '/rest/v1/document_extractions?property_id=eq.' + propId + '&status=eq.completed&select=id,file_name,doc_type,fields_extracted,confidence_score,created_at&order=created_at.desc',
      { headers: { apikey: ANON, Authorization: 'Bearer ' + (TOKEN||ANON) } }
    )
    const docs = resp.ok ? await resp.json() : []
    const container = document.getElementById('linked-docs-container')
    if (!container || !docs.length) return
    container.style.display = ''
    container.innerHTML = '<div style="background:rgba(46,184,122,.07);border:1px solid rgba(46,184,122,.2);border-radius:10px;padding:12px 14px;margin-top:12px">' +
      '<div style="font-size:11.5px;font-weight:600;color:var(--sage);margin-bottom:8px">📎 ' + docs.length + ' documento' + (docs.length>1?'s':'') + ' vinculado' + (docs.length>1?'s':'') + ' — datos incluidos en la valoración</div>' +
      '<div style="display:flex;flex-direction:column;gap:5px">' +
      docs.map(d => '<div style="display:flex;align-items:center;gap:8px;font-size:12px"><span>📄</span><span style="flex:1;color:var(--text2)">' + (d.file_name||d.doc_type||'Documento') + '</span><span style="color:var(--sage);font-size:11px">' + (d.fields_extracted?.length||0) + ' campos</span><span style="color:var(--text3);font-size:10px">' + fmtDate(d.created_at) + '</span></div>').join('') +
      '</div><div style="font-size:11px;color:var(--text3);margin-top:6px">✅ Datos de documentos incluidos en informe y valoración</div></div>'
  } catch(e) { console.warn('loadLinkedDocs:', e) }
}

// Mostrar borradores en la pantalla de inicio
async function loadDraftsSection() {
  const container = document.getElementById('drafts-container')
  if (!container) return
  try {
    const resp = await fetch(
      BASE + '/rest/v1/properties?user_id=eq.' + USER.id + '&status=eq.draft&select=id,title,district,usable_area_m2,completion_pct,completion_step,last_saved_at&order=last_saved_at.desc&limit=5',
      { headers: { apikey: ANON, Authorization: 'Bearer ' + (TOKEN||ANON) } }
    )
    const drafts = resp.ok ? await resp.json() : []
    if (!drafts.length) { container.innerHTML = ''; return }
    const draftRows = drafts.map(d => {
      const row = document.createElement('div')
      row.style.cssText = 'display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--surface);border:1px solid var(--line);border-radius:9px;cursor:pointer'
      row.onclick = () => resumeDraft(d.id)
      row.innerHTML = '<div style="flex:1"><div style="font-size:13px;font-weight:600;color:var(--cream)">' + (d.title||'Inmueble sin título') + '</div>' +
        '<div style="font-size:11px;color:var(--text3);margin-top:2px">' + (d.district||'Sin distrito') + ' · ' + (d.usable_area_m2||'?') + 'm² · Paso ' + (d.completion_step||1) + '/4 · ' + fmtDate(d.last_saved_at) + '</div></div>' +
        '<div style="width:70px"><div style="height:6px;background:var(--line);border-radius:3px;overflow:hidden"><div style="width:' + (d.completion_pct||10) + '%;height:100%;background:var(--amber);border-radius:3px"></div></div>' +
        '<div style="font-size:10px;color:var(--amber);text-align:right;margin-top:2px">' + (d.completion_pct||0) + '%</div></div>' +
        '<span style="font-size:12px;color:var(--gold);white-space:nowrap">Continuar →</span>'
      return row.outerHTML
    }).join('')
    container.innerHTML = '<div style="background:rgba(239,159,39,.07);border:1px solid rgba(239,159,39,.2);border-radius:12px;padding:14px 16px">' +
      '<div style="font-size:12px;font-weight:700;color:var(--amber);margin-bottom:10px">📂 Tienes ' + drafts.length + ' valoración' + (drafts.length>1?'es':'') + ' sin completar</div>' +
      '<div style="display:flex;flex-direction:column;gap:7px">' + draftRows + '</div></div>'
    // Re-attach onclick (innerHTML strips event handlers from outerHTML approach, use delegation)
    container.querySelectorAll('[data-draft-id]').forEach(el => {
      el.onclick = () => resumeDraft(el.dataset.draftId)
    })
  } catch(e) { container.innerHTML = '' }
}

// Continuar borrador desde donde se dejó
async function resumeDraft(propId) {
  const mc = document.getElementById('main-content')
  mc.innerHTML = '<div class="view"><div class="loading-center"><div class="spinner"></div><div style="margin-top:12px;color:var(--text3)">Cargando borrador...</div></div></div>'
  currentPropId = ''
  renderStep1()
  await new Promise(r => setTimeout(r, 200))
  const prop = await loadDraftIntoForm(propId)
  if (!prop) { notify('Error cargando borrador'); return }
  hookFormAutoSave()
}

// Vincular documentos sin property_id al inmueble creado
async function linkDocumentsToProperty(propId) {
  if (!propId || !USER?.id) return
  try {
    await fetch(
      BASE + '/rest/v1/document_extractions?user_id=eq.' + USER.id + '&property_id=is.null&status=eq.completed',
      { method:'PATCH', headers:{'Content-Type':'application/json','apikey':ANON,'Authorization':'Bearer '+(TOKEN||ANON),'Prefer':'return=minimal'}, body:JSON.stringify({property_id:propId}) }
    )
  } catch(e) { console.warn('linkDocs:', e) }
}

// Crear propiedad con TODOS los datos del formulario
async function createPropertyAndGoToPhotos() {
  const district = document.getElementById('p-district')?.value?.trim()
  const m2 = document.getElementById('p-m2')?.value
  if (!district || !m2) { notify('Rellena el distrito y la superficie para continuar.'); return }
  const btn = document.querySelector('[onclick="createPropertyAndGoToPhotos()"]')
  if (btn) { btn.disabled = true; btn.textContent = '⏳ Guardando...' }
  try {
    const data = collectAllFormData()
    data.status = 'draft'; data.completion_step = 1
    data.completion_pct = calcCompletionPct(data)
    data.exterior_interior = data.exterior_interior || 'exterior'
    if (!data.title) data.title = 'Mi piso en ' + district
    const d = await fn('props-v2', { method:'POST', body:JSON.stringify(data) })
    if (!d.id) throw new Error(d.error || 'Error al crear')
    currentPropId = d.id
    window._currentPropertyData = { ...data, id: d.id }
    await linkDocumentsToProperty(currentPropId)
    notify('✅ Inmueble guardado')
    renderStep2()
    showBubble('step-alex','¡Perfecto! Ya tengo guardado el inmueble. Ahora sube las fotos: salón, cocina, dormitorios, baños y fachada.',['¿Qué fotos son más importantes?','Puedo continuar sin fotos'])
  } catch(e) {
    notify('Error: ' + e.message)
    if (btn) { btn.disabled=false; btn.textContent='Guardar y subir fotos →' }
  }
}
