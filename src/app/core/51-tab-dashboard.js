// ══════════════════════════════════════════════════════════════
//  TAB: DASHBOARD
// ══════════════════════════════════════════════════════════════
async function adminEmailDashboard(body) {
  const [logs, subs, camps] = await Promise.all([
    _emailFetch('email_logs?select=template,status,sent_at,to_email&order=sent_at.desc&limit=500'),
    _emailFetch('email_subscribers?select=status,subscribed_at,email,name'),
    _emailFetch('newsletter_campaigns?select=*&order=created_at.desc&limit=6'),
  ])

  const since7 = new Date(Date.now()-7*86400000).toISOString()
  const totalSent   = logs.filter(l=>l.status==='sent').length
  const totalFailed = logs.filter(l=>l.status==='failed').length
  const sent7d      = logs.filter(l=>l.sent_at>since7 && l.status==='sent').length
  const totalActive = subs.filter(s=>s.status==='active').length
  const totalUnsub  = subs.filter(s=>s.status==='unsubscribed').length

  const byTemplate = {}
  logs.forEach(l => { byTemplate[l.template] = (byTemplate[l.template]||0)+1 })
  const topTemplates = Object.entries(byTemplate).sort((a,b)=>b[1]-a[1]).slice(0,8)
  const maxT = topTemplates[0]?.[1] || 1

  const recent = logs.slice(0,8)

  body.innerHTML = `
  <!-- KPIs -->
  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-bottom:20px">
    ${[
      ['📰','Suscriptores activos', totalActive,   totalUnsub+' dados de baja',   'var(--gold)'],
      ['📧','Emails enviados',      totalSent,      totalFailed+' fallidos',        'var(--sage)'],
      ['⚡','Últimos 7 días',       sent7d,         'emails enviados',               'var(--sky)'],
      ['📅','Campañas enviadas',    camps.filter(c=>c.status==='sent').length, 'newsletter', 'var(--amber)'],
    ].map(([ic,lb,vl,nt,co])=>`
      <div style="background:var(--surface);border:1px solid var(--line);border-radius:11px;padding:14px 12px">
        <div style="font-size:10px;color:var(--text3);text-transform:uppercase;letter-spacing:.8px;margin-bottom:4px">${ic} ${lb}</div>
        <div style="font-family:'Cormorant Garamond',Georgia,serif;font-size:28px;font-weight:700;color:${co};line-height:1">${vl}</div>
        <div style="font-size:10px;color:var(--text3);margin-top:3px">${nt}</div>
      </div>`).join('')}
  </div>

  <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:16px">
    <!-- Emails por template -->
    <div class="card">
      <div class="card-header"><div class="card-title">📊 Emails por tipo</div></div>
      <div class="card-body">
        ${topTemplates.length ? topTemplates.map(([tmpl,count])=>{
          const info = EMAIL_TEMPLATES_DEFAULT[tmpl] || { name:tmpl, icon:'📧', category:'transaccional' }
          const cs   = CAT_STYLE[info.category] || CAT_STYLE.transaccional
          const pct  = Math.round(count/maxT*100)
          return `<div style="margin-bottom:8px">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:3px">
              <div style="font-size:12px;color:var(--text2);display:flex;align-items:center;gap:5px">
                <span>${info.icon}</span>
                <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:160px">${info.name}</span>
                <span style="background:${cs.bg};color:${cs.color};border:1px solid ${cs.border};font-size:9px;padding:1px 5px;border-radius:6px;white-space:nowrap">${cs.label}</span>
              </div>
              <span style="font-size:11px;font-family:DM Mono,monospace;color:var(--text3)">${count}</span>
            </div>
            <div style="height:4px;background:var(--line);border-radius:2px;overflow:hidden">
              <div style="width:${pct}%;height:100%;background:${cs.color};border-radius:2px"></div>
            </div>
          </div>`
        }).join('') : '<div style="text-align:center;padding:30px;color:var(--text3);font-size:13px">📭 Sin emails enviados todavía</div>'}
      </div>
    </div>

    <!-- Actividad reciente -->
    <div class="card">
      <div class="card-header"><div class="card-title">🕐 Últimos envíos</div></div>
      <div class="card-body" style="padding:0">
        ${recent.length ? recent.map(l=>{
          const info = EMAIL_TEMPLATES_DEFAULT[l.template] || { name:l.template||'—', icon:'📧' }
          const d = l.sent_at ? new Date(l.sent_at).toLocaleString('es-ES',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}) : '—'
          const sc = l.status==='sent'?'var(--sage)':l.status==='failed'?'var(--coral)':'var(--text3)'
          return `<div style="display:flex;align-items:center;gap:10px;padding:9px 16px;border-bottom:1px solid var(--line)">
            <span style="font-size:16px;width:22px;text-align:center">${info.icon}</span>
            <div style="flex:1;min-width:0">
              <div style="font-size:12.5px;font-weight:500;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${info.name}</div>
              <div style="font-size:10.5px;color:var(--text3)">${l.to_email||''} · ${d}</div>
            </div>
            <span style="font-size:11px;font-weight:600;color:${sc}">${l.status}</span>
          </div>`
        }).join('') : '<div style="text-align:center;padding:30px;color:var(--text3);font-size:13px">📭 Sin envíos aún</div>'}
      </div>
    </div>
  </div>

  <!-- Últimas campañas -->
  <div class="card" style="margin-bottom:16px">
    <div class="card-header">
      <div class="card-title">📅 Últimas campañas de newsletter</div>
      <button class="btn btn-ghost btn-sm" onclick="adminEmailTab('campaigns')">Ver todas →</button>
    </div>
    ${camps.length ? `<div style="overflow-x:auto">
      <table style="width:100%;border-collapse:collapse">
        <thead><tr style="border-bottom:2px solid var(--line)">
          ${['Título/Asunto','Estado','Enviados','Abiertos','Fecha'].map(h=>`<th style="text-align:left;padding:9px 14px;font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:.8px">${h}</th>`).join('')}
        </tr></thead>
        <tbody>
          ${camps.map(c=>`<tr style="border-bottom:1px solid var(--line)">
            <td style="padding:11px 14px;font-size:13px;font-weight:500;color:var(--text)">${c.title||c.subject||'—'}</td>
            <td style="padding:11px 14px"><span class="tag ${c.status==='sent'?'ts':c.status==='draft'?'tz':'tg'}">${c.status||'—'}</span></td>
            <td style="padding:11px 14px;font-size:12.5px;color:var(--text2);font-family:DM Mono,monospace">${c.recipients_sent||0}/${c.recipients_total||0}</td>
            <td style="padding:11px 14px;font-size:12.5px;color:var(--sage);font-family:DM Mono,monospace">${c.recipients_opened||0}</td>
            <td style="padding:11px 14px;font-size:11.5px;color:var(--text3)">${c.sent_at?new Date(c.sent_at).toLocaleDateString('es-ES'):'—'}</td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>` : `<div style="text-align:center;padding:30px;color:var(--text3);font-size:13px">📭 Sin campañas todavía<br><span style="font-size:11px">Ve a la pestaña Newsletter para enviar la primera</span></div>`}
  </div>

  <!-- Acciones rápidas -->
  <div class="card">
    <div class="card-header"><div class="card-title">⚡ Acciones rápidas</div></div>
    <div class="card-body" style="display:flex;flex-wrap:wrap;gap:8px">
      <button class="btn btn-ghost btn-sm" onclick="adminEmailTab('newsletter')">📰 Enviar newsletter</button>
      <button class="btn btn-ghost btn-sm" onclick="adminEmailTab('compose')">✉️ Email personalizado</button>
      <button class="btn btn-ghost btn-sm" onclick="adminReengagementRun()">💡 Lanzar re-engagement</button>
      <button class="btn btn-ghost btn-sm" onclick="adminEmailTab('subscribers')">👥 Suscriptores</button>
      <button class="btn btn-ghost btn-sm" onclick="adminEmailTab('templates')">🎨 Plantillas</button>
    </div>
  </div>`
}

