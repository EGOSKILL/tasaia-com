// ═══════════════════════════════════════════════════════
//  ADMIN — GENERADOR DE CÓDIGOS PROMO
// ═══════════════════════════════════════════════════════
async function renderAdminPromos() {
  const mc = document.getElementById('main-content')
  mc.innerHTML = `
  <div class="view">
    <div class="view-head">
      <div class="view-title">🎫 Códigos Promocionales</div>
      <div class="view-sub">Genera y comparte códigos por WhatsApp, email o donde quieras</div>
    </div>

    <!-- GENERADOR -->
    <div class="card" style="margin-bottom:16px">
      <div class="card-header"><div class="card-title">✨ Nuevo código</div></div>
      <div class="card-body">
        <div class="g2" style="gap:12px;margin-bottom:12px">
          <div class="field">
            <label>Tipo de usuario</label>
            <select id="promo-segment" onchange="updatePromoPreview()" style="background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:9px;font-size:13px;width:100%;outline:none">
              <option value="both">Propietario + Comprador</option>
              <option value="buyer">Solo Comprador</option>
              <option value="owner">Solo Propietario</option>
              <option value="vip">VIP (todo)</option>
            </select>
          </div>
          <div class="field">
            <label>Prefijo del código</label>
            <input type="text" id="promo-prefix" value="TASA" maxlength="10"
              style="background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:9px;font-size:13px;width:100%;outline:none;font-family:DM Mono,monospace;text-transform:uppercase"
              oninput="this.value=this.value.toUpperCase()">
          </div>
        </div>
        <div class="g2" style="gap:12px;margin-bottom:12px">
          <div class="field">
            <label>Análisis gratis (comprador)</label>
            <select id="promo-analyses" onchange="updatePromoPreview()" style="background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:9px;font-size:13px;width:100%;outline:none">
              <option value="1">1 análisis</option>
              <option value="3" selected>3 análisis</option>
              <option value="5">5 análisis</option>
              <option value="10">10 análisis</option>
            </select>
          </div>
          <div class="field">
            <label>Valoraciones gratis (propietario)</label>
            <select id="promo-valuations" onchange="updatePromoPreview()" style="background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:9px;font-size:13px;width:100%;outline:none">
              <option value="0">0</option>
              <option value="1" selected>1 valoración</option>
              <option value="2">2 valoraciones</option>
            </select>
          </div>
        </div>
        <div class="g2" style="gap:12px;margin-bottom:12px">
          <div class="field">
            <label>Incluye Informe Pro PDF</label>
            <select id="promo-pdf" style="background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:9px;font-size:13px;width:100%;outline:none">
              <option value="1" selected>Sí — informe completo</option>
              <option value="0">No — solo análisis básico</option>
            </select>
          </div>
          <div class="field">
            <label>Usos máximos</label>
            <select id="promo-maxuses" style="background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:9px;font-size:13px;width:100%;outline:none">
              <option value="1">1 uso (exclusivo)</option>
              <option value="5">5 usos</option>
              <option value="10">10 usos</option>
              <option value="25">25 usos</option>
              <option value="50" selected>50 usos</option>
              <option value="100">100 usos</option>
              <option value="999">Ilimitado</option>
            </select>
          </div>
        </div>
        <div class="field" style="margin-bottom:12px">
          <label>Caduca en</label>
          <select id="promo-expiry" style="background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:9px;font-size:13px;width:100%;outline:none">
            <option value="7">7 días</option>
            <option value="30" selected>30 días</option>
            <option value="60">60 días</option>
            <option value="90">90 días</option>
            <option value="180">6 meses</option>
            <option value="365">1 año</option>
          </select>
        </div>

        <!-- Preview del código -->
        <div id="promo-preview" style="background:var(--raised);border:1px solid var(--line2);border-radius:10px;padding:14px;margin-bottom:14px">
          <div style="font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:1px;margin-bottom:6px">Vista previa</div>
          <div style="font-family:DM Mono,monospace;font-size:18px;color:var(--gold);font-weight:700;letter-spacing:2px;margin-bottom:6px" id="promo-code-preview">TASA-XXXX-XXXX</div>
          <div style="font-size:12px;color:var(--text2)" id="promo-desc-preview">3 análisis + 1 valoración + Informe Pro · 50 usos · caduca en 30 días</div>
        </div>

        <button class="btn btn-primary" onclick="createPromoCode()" id="promo-create-btn">
          🎫 Generar código
        </button>
      </div>
    </div>

    <!-- RESULTADO PARA COMPARTIR -->
    <div id="promo-share-result" style="display:none;margin-bottom:16px"></div>

    <!-- CÓDIGOS EXISTENTES -->
    <div class="card">
      <div class="card-header">
        <div class="card-title">📋 Códigos activos</div>
        <button class="btn btn-ghost btn-sm" onclick="loadPromoCodes()">↻ Actualizar</button>
      </div>
      <div id="promo-list-content">
        <div class="loading-center" style="padding:30px"><div class="spinner" style="width:20px;height:20px;border-width:2px"></div></div>
      </div>
    </div>
  </div>`

  updatePromoPreview()
  loadPromoCodes()
}

function generatePromoCode(prefix) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const part = (n) => Array.from({length:n}, () => chars[Math.floor(Math.random()*chars.length)]).join('')
  return `${(prefix||'TASA').toUpperCase()}-${part(4)}-${part(4)}`
}

function updatePromoPreview() {
  const prefix = document.getElementById('promo-prefix')?.value || 'TASA'
  const analyses = document.getElementById('promo-analyses')?.value || '3'
  const valuations = document.getElementById('promo-valuations')?.value || '1'
  const pdf = document.getElementById('promo-pdf')?.value || '1'
  const maxuses = document.getElementById('promo-maxuses')?.value || '50'
  const expiry = document.getElementById('promo-expiry')?.value || '30'

  const codeEl = document.getElementById('promo-code-preview')
  const descEl = document.getElementById('promo-desc-preview')

  if (codeEl) {
    const code = generatePromoCode(prefix)
    codeEl.dataset.generated = code
    codeEl.textContent = code
  }

  const parts = []
  if (analyses > 0) parts.push(`${analyses} análisis`)
  if (valuations > 0) parts.push(`${valuations} valoración`)
  if (pdf === '1') parts.push('Informe Pro PDF')
  parts.push(`${maxuses === '999' ? 'ilimitados' : maxuses} usos`)
  parts.push(`caduca en ${expiry} días`)

  if (descEl) descEl.textContent = parts.join(' · ')
}

async function createPromoCode() {
  const btn = document.getElementById('promo-create-btn')
  const codeEl = document.getElementById('promo-code-preview')
  const code = codeEl?.dataset.generated || generatePromoCode(
    document.getElementById('promo-prefix')?.value
  )

  const analyses = parseInt(document.getElementById('promo-analyses')?.value || '3')
  const valuations = parseInt(document.getElementById('promo-valuations')?.value || '1')
  const pdf = document.getElementById('promo-pdf')?.value === '1'
  const maxuses = parseInt(document.getElementById('promo-maxuses')?.value || '50')
  const expiry = parseInt(document.getElementById('promo-expiry')?.value || '30')
  const segment = document.getElementById('promo-segment')?.value || 'both'

  btn.innerHTML = '<div class="spinner" style="width:14px;height:14px;border-width:2px;margin:0 auto"></div>'
  btn.disabled = true

  try {
    const r = await fn('admin-promo', {
      method: 'POST',
      body: JSON.stringify({
        action: 'create',
        code,
        label: `Manual · ${segment} · ${new Date().toLocaleDateString('es-ES')}`,
        owner_valuations: segment === 'buyer' ? 0 : valuations,
        buyer_analyses: segment === 'owner' ? 0 : analyses,
        report_level: 'pro',
        includes_pdf: pdf,
        includes_profitability: true,
        includes_investment_report: pdf,
        includes_community_risk: true,
        includes_installation_risk: true,
        includes_facade_analysis: true,
        includes_personalized_report: true,
        max_uses: maxuses,
        single_use_per_user: true,
        valid_days: expiry
      })
    })

    if (r.success || r.code) {
      showPromoShareCard(r.code || code, analyses, valuations, pdf, expiry)
      loadPromoCodes()
    } else {
      notify('Error: ' + (r.error || 'No se pudo crear el código'))
    }
  } catch(e) {
    notify('Error creando código: ' + e.message)
  }

  btn.innerHTML = '🎫 Generar código'
  btn.disabled = false
  // Regenerar preview para el siguiente
  updatePromoPreview()
}

function showPromoShareCard(code, analyses, valuations, pdf, days) {
  const resultEl = document.getElementById('promo-share-result')
  if (!resultEl) return

  // Build message as plain string — NO template literals to avoid parser issues
  var msgLines = ['TasaIA — El asesor inmobiliario IA del vendedor', '']
  msgLines.push('Te regalo acceso gratuito para que valores tu piso o analices anuncios con IA.')
  msgLines.push('')
  msgLines.push('Tu codigo exclusivo: ' + code)
  msgLines.push('')
  msgLines.push('Incluye:')
  if (valuations > 0) msgLines.push('• ' + valuations + ' valoracion completa de tu piso')
  if (analyses > 0)   msgLines.push('• ' + analyses + ' analisis de anuncios con veredicto')
  if (pdf)            msgLines.push('• Informe Pro descargable (PDF 5 paginas)')
  msgLines.push('')
  msgLines.push('Registrate: https://tasaia.com')
  msgLines.push('Ve a Mi Perfil > Codigo Promocional y pegalo.')
  msgLines.push('')
  msgLines.push('Caduca en ' + days + ' dias.')
  var msgText = msgLines.join('\
')
  var waUrl = 'https://wa.me/?text=' + encodeURIComponent(msgText)
  var msgId = 'wa-msg-' + code.replace(/-/g,'')

  resultEl.style.display = 'block'

  // Build HTML with concatenation — no template literals with expressions
  var html = '<div class="card" style="border:2px solid var(--sage)">'
  html += '<div class="card-header" style="background:rgba(46,184,122,.06)">'
  html += '<div><div class="card-title" style="color:var(--sage)">Codigo creado — listo para compartir</div></div>'
  html += '</div><div class="card-body">'

  // Code block
  html += '<div style="text-align:center;padding:16px 0;border-bottom:1px solid var(--line);margin-bottom:16px">'
  html += '<div style="font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:1px;margin-bottom:8px">Tu codigo</div>'
  html += '<div style="font-family:DM Mono,monospace;font-size:28px;font-weight:700;color:var(--gold);letter-spacing:3px;margin-bottom:8px">' + code + '</div>'
  html += '<button onclick="_copyRefCode(this)" data-code="' + code + '" class="btn btn-ghost btn-sm">Copiar codigo</button>'
  html += '</div>'

  // Message block
  html += '<div style="margin-bottom:12px">'
  html += '<div style="font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:1px;margin-bottom:8px">Mensaje para WhatsApp</div>'
  html += '<div id="' + msgId + '" style="background:var(--raised);border:1px solid var(--line2);border-radius:10px;padding:12px;font-size:12.5px;color:var(--text);line-height:1.6;white-space:pre-wrap">' + msgText.replace(/</g,'&lt;').replace(/>/g,'&gt;') + '</div>'
  html += '</div>'

  // Buttons
  html += '<div style="display:flex;gap:8px;flex-wrap:wrap">'
  html += '<button data-msgid="' + msgId + '" onclick="_copyRefMsg(this.dataset.msgid)" class="btn btn-ghost btn-sm" style="flex:1">Copiar mensaje</button>'
  html += '<a href="' + waUrl + '" target="_blank" rel="noopener" class="btn btn-primary btn-sm" style="flex:1;text-align:center;text-decoration:none">Abrir en WhatsApp</a>'
  html += '</div></div></div>'

  resultEl.innerHTML = html
}

async function loadPromoCodes() {
  const el = document.getElementById('promo-list-content')
  if (!el) return
  try {
    const data = await fn('admin-promo?action=list', {method:'GET'})
    const codes = data.codes || data || []
    if (!codes.length) {
      el.innerHTML = `<div class="empty" style="padding:20px"><div class="empty-text">No hay códigos aún</div></div>`
      return
    }
    el.innerHTML = `<div style="overflow-x:auto">
      <table style="width:100%;border-collapse:collapse;font-size:12.5px">
        <thead>
          <tr style="border-bottom:1px solid var(--line2)">
            <th style="padding:10px 14px;text-align:left;color:var(--text3);font-weight:600;font-size:11px;text-transform:uppercase">Código</th>
            <th style="padding:10px 14px;text-align:center;color:var(--text3);font-weight:600;font-size:11px;text-transform:uppercase">Usos</th>
            <th style="padding:10px 14px;text-align:center;color:var(--text3);font-weight:600;font-size:11px;text-transform:uppercase">Análisis</th>
            <th style="padding:10px 14px;text-align:center;color:var(--text3);font-weight:600;font-size:11px;text-transform:uppercase">Valorac.</th>
            <th style="padding:10px 14px;text-align:center;color:var(--text3);font-weight:600;font-size:11px;text-transform:uppercase">PDF</th>
            <th style="padding:10px 14px;text-align:left;color:var(--text3);font-weight:600;font-size:11px;text-transform:uppercase">Caduca</th>
            <th style="padding:10px 14px;text-align:center;color:var(--text3);font-weight:600;font-size:11px;text-transform:uppercase">Acción</th>
          </tr>
        </thead>
        <tbody>
          ${codes.map(c => {
            const used = c.used_count || 0
            const max = c.max_uses || 999
            const pct = max === 999 ? 0 : Math.round(used/max*100)
            const expired = c.valid_until && new Date(c.valid_until) < new Date()
            const expDate = c.valid_until ? new Date(c.valid_until).toLocaleDateString('es-ES') : '—'
            return `<tr style="border-bottom:1px solid var(--line);opacity:${expired||!c.active?'.5':'1'}">
              <td style="padding:10px 14px">
                <div style="font-family:DM Mono,monospace;font-weight:700;color:${expired||!c.active?'var(--text3)':'var(--gold)'}">${c.code}</div>
                <div style="font-size:10px;color:var(--text3)">${c.label||''}</div>
              </td>
              <td style="padding:10px 14px;text-align:center">
                <span style="color:${pct>80?'var(--coral)':pct>50?'var(--amber)':'var(--sage)'}">${used}/${max===999?'∞':max}</span>
              </td>
              <td style="padding:10px 14px;text-align:center;color:var(--text)">${c.buyer_analyses||0}</td>
              <td style="padding:10px 14px;text-align:center;color:var(--text)">${c.owner_valuations||0}</td>
              <td style="padding:10px 14px;text-align:center">${c.includes_pdf?'✅':'—'}</td>
              <td style="padding:10px 14px;font-size:11px;color:${expired?'var(--coral)':'var(--text2)'}">${expDate}${expired?' · caducado':''}</td>
              <td style="padding:10px 14px;text-align:center">
                <button onclick="quickCopyCode('${c.code}')" class="btn btn-ghost btn-sm" style="font-size:11px;padding:4px 8px">📋</button>
                <button onclick="quickShareWhatsapp('${c.code}',${c.buyer_analyses||0},${c.owner_valuations||0},${c.includes_pdf?'true':'false'})" 
                  class="btn btn-ghost btn-sm" style="font-size:11px;padding:4px 8px">💬</button>
              </td>
            </tr>`
          }).join('')}
        </tbody>
      </table>
    </div>`
  } catch(e) {
    el.innerHTML = `<div class="empty" style="padding:20px"><div class="empty-text">Error cargando códigos</div></div>`
  }
}

function quickCopyCode(code) {
  navigator.clipboard?.writeText(code)
  notify(`✅ Código ${code} copiado`)
}

function quickShareWhatsapp(code, analyses, valuations, pdf) {
  const msg = encodeURIComponent(
    `🏠 *TasaIA* — El asesor inmobiliario IA del vendedor\
\
` +
    `🎫 *Tu código:* ${code}\
\
` +
    `Regístrate en https://tasaia.com y ve a Mi Perfil → Código Promocional`
  )
  window.open(`https://wa.me/?text=${msg}`, '_blank')
}

