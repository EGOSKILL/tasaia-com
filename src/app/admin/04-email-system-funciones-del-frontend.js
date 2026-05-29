// ═══════════════════════════════════════════════════════════
//  EMAIL SYSTEM — funciones del frontend
// ═══════════════════════════════════════════════════════════

async function callEmailFn(fnName, payload) {
  try {
    const resp = await fetch(`${BASE}/functions/v1/${fnName}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': ANON },
      body: JSON.stringify(payload)
    })
    return resp.ok ? resp.json() : null
  } catch(e) { return null }
}

// Email de bienvenida tras registro
function sendWelcomeEmail(email, name, userId) {
  callEmailFn('send-email', {
    template: 'welcome',
    to: email,
    data: { name: name || '', user_id: userId || '' }
  }).catch(() => {})
}

// Notificación: valoración completada
function notifyValuationDone(props = {}) {
  if (!USER?.email) return
  callEmailFn('send-email', {
    template: 'valuation_complete',
    to: USER.email,
    data: {
      user_id: USER.id || '',
      propertyTitle: props.title || '',
      district: props.district || '',
      valuationMid: props.mid ? formatPrice(props.mid) : '',
      valuationMin: props.min ? formatPrice(props.min) : '',
      valuationMax: props.max ? formatPrice(props.max) : '',
      confidence: props.confidence || 'Confianza media'
    }
  }).catch(() => {})
}

// Notificación: análisis de anuncio completado
function notifyAnalysisDone(result = {}) {
  if (!USER?.email) return
  const vMap = {
    gran_oportunidad: { emoji:'🟢', bg:'#f0fdf4', border:'#86efac', color:'#15803d' },
    oportunidad:      { emoji:'🟢', bg:'#f0fdf4', border:'#86efac', color:'#15803d' },
    precio_justo:     { emoji:'🔵', bg:'#eff6ff', border:'#93c5fd', color:'#1d4ed8' },
    caro:             { emoji:'🟡', bg:'#fefce8', border:'#fde047', color:'#854d0e' },
    muy_caro:         { emoji:'🔴', bg:'#fef2f2', border:'#fca5a5', color:'#dc2626' },
  }
  const v = vMap[result.verdict_key] || vMap.precio_justo
  callEmailFn('send-email', {
    template: 'analysis_complete',
    to: USER.email,
    data: {
      user_id: USER.id || '',
      district: result.district || '',
      price: result.price || '',
      verdict: result.verdict_label || result.verdict_key || '',
      verdictEmoji: v.emoji, verdictBg: v.bg, verdictBorder: v.border, verdictColor: v.color,
      deltaText: result.delta_text || ''
    }
  }).catch(() => {})
}

// Carga preferencias de email del usuario
async function loadEmailPreferences() {
  if (!TOKEN || !USER) return {}
  try {
    const resp = await fetch(`${BASE}/rest/v1/email_preferences?user_id=eq.${USER.id}&select=*`, {
      headers: { 'apikey': ANON, 'Authorization': `Bearer ${TOKEN}` }
    })
    const data = await resp.json()
    return data?.[0] || {}
  } catch(e) { return {} }
}


// ── Renderiza el panel de preferencias de email ───────────────────────────
async function loadEmailPrefsUI() {
  const container = document.getElementById('email-prefs-body')
  if (!container) return
  
  const prefs = await loadEmailPreferences()

  const toggle = (key, label, desc, checked) => `
    <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 0;border-bottom:1px solid var(--line)">
      <div>
        <div style="font-size:13px;font-weight:500;color:var(--text)">${label}</div>
        <div style="font-size:11.5px;color:var(--text3);margin-top:2px">${desc}</div>
      </div>
      <label style="position:relative;display:inline-block;width:40px;height:22px;flex-shrink:0;margin-left:16px">
        <input type="checkbox" id="ep-${key}" ${checked ? 'checked' : ''} style="opacity:0;width:0;height:0;position:absolute"
          onchange="updateEmailPref('${key}', this.checked)">
        <span style="position:absolute;cursor:pointer;inset:0;background:${checked ? 'var(--gold)' : 'var(--line2)'};border-radius:22px;transition:.2s;display:block" id="ep-track-${key}"></span>
        <span style="position:absolute;height:16px;width:16px;left:${checked ? '21px' : '3px'};bottom:3px;background:white;border-radius:50%;transition:.2s;display:block" id="ep-thumb-${key}"></span>
      </label>
    </div>`

  container.innerHTML = `
    <div>
      ${toggle('newsletter_weekly', '📰 Newsletter semanal', 'Noticias inmobiliarias cada martes', prefs.newsletter_weekly !== false)}
      ${toggle('valuation_complete', '📊 Valoración completada', 'Aviso por email cuando tu valoración está lista', prefs.valuation_complete !== false)}
      ${toggle('analysis_complete', '🔍 Análisis completado', 'Aviso cuando el análisis de un anuncio termina', prefs.analysis_complete !== false)}
      ${toggle('report_ready', '📄 Informe PDF listo', 'Notificación cuando tu informe está disponible', prefs.report_ready !== false)}
      ${toggle('reengagement', '💡 Sugerencias y tips', 'Consejos ocasionales sobre el mercado inmobiliario', prefs.reengagement !== false)}
      <div style="padding-top:14px;display:flex;gap:10px;align-items:center">
        <button class="btn btn-ghost btn-sm" onclick="saveEmailPreferences(currentEmailPrefs)">Guardar cambios</button>
        <span style="font-size:11.5px;color:var(--text3)">Los emails de cuenta (confirmaciones, recuperación de contraseña) siempre se envían</span>
      </div>
    </div>`
}

let currentEmailPrefs = {}
function updateEmailPref(key, val) {
  currentEmailPrefs[key] = val
  // Update toggle visual
  const track = document.getElementById('ep-track-' + key)
  const thumb = document.getElementById('ep-thumb-' + key)
  if (track) track.style.background = val ? 'var(--gold)' : 'var(--line2)'
  if (thumb) thumb.style.left = val ? '21px' : '3px'
}


// Guarda preferencias de email
async function saveEmailPreferences(prefs) {
  if (!TOKEN || !USER) return
  await fetch(`${BASE}/rest/v1/email_preferences`, {
    method: 'POST',
    headers: {
      'apikey': ANON, 'Authorization': `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
      'Prefer': 'resolution=merge-duplicates'
    },
    body: JSON.stringify({ user_id: USER.id, ...prefs, updated_at: new Date().toISOString() })
  })
  notify('✅ Preferencias guardadas')
}


function doLogout() {
  TOKEN=''; USER=null
  localStorage.removeItem('ti_token')
  localStorage.removeItem('ti_user')
  localStorage.removeItem('ti_type')
  localStorage.removeItem('ti_refresh')
  // Mostrar landing, ocultar app
  const authEl = document.getElementById('auth-screen')
  const appEl  = document.getElementById('app')
  const errEl  = document.getElementById('auth-error') || document.getElementById('auth-msg')
  if (authEl) authEl.style.display = 'block'
  if (appEl)  appEl.style.display  = 'none'
  if (errEl)  errEl.style.display  = 'none'
  // Reset to login tab
  if (typeof switchLdTab === 'function') switchLdTab('login')
}
