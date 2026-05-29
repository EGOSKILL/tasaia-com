// ═══════════════════════════════════════════════════════
//  UI UTILITIES — Theme, Lang, Profile switcher
// ═══════════════════════════════════════════════════════

function toggleTheme() {
  const body = document.body
  const isDark = !body.classList.contains('light-mode')
  body.classList.toggle('light-mode', isDark)
  try { localStorage.setItem('ti_theme', isDark ? 'light' : 'dark') } catch(e) {}
  const btn1 = document.getElementById('theme-btn')
  const btn2 = document.getElementById('theme-btn-auth')
  const icon = isDark ? '🌙' : '☀️'
  if (btn1) btn1.textContent = icon
  if (btn2) btn2.textContent = icon
}

function toggleLangMenu() {
  const m = document.getElementById('lang-menu')
  if (!m) return
  m.style.display = m.style.display === 'block' ? 'none' : 'block'
}

function toggleLdLang() {
  const m = document.getElementById('ld-lang-menu')
  if (!m) return
  m.classList.toggle('open')
}

function showProfileSwitcher() {
  const el = document.getElementById('profile-switcher')
  if (el) el.classList.add('open')
}

function closeProfileSwitcher() {
  const el = document.getElementById('profile-switcher')
  if (el) el.classList.remove('open')
}

function smoothScroll(id) {
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth' })
}

function ldScrollToForm(tab) {
  const anchor = document.getElementById('ld-form-anchor')
  if (anchor) anchor.scrollIntoView({ behavior: 'smooth' })
  if (tab) setTimeout(() => switchLdTab(tab), 300)
}

function switchLdTab(tab) {
  document.getElementById('form-login').style.display = tab === 'login' ? 'block' : 'none'
  document.getElementById('form-register').style.display = tab === 'register' ? 'block' : 'none'
  document.getElementById('tab-login').classList.toggle('active', tab === 'login')
  document.getElementById('tab-reg').classList.toggle('active', tab === 'register')
}

function switchLdProfile(profile, btn) {
  document.querySelectorAll('.ld-profile-content').forEach(el => el.classList.remove('active'))
  document.querySelectorAll('.ld-ptab').forEach(el => el.classList.remove('active'))
  const content = document.getElementById('ld-profile-' + profile)
  if (content) content.classList.add('active')
  if (btn) btn.classList.add('active')
}


// ─── ADJUNTAR ARCHIVOS AL CHAT MR. HOUSE ─────────────────────────────────
// El usuario adjunta imagen o documento → Mr. House lo analiza directamente

let _pendingAttachment = null  // { data, mime_type, name }

function alexDocUpload(event) {
  const file = event.target.files[0]
  if (!file) return
  event.target.value = ''

  if (!TOKEN || !USER) { notify('Inicia sesión para adjuntar archivos'); return }

  const maxMB = 10
  if (file.size > maxMB * 1024 * 1024) { notify('Máximo ' + maxMB + 'MB'); return }

  const allowedTypes = ['image/jpeg','image/png','image/webp','image/heic','image/heif',
                        'application/pdf','text/plain']
  const isImage = file.type.startsWith('image/')
  const isPdf   = file.type === 'application/pdf'

  if (!allowedTypes.includes(file.type) && !isImage) {
    notify('Formato no soportado. Usa imagen o PDF')
    return
  }

  // Show preview in chat
  const msgs = document.getElementById('alex-msgs')
  if (!msgs) return

  const previewDiv = document.createElement('div')
  previewDiv.className = 'alex-msg user'
  previewDiv.style.cssText = 'display:flex;align-items:center;gap:8px;padding:10px 12px'
  previewDiv.innerHTML = `
    <div style="font-size:20px">${isImage ? '🖼️' : isPdf ? '📄' : '📎'}</div>
    <div style="flex:1;min-width:0">
      <div style="font-size:12px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${file.name}</div>
      <div style="font-size:10px;color:var(--text3)">${(file.size/1024 < 1000 ? Math.round(file.size/1024) + ' KB' : (file.size/1024/1024).toFixed(1) + ' MB')} · Leyendo...</div>
    </div>
    <div class="spinner" style="width:14px;height:14px"></div>
  `
  msgs.appendChild(previewDiv)
  msgs.scrollTop = msgs.scrollHeight

  // Open Mr. House if closed
  if (!alexOpen) toggleAlex()

  const reader = new FileReader()
  reader.onload = async function(e) {
    const dataUrl = e.target.result
    // Strip the data:mime/type;base64, prefix
    const base64 = dataUrl.split(',')[1]
    const mimeType = file.type || 'application/octet-stream'

    // Update preview
    previewDiv.querySelector('.spinner').remove()
    previewDiv.querySelector('[style*="Leyendo"]').textContent =
      (file.size/1024 < 1000 ? Math.round(file.size/1024) + ' KB' : (file.size/1024/1024).toFixed(1) + ' MB') + ' · Listo'

    // If image, show thumbnail
    if (isImage) {
      const img = document.createElement('img')
      img.src = dataUrl
      img.style.cssText = 'width:60px;height:60px;object-fit:cover;border-radius:6px;border:1px solid var(--line2);margin-left:8px;flex-shrink:0'
      previewDiv.appendChild(img)
    }

    // Store and immediately send to Mr. House
    _pendingAttachment = { data: base64, mime_type: mimeType, name: file.name }

    const prompt = isImage
      ? `He adjuntado una imagen llamada "${file.name}". Por favor, analízala desde el punto de vista inmobiliario: estado de conservación, habitabilidad, puntos positivos y negativos, estimación de reforma si fuera necesaria, y cualquier detalle relevante que veas.`
      : `He adjuntado un documento PDF llamado "${file.name}". Por favor, analízalo: extrae los datos clave, detecta riesgos o puntos importantes, y dame tu opinión sobre lo que contiene.`

    await _sendAlexWithAttachment(prompt)
    _pendingAttachment = null
  }
  reader.onerror = () => { notify('Error leyendo el archivo'); previewDiv.remove() }
  reader.readAsDataURL(file)
}

async function _sendAlexWithAttachment(userMsg) {
  if (!TOKEN) { notify('Sesión expirada'); return }

  const msgs = document.getElementById('alex-msgs')
  const ac   = document.getElementById('alex-actions')
  if (!msgs) return

  // Show user message bubble
  const userDiv = document.createElement('div')
  userDiv.className = 'alex-msg user'
  userDiv.innerHTML = alexMd(userMsg)
  msgs.appendChild(userDiv)

  // Show typing
  const typingDiv = document.createElement('div')
  typingDiv.className = 'alex-typing'
  typingDiv.innerHTML = '<div class="alex-typing-dot"></div><div class="alex-typing-dot"></div><div class="alex-typing-dot"></div>'
  msgs.appendChild(typingDiv)
  msgs.scrollTop = msgs.scrollHeight

  if (ac) ac.innerHTML = ''

  try {
    const context = _buildAlexContext()
    const h = { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + TOKEN, 'apikey': ANON }

    const body = {
      message: userMsg,
      history: alexHistory.slice(-10),
      context,
      attachment: _pendingAttachment
    }

    const resp = await fetch(BASE + '/functions/v1/alex-stream', {
      method: 'POST', headers: h,
      body: JSON.stringify(body)
    })

    if (!resp.ok || !resp.body) {
      typingDiv.remove()
      alexSay('Error al procesar el archivo. Inténtalo de nuevo.')
      return
    }

    typingDiv.remove()
    const alexDiv = document.createElement('div')
    alexDiv.className = 'alex-msg alex'
    msgs.appendChild(alexDiv)

    const reader2 = resp.body.getReader()
    const dec = new TextDecoder()
    let buf = '', fullText = ''

    while (true) {
      const { done, value } = await reader2.read()
      if (done) break
      buf += dec.decode(value, { stream: true })
      const lines = buf.split("\n\n")
      buf = lines.pop() || ''
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue
        try {
          const ev = JSON.parse(line.slice(6))
          if (ev.type === 'token') { fullText += ev.text; alexDiv.innerHTML = alexMd(fullText) }
          else if (ev.type === 'thinking') {
            const t = document.createElement('div')
            t.style.cssText = 'font-size:11px;color:var(--text3);padding:4px 0;font-style:italic'
            t.textContent = ev.text
            msgs.insertBefore(t, alexDiv)
          }
          else if (ev.type === 'done') { fullText = ev.full_text || fullText }
        } catch {}
        msgs.scrollTop = msgs.scrollHeight
      }
    }

    alexDiv.innerHTML = alexMd(fullText)
    alexHistory.push({ role: 'user', content: userMsg })
    alexHistory.push({ role: 'assistant', content: fullText })
    msgs.scrollTop = msgs.scrollHeight

  } catch(e) {
    typingDiv.remove()
    alexSay('Error: ' + e.message)
  }
}


async function sendAlex() {
  const input = document.getElementById('alex-input')
  const msg = input.value.trim()
  if (!msg) return
  input.value = ''
  document.getElementById('alex-actions').innerHTML = ''
  const msgs = document.getElementById('alex-msgs')
  const ud = document.createElement('div')
  ud.className = 'alex-msg user'; ud.textContent = msg
  msgs.appendChild(ud)
  const td = document.createElement('div')
  td.className = 'alex-msg alex'
  td.innerHTML = '<div class="alex-typing"><div class="alex-typing-dot"></div><div class="alex-typing-dot"></div><div class="alex-typing-dot"></div></div>'
  msgs.appendChild(td)
  msgs.scrollTop = msgs.scrollHeight

  // Contexto dinámico
  // Detectar dirección activa de cualquier campo de dirección en pantalla
  const _activeAddr = (
    document.getElementById('p-address')?.value ||
    document.getElementById('p-district')?.value ||
    document.getElementById('an-address')?.value ||
    document.getElementById('listing-url-input')?.value ||
    null
  )
  // Build rich context so Mr. House knows what the user is doing
  const viewLabels = {
    'dashboard': 'Panel principal', 'valorar': 'Valoración de inmueble', 'analizar': 'Análisis de anuncio',
    'contrato': 'Asesor de Encargo (subir nota de encargo)', 'contrato-resultado': 'Resultado análisis de contrato',
    'mis-propiedades': 'Mis propiedades', 'mis-analisis': 'Mis análisis', 'marketplace': 'Marketplace inmobiliario',
    'perfil': 'Perfil de usuario', 'informes': 'Informes', 'comprar-vs-alquilar': 'Comparador comprar vs alquilar',
    'mr-house': 'Chat con Mr. House', 'rentabilidad': 'Calculadora de rentabilidad'
  }
  const context = {
    user_type:           USER_TYPE,
    current_view:        currentView,
    current_view_label:  viewLabels[currentView] || currentView,
    property_district:   document.getElementById('p-district')?.value || null,
    property_address:    _activeAddr || null,
    listing_price:       window._lastAnalysisPrice || null,
    listing_verdict:     window._lastAnalysisVerdict || null,
    // Pass analysis_id directly so Mr. House can call update_contract_report
    analysis_id:         window._ctrAnalysisId || null,
    contract_analysis:   window._contractAnalysisCtx ? {
      id: window._ctrAnalysisId || null,
      agency: window._contractAnalysisCtx.agency_name,
      address: window._contractAnalysisCtx.property_address,
      price: window._contractAnalysisCtx.contract_price,
      traffic_light: window._contractAnalysisCtx.traffic_light,
      commission_problem: window._contractAnalysisCtx.commission_problem,
      summary: window._contractAnalysisCtx.summary,
    } : null,
  }

  // Use alex-stream (SSE) for real-time streaming in the popup too
  try {
    const h = { 'Content-Type': 'application/json' }
    if (TOKEN) h['Authorization'] = 'Bearer ' + TOKEN
    const resp = await fetch(BASE + '/functions/v1/alex-stream', {
      method: 'POST',
      headers: h,
      body: JSON.stringify({ message: msg, history: alexHistory.slice(-10), context })
    })
    if (!resp.ok || !resp.body) {
      td.innerHTML = alexMd(getFallbackReply(msg))
      msgs.scrollTop = msgs.scrollHeight
      return
    }
    const reader = resp.body.getReader()
    const decoder = new TextDecoder()
    let fullText = '', buf = ''
    td.innerHTML = ''
    // Add cursor
    const cursor = document.createElement('span')
    cursor.style.cssText = 'display:inline-block;width:2px;height:14px;background:var(--gold);margin-left:2px;animation:blink 1s infinite;vertical-align:middle'
    td.appendChild(cursor)
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buf += decoder.decode(value, { stream: true })
      const lines = buf.split('\n')
      buf = lines.pop() || ''
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue
        try {
          const evt = JSON.parse(line.slice(6))
          if (evt.type === 'thinking') {
            td.innerHTML = '<span style="color:var(--text4);font-size:12px;font-style:italic">' + evt.text + '</span>'
            td.appendChild(cursor)
          } else if (evt.type === 'token') {
            fullText += evt.text
            td.innerHTML = alexMd(fullText)
            td.appendChild(cursor)
            msgs.scrollTop = msgs.scrollHeight
          } else if (evt.type === 'report_updated') {
            // Mr. House updated the report — show reload button in chat
            window._mrHouseUpdatedAnalysisId = evt.analysis_id
            const reloadBanner = document.createElement('div')
            reloadBanner.style.cssText = 'margin-top:10px;padding:10px 14px;background:rgba(107,198,165,.12);border:1px solid rgba(107,198,165,.3);border-radius:10px;cursor:pointer;display:flex;align-items:center;gap:8px'
            reloadBanner.innerHTML = '<span style="font-size:16px">📋</span><div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:var(--sage)">Informe actualizado por Mr. House</div><div style="font-size:11px;color:var(--text3)">Haz clic para ver los cambios en el informe</div></div><span style="color:var(--sage);font-size:18px">→</span>'
            reloadBanner.onclick = function() { navigate('contrato-resultado') }
            if (td.parentNode) td.parentNode.insertBefore(reloadBanner, td.nextSibling)
            const msgsEl = document.getElementById('alex-msgs')
            if (msgsEl) msgsEl.scrollTop = msgsEl.scrollHeight
          } else if (evt.type === 'done') {
            fullText = evt.full_text || fullText
            td.innerHTML = alexMd(fullText)
            cursor.remove()
            alexHistory.push({role:'user',content:msg})
            alexHistory.push({role:'assistant',content:fullText})
            if (alexHistory.length > 20) alexHistory = alexHistory.slice(-20)
          } else if (evt.type === 'error') {
            td.innerHTML = alexMd(evt.text || 'Error de conexión')
            cursor.remove()
          }
        } catch {}
      }
    }
    cursor.remove()
  } catch(e) {
    const em = String(e).toLowerCase()
    if (em.includes('401') || em.includes('unauthorized')) {
      td.innerHTML = alexMd('Sesión expirada. Haz logout y entra de nuevo.')
    } else {
      td.innerHTML = alexMd(getFallbackReply(msg))
    }
  }
  msgs.scrollTop = msgs.scrollHeight
}


function getFallbackReply(msg) {
  const m = msg.toLowerCase()
  if (m.includes('irpl')) return 'El IRPL (Índex de Referència de Preus del Lloguer) es el índice oficial de Cataluña que fija el precio máximo de alquiler en zonas tensionadas. Lo puedes consultar en agenciahabitatge.gencat.cat.'
  if (m.includes('zona tensionada')||m.includes('tensionada')) return 'Las zonas tensionadas son declaradas por la comunidad autónoma. En ellas, los grandes tenedores (5+ inmuebles) deben respetar el índice de referencia. Actualmente: Barcelona, Valencia, San Sebastián.'
  if (m.includes('itp')) return 'El ITP varía por comunidad: Cataluña 10%, Madrid 6%, Andalucía 7%, Baleares 8%, País Vasco 4%. Es el mayor gasto de adquisición junto al precio.'
  if (m.includes('derrama')) return 'Una derrama es un gasto extraordinario aprobado por la junta de propietarios. El nuevo propietario la asume desde el día 1 aunque no haya votado. Por eso es crucial revisar las actas antes de comprar.'
  if (m.includes('negoci')) return 'Para negociar necesitas datos: precio €/m² de la zona, estado del edificio, tiempo en el mercado y cualquier defecto detectado. Analiza el anuncio con TasaIA y te preparo argumentos concretos.'
  return 'Buena pregunta. Puedo ayudarte mejor si me das más detalle sobre lo que buscas: ¿es sobre una propiedad concreta, sobre una zona, o sobre la normativa?'
}

// BUBBLE INLINE
function showBubble(containerId, msg, chips = []) {
  const el = document.getElementById(containerId)
  if (!el) return
  el.innerHTML = `<div class="alex-bubble">
    <div class="alex-bubble-av">🏠</div>
    <div class="alex-bubble-body">
      <div class="alex-bubble-who">Mr. House · Agente IA</div>
      <div class="alex-bubble-text">${msg}</div>
      ${chips.length ? `<div class="alex-bubble-chips">${chips.map(c=>`<div class="alex-chip" onclick="askAlex('${c}')">${c}</div>`).join('')}</div>` : ''}
    </div>
  </div>`
}
