// ═══════════════════════════════════════════════════════
//  EXTRACCIÓN DE DOCUMENTOS
// ═══════════════════════════════════════════════════════
function renderDocUploader(containerId, propertyId) {
  const el = document.getElementById(containerId)
  if (!el) return
  el.innerHTML = `
    <div class="card" style="margin-bottom:14px">
      <div class="card-header">
        <div>
          <div class="card-title">📎 Subir documento para extracción automática</div>
          <div class="card-sub">Nota simple, escritura, catastro, IBI... Mr. House extrae los datos automáticamente</div>
        </div>
      </div>
      <div class="card-body">
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px">
          <label style="cursor:pointer;display:flex;align-items:center;gap:8px;padding:10px 14px;background:var(--raised);border:1px dashed var(--line2);border-radius:10px;font-size:13px;color:var(--text2);transition:all .15s">
            <input type="file" accept=".pdf,.jpg,.jpeg,.png,.heic" id="doc-upload-${containerId}" style="display:none" onchange="handleDocUpload(event,'${propertyId}')">
            <span style="font-size:20px">📄</span> <span>Subir PDF o imagen</span>
          </label>
          <div style="font-size:12px;color:var(--text3);display:flex;align-items:center">← Nota simple, escritura, catastro, IBI, ITE...</div>
        </div>
        <div id="doc-extract-status-${containerId}" style="display:none"></div>
      </div>
    </div>`
}

async function handleDocUpload(event, propertyId) {
  const file = event.target.files[0]
  if (!file) return
  const containerId = event.target.id.replace('doc-upload-','')
  const statusEl = document.getElementById(`doc-extract-status-${containerId}`)
  if (statusEl) {
    statusEl.style.display = 'block'
    statusEl.innerHTML = `<div style="display:flex;align-items:center;gap:10px;padding:12px;background:var(--raised);border-radius:9px;font-size:13px;color:var(--text2)"><div class="spinner" style="width:16px;height:16px;border-width:2px"></div>🏡 Mr. House analizando el documento...</div>`
  }
  try {
    const formData = new FormData()
    formData.append('file', file)
    if (propertyId) formData.append('property_id', propertyId)
    formData.append('document_type', 'otro')
    const r = await fetch(`${BASE}/functions/v1/extract-doc-v2`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${TOKEN}` },
      body: formData
    })
    const data = await r.json()
    if (data.extracted_data && Object.keys(data.extracted_data).length > 0) {
      const ed = data.extracted_data
      // Auto-rellenar campos del formulario
      let filled = 0
      const fieldMap = {
        superficie_util_m2: 'p-m2',
        anio_construccion: 'p-year',
        referencia_catastral: null,
        ibi_anual: 'b-ibi',
        cuota_comunidad: 'b-fee',
      }
      for (const [key, fieldId] of Object.entries(fieldMap)) {
        if (fieldId && ed[key] != null) {
          const el = document.getElementById(fieldId)
          if (el && !el.value) { el.value = ed[key]; filled++ }
        }
      }
      if (statusEl) {
        statusEl.innerHTML = `
          <div style="background:rgba(46,184,122,.08);border:1px solid rgba(46,184,122,.2);border-radius:9px;padding:12px">
            <div style="font-size:13px;font-weight:600;color:var(--sage);margin-bottom:6px">✅ Mr. House extrajo ${data.fields_extracted?.length||0} campos · ${filled} aplicados al formulario</div>
            <div style="display:flex;flex-wrap:wrap;gap:4px">
              ${(data.fields_extracted||[]).map(f=>`<span class="tag ts" style="font-size:10px">${f}</span>`).join('')}
            </div>
          </div>`
      }
      alexSay(`He extraído ${data.fields_extracted?.length||0} datos del documento y he rellenado ${filled} campos automáticamente. Revisa que todo es correcto antes de continuar.`, ['¿Puedo modificar los datos?'])
    } else {
      if (statusEl) statusEl.innerHTML = `<div style="background:rgba(224,86,66,.08);border:1px solid rgba(224,86,66,.2);border-radius:9px;padding:10px;font-size:12.5px;color:var(--coral)">No he podido extraer datos de este documento. Introduce los datos manualmente.</div>`
    }
  } catch(e) {
    if (statusEl) statusEl.innerHTML = `<div style="color:var(--coral);font-size:12.5px;padding:8px">Error procesando documento: ${e.message}</div>`
  }
}
