// ══════════════════════════════════════════════════════════════
//  TAB: NEWSLETTER
// ══════════════════════════════════════════════════════════════
async function adminEmailNewsletter(body) {
  const [news, subsCount] = await Promise.all([
    _emailFetch('sector_news?select=id,title,summary,category,impact_type,relevance_score,published_at&order=published_at.desc&limit=20'),
    _emailFetch('email_subscribers?select=id&status=eq.active'),
  ])

  const catEmoji = { precios_mercado:'📊', euribor:'📉', tipos_hipoteca:'🏦', zonas_tensionadas:'⚠️', inversion:'📈', normativa:'📋', tendencias:'🔮' }

  body.innerHTML = `
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start">
    <!-- Config -->
    <div>
      <div class="card" style="margin-bottom:14px">
        <div class="card-header">
          <div class="card-title">📰 Configurar newsletter</div>
          <div style="font-size:11px;color:var(--sage)">${subsCount.length} suscriptores activos</div>
        </div>
        <div class="card-body">
          <div class="field" style="margin-bottom:12px">
            <label style="font-size:12px;color:var(--text2);display:block;margin-bottom:4px">Asunto</label>
            <input type="text" id="nl-subject" value="🏠 Noticias inmobiliarias de la semana — TasaIA"
              style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:9px 12px;border-radius:8px;font-size:13px;outline:none;font-family:DM Sans,sans-serif">
          </div>
          <div class="field" style="margin-bottom:12px">
            <label style="font-size:12px;color:var(--text2);display:block;margin-bottom:4px">Titular principal</label>
            <input type="text" id="nl-headline" value="Las noticias inmobiliarias de la semana"
              style="width:100%;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:9px 12px;border-radius:8px;font-size:13px;outline:none;font-family:DM Sans,sans-serif">
          </div>
          <div style="font-size:12px;color:var(--text2);margin-bottom:8px">
            Noticias a incluir
            <button class="btn btn-ghost btn-sm" style="float:right" onclick="adminNewsletterAutoSelect()">⚡ Auto-seleccionar top 5</button>
          </div>
          <div id="nl-news-list" style="max-height:280px;overflow-y:auto;display:flex;flex-direction:column;gap:5px">
            ${news.length ? news.map((n,i)=>{
              const emoji = catEmoji[n.category]||'📰'
              const d = n.published_at ? new Date(n.published_at).toLocaleDateString('es-ES',{day:'2-digit',month:'2-digit'}) : ''
              return `<label style="display:flex;align-items:flex-start;gap:8px;padding:9px 10px;border:1px solid var(--line);border-radius:8px;cursor:pointer;transition:border .15s"
               >
                <input type="checkbox" id="nl-n-${n.id}" value="${n.id}" ${i<5?'checked':''} style="margin-top:2px;accent-color:var(--gold);flex-shrink:0">
                <div>
                  <div style="font-size:12.5px;font-weight:500;color:var(--text)">${emoji} ${n.title}</div>
                  <div style="font-size:10.5px;color:var(--text3)">${d} · Score ${n.relevance_score||'—'} · ${n.impact_type||'neutral'}</div>
                </div>
              </label>`
            }).join('') : '<div style="text-align:center;padding:20px;color:var(--text3);font-size:12px">No hay noticias recientes en la BD</div>'}
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-body">
          <div style="font-size:12px;color:var(--text3);text-align:center;margin-bottom:10px">
            Se enviará a <strong style="color:var(--text)">${subsCount.length}</strong> suscriptores activos
          </div>
          <div style="display:flex;gap:8px">
            <button class="btn btn-ghost btn-sm" style="flex:1" onclick="adminNewsletterTestSend()">🧪 Prueba a mi email</button>
            <button class="btn btn-sm" onclick="adminNewsletterSend()" style="flex:2;background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;font-weight:700">
              📤 Enviar a todos
            </button>
          </div>
          <div id="nl-result" style="display:none;margin-top:10px;padding:9px 12px;border-radius:8px;font-size:13px;text-align:center"></div>
        </div>
      </div>
    </div>

    <!-- Preview -->
    <div class="card" style="position:sticky;top:16px">
      <div class="card-header"><div class="card-title">👁️ Preview del email</div></div>
      <div style="background:#f5f5f0;border-radius:0 0 var(--r) var(--r);overflow:hidden">
        <div style="background:#0c0e14;padding:14px 20px;text-align:center">
          <div style="font-family:Georgia,serif;font-size:20px;color:#c8923a;font-weight:700">TasaIA</div>
          <div style="font-size:8px;color:#6a7090;letter-spacing:2px;text-transform:uppercase">TASADOR INMOBILIARIO CON IA</div>
        </div>
        <div id="nl-preview" style="background:#fff;padding:18px;color:#1a1a18;font-size:13px;line-height:1.6;min-height:200px">
          <p style="color:#8a8680;font-size:12px">Selecciona noticias para ver el preview</p>
        </div>
        <div style="background:#f0ede6;padding:10px;text-align:center;font-size:10px;color:#aaa">
          © 2025 TasaIA · <a href="#" style="color:#aaa">Darse de baja</a>
        </div>
      </div>
    </div>
  </div>`

  // Wire up preview
  document.querySelectorAll('[id^="nl-n-"]').forEach(cb => cb.addEventListener('change', adminNewsletterUpdatePreview))
  document.getElementById('nl-subject')?.addEventListener('input', adminNewsletterUpdatePreview)
  document.getElementById('nl-headline')?.addEventListener('input', adminNewsletterUpdatePreview)
  adminNewsletterUpdatePreview()
}

function adminNewsletterUpdatePreview() {
  const preview  = document.getElementById('nl-preview')
  const headline = document.getElementById('nl-headline')?.value || 'Noticias de la semana'
  const subject  = document.getElementById('nl-subject')?.value || ''
  if (!preview) return

  const selected = [...document.querySelectorAll('[id^="nl-n-"]:checked')]
  if (!selected.length) { preview.innerHTML = '<p style="color:#8a8680;font-size:12px">Selecciona al menos una noticia</p>'; return }

  const items = selected.map(cb => {
    const label = cb.closest('label')
    const title = label?.querySelector('div')?.textContent?.trim() || '...'
    return `<div style="padding:10px 0;border-bottom:1px solid #f0ede6"><div style="font-size:13px;font-weight:600;color:#1a1a18">${title}</div></div>`
  }).join('')

  preview.innerHTML = `
    <div style="font-size:11px;color:#8a8680;margin-bottom:6px">Asunto: ${subject}</div>
    <h2 style="font-family:Georgia,serif;font-size:18px;color:#1a1a18;margin:0 0 4px">${headline}</h2>
    <p style="font-size:11px;color:#8a8680;margin:0 0 14px">Selección de Mr. House 🏡</p>
    ${items}
    <div style="background:#fafaf8;border:1px solid #e8e4dc;border-radius:8px;padding:12px;margin-top:12px;text-align:center">
      <a href="#" style="background:#c8923a;color:#000;font-weight:700;font-size:12px;text-decoration:none;padding:9px 20px;border-radius:7px;display:inline-block">Valorar con TasaIA →</a>
    </div>`
}

function adminNewsletterAutoSelect() {
  document.querySelectorAll('[id^="nl-n-"]').forEach((cb,i) => { cb.checked = i < 5 })
  adminNewsletterUpdatePreview()
  notify('✅ Top 5 seleccionadas automáticamente')
}

async function adminNewsletterTestSend() {
  const btn = event?.target; if (btn) { btn.disabled=true; btn.textContent='⏳...' }
  const r = await fetch(`${BASE}/functions/v1/newsletter-send`, {
    method:'POST', headers:{'Content-Type':'application/json',apikey:ANON,Authorization:`Bearer ${TOKEN}`},
    body: JSON.stringify({ test_email: USER?.email, subject: document.getElementById('nl-subject')?.value })
  })
  const res = await r.json().catch(()=>({}))
  const el = document.getElementById('nl-result')
  if (el) { el.style.display='block'; el.style.background=res.success?'rgba(46,184,122,.1)':'rgba(224,86,66,.1)'; el.style.color=res.success?'var(--sage)':'var(--coral)'; el.textContent=res.success?`✅ Prueba enviada a ${USER?.email}`:`❌ ${res.error||'Error'}` }
  if (btn) { btn.disabled=false; btn.textContent='🧪 Prueba a mi email' }
}

async function adminNewsletterSend() {
  if (!confirm('¿Enviar el newsletter a TODOS los suscriptores activos?\n\nEsta acción no se puede deshacer.')) return
  const btn = event?.target; if (btn) { btn.disabled=true; btn.textContent='⏳ Enviando...' }
  const el = document.getElementById('nl-result')
  const r = await fetch(`${BASE}/functions/v1/newsletter-send`, {
    method:'POST', headers:{'Content-Type':'application/json',apikey:ANON,Authorization:`Bearer ${TOKEN}`},
    body: JSON.stringify({ subject: document.getElementById('nl-subject')?.value, limit:7 })
  })
  const res = await r.json().catch(()=>({}))
  if (el) { el.style.display='block'; el.style.background=res.success?'rgba(46,184,122,.1)':'rgba(224,86,66,.1)'; el.style.color=res.success?'var(--sage)':'var(--coral)'; el.textContent=res.success?`✅ Newsletter enviado: ${res.sent} emails`:`❌ ${res.error||'Error al enviar'}` }
  if (res.success) notify(`✅ Newsletter enviado a ${res.sent} suscriptores`)
  if (btn) { btn.disabled=false; btn.textContent='📤 Enviar a todos' }
}

