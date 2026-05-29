// ═══════════════════════════════════════════════════════
//  ALEX AGENT
// ═══════════════════════════════════════════════════════
const alexCtxMsgs = {
  dashboard: { msg: '¿En qué te ayudo hoy? Puedo valorar tu propiedad, analizar un anuncio que hayas visto o explicarte cómo funciona cualquier módulo.', chips: [] },
  valorar: { msg: 'Para valorar tu piso necesito algunos datos. Empieza rellenando los datos básicos — con superficie, zona y alguna foto ya puedo darte un primer rango de precio.', chips: ['¿Qué fotos son más importantes?','¿Cuánto tarda la valoración?'] },
  analizar: { msg: 'Pega la URL del anuncio de Idealista, Fotocasa o Habitaclia. Analizo el precio, lo comparo con el mercado real de la zona y te preparo argumentos para negociar.', chips: ['¿Qué portales soporta?','¿Cuánto tiempo tarda?'] },
  rentabilidad: { msg: 'Calculo la rentabilidad bruta y neta del alquiler, el rendimiento legal máximo según las normas vigentes y las consecuencias de cobrar por encima del límite.', chips: ['¿Qué es el IRPL?','¿Hay límites en Madrid?'] },
  verificacion: { msg: 'La verificación de agencia me permite ofrecerte funcionalidades profesionales exclusivas. El proceso es automático si tienes email corporativo, CIF válido y web activa.', chips: ['¿Qué necesito?','¿Cuánto tarda?'] },
  informes: { msg: 'Aquí tienes tu historial completo: valoraciones e informes numerados. Haz clic en cualquier item para ver la vista previa al instante sin esperar.', chips: ['¿Cómo interpreto mi valoración?', 'Quiero ver el detalle de mi informe', '¿Qué significa el score de confianza?'] },
}

function cleanupMrHousePopup() {
  document.getElementById('mrhouse-popup')?.remove()
}

function alexContext(view) {
  const ctx = alexCtxMsgs[view]
  if (ctx) {
    setTimeout(() => alexSay(ctx.msg, ctx.chips), 400)
  }
}

// ─── MARKDOWN RENDERER PARA MR. HOUSE ─────────────────────────────────────
function alexMd(text) {
  if (!text) return ''
  // SEGURIDAD: escapar HTML ANTES de aplicar el markdown. La salida del agente IA
  // y los mensajes del usuario son datos no confiables; sin esto, un
  // <img onerror=...> (p. ej. inducido por inyeccion de prompt en un documento
  // subido) se ejecutaria con innerHTML y podria robar la sesion. El markdown de
  // abajo solo inserta etiquetas controladas, asi que el formato se conserva.
  let html = String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

  // Tables: detect blocks of | lines and convert
  html = html.replace(/((?:^\|.+\|\s*\n?)+)/gm, function(block) {
    const rows = block.trim().split('\n').filter(l => l.trim())
    let out = '<table style="width:100%;border-collapse:collapse;margin:10px 0;font-size:12.5px">'
    let isHeader = true
    for (const row of rows) {
      if (/^\|[\s\-\|:]+\|$/.test(row.trim())) { isHeader = false; continue }
      const cells = row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim())
      if (isHeader) {
        out += '<thead><tr>' + cells.map(c => '<th style="padding:8px 10px;text-align:left;font-size:11px;color:var(--text4);border-bottom:1px solid rgba(255,255,255,.12);font-weight:600">' + c + '</th>').join('') + '</tr></thead><tbody>'
        isHeader = false
      } else {
        out += '<tr>' + cells.map(c => '<td style="padding:8px 10px;border-bottom:1px solid rgba(255,255,255,.05);color:var(--text2)">' + c + '</td>').join('') + '</tr>'
      }
    }
    out += '</tbody></table>'
    return out
  })

  // Bold **text**
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong style="color:var(--cream)">$1</strong>')
  // Italic *text*
  html = html.replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
  // Headers
  html = html.replace(/^### (.+)$/gm, '<div style="font-size:12.5px;font-weight:700;color:var(--gold);margin:12px 0 5px">$1</div>')
  html = html.replace(/^## (.+)$/gm, '<div style="font-size:13.5px;font-weight:700;color:var(--cream);margin:14px 0 7px;border-bottom:1px solid rgba(255,255,255,.08);padding-bottom:4px">$1</div>')
  html = html.replace(/^# (.+)$/gm, '<div style="font-size:15px;font-weight:700;color:var(--cream);margin:14px 0 8px">$1</div>')
  // HR
  html = html.replace(/^---+$/gm, '<hr style="border:none;border-top:1px solid rgba(255,255,255,.08);margin:10px 0">')
  // Code inline
  html = html.replace(/`([^`]+)`/g, '<code style="font-family:monospace;font-size:12px;background:rgba(255,255,255,.08);padding:1px 5px;border-radius:4px;color:var(--gold)">$1</code>')
  // Bullet list - item
  html = html.replace(/^[\-\*] (.+)$/gm, '<div style="padding:2px 0 2px 14px;position:relative"><span style="position:absolute;left:0;color:var(--text4)">·</span>$1</div>')
  // Numbered list 1. item
  html = html.replace(/^(\d+)\. (.+)$/gm, '<div style="padding:2px 0 2px 22px;position:relative"><span style="position:absolute;left:0;color:var(--text4);font-size:11px;font-weight:600">$1.</span>$2</div>')
  // Newlines
  html = html.replace(/\n\n/g, '<br><br>')
  html = html.replace(/\n/g, '<br>')
  return html
}


function alexSay(msg, chips = []) {
  const msgs = document.getElementById('alex-msgs')
  const ac   = document.getElementById('alex-actions')
  if (!msgs) return
  const div = document.createElement('div')
  div.className = 'alex-msg alex'
  div.innerHTML = alexMd(String(msg))
  msgs.appendChild(div)
  msgs.scrollTop = msgs.scrollHeight
  if (chips.length) {
    ac.innerHTML = chips.map(c => `<div class="alex-action-chip" onclick="askAlex('${c}')">${c}</div>`).join('')
  }
  if (!alexOpen) {
    alexUnread++
    const u = document.getElementById('alex-unread')
    if (u) { u.textContent = alexUnread; u.style.display = 'flex' }
  }

  const miniStatus = document.getElementById('alex-mini-status')
  if (miniStatus) {
    miniStatus.textContent = 'Tiene un mensaje para ti'
    setTimeout(() => { miniStatus.textContent = 'Agente IA · disponible' }, 4000)
  }
}

function openAlexWithContractContext(analysis) {
  // Store contract context for sendAlex to include
  window._contractAnalysisCtx = analysis

  // Open Mr. House if not already open
  if (!alexOpen) toggleAlex()

  // Clear existing messages and show a fresh conversation
  const msgs = document.getElementById('alex-msgs')
  const ac = document.getElementById('alex-actions')
  if (!msgs) return
  msgs.innerHTML = ''
  if (ac) ac.innerHTML = ''
  alexHistory = []

  // Build the auto-message with all contract data
  const fmtEur = n => n ? new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n) : null
  const comm = analysis.commission_structure
  const commStr = Array.isArray(comm) ? comm.map(c => c.pct + '% ' + (c.label||'')).join(' / ') : ''
  const autoMsg = [
    'He analizado la nota de encargo de ' + (analysis.agency_name||'la agencia') + (analysis.property_address ? ' para ' + analysis.property_address : '') + '.',
    analysis.contract_price ? 'Precio objetivo: ' + fmtEur(analysis.contract_price) + '.' : '',
    commStr ? 'Comisión actual: ' + commStr + '.' : '',
    analysis.exclusivity_days ? 'Exclusiva de ' + analysis.exclusivity_days + ' días' + (analysis.auto_renewal ? ' con prórroga automática' : '') + '.' : '',
    analysis.penalty_pct ? 'Penalización del ' + analysis.penalty_pct + '% si vendo por mi cuenta.' : '',
    analysis.commission_problem ? 'Problema detectado: ' + analysis.commission_problem : '',
    '',
    'Dame la estrategia de negociación completa y la contra-propuesta lista para enviar a la agencia.'
  ].filter(Boolean).join(' ')

  // Show as user message and auto-send
  document.getElementById('alex-input').value = autoMsg
  sendAlex()
}

let _alexHistoryLoaded = false

async function _loadAlexHistory() {
  if (_alexHistoryLoaded || !TOKEN) return
  _alexHistoryLoaded = true
  try {
    const r = await fetch(BASE + '/functions/v1/alex-stream?action=history', {
      headers: { 'Authorization': 'Bearer ' + TOKEN }
    })
    if (!r.ok) return
    const data = await r.json()
    const history = data.history || []
    if (history.length === 0) return
    alexHistory = history.slice(-20).map(m => ({ role: m.role, content: m.content }))
    const msgs = document.getElementById('alex-msgs')
    if (!msgs) return
    msgs.innerHTML = ''
    history.slice(-6).forEach(m => {
      const div = document.createElement('div')
      if (m.role === 'user') {
        div.className = 'alex-msg user'
        div.textContent = m.content
      } else {
        div.className = 'alex-msg alex'
        div.innerHTML = alexMd(String(m.content))
      }
      msgs.appendChild(div)
    })
    msgs.scrollTop = msgs.scrollHeight
  } catch(e) {}
}

function toggleAlex() {
  alexOpen = !alexOpen
  document.getElementById('alex-chat').classList.toggle('open', alexOpen)
  const btn = document.getElementById('alex-btn')
  btn.style.display = alexOpen ? 'none' : 'flex'
  if (alexOpen) {
    alexUnread = 0
    document.getElementById('alex-unread').style.display = 'none'
    const msgs = document.getElementById('alex-msgs')
    if (msgs.children.length === 0) {
      _loadAlexHistory().then(() => {
        const m2 = document.getElementById('alex-msgs')
        if (m2 && m2.children.length === 0) {
          setTimeout(() => alexSay(
            'Hola, soy Mr. House. Estoy aqui para ayudarte con valoraciones, analisis de anuncios, normativas de alquiler o cualquier duda inmobiliaria. En que te ayudo?',
            ['Valorar mi piso','Analizar un anuncio','Que es el IRPL?','Como negocio el precio?']
          ), 200)
        }
      })
    }
    document.getElementById('alex-input').focus()
  }
}

function askAlex(q) {
  if (!alexOpen) toggleAlex()
  document.getElementById('alex-input').value = q
  sendAlex()
}

