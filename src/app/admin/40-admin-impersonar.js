// ═══════════════════════════════════════════════════════
//  ADMIN — IMPERSONAR
// ═══════════════════════════════════════════════════════
async function renderAdminImpersonate() {
  const mc = document.getElementById('main-content')
  mc.innerHTML = `
    <div class="view">
      <div class="view-head"><div class="view-title">🎭 Impersonar usuario</div><div class="view-sub">Accede como cualquier tipo de usuario para validar la experiencia</div></div>
      <div class="g2">
        <div>
          <div style="font-size:13.5px;font-weight:600;color:var(--text);margin-bottom:12px">Sesión de prueba anónima</div>
          <div style="display:flex;flex-direction:column;gap:10px">
            ${['propietario','comprador','profesional'].map(t=>`
              <div style="display:flex;align-items:center;justify-content:space-between;padding:14px;background:var(--raised);border:1px solid var(--line2);border-radius:10px">
                <div>
                  <div style="font-size:13.5px;font-weight:600;color:var(--text)">${{propietario:'🏠 Ver como Propietario',comprador:'🔍 Ver como Comprador',profesional:'🏢 Ver como Profesional'}[t]}</div>
                  <div style="font-size:11px;color:var(--text3);margin-top:2px">${{propietario:'Flujo de valoración y gestión de piso',comprador:'Flujo de análisis de anuncios e inversión',profesional:'Flujo de verificación y herramientas B2B'}[t]}</div>
                </div>
                <button class="btn btn-ghost btn-sm" onclick="startImpersonation('${t}',null)">Entrar →</button>
              </div>`).join('')}
          </div>
        </div>
        <div>
          <div style="font-size:13.5px;font-weight:600;color:var(--text);margin-bottom:12px">Impersonar usuario real</div>
          <div class="card">
            <div class="card-body">
              <div class="field">
                <label>ID o email del usuario</label>
                <input type="text" id="imp-user-id" placeholder="UUID o email del usuario" style="background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:9px;font-size:13px;width:100%;outline:none">
              </div>
              <div class="field">
                <label>Ver como</label>
                <select id="imp-type" style="background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:9px;font-size:13px;width:100%;outline:none">
                  <option value="propietario">Propietario</option>
                  <option value="comprador">Comprador</option>
                  <option value="profesional">Profesional</option>
                </select>
              </div>
              <button class="btn btn-primary" onclick="startImpersonation(document.getElementById('imp-type').value, document.getElementById('imp-user-id').value)">🎭 Iniciar sesión como usuario</button>
            </div>
          </div>
          <div id="imp-active-sessions" style="margin-top:12px"></div>
        </div>
      </div>
    </div>`
  loadImpersonateSessions()
}

async function startImpersonation(targetType, targetUserId) {
  try {
    const r = await fn('impersonate', { method:'POST', body:JSON.stringify({ target_type:targetType, target_user_id:targetUserId||null }) })
    if (r.session) {
      // Guardar estado original
      localStorage.setItem('ti_admin_backup_type', USER_TYPE)
      // Cambiar a la experiencia del tipo seleccionado (sin cambiar el token)
      USER_TYPE = targetType
      localStorage.setItem('ti_type', targetType)
      setupUIForType(targetType)
      navigate('dashboard')
      notify(`🎭 Viendo la app como ${targetType}. Escribe /admin para volver.`)
      alexSay(`Estás viendo TasaIA como ${targetType}. Para volver al panel de administración, haz clic en "Volver a admin" en la barra superior.`, [])
      // Añadir botón volver
      const backBtn = document.createElement('button')
      backBtn.id = 'back-to-admin-btn'
      backBtn.textContent = '← Volver a Admin'
      backBtn.style.cssText = 'position:fixed;top:0;left:50%;transform:translateX(-50%);background:var(--coral);color:#fff;border:none;padding:6px 16px;font-size:12px;font-weight:600;cursor:pointer;z-index:9000;border-radius:0 0 8px 8px;font-family:"DM Sans",sans-serif'
      backBtn.onclick = () => {
        USER_TYPE = 'admin'
        localStorage.setItem('ti_type', 'admin')
        setupUIForType('admin')
        backBtn.remove()
        navigate('dashboard')
        notify('✅ De vuelta en el panel de administración')
      }
      document.body.appendChild(backBtn)
    }
  } catch(e) { notify('Error: ' + e.message) }
}

async function impersonateUser(userId, userType) {
  await startImpersonation(userType, userId)
}

async function loadImpersonateSessions() {
  try {
    const data = await fn('impersonate')
    const el = document.getElementById('imp-active-sessions')
    if (!el || !data?.length) return
    el.innerHTML = `<div style="font-size:12px;color:var(--text3);margin-bottom:8px">Sesiones activas</div>${data.map(s=>`<div style="font-size:12px;padding:8px;background:var(--raised);border-radius:7px;margin-bottom:5px;color:var(--text2)">${s.target_type} · ${fmtDate(s.started_at)}</div>`).join('')}`
  } catch {}
}

