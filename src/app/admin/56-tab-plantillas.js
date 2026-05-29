// ══════════════════════════════════════════════════════════════
//  TAB: PLANTILLAS
// ══════════════════════════════════════════════════════════════
function adminEmailTemplates(body) {
  body.innerHTML = `
  <div style="display:grid;grid-template-columns:260px 1fr;gap:14px;align-items:start">
    <!-- Lista -->
    <div class="card">
      <div class="card-header"><div class="card-title">🎨 Plantillas (${Object.keys(EMAIL_TEMPLATES_DEFAULT).length})</div></div>
      <div>
        ${Object.entries(EMAIL_TEMPLATES_DEFAULT).map(([k,v])=>{
          const cs = CAT_STYLE[v.category]||CAT_STYLE.transaccional
          return `<div onclick="adminEmailTemplateSelect('${k}')" id="tmpl-${k}"
            style="display:flex;align-items:center;gap:10px;padding:10px 14px;cursor:pointer;border-bottom:1px solid var(--line);transition:background .1s;border-left:3px solid transparent"
           >
            <span style="font-size:17px;width:22px;text-align:center">${v.icon}</span>
            <div style="flex:1;min-width:0">
              <div style="font-size:12.5px;font-weight:500;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${v.name}</div>
              <div style="font-size:10px;color:${cs.color}">${cs.label}</div>
            </div>
            ${v.auto?'<span style="font-size:8.5px;background:rgba(46,184,122,.12);color:var(--sage);border:1px solid rgba(46,184,122,.2);padding:1px 5px;border-radius:4px;flex-shrink:0">AUTO</span>':''}
          </div>`}).join('')}
      </div>
    </div>

    <!-- Editor -->
    <div id="tmpl-editor">
      <div class="card">
        <div class="card-body" style="text-align:center;padding:60px;color:var(--text3)">
          <div style="font-size:36px;margin-bottom:12px">🎨</div>
          <div>Selecciona una plantilla de la lista para ver sus detalles</div>
        </div>
      </div>
    </div>
  </div>`
}

function adminEmailTemplateSelect(key) {
  document.querySelectorAll('[id^="tmpl-"]').forEach(el => {
    el.style.background = ''
    el.style.borderLeftColor = el.id === 'tmpl-'+key ? 'var(--gold)' : 'transparent'
    if (el.id === 'tmpl-'+key) el.style.background = 'rgba(200,146,58,.06)'
  })
  const info = EMAIL_TEMPLATES_DEFAULT[key]
  if (!info) return
  const cs = CAT_STYLE[info.category]||CAT_STYLE.transaccional
  const editor = document.getElementById('tmpl-editor')
  if (!editor) return

  editor.innerHTML = `
  <div class="card" style="margin-bottom:12px">
    <div class="card-header">
      <div><div class="card-title">${info.icon} ${info.name}</div><div class="card-sub">${info.description}</div></div>
      <div style="display:flex;gap:6px">
        <span style="background:${cs.bg};color:${cs.color};border:1px solid ${cs.border};font-size:10.5px;padding:3px 9px;border-radius:7px">${cs.label}</span>
        ${info.auto?'<span style="background:rgba(46,184,122,.1);color:var(--sage);border:1px solid rgba(46,184,122,.2);font-size:10.5px;padding:3px 9px;border-radius:7px">Auto-triggered</span>':''}
      </div>
    </div>
    <div class="card-body">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
        <div>
          <div class="field" style="margin-bottom:10px">
            <label style="font-size:11px;color:var(--text2);display:block;margin-bottom:4px">Nombre</label>
            <input type="text" id="te-name" value="${info.name}" style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:8px 11px;border-radius:8px;font-size:13px;outline:none;font-family:DM Sans,sans-serif">
          </div>
          <div class="field" style="margin-bottom:10px">
            <label style="font-size:11px;color:var(--text2);display:block;margin-bottom:4px">Desde</label>
            <input type="text" id="te-from" value="${info.from}" style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:8px 11px;border-radius:8px;font-size:13px;outline:none;font-family:DM Sans,sans-serif">
          </div>
        </div>
        <div>
          <div class="field" style="margin-bottom:10px">
            <label style="font-size:11px;color:var(--text2);display:block;margin-bottom:4px">Asunto</label>
            <input type="text" id="te-subject" value="${info.subject}" style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:8px 11px;border-radius:8px;font-size:13px;outline:none;font-family:DM Sans,sans-serif">
          </div>
          <div class="field" style="margin-bottom:10px">
            <label style="font-size:11px;color:var(--text2);display:block;margin-bottom:4px">Categoría</label>
            <select id="te-category" style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:8px 11px;border-radius:8px;font-size:13px;outline:none;font-family:DM Sans,sans-serif">
              ${Object.entries(CAT_STYLE).map(([v,s])=>`<option value="${v}" ${info.category===v?'selected':''}>${s.label}</option>`).join('')}
            </select>
          </div>
        </div>
      </div>
      <div style="background:var(--raised);border:1px solid var(--line2);border-radius:8px;padding:10px 12px;font-family:DM Mono,monospace;font-size:12px;color:var(--gold)">
        ${(info.variables||[]).map(v=>`{{${v}}}`).join(', ')||'Sin variables'}
      </div>
    </div>
    <div style="padding:12px 16px;border-top:1px solid var(--line);display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn btn-ghost btn-sm" onclick="adminEmailTemplateSave('${key}')">💾 Guardar</button>
      <button class="btn btn-ghost btn-sm" onclick="adminEmailTemplateTest('${key}')">🧪 Enviar prueba</button>
      ${!info.auto?`<button class="btn btn-sm" style="background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;font-weight:700;margin-left:auto" onclick="adminEmailTemplateCompose('${key}')">✉️ Usar para envío</button>`:''}
    </div>
  </div>

  <!-- Snippet técnico -->
  <div class="card">
    <div class="card-header"><div class="card-title">🔧 Snippet de integración</div></div>
    <div class="card-body">
      <div style="background:var(--raised);border:1px solid var(--line2);border-radius:8px;padding:12px;font-family:DM Mono,monospace;font-size:11.5px;color:var(--text2);line-height:1.8">
        POST ${BASE}/functions/v1/send-email<br>
        {<br>
        &nbsp;&nbsp;"template": "<span style="color:var(--gold)">${key}</span>",<br>
        &nbsp;&nbsp;"to": "<span style="color:var(--sage)">email@dominio.com</span>",<br>
        &nbsp;&nbsp;"data": {<br>
        ${(info.variables||[]).map(v=>`&nbsp;&nbsp;&nbsp;&nbsp;<span style="color:var(--sky)">"${v}"</span>: "..."`).join(',<br>')}
        <br>&nbsp;&nbsp;}<br>}
      </div>
      <button class="btn btn-ghost btn-sm" style="margin-top:8px" onclick="navigator.clipboard.writeText(JSON.stringify({template:'${key}',to:'',data:Object.fromEntries(${JSON.stringify(info.variables||[])}.map(v=>[v,'']))},null,2)).then(()=>notify('✅ Copiado'))">📋 Copiar snippet</button>
    </div>
  </div>`
}

function adminEmailTemplateSave(key) {
  const t = EMAIL_TEMPLATES_DEFAULT[key]
  if (!t) return
  const name = document.getElementById('te-name')?.value
  const from = document.getElementById('te-from')?.value
  const subj = document.getElementById('te-subject')?.value
  const cat  = document.getElementById('te-category')?.value
  if (name) t.name = name
  if (from) t.from = from
  if (subj) t.subject = subj
  if (cat)  t.category = cat
  notify('✅ Guardado en sesión (el HTML del email está en la Edge Function send-email)')
}

async function adminEmailTemplateTest(key) {
  const subj = document.getElementById('te-subject')?.value
  const r = await fetch(`${BASE}/functions/v1/send-email`, {
    method:'POST', headers:{'Content-Type':'application/json',apikey:ANON,Authorization:`Bearer ${TOKEN}`},
    body: JSON.stringify({ template:key, to:USER?.email, data:{ name:USER?.email?.split('@')[0]||'Test', subject:subj } })
  })
  const res = await r.json().catch(()=>({}))
  if (res?.success) notify(`✅ Email de prueba enviado a ${USER?.email}`)
  else notify(`❌ Error: ${res?.error||'desconocido'}`)
}

function adminEmailTemplateCompose(key) {
  _emailTab = 'compose'; adminEmailLoadTab('compose')
  setTimeout(() => { const s=document.getElementById('compose-tmpl'); if(s){s.value=key;adminEmailComposePreview()} }, 150)
}

async function adminReengagementRun() {
  if (!confirm('¿Lanzar campaña de re-engagement ahora?\nSe enviará a usuarios inactivos 7+ días.')) return
  const r = await fetch(`${BASE}/functions/v1/email-reengagement`, {
    method:'POST', headers:{'Content-Type':'application/json',apikey:ANON,Authorization:`Bearer ${TOKEN}`},
    body: JSON.stringify({})
  })
  const res = await r.json().catch(()=>({}))
  notify(res.success ? `✅ Re-engagement: ${res.sent} emails enviados` : `❌ ${res.error||'Error'}`)
}
