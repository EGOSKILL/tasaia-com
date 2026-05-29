// ═══════════════════════════════════════════════════════════════════════════
//  BIBLIOTECA DE DOCUMENTOS (VAULT) — TasaIA
// ═══════════════════════════════════════════════════════════════════════════

// ── Catálogo de tipos de documento ────────────────────────────────────────
const VAULT_CATALOG = {
  identidad: {
    label: '🪪 Identidad personal',
    color: 'var(--sky)',
    bg:    'rgba(61,142,240,.1)',
    border:'rgba(61,142,240,.25)',
    types: [
      { id:'dni',       label:'DNI',              required:true,  expires:true  },
      { id:'nie',       label:'NIE',              required:true,  expires:true  },
      { id:'pasaporte', label:'Pasaporte',        required:false, expires:true  },
      { id:'nif_empresa', label:'NIF empresa',   required:false, expires:false },
      { id:'poder_notarial', label:'Poder notarial', required:false, expires:true },
    ]
  },
  inmueble: {
    label: '🏠 Documentos del inmueble',
    color: 'var(--gold)',
    bg:    'rgba(200,146,58,.1)',
    border:'rgba(200,146,58,.25)',
    types: [
      { id:'escritura',      label:'Escritura de compraventa', required:true,  expires:false },
      { id:'nota_simple',    label:'Nota simple registral',   required:true,  expires:false },
      { id:'catastro',       label:'Certificado catastral',   required:true,  expires:false },
      { id:'referencia_catastral', label:'Referencia catastral', required:false, expires:false },
      { id:'planos',         label:'Planos del inmueble',     required:false, expires:false },
    ]
  },
  fiscal: {
    label: '📊 Documentos fiscales',
    color: 'var(--amber)',
    bg:    'rgba(224,144,32,.1)',
    border:'rgba(224,144,32,.25)',
    types: [
      { id:'ibi',           label:'IBI (último recibo)',          required:true,  expires:false },
      { id:'plusvalia',     label:'Plusvalía municipal',          required:false, expires:false },
      { id:'irpf',          label:'Declaración IRPF',             required:false, expires:false },
      { id:'hacienda',      label:'Certificado Hacienda',         required:false, expires:true  },
    ]
  },
  tecnico: {
    label: '⚡ Documentos técnicos',
    color: 'var(--sage)',
    bg:    'rgba(46,184,122,.1)',
    border:'rgba(46,184,122,.25)',
    types: [
      { id:'cert_energetico',  label:'Certificado energético',   required:true,  expires:true  },
      { id:'cedula',           label:'Cédula de habitabilidad',  required:false, expires:true  },
      { id:'inspeccion_tecnica', label:'Informe ITE/IEE',        required:false, expires:false },
      { id:'boletines',        label:'Boletines instalaciones',  required:false, expires:false },
    ]
  },
  comunidad: {
    label: '🏢 Comunidad de propietarios',
    color: '#a78bfa',
    bg:    'rgba(167,139,250,.1)',
    border:'rgba(167,139,250,.25)',
    types: [
      { id:'cert_deudas',   label:'Certificado de deudas',       required:true,  expires:false },
      { id:'estatutos',     label:'Estatutos de la comunidad',   required:false, expires:false },
      { id:'actas',         label:'Actas de comunidad',          required:false, expires:false },
      { id:'seguro_comunidad', label:'Seguro del edificio',      required:false, expires:true  },
    ]
  },
  hipoteca: {
    label: '🏦 Documentos hipotecarios',
    color: 'var(--coral)',
    bg:    'rgba(224,86,66,.1)',
    border:'rgba(224,86,66,.25)',
    types: [
      { id:'cert_cancelacion', label:'Certificado de cancelación', required:false, expires:false },
      { id:'saldo_pendiente',  label:'Saldo pendiente hipoteca',   required:false, expires:false },
      { id:'fiper',            label:'FIPER/FEIN',                 required:false, expires:false },
      { id:'escritura_hipoteca', label:'Escritura hipotecaria',    required:false, expires:false },
    ]
  },
  contrato: {
    label: '📝 Contratos',
    color: 'var(--sky)',
    bg:    'rgba(61,142,240,.08)',
    border:'rgba(61,142,240,.2)',
    types: [
      { id:'arras',         label:'Contrato de arras',           required:false, expires:false },
      { id:'reserva',       label:'Contrato de reserva',         required:false, expires:false },
      { id:'compraventa',   label:'Contrato compraventa',        required:false, expires:false },
      { id:'alquiler',      label:'Contrato de alquiler',        required:false, expires:false },
    ]
  },
  herencia: {
    label: '⚖️ Herencia / Sucesión',
    color: 'var(--text3)',
    bg:    'rgba(255,255,255,.05)',
    border:'rgba(255,255,255,.1)',
    types: [
      { id:'testamento',     label:'Testamento',                  required:false, expires:false },
      { id:'decl_herederos', label:'Declaración de herederos',    required:false, expires:false },
      { id:'particion',      label:'Escritura de partición',      required:false, expires:false },
      { id:'cert_defuncion', label:'Certificado de defunción',    required:false, expires:false },
    ]
  },
}

// Lista de documentos OBLIGATORIOS para firma de compraventa en España
const SALE_REQUIRED = [
  { cat:'identidad', type:'dni',           label:'DNI/NIE del vendedor' },
  { cat:'inmueble',  type:'escritura',     label:'Escritura de propiedad' },
  { cat:'inmueble',  type:'nota_simple',   label:'Nota simple registral' },
  { cat:'inmueble',  type:'catastro',      label:'Certificado catastral' },
  { cat:'fiscal',    type:'ibi',           label:'Último recibo IBI' },
  { cat:'tecnico',   type:'cert_energetico', label:'Certificado energético' },
  { cat:'comunidad', type:'cert_deudas',   label:'Cert. deudas comunidad' },
]

// ── Estado ─────────────────────────────────────────────────────────────────
let _vaultDocs    = []
let _vaultFilter  = 'all'
let _vaultUploading = false

// ── Helper: llamar a la Edge Function ────────────────────────────────────
async function callVault(action, payload) {
  const r = await fetch(`${BASE}/functions/v1/document-vault`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: ANON, Authorization: `Bearer ${TOKEN}` },
    body: JSON.stringify({ action, user_id: USER.id, ...payload })
  })
  return r.json().catch(() => null)
}

// ── Calcular completitud para venta ───────────────────────────────────────
function calcSaleReadiness(docs) {
  const have = new Set(docs.map(d => d.category + ':' + d.doc_type))
  const done = SALE_REQUIRED.filter(r => have.has(r.cat + ':' + r.type)).length
  return { done, total: SALE_REQUIRED.length, pct: Math.round(done / SALE_REQUIRED.length * 100) }
}

// ── RENDER PRINCIPAL ──────────────────────────────────────────────────────
async function renderDocumentVault(container) {
  if (!container) return
  container.innerHTML = '<div class="loading-center" style="padding:32px"><div class="spinner"></div></div>'

  let docs = []
  try {
    const r = await callVault('list', {})
    docs = r?.documents || []
    _vaultDocs = docs
  } catch(e) {
    container.innerHTML = '<div style="padding:20px;color:var(--text3);text-align:center">Error cargando documentos</div>'
    return
  }

  const readiness = calcSaleReadiness(docs)
  const byCategory = {}
  docs.forEach(d => { if (!byCategory[d.category]) byCategory[d.category] = []; byCategory[d.category].push(d) })

  container.innerHTML = `
  <!-- ── Cabecera con estado de preparación ────────────────────────────── -->
  <div style="background:linear-gradient(135deg,rgba(200,146,58,.08),rgba(200,146,58,.03));border:1px solid rgba(200,146,58,.2);border-radius:12px;padding:18px 20px;margin-bottom:16px">
    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px">
      <div style="flex:1;min-width:200px">
        <div style="font-size:13px;font-weight:700;color:var(--cream);margin-bottom:4px">
          ${readiness.pct >= 100 ? '✅ Listo para firmar' : readiness.pct >= 50 ? '⚡ Casi listo' : '📋 Prepara tu documentación'}
        </div>
        <div style="font-size:12px;color:var(--text3);margin-bottom:8px">
          ${readiness.done} de ${readiness.total} documentos esenciales para compraventa
        </div>
        <div style="height:6px;background:var(--line);border-radius:3px;overflow:hidden;max-width:300px">
          <div style="width:${readiness.pct}%;height:100%;background:${readiness.pct>=100?'var(--sage)':readiness.pct>=50?'var(--gold)':'var(--coral)'};border-radius:3px;transition:width .8s"></div>
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-ghost btn-sm" onclick="showVaultUploadModal()"
          style="display:flex;align-items:center;gap:6px">
          ⬆️ Subir documento
        </button>
        <button class="btn btn-sm" style="background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;font-weight:700;font-size:12px"
          onclick="showNotaryRequestModal()">
          🏛️ Contactar notario
        </button>
      </div>
    </div>
  </div>

  <!-- ── Checklist de documentos esenciales ─────────────────────────────── -->
  <div class="card" style="margin-bottom:16px">
    <div class="card-header" style="cursor:pointer" onclick="toggleVaultChecklist()">
      <div class="card-title">✅ Checklist para la firma</div>
      <span id="checklist-toggle" style="font-size:12px;color:var(--text3)">▼ Ver lista</span>
    </div>
    <div id="vault-checklist" style="display:none;padding:14px 18px">
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px">
        ${SALE_REQUIRED.map(req => {
          const have = docs.some(d => d.category === req.cat && d.doc_type === req.type)
          const cat  = VAULT_CATALOG[req.cat]
          return `<div style="display:flex;align-items:center;gap:8px;padding:8px 12px;background:${have?'rgba(46,184,122,.06)':'rgba(255,255,255,.02)'};border:1px solid ${have?'rgba(46,184,122,.2)':'var(--line)'};border-radius:8px">
            <span style="font-size:16px;flex-shrink:0">${have?'✅':'⬜'}</span>
            <div style="min-width:0">
              <div style="font-size:12.5px;font-weight:${have?'600':'400'};color:${have?'var(--sage)':'var(--text2)'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${req.label}</div>
            </div>
            ${!have ? `<button onclick="showVaultUploadModal('${req.cat}','${req.type}')"
              style="margin-left:auto;flex-shrink:0;padding:2px 8px;background:rgba(200,146,58,.1);border:1px solid rgba(200,146,58,.2);color:var(--gold);border-radius:5px;font-size:10px;cursor:pointer;white-space:nowrap">
              + Añadir
            </button>` : ''}
          </div>`
        }).join('')}
      </div>
    </div>
  </div>

  <!-- ── Filtros por categoría ──────────────────────────────────────────── -->
  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px;overflow-x:auto;padding-bottom:4px">
    <button onclick="vaultFilter('all')" id="vf-all"
      style="padding:5px 14px;border-radius:20px;font-size:12px;cursor:pointer;font-family:DM Sans,sans-serif;white-space:nowrap;
             background:${_vaultFilter==='all'?'var(--gold)':'var(--raised)'};
             color:${_vaultFilter==='all'?'#000':'var(--text2)'};
             border:1px solid ${_vaultFilter==='all'?'var(--gold)':'var(--line2)'}">
      Todos (${docs.length})
    </button>
    ${Object.entries(VAULT_CATALOG).map(([cat, info]) => {
      const count = byCategory[cat]?.length || 0
      const active = _vaultFilter === cat
      return `<button onclick="vaultFilter('${cat}')" id="vf-${cat}"
        style="padding:5px 14px;border-radius:20px;font-size:12px;cursor:pointer;font-family:DM Sans,sans-serif;white-space:nowrap;
               background:${active ? info.color : 'var(--raised)'};
               color:${active ? '#000' : 'var(--text2)'};
               border:1px solid ${active ? info.color : 'var(--line2)'};
               opacity:${count>0||active?1:.5}">
        ${info.label.split(' ')[0]} ${count > 0 ? `(${count})` : ''}
      </button>`
    }).join('')}
  </div>

  <!-- ── Galería de documentos ──────────────────────────────────────────── -->
  <div id="vault-gallery">
    ${renderVaultGallery(docs, _vaultFilter)}
  </div>

  <!-- ── Modal upload (oculto) ─────────────────────────────────────────── -->
  <div id="vault-upload-modal" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:1000;align-items:flex-end;justify-content:center;padding:20px">
    <div style="background:var(--deep);border:1px solid var(--line2);border-radius:16px 16px 0 0;padding:24px;width:100%;max-width:500px;max-height:85dvh;overflow-y:auto">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px">
        <h3 style="font-family:'Cormorant Garamond',Georgia,serif;font-size:20px;font-weight:600;color:var(--cream)">📎 Subir documento</h3>
        <button onclick="document.getElementById('vault-upload-modal').style.display='none'"
          style="background:transparent;border:none;color:var(--text3);font-size:22px;cursor:pointer">×</button>
      </div>
      <div id="vault-upload-form"></div>
    </div>
  </div>

  <!-- ── Modal notaría (oculto) ─────────────────────────────────────────── -->
  <div id="notary-modal" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:1000;align-items:flex-end;justify-content:center;padding:20px">
    <div style="background:var(--deep);border:1px solid var(--line2);border-radius:16px 16px 0 0;padding:24px;width:100%;max-width:500px;max-height:85dvh;overflow-y:auto">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px">
        <h3 style="font-family:'Cormorant Garamond',Georgia,serif;font-size:20px;font-weight:600;color:var(--cream)">🏛️ Solicitar tramitación notarial</h3>
        <button onclick="document.getElementById('notary-modal').style.display='none'"
          style="background:transparent;border:none;color:var(--text3);font-size:22px;cursor:pointer">×</button>
      </div>
      <div id="notary-form-body"></div>
    </div>
  </div>`
}

// ── Galería de documentos ─────────────────────────────────────────────────
function renderVaultGallery(docs, filter) {
  const filtered = filter === 'all' ? docs : docs.filter(d => d.category === filter)

  if (!filtered.length) {
    return `<div style="text-align:center;padding:40px;color:var(--text3)">
      <div style="font-size:40px;margin-bottom:12px">📁</div>
      <div style="font-size:14px;margin-bottom:8px">No hay documentos en esta categoría</div>
      <button class="btn btn-ghost btn-sm" onclick="showVaultUploadModal(${filter!=='all'?`'${filter}'`:''})"
        style="margin-top:8px">+ Subir primer documento</button>
    </div>`
  }

  // Group by category
  const groups = {}
  filtered.forEach(d => {
    if (!groups[d.category]) groups[d.category] = []
    groups[d.category].push(d)
  })

  return Object.entries(groups).map(([cat, catDocs]) => {
    const info = VAULT_CATALOG[cat] || { label: cat, color: 'var(--text3)', bg: 'var(--raised)', border: 'var(--line)' }
    return `
    <div style="margin-bottom:16px">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
        <div style="font-size:14px;font-weight:600;color:${info.color}">${info.label}</div>
        <span style="font-size:11px;background:${info.bg};color:${info.color};border:1px solid ${info.border};padding:1px 8px;border-radius:10px">${catDocs.length}</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px">
        ${catDocs.map(doc => renderDocCard(doc, info)).join('')}
      </div>
    </div>`
  }).join('')
}

function renderDocCard(doc, info) {
  const ext   = doc.file_name.split('.').pop()?.toUpperCase() || 'DOC'
  const size  = doc.file_size_bytes ? (doc.file_size_bytes / 1024 < 1024 ? Math.round(doc.file_size_bytes/1024) + ' KB' : (doc.file_size_bytes/1048576).toFixed(1) + ' MB') : ''
  const date  = doc.document_date ? new Date(doc.document_date).toLocaleDateString('es-ES', {day:'2-digit',month:'2-digit',year:'2-digit'}) : ''
  const expiry = doc.expiry_date ? new Date(doc.expiry_date) : null
  const expired = expiry && expiry < new Date()
  const expiring = expiry && !expired && (expiry - new Date()) < 90 * 86400000 // <90 días

  const typeInfo = Object.values(VAULT_CATALOG).flatMap(c => c.types).find(t => t.id === doc.doc_type)
  const label = doc.label || typeInfo?.label || doc.doc_type

  return `
  <div style="background:var(--raised);border:1px solid ${expired?'var(--coral)':expiring?'var(--amber)':'var(--line)'};border-radius:10px;padding:13px;position:relative;transition:border .15s"
   >

    <!-- Tipo de archivo badge -->
    <div style="display:flex;align-items:flex-start;gap:10px;margin-bottom:10px">
      <div style="width:36px;height:44px;background:${info.bg};border:1px solid ${info.border};border-radius:6px;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:10px;font-weight:700;color:${info.color};font-family:DM Mono,monospace">
        ${ext}
      </div>
      <div style="flex:1;min-width:0">
        <div style="font-size:12.5px;font-weight:600;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${label}">${label}</div>
        <div style="font-size:10.5px;color:var(--text3);margin-top:2px">${size}${size && date ? ' · ' : ''}${date}</div>
        ${expired ? '<div style="font-size:10px;color:var(--coral);margin-top:2px">⚠️ Caducado</div>' : ''}
        ${expiring && !expired ? '<div style="font-size:10px;color:var(--amber);margin-top:2px">⏰ Caduca pronto</div>' : ''}
      </div>
    </div>

    <!-- Acciones -->
    <div style="display:flex;gap:5px">
      <button onclick="downloadVaultDoc('${doc.id}','${doc.file_name}')"
        style="flex:1;padding:5px 0;background:transparent;border:1px solid var(--line2);color:var(--text2);border-radius:6px;font-size:11px;cursor:pointer;font-family:DM Sans,sans-serif">
        ⬇️ Descargar
      </button>
      <button onclick="deleteVaultDoc('${doc.id}')"
        style="padding:5px 8px;background:transparent;border:1px solid rgba(224,86,66,.2);color:var(--coral);border-radius:6px;font-size:11px;cursor:pointer">
        🗑
      </button>
    </div>
  </div>`
}

// ── Filtrar por categoría ─────────────────────────────────────────────────
function vaultFilter(cat) {
  _vaultFilter = cat
  // Update button styles
  document.querySelectorAll('[id^="vf-"]').forEach(btn => {
    const btnCat = btn.id.replace('vf-','')
    const isActive = btnCat === cat
    const info = btnCat === 'all' ? null : VAULT_CATALOG[btnCat]
    const color = info ? info.color : 'var(--gold)'
    btn.style.background = isActive ? color : 'var(--raised)'
    btn.style.color      = isActive ? '#000' : 'var(--text2)'
    btn.style.border     = `1px solid ${isActive ? color : 'var(--line2)'}`
  })
  const gallery = document.getElementById('vault-gallery')
  if (gallery) gallery.innerHTML = renderVaultGallery(_vaultDocs, cat)
}

function toggleVaultChecklist() {
  const el = document.getElementById('vault-checklist')
  const toggle = document.getElementById('checklist-toggle')
  if (!el) return
  const open = el.style.display !== 'none'
  el.style.display = open ? 'none' : 'block'
  if (toggle) toggle.textContent = open ? '▼ Ver lista' : '▲ Ocultar'
}

// ── Modal de subida ───────────────────────────────────────────────────────
function showVaultUploadModal(preCategory = '', preType = '') {
  const modal = document.getElementById('vault-upload-modal')
  const form  = document.getElementById('vault-upload-form')
  if (!modal || !form) return

  form.innerHTML = `
    <div class="field" style="margin-bottom:12px">
      <label style="font-size:12px;color:var(--text2);display:block;margin-bottom:5px">Categoría</label>
      <select id="vup-cat" onchange="updateVaultTypeList()"
        style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:8px;font-size:13px;font-family:DM Sans,sans-serif;outline:none">
        ${Object.entries(VAULT_CATALOG).map(([k,v]) =>
          `<option value="${k}" ${k===preCategory?'selected':''}>${v.label}</option>`
        ).join('')}
      </select>
    </div>

    <div class="field" style="margin-bottom:12px">
      <label style="font-size:12px;color:var(--text2);display:block;margin-bottom:5px">Tipo de documento</label>
      <select id="vup-type"
        style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:8px;font-size:13px;font-family:DM Sans,sans-serif;outline:none">
      </select>
    </div>

    <div class="field" style="margin-bottom:12px">
      <label style="font-size:12px;color:var(--text2);display:block;margin-bottom:5px">Nombre personalizado (opcional)</label>
      <input type="text" id="vup-label" placeholder="Ej: DNI María García"
        style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:8px;font-size:13px;font-family:DM Sans,sans-serif;outline:none">
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px">
      <div class="field">
        <label style="font-size:12px;color:var(--text2);display:block;margin-bottom:5px">Fecha del documento</label>
        <input type="date" id="vup-date"
          style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:8px;font-size:13px;font-family:DM Sans,sans-serif;outline:none">
      </div>
      <div class="field" id="vup-expiry-wrap">
        <label style="font-size:12px;color:var(--text2);display:block;margin-bottom:5px">Fecha de caducidad</label>
        <input type="date" id="vup-expiry"
          style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:8px;font-size:13px;font-family:DM Sans,sans-serif;outline:none">
      </div>
    </div>

    <!-- Drop zone -->
    <div id="vup-dropzone"
      style="border:2px dashed var(--line2);border-radius:10px;padding:28px;text-align:center;cursor:pointer;transition:all .2s;position:relative;margin-bottom:14px"
      ondragover="event.preventDefault();this.style.borderColor='var(--gold)';this.style.background='rgba(200,146,58,.04)'"
      ondragleave="this.style.borderColor='var(--line2)';this.style.background=''"
      ondrop="handleVaultDrop(event)"
      onclick="document.getElementById('vup-file').click()">
      <input type="file" id="vup-file" style="display:none"
        accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
        onchange="handleVaultFileSelect(this)">
      <div id="vup-drop-icon" style="font-size:32px;margin-bottom:8px">📎</div>
      <div id="vup-drop-text" style="font-size:13.5px;color:var(--text2);font-weight:500">Arrastra aquí o pulsa para seleccionar</div>
      <div style="font-size:11px;color:var(--text3);margin-top:4px">PDF, JPG, PNG · Máx. 50 MB</div>
    </div>

    <div id="vup-result" style="display:none;margin-bottom:12px;padding:10px 12px;border-radius:8px;font-size:13px"></div>

    <button id="vup-btn" onclick="uploadVaultDoc()" disabled
      style="width:100%;padding:12px;background:var(--raised);border:1px solid var(--line2);color:var(--text3);border-radius:9px;font-size:14px;font-weight:600;cursor:not-allowed;font-family:DM Sans,sans-serif;transition:all .2s">
      ⬆️ Subir documento
    </button>`

  // Populate type list
  updateVaultTypeList()
  if (preType) {
    setTimeout(() => {
      const sel = document.getElementById('vup-type')
      if (sel) sel.value = preType
    }, 50)
  }

  modal.style.display = 'flex'
  window._vaultSelectedFile = null
}

function updateVaultTypeList() {
  const cat = document.getElementById('vup-cat')?.value
  const sel = document.getElementById('vup-type')
  if (!cat || !sel) return
  const types = VAULT_CATALOG[cat]?.types || []
  sel.innerHTML = types.map(t => `<option value="${t.id}">${t.label}${t.required?' ✦':''}</option>`).join('')
}

function handleVaultFileSelect(input) {
  const file = input.files[0]
  if (!file) return
  window._vaultSelectedFile = file
  const icon = document.getElementById('vup-drop-icon')
  const text = document.getElementById('vup-drop-text')
  const btn  = document.getElementById('vup-btn')
  const size = file.size < 1048576 ? Math.round(file.size/1024) + ' KB' : (file.size/1048576).toFixed(1) + ' MB'
  if (icon) icon.textContent = '✅'
  if (text) text.textContent = `${file.name} · ${size}`
  if (btn) {
    btn.disabled = false
    btn.style.background = 'linear-gradient(135deg,var(--gold),var(--gold2))'
    btn.style.color = '#000'
    btn.style.cursor = 'pointer'
    btn.style.borderColor = 'var(--gold)'
  }
}

function handleVaultDrop(event) {
  event.preventDefault()
  const zone = document.getElementById('vup-dropzone')
  if (zone) { zone.style.borderColor = 'var(--line2)'; zone.style.background = '' }
  const file = event.dataTransfer.files[0]
  if (!file) return
  const input = document.getElementById('vup-file')
  const dt = new DataTransfer()
  dt.items.add(file)
  if (input) input.files = dt.files
  handleVaultFileSelect({ files: [file] })
}

async function uploadVaultDoc() {
  const file = window._vaultSelectedFile
  if (!file) return

  const cat      = document.getElementById('vup-cat')?.value
  const docType  = document.getElementById('vup-type')?.value
  const label    = document.getElementById('vup-label')?.value?.trim()
  const docDate  = document.getElementById('vup-date')?.value
  const expiry   = document.getElementById('vup-expiry')?.value
  const btn      = document.getElementById('vup-btn')
  const result   = document.getElementById('vup-result')

  if (!cat || !docType) { notify('Selecciona categoría y tipo'); return }

  btn.disabled = true
  btn.textContent = '⏳ Subiendo...'

  try {
    // 1. Obtener URL firmada
    const r = await callVault('upload_url', {
      file_name:  file.name,
      mime_type:  file.type,
      category:   cat,
      doc_type:   docType,
      label:      label || null,
      document_date: docDate || null,
      expiry_date:   expiry || null,
      file_size_bytes: file.size,
    })

    if (!r?.upload_url) throw new Error(r?.error || 'No se obtuvo URL de subida')

    // 2. Subir directamente al storage
    const upload = await fetch(r.upload_url, {
      method: 'PUT',
      body: file,
      headers: { 'Content-Type': file.type }
    })

    if (!upload.ok) throw new Error('Error al subir el archivo')

    // Éxito
    if (result) {
      result.style.display = 'block'
      result.style.background = 'rgba(46,184,122,.1)'
      result.style.color = 'var(--sage)'
      result.textContent = '✅ Documento subido correctamente'
    }

    notify('✅ Documento guardado en tu biblioteca')
    setTimeout(() => {
      document.getElementById('vault-upload-modal').style.display = 'none'
      // Recargar la biblioteca
      const container = document.getElementById('vault-library-container')
      if (container) renderDocumentVault(container)
    }, 1200)

  } catch(e) {
    if (result) {
      result.style.display = 'block'
      result.style.background = 'rgba(224,86,66,.1)'
      result.style.color = 'var(--coral)'
      result.textContent = '❌ ' + e.message
    }
    btn.disabled = false
    btn.textContent = '⬆️ Subir documento'
  }
}

// ── Descargar ─────────────────────────────────────────────────────────────
async function downloadVaultDoc(docId, fileName) {
  const r = await callVault('download_url', { doc_id: docId })
  if (r?.url) {
    const a = document.createElement('a')
    a.href = r.url
    a.download = fileName
    a.target = '_blank'
    a.click()
  } else {
    notify('❌ No se pudo obtener el enlace de descarga')
  }
}

// ── Eliminar ──────────────────────────────────────────────────────────────
async function deleteVaultDoc(docId) {
  if (!confirm('¿Eliminar este documento de tu biblioteca? Esta acción no se puede deshacer.')) return
  const r = await callVault('delete', { doc_id: docId })
  if (r?.success) {
    notify('🗑️ Documento eliminado')
    const container = document.getElementById('vault-library-container')
    if (container) renderDocumentVault(container)
  } else {
    notify('❌ Error al eliminar')
  }
}

// ── Modal de notaría ──────────────────────────────────────────────────────
function showNotaryRequestModal() {
  const modal = document.getElementById('notary-modal')
  const body  = document.getElementById('notary-form-body')
  if (!modal || !body) return

  const readiness = calcSaleReadiness(_vaultDocs)
  const readyDocs = _vaultDocs.filter(d => SALE_REQUIRED.some(r => r.cat===d.category && r.type===d.doc_type))
  const missingRequired = SALE_REQUIRED.filter(r => !_vaultDocs.some(d => d.category===r.cat && d.doc_type===r.type))

  body.innerHTML = `
    ${missingRequired.length > 0 ? `
    <div style="background:rgba(224,144,32,.08);border:1px solid rgba(224,144,32,.2);border-radius:10px;padding:14px;margin-bottom:16px">
      <div style="font-size:12.5px;font-weight:700;color:var(--amber);margin-bottom:8px">⚠️ Documentos que faltan (${missingRequired.length})</div>
      <div style="display:flex;flex-direction:column;gap:5px">
        ${missingRequired.map(r => `
          <div style="display:flex;align-items:center;justify-content:space-between;font-size:12px;color:var(--text2)">
            <span>• ${r.label}</span>
            <button onclick="showVaultUploadModal('${r.cat}','${r.type}')"
              style="font-size:10px;padding:2px 8px;background:rgba(200,146,58,.1);border:1px solid rgba(200,146,58,.2);color:var(--gold);border-radius:4px;cursor:pointer">
              Añadir
            </button>
          </div>`).join('')}
      </div>
    </div>` : `
    <div style="background:rgba(46,184,122,.08);border:1px solid rgba(46,184,122,.2);border-radius:10px;padding:12px;margin-bottom:16px;font-size:13px;color:var(--sage)">
      ✅ Tienes todos los documentos esenciales listos para la firma
    </div>`}

    <div class="field" style="margin-bottom:12px">
      <label style="font-size:12px;color:var(--text2);display:block;margin-bottom:5px">Tipo de operación</label>
      <select id="notary-op"
        style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:8px;font-size:13px;font-family:DM Sans,sans-serif;outline:none">
        <option value="compraventa">Compraventa de inmueble</option>
        <option value="hipoteca">Constitución de hipoteca</option>
        <option value="herencia">Aceptación de herencia</option>
        <option value="donacion">Donación</option>
        <option value="otro">Otro</option>
      </select>
    </div>

    <div class="field" style="margin-bottom:12px">
      <label style="font-size:12px;color:var(--text2);display:block;margin-bottom:5px">Documentos a incluir (${_vaultDocs.length} disponibles)</label>
      <div style="max-height:160px;overflow-y:auto;background:var(--raised);border:1px solid var(--line2);border-radius:8px;padding:8px">
        ${_vaultDocs.length ? _vaultDocs.map(doc => {
          const info = VAULT_CATALOG[doc.category]
          const typeInfo = Object.values(VAULT_CATALOG).flatMap(c => c.types).find(t => t.id === doc.doc_type)
          const isReady = SALE_REQUIRED.some(r => r.cat===doc.category && r.type===doc.doc_type)
          return `<label style="display:flex;align-items:center;gap:8px;padding:6px 4px;cursor:pointer">
            <input type="checkbox" id="ndoc-${doc.id}" value="${doc.id}" ${isReady?'checked':''} style="accent-color:var(--gold)">
            <span style="font-size:12px;color:${info?.color||'var(--text2)'}">
              ${info?.label?.split(' ')[0]||'📄'}
            </span>
            <span style="font-size:12px;color:var(--text2)">${doc.label || typeInfo?.label || doc.doc_type}</span>
          </label>`
        }).join('') : '<div style="color:var(--text3);font-size:12px;padding:8px">No hay documentos en tu biblioteca todavía</div>'}
      </div>
    </div>

    <div class="field" style="margin-bottom:16px">
      <label style="font-size:12px;color:var(--text2);display:block;margin-bottom:5px">Mensaje para el equipo TasaIA</label>
      <textarea id="notary-msg" rows="3" placeholder="Describe brevemente tu operación: dirección del inmueble, precio aproximado, fecha prevista…"
        style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:8px;font-size:13px;font-family:DM Sans,sans-serif;outline:none;resize:vertical"></textarea>
    </div>

    <div style="background:rgba(200,146,58,.06);border:1px solid rgba(200,146,58,.15);border-radius:10px;padding:12px;margin-bottom:16px;font-size:12px;color:var(--text2);line-height:1.6">
      🏛️ <strong style="color:var(--cream)">¿Cómo funciona?</strong><br>
      El equipo de TasaIA revisará tu documentación y te asignará un notario colaborador en tu zona. 
      Recibirás confirmación en menos de 24h con los pasos siguientes y el presupuesto estimado.
    </div>

    <div id="notary-result" style="display:none;margin-bottom:12px;padding:10px 12px;border-radius:8px;font-size:13px"></div>

    <button onclick="submitNotaryRequest()"
      style="width:100%;padding:13px;background:linear-gradient(135deg,var(--gold),var(--gold2));border:none;border-radius:9px;font-size:14px;font-weight:700;color:#000;cursor:pointer;font-family:DM Sans,sans-serif">
      🏛️ Solicitar tramitación notarial
    </button>`

  modal.style.display = 'flex'
}

async function submitNotaryRequest() {
  const op  = document.getElementById('notary-op')?.value
  const msg = document.getElementById('notary-msg')?.value?.trim()
  const checked = [...document.querySelectorAll('[id^="ndoc-"]:checked')].map(cb => cb.value)
  const result = document.getElementById('notary-result')
  const btn    = document.querySelector('#notary-form-body button[onclick="submitNotaryRequest()"]')

  if (!checked.length) { notify('Selecciona al menos un documento'); return }

  if (btn) { btn.disabled = true; btn.textContent = '⏳ Enviando solicitud...' }

  const r = await callVault('notary_request', {
    operation_type: op,
    document_ids:   checked,
    user_message:   msg
  })

  if (result) result.style.display = 'block'

  if (r?.success) {
    if (result) {
      result.style.background = 'rgba(46,184,122,.1)'
      result.style.color = 'var(--sage)'
      result.textContent = '✅ Solicitud enviada. Te contactaremos en menos de 24h.'
    }
    notify('✅ Solicitud notarial enviada')
    setTimeout(() => { document.getElementById('notary-modal').style.display = 'none' }, 2000)
  } else {
    if (result) {
      result.style.background = 'rgba(224,86,66,.1)'
      result.style.color = 'var(--coral)'
      result.textContent = '❌ Error al enviar. Inténtalo de nuevo.'
    }
    if (btn) { btn.disabled = false; btn.textContent = '🏛️ Solicitar tramitación notarial' }
  }
}

