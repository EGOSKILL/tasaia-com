// ══════════════════════════════════════════════════════════════
//  TAB: COMPOSE — Envío personalizado
// ══════════════════════════════════════════════════════════════
function adminEmailComposeTab(body) {
  body.innerHTML = `
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start">
    <!-- Config -->
    <div>
      <div class="card" style="margin-bottom:14px">
        <div class="card-header"><div class="card-title">👥 Destinatarios</div></div>
        <div class="card-body">
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">
            ${[['all','👥 Todos'],['subscribers','📰 Newsletter'],['propietario','🏠 Propietarios'],['comprador','🔍 Compradores'],['test','🧪 Solo yo'],['custom','✍️ Manual']].map(([v,l])=>`
              <button onclick="adminEmailSegment('${v}')" id="cseg-${v}"
                style="padding:5px 12px;border-radius:20px;font-size:12px;cursor:pointer;font-family:DM Sans,sans-serif;border:1px solid var(--line2);background:var(--raised);color:var(--text2)">
                ${l}
              </button>`).join('')}
          </div>
          <div id="compose-custom-wrap" style="display:none">
            <textarea id="compose-emails" rows="3" placeholder="email1@x.com&#10;email2@x.com"
              style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:9px 12px;border-radius:8px;font-size:12px;font-family:DM Mono,monospace;outline:none;resize:vertical"></textarea>
          </div>
          <div id="compose-test-wrap" style="display:none">
            <input type="email" id="compose-test-email" value="${USER?.email||''}"
              style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:9px 12px;border-radius:8px;font-size:13px;outline:none">
          </div>
          <div id="compose-seg-info" style="font-size:11.5px;color:var(--text3);margin-top:6px">Todos los usuarios registrados</div>
        </div>
      </div>

      <div class="card" style="margin-bottom:14px">
        <div class="card-header"><div class="card-title">📋 Plantilla</div></div>
        <div class="card-body">
          <select id="compose-tmpl" onchange="adminEmailComposePreview()"
            style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:9px 12px;border-radius:8px;font-size:13px;font-family:DM Sans,sans-serif;outline:none;margin-bottom:10px">
            <option value="">-- Seleccionar plantilla --</option>
            ${Object.entries(EMAIL_TEMPLATES_DEFAULT).map(([k,v])=>`<option value="${k}">${v.icon} ${v.name} (${v.category})</option>`).join('')}
            <option value="__custom__">✍️ HTML personalizado</option>
          </select>
          <div id="compose-vars-wrap" style="display:none"></div>
          <div id="compose-custom-wrap2" style="display:none">
            <input type="text" id="compose-custom-subj" placeholder="Asunto del email"
              style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:9px 12px;border-radius:8px;font-size:13px;outline:none;margin-bottom:8px;font-family:DM Sans,sans-serif">
            <textarea id="compose-custom-html" rows="8" placeholder="<h1>Hola {{name}}</h1>\n<p>Tu mensaje aquí...</p>"
              style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:9px 12px;border-radius:8px;font-size:12px;font-family:DM Mono,monospace;outline:none;resize:vertical"
              oninput="adminEmailUpdateCustomPreview()"></textarea>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-body" style="display:flex;gap:8px">
          <button class="btn btn-ghost btn-sm" style="flex:1" onclick="adminEmailComposeSend(true)">🧪 Test</button>
          <button class="btn btn-sm" style="flex:2;background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;font-weight:700" onclick="adminEmailComposeSend(false)">✉️ Enviar</button>
        </div>
        <div id="compose-result" style="display:none;padding:9px 16px;font-size:13px"></div>
      </div>
    </div>

    <!-- Preview -->
    <div class="card" style="position:sticky;top:16px">
      <div class="card-header"><div class="card-title">👁️ Preview</div></div>
      <div id="compose-preview" style="padding:16px;background:var(--raised);border-radius:0 0 var(--r) var(--r);min-height:200px">
        <div style="text-align:center;padding:40px;color:var(--text3);font-size:13px">Selecciona una plantilla</div>
      </div>
    </div>
  </div>`

  // Set initial segment
  adminEmailSegment('all')
}

var _composeSegment = 'all'
function adminEmailSegment(seg) {
  _composeSegment = seg
  document.querySelectorAll('[id^="cseg-"]').forEach(btn => {
    const s = btn.id.replace('cseg-','')
    btn.style.background = s===seg ? 'var(--gold)' : 'var(--raised)'
    btn.style.color       = s===seg ? '#000'        : 'var(--text2)'
    btn.style.borderColor = s===seg ? 'var(--gold)' : 'var(--line2)'
  })
  const msgs = { all:'Todos los usuarios registrados', subscribers:'Suscriptores activos al newsletter', propietario:'Usuarios con perfil Propietario', comprador:'Usuarios con perfil Comprador', test:'Solo tu email (prueba)', custom:'Emails específicos que introduzcas' }
  const info = document.getElementById('compose-seg-info')
  if (info) info.textContent = msgs[seg]||''
  const customWrap = document.getElementById('compose-custom-wrap')
  const testWrap   = document.getElementById('compose-test-wrap')
  if (customWrap) customWrap.style.display = seg==='custom'?'block':'none'
  if (testWrap)   testWrap.style.display   = seg==='test'  ?'block':'none'
}

function adminEmailComposePreview() {
  const tmpl = document.getElementById('compose-tmpl')?.value
  const preview = document.getElementById('compose-preview')
  const varsWrap = document.getElementById('compose-vars-wrap')
  const customWrap2 = document.getElementById('compose-custom-wrap2')
  if (!preview) return

  if (customWrap2) customWrap2.style.display = tmpl==='__custom__' ? 'block' : 'none'

  if (!tmpl || tmpl==='__custom__') {
    if (varsWrap) { varsWrap.style.display='none'; varsWrap.innerHTML='' }
    if (tmpl==='__custom__') adminEmailUpdateCustomPreview()
    else preview.innerHTML = '<div style="text-align:center;padding:40px;color:var(--text3);font-size:13px">Selecciona una plantilla</div>'
    return
  }

  const info = EMAIL_TEMPLATES_DEFAULT[tmpl]
  if (!info) return
  const cs = CAT_STYLE[info.category]||CAT_STYLE.transaccional

  // Show variable fields
  if (varsWrap && info.variables?.length) {
    const nonAuto = info.variables.filter(v=>!['newsItems'].includes(v))
    if (nonAuto.length) {
      varsWrap.style.display = 'block'
      varsWrap.innerHTML = `<div style="font-size:11px;color:var(--text3);margin-bottom:8px;margin-top:8px">Variables de prueba:</div>` +
        nonAuto.map(v=>`<div style="margin-bottom:6px">
          <label style="font-size:10px;color:var(--text3);text-transform:uppercase;letter-spacing:.5px;display:block;margin-bottom:3px">{{${v}}}</label>
          <input type="text" id="var-${v}" placeholder="Valor de ${v}"
            style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:7px 10px;border-radius:7px;font-size:12.5px;outline:none;font-family:DM Sans,sans-serif">
        </div>`).join('')
    } else {
      varsWrap.style.display = 'none'
    }
  } else if (varsWrap) {
    varsWrap.style.display = 'none'
  }

  preview.innerHTML = `
    <div style="background:#0c0e14;border-radius:8px;padding:14px;margin-bottom:10px">
      <div style="font-family:Georgia,serif;font-size:18px;font-weight:700;color:#c8923a">TasaIA</div>
      <div style="font-size:8px;color:#6a7090;letter-spacing:2px;text-transform:uppercase">TASADOR INMOBILIARIO CON IA</div>
    </div>
    <div style="background:var(--surface);border-radius:8px;padding:14px;margin-bottom:10px">
      <div style="font-size:22px;margin-bottom:6px">${info.icon}</div>
      <div style="font-size:15px;font-weight:700;color:var(--cream)">${info.name}</div>
      <div style="font-size:12px;color:var(--text2);margin-top:4px;line-height:1.5">${info.description}</div>
    </div>
    <div style="font-size:11.5px;color:var(--text3);margin-bottom:4px"><strong>Asunto:</strong> ${info.subject}</div>
    <div style="font-size:11.5px;color:var(--text3);margin-bottom:8px"><strong>Desde:</strong> ${info.from}</div>
    <div style="display:flex;gap:5px;flex-wrap:wrap">
      <span style="background:${cs.bg};color:${cs.color};border:1px solid ${cs.border};font-size:9.5px;padding:2px 7px;border-radius:7px">${cs.label}</span>
      ${info.auto?`<span style="background:rgba(46,184,122,.1);color:var(--sage);border:1px solid rgba(46,184,122,.2);font-size:9.5px;padding:2px 7px;border-radius:7px">Auto-triggered</span>`:''}
      ${info.variables?.length?`<span style="background:rgba(255,255,255,.05);color:var(--text3);font-size:9.5px;padding:2px 7px;border-radius:7px">${info.variables.length} variables</span>`:''}
    </div>`
}

function adminEmailUpdateCustomPreview() {
  const html = document.getElementById('compose-custom-html')?.value||''
  const subj = document.getElementById('compose-custom-subj')?.value||'(sin asunto)'
  const preview = document.getElementById('compose-preview')
  if (!preview) return
  preview.innerHTML = `<div style="font-size:11.5px;color:var(--text3);margin-bottom:8px"><strong>Asunto:</strong> ${subj}</div>
    <div style="background:#fff;border-radius:8px;padding:14px;color:#1a1a18;font-size:13px;line-height:1.6;min-height:80px">${html||'<span style="color:#aaa">HTML aparecerá aquí...</span>'}</div>`
}

async function adminEmailComposeSend(testOnly) {
  const tmpl   = document.getElementById('compose-tmpl')?.value
  const result = document.getElementById('compose-result')
  if (!tmpl) { notify('Selecciona una plantilla primero'); return }

  let data = {}
  if (tmpl !== '__custom__' && EMAIL_TEMPLATES_DEFAULT[tmpl]) {
    ;(EMAIL_TEMPLATES_DEFAULT[tmpl].variables||[]).forEach(v => {
      const el = document.getElementById('var-'+v)
      if (el?.value) data[v] = el.value
    })
  }

  let recipients = []
  if (testOnly || _composeSegment==='test') {
    const addr = document.getElementById('compose-test-email')?.value || USER?.email
    if (!addr) { notify('Introduce un email de prueba'); return }
    recipients = [addr]
  } else if (_composeSegment==='custom') {
    const raw = document.getElementById('compose-emails')?.value||''
    recipients = raw.split(/[\n,]+/).map(e=>e.trim()).filter(e=>e.includes('@'))
    if (!recipients.length) { notify('Introduce al menos un email'); return }
  }

  const btn = event?.target
  if (btn) { btn.disabled=true; btn.textContent='⏳ Enviando...' }

  try {
    if (recipients.length) {
      const sends = await Promise.all(recipients.map(async to => {
        let body = tmpl==='__custom__'
          ? { template:'__custom__', to, data:{ subject:document.getElementById('compose-custom-subj')?.value||'Mensaje de TasaIA', html:document.getElementById('compose-custom-html')?.value||'', ...data } }
          : { template:tmpl, to, data }
        const r = await fetch(`${BASE}/functions/v1/send-email`, {
          method:'POST', headers:{'Content-Type':'application/json',apikey:ANON,Authorization:`Bearer ${TOKEN}`},
          body: JSON.stringify(body)
        })
        return r.json()
      }))
      const ok = sends.filter(s=>s.success).length
      if (result) { result.style.display='block'; result.style.color=ok>0?'var(--sage)':'var(--coral)'; result.textContent=ok>0?`✅ ${ok} email${ok>1?'s':''} enviado${ok>1?'s':''}`:`❌ Error al enviar` }
    } else {
      const r = await fetch(`${BASE}/functions/v1/admin-email-broadcast`, {
        method:'POST', headers:{'Content-Type':'application/json',apikey:ANON,Authorization:`Bearer ${TOKEN}`},
        body: JSON.stringify({ template:tmpl, segment:_composeSegment, data })
      })
      const res = await r.json()
      if (result) { result.style.display='block'; result.style.color=res.success?'var(--sage)':'var(--coral)'; result.textContent=res.success?`✅ ${res.sent||0} emails enviados a "${_composeSegment}"`:`❌ ${res.error||'Error'}` }
    }
  } catch(e) {
    if (result) { result.style.display='block'; result.style.color='var(--coral)'; result.textContent='❌ '+e.message }
  } finally {
    if (btn) { btn.disabled=false; btn.textContent=testOnly?'🧪 Test':'✉️ Enviar' }
  }
}

