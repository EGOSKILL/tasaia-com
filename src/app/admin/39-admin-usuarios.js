// ═══════════════════════════════════════════════════════
//  ADMIN — USUARIOS
// ═══════════════════════════════════════════════════════
async function renderAdminUsuarios() {
  const mc = document.getElementById('main-content')
  mc.innerHTML = `
  <div class="view">
    <div class="view-head">
      <div>
        <div class="view-title">👥 Usuarios</div>
        <div class="view-sub">Todos los usuarios registrados en TasaIA</div>
      </div>
      <button class="btn btn-ghost btn-sm" onclick="renderAdminUsuarios()">↺ Actualizar</button>
    </div>
    <div id="users-content"><div class="loading-center"><div class="spinner"></div></div></div>
  </div>`

  try {
    // Usar admin-dashboard-stats que hace JOIN con auth.users
    const res = await fetch(`${BASE}/functions/v1/admin-dashboard-stats`, {
      method: 'POST',
      headers: { 'Content-Type':'application/json', apikey: ANON, Authorization: `Bearer ${TOKEN}` },
      body: JSON.stringify({ action: 'stats' })
    })
    const data = await res.json()
    if (!data?.ok) throw new Error(data?.error || 'Error cargando usuarios')

    const users = data.users || []
    const typeColors = { propietario:'var(--gold)', comprador:'var(--sky)', profesional:'var(--sage)', particular:'var(--gold)', admin:'var(--coral)' }

    document.getElementById('users-content').innerHTML = `
      <!-- Stats rápidas -->
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;margin-bottom:18px">
        ${[
          ['👥','Total usuarios', users.length, 'var(--text)'],
          ['✅','Confirmados', users.filter(u=>u.email_confirmed).length, 'var(--sage)'],
          ['🆕','Últimos 30d', data.kpis?.newUsers30d||0, 'var(--sky)'],
          ['💎','Con plan', users.filter(u=>u.plan&&u.plan!=='free').length, 'var(--gold)'],
        ].map(([ic,lb,vl,co])=>`
          <div style="background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:11px 12px">
            <div style="font-size:9.5px;color:var(--text3);text-transform:uppercase;letter-spacing:.8px">${ic} ${lb}</div>
            <div style="font-family:'Cormorant Garamond',Georgia,serif;font-size:24px;font-weight:700;color:${co}">${vl}</div>
          </div>`).join('')}
      </div>

      <!-- Buscador -->
      <div style="margin-bottom:12px">
        <input type="text" id="user-search" placeholder="🔍 Buscar por email o nombre..."
          oninput="filterAdminUsers()"
          style="width:100%;background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:9px 13px;border-radius:9px;font-size:13px;outline:none;font-family:DM Sans,sans-serif">
      </div>

      <!-- Tabla -->
      <div class="card" id="users-table-wrap">
        <div style="overflow-x:auto">
          <table style="width:100%;border-collapse:collapse;min-width:600px">
            <thead><tr style="border-bottom:2px solid var(--line)">
              ${['','Email','Nombre','Tipo','Plan','Valoraciones','Verificación','Registro','Último login','Acciones'].map(h=>
                `<th style="text-align:left;padding:8px 12px;font-size:10px;color:var(--text3);text-transform:uppercase;letter-spacing:.7px;white-space:nowrap">${h}</th>`
              ).join('')}
            </tr></thead>
            <tbody id="users-tbody">
              ${renderUsersRows(users)}
            </tbody>
          </table>
        </div>
      </div>`

    // Store for filtering
    window._adminUsers = users

  } catch(e) {
    const uc = document.getElementById('users-content'); if(uc) uc.innerHTML = `
      <div class="empty">
        <div class="empty-icon">⚠️</div>
        <div class="empty-text">${e.message}</div>
        <button class="btn btn-ghost btn-sm" style="margin-top:12px" onclick="renderAdminUsuarios()">↺ Reintentar</button>
      </div>`
  }
}

function renderUsersRows(users) {
  if (!users.length) return `<tr><td colspan="10" style="text-align:center;padding:40px;color:var(--text3)">Sin usuarios</td></tr>`
  return users.map(u => {
    const plan = u.current_plan_id || u.plan || 'free'
    const type = u.user_type || 'particular'
    const typeColors = { propietario:'var(--gold)',comprador:'var(--sky)',profesional:'var(--sage)',particular:'var(--gold)',admin:'var(--coral)' }
    const color = typeColors[type] || 'var(--text3)'
    const vs = u.verification_status || 'no_verificado'
    const vsColor = vs==='verificado'?'var(--sage)':vs==='pendiente'?'var(--amber)':'var(--text3)'
    return `<tr style="border-bottom:1px solid var(--line)">
      <td style="padding:8px 12px">
        <div style="width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,var(--gold),var(--gold2));display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:#000">${(u.email?.[0]||'?').toUpperCase()}</div>
      </td>
      <td style="padding:8px 12px;font-size:12.5px;color:var(--text);max-width:200px">
        <div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${u.email||'—'}</div>
        ${u.email_confirmed?'<div style="font-size:9.5px;color:var(--sage)">✓ confirmado</div>':'<div style="font-size:9.5px;color:var(--amber)">⚠ sin confirmar</div>'}
      </td>
      <td style="padding:8px 12px;font-size:12px;color:var(--text2)">${u.full_name||'—'}</td>
      <td style="padding:8px 12px"><span style="font-size:11px;font-weight:600;color:${color}">${type}</span></td>
      <td style="padding:8px 12px"><span style="background:${plan!=='free'?'rgba(200,146,58,.15)':'rgba(255,255,255,.05)'};color:${plan!=='free'?'var(--gold)':'var(--text3)'};font-size:10px;padding:2px 8px;border-radius:6px">${plan}</span></td>
      <td style="padding:8px 12px;font-size:12px;color:var(--text2);text-align:center">${u.total_valuations||0}</td>
      <td style="padding:8px 12px"><span style="font-size:10.5px;color:${vsColor}">${vs}</span></td>
      <td style="padding:8px 12px;font-size:11.5px;color:var(--text3);white-space:nowrap">${fmtDate(u.created_at)}</td>
      <td style="padding:8px 12px;font-size:11.5px;color:var(--text3);white-space:nowrap">${u.last_sign_in_at?fmtDate(u.last_sign_in_at):'—'}</td>
      <td style="padding:8px 12px">
        <div style="display:flex;gap:4px">
          <button class="btn btn-ghost btn-sm" style="padding:3px 8px;font-size:10px" onclick="impersonateUser('${u.id}','${type}')">🎭</button>
          <button class="btn btn-ghost btn-sm" style="padding:3px 8px;font-size:10px" onclick="adminEditUser('${u.id}')">✏️</button>
        </div>
      </td>
    </tr>`
  }).join('')
}

function filterAdminUsers() {
  const q = (document.getElementById('user-search')?.value||'').toLowerCase()
  const users = window._adminUsers || []
  const filtered = q ? users.filter(u => (u.email||'').toLowerCase().includes(q) || (u.full_name||'').toLowerCase().includes(q)) : users
  const tbody = document.getElementById('users-tbody')
  if (tbody) tbody.innerHTML = renderUsersRows(filtered)
}
