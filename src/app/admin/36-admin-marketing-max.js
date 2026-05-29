// ═══════════════════════════════════════════════════════
//  ADMIN — MARKETING MAX
// ═══════════════════════════════════════════════════════
let maxConvId = null

async function renderAdminMarketing() {
  const mc = document.getElementById('main-content')
  if (!mc) return
  mc.innerHTML = `
    <div class="view">
      <div class="view-head"><div class="view-title">📢 Marketing MAX</div><div class="view-sub">Tu agente de marketing y crecimiento</div></div>
      <div style="display:grid;grid-template-columns:1fr 1.2fr;gap:16px">
        <!-- Chat MAX -->
        <div>
          <div class="card" style="height:520px;display:flex;flex-direction:column">
            <div class="card-header">
              <div style="display:flex;align-items:center;gap:9px">
                <div style="width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,#0a1a2a,#1a3a2a);border:2px solid var(--sky);display:flex;align-items:center;justify-content:center;font-size:15px">📢</div>
                <div>
                  <div style="font-size:13px;font-weight:600;color:var(--sky)">MAX</div>
                  <div style="font-size:10px;color:var(--text3)">Agente Marketing & Growth</div>
                </div>
              </div>
            </div>
            <div id="max-msgs" style="flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px;min-height:0"></div>
            <div style="padding:10px;border-top:1px solid var(--line);display:flex;gap:7px;flex-shrink:0">
              <input id="max-input" class="alex-input" placeholder="Pregunta a MAX sobre marketing y crecimiento..." onkeydown="if(event.key==='Enter')sendMax()">
              <button class="alex-send" style="background:var(--sky)" onclick="sendMax()">↑</button>
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">
            ${['¿Qué campaña me recomiendas para retener usuarios free?','Analiza el churn del último mes','Diseña una campaña de reactivación','¿Qué oferta maximizaría conversiones esta semana?'].map(q=>`<div class="alex-chip" style="background:rgba(61,142,240,.08);border-color:rgba(61,142,240,.2);color:var(--sky)" onclick="askMax('${q}')">${q.substring(0,35)}...</div>`).join('')}
          </div>
        </div>
        <!-- Campañas -->
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
            <div style="font-size:13.5px;font-weight:600;color:var(--text)">Campañas activas</div>
            <button class="btn btn-sky btn-sm" onclick="showCreateCampaign()">+ Nueva campaña</button>
          </div>
          <div id="campaigns-list"><div class="loading-center" style="padding:30px"><div class="spinner"></div></div></div>
          <div id="create-campaign-form" style="display:none;margin-top:12px"></div>
        </div>
      </div>
    </div>`
  // Iniciar chat con saludo de MAX
  setTimeout(() => {
    const msg = document.createElement('div')
    msg.className = 'alex-msg alex'
    msg.style.cssText = 'background:rgba(61,142,240,.1);border-color:rgba(61,142,240,.2)'
    msg.textContent = '¡Hola! Soy MAX, tu agente de marketing. Puedo ayudarte a diseñar campañas de retención, analizar el churn, crear ofertas flash o preparar estrategias de crecimiento. ¿Por dónde empezamos?'
    document.getElementById('max-msgs')?.appendChild(msg)
  }, 300)
  loadCampaigns()
}

async function loadCampaigns() {
  try {
    const r = await fn('marketing')
    const camps = r.campaigns || []
    const statusColors = {draft:'tz',active:'ts',paused:'ta',completed:'tk',archived:'tz'}
    const campEl = document.getElementById('campaigns-list')
    if (!campEl) return
    campEl.innerHTML = camps.length === 0
      ? '<div style="text-align:center;padding:20px;color:var(--text3)">Sin campañas. Pide a MAX que diseñe una.</div>'
      : camps.slice(0,5).map(c=>`
        <div style="padding:12px;background:var(--raised);border:1px solid var(--line2);border-radius:9px;margin-bottom:7px">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:5px">
            <span style="font-size:13px;font-weight:600;color:var(--text);flex:1">${c.name}</span>
            <span class="tag ${statusColors[c.campaign_status||c.status]||'tz'}" style="font-size:10px">${c.campaign_status||c.status||'draft'}</span>
          </div>
          <div style="font-size:11px;color:var(--text3)">${(c.campaign_type||'').replace(/_/g,' ')}${c.discount_pct?' · -'+c.discount_pct+'%':''}</div>
          ${c.actual_conversions>0?`<div style="font-size:11px;color:var(--sage);margin-top:3px">${c.actual_conversions} conv. · ${fmtEur(c.actual_revenue_eur)}</div>`:''}
        </div>`).join('')
  } catch { const el = document.getElementById('campaigns-list'); if(el) el.innerHTML = '<div style="color:var(--coral);font-size:12px;padding:10px">Error cargando campañas</div>' }
}

async function sendMax() {
  const input = document.getElementById('max-input')
  const msg = input?.value?.trim()
  if (!msg) return
  input.value = ''
  const msgs = document.getElementById('max-msgs')
  const ud = document.createElement('div'); ud.className='alex-msg user'; ud.textContent=msg; msgs.appendChild(ud)
  const td = document.createElement('div'); td.className='alex-msg alex'; td.style.cssText='background:rgba(61,142,240,.1);border-color:rgba(61,142,240,.2)'
  td.innerHTML='<div class="alex-typing"><div class="alex-typing-dot"></div><div class="alex-typing-dot"></div><div class="alex-typing-dot"></div></div>'
  msgs.appendChild(td); msgs.scrollTop=msgs.scrollHeight
  try {
    const r = await fn('marketing', { method:'POST', body:JSON.stringify({ message:msg, conversation_id:maxConvId }) })
    td.innerHTML=''; td.textContent=r.reply||'Sin respuesta'
    if (r.conversation_id) maxConvId = r.conversation_id
  } catch { td.innerHTML=''; td.textContent='Error conectando con MAX.' }
  msgs.scrollTop=msgs.scrollHeight
}

function askMax(q) {
  const input = document.getElementById('max-input')
  if (input) { input.value = q; sendMax() }
}

function showCreateCampaign() {
  const el = document.getElementById('create-campaign-form')
  if (!el) return
  el.style.display = 'block'
  el.innerHTML = `
    <div class="card">
      <div class="card-header"><div class="card-title">Nueva campaña</div></div>
      <div class="card-body">
        <div class="field"><label>Nombre</label><input type="text" id="camp-name" placeholder="Ej: Campaña verano 2026" style="background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:9px 12px;border-radius:8px;font-size:13px;width:100%;outline:none"></div>
        <div class="field"><label>Tipo</label>
          <select id="camp-type" style="background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:9px 12px;border-radius:8px;font-size:13px;width:100%;outline:none">
            <option value="launch_offer">Oferta lanzamiento</option>
            <option value="retention_churn">Retención / anti-churn</option>
            <option value="reactivation">Reactivación usuarios inactivos</option>
            <option value="upsell">Upsell a plan superior</option>
            <option value="flash_sale">Flash sale (24-48h)</option>
            <option value="referral">Programa referidos</option>
          </select>
        </div>
        <div class="field-row">
          <div class="field"><label>Descuento %</label><input type="number" id="camp-disc" placeholder="25" style="background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:9px 12px;border-radius:8px;font-size:13px;width:100%;outline:none"></div>
          <div class="field"><label>Segmento</label>
            <select id="camp-seg" style="background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:9px 12px;border-radius:8px;font-size:13px;width:100%;outline:none">
              <option value="free_users">Usuarios free</option>
              <option value="inactive_30d">Inactivos 30 días</option>
              <option value="paying_users">Usuarios pagando</option>
              <option value="all">Todos</option>
            </select>
          </div>
        </div>
        <div style="display:flex;gap:8px">
          <button class="btn btn-ghost btn-sm" onclick="document.getElementById('create-campaign-form').style.display='none'">Cancelar</button>
          <button class="btn btn-primary btn-sm" style="flex:1" onclick="createCampaign()">Crear campaña</button>
        </div>
      </div>
    </div>`
}

async function createCampaign() {
  const name = document.getElementById('camp-name')?.value?.trim()
  if (!name) { notify('Introduce un nombre.'); return }
  try {
    const r = await fn('marketing', { method:'POST', body:JSON.stringify({
      action: 'create_campaign',
      name,
      campaign_type: document.getElementById('camp-type')?.value,
      discount_pct: Number(document.getElementById('camp-disc')?.value)||null,
      target_segment: [document.getElementById('camp-seg')?.value||'all']
    })})
    if (r.campaign) {
      notify('✅ Campaña creada')
      document.getElementById('create-campaign-form').style.display = 'none'
      loadCampaigns()
    }
  } catch(e) { notify('Error: ' + e.message) }
}
