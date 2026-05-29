// ═══════════════════════════════════════════════════════════════════════
//  VAULT INLINE — Biblioteca PDF integrada en tarjeta de extracción
// ═══════════════════════════════════════════════════════════════════════

const VAULT_DOC_TYPES_SIMPLE = [
  { id:'escritura',       label:'📜 Escritura de compraventa',    cat:'inmueble'   },
  { id:'nota_simple',     label:'📋 Nota simple registral',       cat:'inmueble'   },
  { id:'catastro',        label:'🗺️ Certificado catastral',       cat:'inmueble'   },
  { id:'ibi',             label:'💰 Recibo IBI',                  cat:'fiscal'     },
  { id:'cert_energetico', label:'⚡ Certificado energético',       cat:'tecnico'    },
  { id:'cedula',          label:'🏠 Cédula de habitabilidad',      cat:'tecnico'    },
  { id:'cert_deudas',     label:'🏢 Cert. deudas comunidad',       cat:'comunidad'  },
  { id:'planos',          label:'📐 Planos del inmueble',          cat:'inmueble'   },
  { id:'dni',             label:'🪪 DNI / NIE',                    cat:'identidad'  },
  { id:'cert_cancelacion',label:'🏦 Cert. cancelación hipoteca',   cat:'hipoteca'   },
  { id:'arras',           label:'📝 Contrato de arras',            cat:'contrato'   },
  { id:'otro',            label:'📎 Otro documento',               cat:'otro'       },
]

// Colores por categoría (compactos)
const VAULT_CAT_COLORS = {
  inmueble:   { color:'var(--gold)',   bg:'rgba(200,146,58,.12)'  },
  fiscal:     { color:'var(--amber)',  bg:'rgba(224,144,32,.12)'  },
  tecnico:    { color:'var(--sage)',   bg:'rgba(46,184,122,.12)'  },
  comunidad:  { color:'#a78bfa',       bg:'rgba(167,139,250,.12)' },
  hipoteca:   { color:'var(--coral)',  bg:'rgba(224,86,66,.12)'   },
  contrato:   { color:'var(--sky)',    bg:'rgba(61,142,240,.12)'  },
  identidad:  { color:'var(--sky)',    bg:'rgba(61,142,240,.12)'  },
  otro:       { color:'var(--text3)',  bg:'rgba(255,255,255,.05)' },
}

var _vaultInlinePendingFile = null

// ── Abrir selector de archivo ─────────────────────────────────────────
function openVaultUpload() {
  const input = document.getElementById('vault-file-input')
  if (input) input.click()
}

// ── Archivo seleccionado → mostrar modal metadatos ────────────────────
function handleVaultInlineUpload(input) {
  const file = input.files[0]
  if (!file) return
  if (file.type !== 'application/pdf') { notify('⚠️ Solo se aceptan archivos PDF'); return }
  if (file.size > 50 * 1024 * 1024) { notify('⚠️ Máximo 50 MB por archivo'); return }

  _vaultInlinePendingFile = file
  input.value = '' // reset for re-upload

  // Mostrar modal de clasificación
  const modal = document.getElementById('vault-meta-modal')
  const form  = document.getElementById('vault-meta-form')
  if (!modal || !form) return

  const sizeFmt = file.size < 1048576
    ? Math.round(file.size/1024) + ' KB'
    : (file.size/1048576).toFixed(1) + ' MB'

  form.innerHTML = `
    <!-- Nombre del archivo -->
    <div style="background:var(--raised);border:1px solid var(--line);border-radius:8px;padding:10px 12px;margin-bottom:14px;display:flex;align-items:center;gap:10px">
      <span style="font-size:20px">📄</span>
      <div style="min-width:0">
        <div style="font-size:12.5px;font-weight:600;color:var(--cream);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${file.name}</div>
        <div style="font-size:11px;color:var(--text3)">${sizeFmt} · PDF</div>
      </div>
    </div>

    <div class="field" style="margin-bottom:12px">
      <label style="font-size:12px;color:var(--text2);display:block;margin-bottom:5px">Tipo de documento</label>
      <select id="vmeta-type"
        style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:8px;font-size:13px;font-family:DM Sans,sans-serif;outline:none">
        ${VAULT_DOC_TYPES_SIMPLE.map(t => `<option value="${t.id}|${t.cat}">${t.label}</option>`).join('')}
      </select>
    </div>

    <div class="field" style="margin-bottom:16px">
      <label style="font-size:12px;color:var(--text2);display:block;margin-bottom:5px">Nombre personalizado (opcional)</label>
      <input type="text" id="vmeta-label" placeholder="Ej: Escritura piso Barcelona 2019"
        style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:8px;font-size:13px;font-family:DM Sans,sans-serif;outline:none">
    </div>

    <div id="vmeta-result" style="display:none;margin-bottom:12px;padding:10px 12px;border-radius:8px;font-size:13px"></div>

    <div style="display:flex;gap:8px">
      <button onclick="document.getElementById('vault-meta-modal').style.display='none';_vaultInlinePendingFile=null"
        style="flex:1;padding:11px;background:transparent;border:1px solid var(--line2);color:var(--text2);border-radius:8px;font-size:13px;cursor:pointer;font-family:DM Sans,sans-serif">
        Cancelar
      </button>
      <button id="vmeta-upload-btn" onclick="submitVaultInlineUpload()"
        style="flex:2;padding:11px;background:linear-gradient(135deg,var(--gold),var(--gold2));border:none;border-radius:8px;font-size:13.5px;font-weight:700;color:#000;cursor:pointer;font-family:DM Sans,sans-serif">
        ⬆️ Guardar documento
      </button>
    </div>`

  modal.style.display = 'flex'
}

// ── Subir PDF al vault ────────────────────────────────────────────────
async function submitVaultInlineUpload() {
  const file = _vaultInlinePendingFile
  if (!file) return

  const typeVal  = document.getElementById('vmeta-type')?.value || 'otro|otro'
  const [docType, category] = typeVal.split('|')
  const label    = document.getElementById('vmeta-label')?.value?.trim() || null
  const btn      = document.getElementById('vmeta-upload-btn')
  const result   = document.getElementById('vmeta-result')

  if (btn) { btn.disabled = true; btn.textContent = '⏳ Subiendo...' }

  try {
    // 1. Obtener signed upload URL
    const r = await fetch(`${BASE}/functions/v1/document-vault`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: ANON, Authorization: `Bearer ${TOKEN}` },
      body: JSON.stringify({
        action: 'upload_url',
        user_id: USER.id,
        file_name: file.name,
        mime_type: 'application/pdf',
        category,
        doc_type: docType,
        label,
        file_size_bytes: file.size,
      })
    })
    const data = await r.json()
    if (!data?.upload_url) throw new Error(data?.error || 'No se obtuvo URL de subida')

    // 2. PUT directo al storage
    const up = await fetch(data.upload_url, {
      method: 'PUT',
      body: file,
      headers: { 'Content-Type': 'application/pdf' }
    })
    if (!up.ok) throw new Error('Error al subir el archivo al storage')

    // Éxito
    if (result) {
      result.style.display = 'block'
      result.style.background = 'rgba(46,184,122,.1)'
      result.style.color = 'var(--sage)'
      result.textContent = '✅ Documento guardado correctamente'
    }
    notify('✅ Documento guardado — extrayendo datos...')
    _vaultInlinePendingFile = null

    // Extraer datos del documento automáticamente
    if (data.path) {
      try {
        const extRes = await fetch(`${BASE}/functions/v1/extract-doc-v2`, {
          method: 'POST',
          headers: { 'Content-Type':'application/json', apikey: ANON, Authorization: `Bearer ${TOKEN}` },
          body: JSON.stringify({
            file_path: data.path,
            file_name: file.name,
            file_type: 'pdf',
            doc_type: docType,
            bucket: 'legal-documents'
          })
        })
        const extData = await extRes.json()
        if (extData?.status === 'completed') {
          notify(`✅ Documento procesado: ${extData.fields_extracted?.length||0} campos extraídos`)
        }
      } catch(extErr) {
        console.warn('Extracción automática falló:', extErr)
        // No bloquear — el doc ya está guardado
      }
    }

    setTimeout(() => {
      document.getElementById('vault-meta-modal').style.display = 'none'
      loadVaultInlineCatalog()
    }, 900)

  } catch(e) {
    if (result) {
      result.style.display = 'block'
      result.style.background = 'rgba(224,86,66,.1)'
      result.style.color = 'var(--coral)'
      result.textContent = '❌ ' + e.message
    }
    if (btn) { btn.disabled = false; btn.textContent = '⬆️ Guardar documento' }
  }
}

// ── Cargar y renderizar el catálogo inline ────────────────────────────
async function loadVaultInlineCatalog() {
  const cat = document.getElementById('vault-inline-catalog')
  if (!cat || !USER?.id) return

  try {
    const r = await fetch(`${BASE}/functions/v1/document-vault`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: ANON, Authorization: `Bearer ${TOKEN}` },
      body: JSON.stringify({ action: 'list', user_id: USER.id })
    })
    const data = await r.json()
    const docs = data?.documents || []
    renderVaultInlineCatalog(cat, docs)
  } catch(e) {
    cat.innerHTML = `<div style="font-size:12px;color:var(--text3);text-align:center;padding:12px">No se pudo cargar. <button onclick="loadVaultInlineCatalog()" style="background:none;border:none;color:var(--sky);cursor:pointer;font-size:12px">Reintentar</button></div>`
  }
}

// ── Renderizar catálogo ───────────────────────────────────────────────
function renderVaultInlineCatalog(container, docs) {
  if (!docs.length) {
    container.innerHTML = `
      <div style="text-align:center;padding:20px;border:1.5px dashed var(--line2);border-radius:10px;color:var(--text3)">
        <div style="font-size:24px;margin-bottom:6px">📂</div>
        <div style="font-size:12.5px;margin-bottom:4px">Ningún documento guardado todavía</div>
        <div style="font-size:11px">Pulsa "⬆️ Subir PDF" para añadir tu primer documento</div>
      </div>`
    return
  }

  // Agrupar por categoría
  const groups = {}
  docs.forEach(d => { if (!groups[d.category]) groups[d.category] = []; groups[d.category].push(d) })

  container.innerHTML = Object.entries(groups).map(([cat, catDocs]) => {
    const cs = VAULT_CAT_COLORS[cat] || VAULT_CAT_COLORS.otro
    const catInfo = VAULT_CATALOG?.[cat] || { label: cat }
    const catLabel = catInfo.label || cat

    return `
    <div style="margin-bottom:12px">
      <div style="font-size:10.5px;font-weight:700;color:${cs.color};text-transform:uppercase;letter-spacing:.8px;margin-bottom:6px;display:flex;align-items:center;justify-content:space-between">
        <span>${catLabel.split(' ').slice(0,2).join(' ')}</span>
        <span style="font-weight:400;text-transform:none;letter-spacing:0">${catDocs.length} doc${catDocs.length>1?'s':''}</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:5px">
        ${catDocs.map(doc => {
          const typeInfo = VAULT_DOC_TYPES_SIMPLE.find(t => t.id === doc.doc_type)
          const label = doc.label || typeInfo?.label?.replace(/^[^\s]+\s/,'') || doc.doc_type
          const sizeFmt = doc.file_size_bytes
            ? (doc.file_size_bytes < 1048576 ? Math.round(doc.file_size_bytes/1024) + ' KB' : (doc.file_size_bytes/1048576).toFixed(1) + ' MB')
            : ''
          const dateStr = doc.created_at ? new Date(doc.created_at).toLocaleDateString('es-ES',{day:'2-digit',month:'2-digit',year:'2-digit'}) : ''
          return `
          <div style="display:flex;align-items:center;gap:8px;padding:8px 10px;background:${cs.bg};border-radius:8px;border:1px solid transparent"
           >
            <!-- Icono PDF -->
            <div style="width:28px;height:34px;background:rgba(224,86,66,.15);border:1px solid rgba(224,86,66,.2);border-radius:4px;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:8px;font-weight:700;color:var(--coral);font-family:DM Mono,monospace">PDF</div>
            <div style="flex:1;min-width:0">
              <div style="font-size:12.5px;font-weight:500;color:var(--cream);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${label}</div>
              <div style="font-size:10px;color:var(--text3)">${sizeFmt}${sizeFmt&&dateStr?' · ':''}${dateStr}</div>
            </div>
            <div style="display:flex;gap:4px;flex-shrink:0">
              <button onclick="downloadVaultDoc('${doc.id}','${doc.file_name}')"
                title="Descargar"
                style="padding:4px 7px;background:transparent;border:1px solid var(--line2);color:var(--text2);border-radius:5px;font-size:11px;cursor:pointer">
                ⬇
              </button>
              <button onclick="deleteVaultInlineDoc('${doc.id}')"
                title="Eliminar"
                style="padding:4px 7px;background:transparent;border:1px solid rgba(224,86,66,.2);color:var(--coral);border-radius:5px;font-size:11px;cursor:pointer">
                ✕
              </button>
            </div>
          </div>`
        }).join('')}
      </div>
    </div>`
  }).join('')

  // Línea de totales al pie
  const total = docs.length
  const totalSize = docs.reduce((a,d) => a + (d.file_size_bytes||0), 0)
  const totalSizeFmt = totalSize < 1048576 ? Math.round(totalSize/1024) + ' KB' : (totalSize/1048576).toFixed(1) + ' MB'
  container.innerHTML += `<div style="font-size:10.5px;color:var(--text3);text-align:right;padding-top:8px;border-top:1px solid var(--line)">${total} documento${total>1?'s':''} · ${totalSizeFmt} total</div>`
}

// ── Eliminar documento del vault inline ───────────────────────────────
async function deleteVaultInlineDoc(docId) {
  if (!confirm('¿Eliminar este documento? No se puede recuperar.')) return
  const r = await fetch(`${BASE}/functions/v1/document-vault`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: ANON, Authorization: `Bearer ${TOKEN}` },
    body: JSON.stringify({ action: 'delete', user_id: USER.id, doc_id: docId })
  })
  const data = await r.json()
  if (data?.success) { notify('🗑️ Documento eliminado'); loadVaultInlineCatalog() }
  else notify('❌ Error al eliminar')
}



// ── Admin dashboard chart helpers ────────────────────────────────────────

function adminBarChart(days, series) {
  if (!days || !days.length) return '<div style="height:80px;display:flex;align-items:center;justify-content:center;color:var(--text3);font-size:12px">Sin datos todavía</div>'
  const maxVal = Math.max(1, ...days.map(d => series.reduce((a,s) => a + (s.data[d]||0), 0)))
  return `
  <div style="display:flex;align-items:flex-end;gap:2px;height:80px;padding-top:8px">
    ${days.map((d, i) => {
      const total   = series.reduce((a,s) => a + (s.data[d]||0), 0)
      const label   = new Date(d).toLocaleDateString('es-ES',{day:'2-digit',month:'2-digit'})
      const segments = series.map(s => ({ color:s.color, h: Math.round((s.data[d]||0)/maxVal*100), v: s.data[d]||0 })).filter(s=>s.v>0)
      return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0" title="${label}: ${total}">
        <div style="width:100%;display:flex;flex-direction:column-reverse;height:64px;align-items:stretch">
          ${segments.map(seg => `<div style="background:${seg.color};height:${seg.h}%;min-height:2px;border-radius:2px 2px 0 0"></div>`).join('')}
          ${total===0?`<div style="flex:1;background:var(--line);border-radius:2px;opacity:.3"></div>`:''}
        </div>
        ${i%3===0||days.length<=7?`<div style="font-size:9px;color:var(--text3);white-space:nowrap">${label.slice(0,5)}</div>`:''}
      </div>`
    }).join('')}
  </div>
  <div style="display:flex;gap:10px;margin-top:6px;flex-wrap:wrap">
    ${series.map(s => `<span style="font-size:10px;color:var(--text3);display:flex;align-items:center;gap:4px"><span style="display:inline-block;width:10px;height:4px;background:${s.color};border-radius:2px"></span>${s.label}</span>`).join('')}
  </div>`
}

function adminLineChart(days, dataMap, color) {
  if (!days || !days.length) return '<div style="height:60px"></div>'
  const W=500, H=60, P=8
  const vals = days.map(d => dataMap[d]||0)
  const maxV  = Math.max(1, ...vals)
  const cW = W-P*2, cH = H-P*2
  const xS = i => P + (i/Math.max(days.length-1,1))*cW
  const yS = v => P + cH - (v/maxV)*cH
  const path = vals.map((v,i) => `${i===0?'M':'L'}${xS(i).toFixed(1)},${yS(v).toFixed(1)}`).join(' ')
  const area = `${path} L${xS(vals.length-1).toFixed(1)},${(P+cH).toFixed(1)} L${P},${(P+cH).toFixed(1)} Z`
  return `
  <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:60px">
    <defs><linearGradient id="lg-adm" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${color}" stop-opacity=".3"/>
      <stop offset="100%" stop-color="${color}" stop-opacity=".02"/>
    </linearGradient></defs>
    <path d="${area}" fill="url(#lg-adm)"/>
    <path d="${path}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    ${vals.map((v,i) => v>0?`<circle cx="${xS(i).toFixed(1)}" cy="${yS(v).toFixed(1)}" r="3" fill="${color}" stroke="var(--surface)" stroke-width="1.5"/>`:'').join('')}
  </svg>
  <div style="display:flex;justify-content:space-between;font-size:10px;color:var(--text3);margin-top:4px">
    <span>${days[0]?.slice(5)||''}</span>
    <span>${days[Math.floor(days.length/2)]?.slice(5)||''}</span>
    <span>${days[days.length-1]?.slice(5)||''}</span>
  </div>`
}

function adminDonutSimple(byType, colorMap) {
  const entries = Object.entries(byType)
  const total = entries.reduce((a,[,b])=>a+b,0)||1
  if (!entries.length) return ''
  const W=90, cx=45, cy=45, r=36, sw=12
  const circ = 2*Math.PI*r
  let offset = 0
  const arcs = entries.map(([type,cnt]) => {
    const dash = cnt/total*circ
    const arc  = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none"
      stroke="${colorMap[type]||'var(--text3)'}" stroke-width="${sw}"
      stroke-dasharray="${dash.toFixed(2)} ${(circ-dash).toFixed(2)}"
      stroke-dashoffset="${(-offset).toFixed(2)}"
      transform="rotate(-90 ${cx} ${cy})"/>`
    offset += dash
    return arc
  }).join('')
  return `<div style="display:flex;justify-content:center">
    <svg viewBox="0 0 ${W} ${W}" style="width:80px;height:80px">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--line)" stroke-width="${sw}"/>
      ${arcs}
      <text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="middle"
        style="font-family:DM Mono,monospace;font-size:14px;font-weight:700;fill:var(--cream)">${total}</text>
    </svg>
  </div>`
}
