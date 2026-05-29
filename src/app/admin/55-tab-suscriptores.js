// ══════════════════════════════════════════════════════════════
//  TAB: SUSCRIPTORES
// ══════════════════════════════════════════════════════════════
async function adminEmailSubscribers(body) {
  const subs = await _emailFetch('email_subscribers?select=*&order=subscribed_at.desc&limit=500')
  const active  = subs.filter(s=>s.status==='active').length
  const unsub   = subs.filter(s=>s.status==='unsubscribed').length
  const pending = subs.filter(s=>s.status==='pending').length

  body.innerHTML = `
  <div style="display:flex;gap:10px;margin-bottom:16px;flex-wrap:wrap">
    ${[['Activos',active,'var(--sage)'],['Dados de baja',unsub,'var(--coral)'],['Pendientes',pending,'var(--text3)'],['Total',subs.length,'var(--gold)']].map(([l,n,c])=>`
      <div style="background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:12px 16px;flex:1;min-width:90px">
        <div style="font-size:9.5px;color:var(--text3);text-transform:uppercase;letter-spacing:.8px">${l}</div>
        <div style="font-family:'Cormorant Garamond',Georgia,serif;font-size:26px;font-weight:700;color:${c}">${n}</div>
      </div>`).join('')}
  </div>

  <div class="card">
    <div class="card-header" style="flex-wrap:wrap;gap:8px">
      <div class="card-title">👥 Lista de suscriptores</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        <input type="text" id="sub-search" placeholder="Buscar email..." onkeyup="adminFilterSubs()"
          style="background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:5px 10px;border-radius:7px;font-size:12.5px;outline:none;width:180px">
        <select id="sub-status" onchange="adminFilterSubs()"
          style="background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:5px 8px;border-radius:7px;font-size:12.5px;outline:none">
          <option value="">Todos</option><option value="active">Activos</option><option value="unsubscribed">Baja</option>
        </select>
        <button class="btn btn-ghost btn-sm" onclick="adminEmailExportSubs()">⬇️ CSV</button>
      </div>
    </div>
    ${subs.length ? `<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse" id="subs-table">
      <thead><tr style="border-bottom:2px solid var(--line)">
        ${['Email','Nombre','Estado','Fuente','Suscrito','Acciones'].map(h=>`<th style="text-align:left;padding:9px 14px;font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:.8px;white-space:nowrap">${h}</th>`).join('')}
      </tr></thead>
      <tbody id="subs-tbody">
        ${subs.map(s=>{
          const sc=s.status==='active'?'var(--sage)':s.status==='unsubscribed'?'var(--coral)':'var(--text3)'
          const d=s.subscribed_at?new Date(s.subscribed_at).toLocaleDateString('es-ES'):'-'
          return `<tr data-email="${s.email}" data-status="${s.status}" style="border-bottom:1px solid var(--line)">
            <td style="padding:9px 14px;font-size:12px;font-family:DM Mono,monospace;color:var(--text)">${s.email}</td>
            <td style="padding:9px 14px;font-size:12.5px;color:var(--text2)">${s.name||'—'}</td>
            <td style="padding:9px 14px"><span style="font-size:10.5px;font-weight:600;color:${sc};background:${sc}1a;border:1px solid ${sc}33;padding:2px 7px;border-radius:7px">${s.status}</span></td>
            <td style="padding:9px 14px;font-size:11.5px;color:var(--text3)">${s.source||'—'}</td>
            <td style="padding:9px 14px;font-size:11.5px;color:var(--text3)">${d}</td>
            <td style="padding:9px 14px">
              <div style="display:flex;gap:5px">
                ${s.status==='active'
                  ?`<button class="btn btn-ghost btn-sm" style="padding:2px 8px;font-size:10.5px" onclick="adminSubAction('${s.id}','unsubscribe')">Dar de baja</button>`
                  :`<button class="btn btn-ghost btn-sm" style="padding:2px 8px;font-size:10.5px;color:var(--sage)" onclick="adminSubAction('${s.id}','reactivate')">Reactivar</button>`}
                <button class="btn btn-ghost btn-sm" style="padding:2px 8px;font-size:10.5px;color:var(--coral)" onclick="adminSubAction('${s.id}','delete')">✕</button>
              </div>
            </td>
          </tr>`
        }).join('')}
      </tbody>
    </table></div>` : `<div style="text-align:center;padding:50px">
      <div style="font-size:40px;margin-bottom:12px">📭</div>
      <div style="font-size:14px;color:var(--text2);margin-bottom:6px">Sin suscriptores todavía</div>
      <div style="font-size:12px;color:var(--text3)">Los usuarios se suscriben desde la landing page (sección Newsletter)</div>
    </div>`}
  </div>`
}

function adminFilterSubs() {
  const search = (document.getElementById('sub-search')?.value||'').toLowerCase()
  const status = document.getElementById('sub-status')?.value||''
  document.querySelectorAll('#subs-tbody tr[data-email]').forEach(row => {
    const show = row.dataset.email?.includes(search) && (!status || row.dataset.status===status)
    row.style.display = show ? '' : 'none'
  })
}

async function adminSubAction(id, action) {
  if (action==='delete' && !confirm('¿Eliminar permanentemente?')) return
  try {
    if (action==='delete') {
      await fetch(`${BASE}/rest/v1/email_subscribers?id=eq.${id}`, { method:'DELETE', headers:{apikey:ANON,Authorization:`Bearer ${TOKEN}`} })
    } else {
      const updates = action==='unsubscribe' ? {status:'unsubscribed',unsubscribed_at:new Date().toISOString()} : {status:'active',unsubscribed_at:null}
      await fetch(`${BASE}/rest/v1/email_subscribers?id=eq.${id}`, {
        method:'PATCH', headers:{apikey:ANON,Authorization:`Bearer ${TOKEN}`,'Content-Type':'application/json'}, body:JSON.stringify(updates)
      })
    }
    notify('✅ Actualizado')
    adminEmailSubscribers(document.getElementById('admin-email-body'))
  } catch(e) { notify('Error: '+e.message) }
}

function adminEmailExportSubs() {
  const rows = [...document.querySelectorAll('#subs-tbody tr[data-email]')]
    .filter(r=>r.style.display!=='none')
    .map(r => [...r.querySelectorAll('td')].slice(0,5).map(td=>td.textContent.trim()).join(','))
  const csv = ['email,nombre,estado,fuente,fecha',...rows].join('\n')
  const a = document.createElement('a'); a.href='data:text/csv;charset=utf-8,'+encodeURIComponent(csv); a.download=`suscriptores-${new Date().toISOString().slice(0,10)}.csv`; a.click()
  notify('✅ CSV descargado')
}

