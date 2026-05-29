// ═══════════════════════════════════════════════════════
//  VERIFICACIÓN PROFESIONAL
// ═══════════════════════════════════════════════════════
async function renderVerificacion() {
  const mc = document.getElementById('main-content')
  mc.innerHTML = `<div class="view"><div class="view-head"><div class="view-title">Verificación profesional</div><div class="view-sub">Activa el acceso completo a las herramientas de agencia</div></div><div id="verif-content"><div class="loading-center"><div class="spinner"></div></div></div></div>`
  try {
    const d = await fn('verify-professional')
    const v = d?.verification
    const access = d?.access
    if (v?.status === 'verificado') {
      document.getElementById('verif-content').innerHTML = `
      <div class="verify-banner verificado"><span style="font-size:22px">✅</span><div><strong>Agencia verificada — ${v.company_name}</strong><div style="font-size:12px;opacity:.8;margin-top:2px">Acceso profesional completo activo desde ${fmtDate(v.verified_at)}</div></div></div>
      <div class="verify-checks">
        <div class="check-item"><div class="check-icon ok">✅</div>Email corporativo verificado</div>
        <div class="check-item"><div class="check-icon ok">✅</div>CIF/NIF validado: ${v.company_cif}</div>
        <div class="check-item"><div class="check-icon ok">✅</div>Web corporativa verificada</div>
      </div>`
    } else if (v?.status === 'pendiente') {
      document.getElementById('verif-content').innerHTML = `
      <div class="verify-banner pendiente"><span style="font-size:22px">⏳</span><div><strong>Solicitud en revisión</strong><div style="font-size:12px;opacity:.8;margin-top:2px">Recibirás respuesta en menos de 48h. Mientras tanto puedes usar el modo prueba.</div></div></div>
      <div class="verify-checks">
        <div class="check-item"><div class="check-icon ${v.email_domain_valid?'ok':'fail'}">${v.email_domain_valid?'✅':'❌'}</div>Email corporativo</div>
        <div class="check-item"><div class="check-icon ${v.cif_format_valid?'ok':'fail'}">${v.cif_format_valid?'✅':'❌'}</div>Formato CIF/NIF</div>
        <div class="check-item"><div class="check-icon ${v.web_domain_valid?'ok':'fail'}">${v.web_domain_valid?'✅':'❌'}</div>Web corporativa activa</div>
      </div>`
    } else {
      renderVerifForm()
    }
  } catch { renderVerifForm() }
}

function renderVerifForm() {
  const _vc = document.getElementById('verif-content')
  if (!_vc) return
  _vc.innerHTML = `
  <div id="verif-alex"></div>
  <div class="verify-form-card">
    <div style="margin-bottom:20px">
      <div style="font-size:14px;font-weight:600;color:var(--text);margin-bottom:6px">¿Cómo funciona?</div>
      <div style="display:flex;flex-direction:column;gap:8px">
        <div class="check-item"><div style="width:22px;height:22px;border-radius:50%;background:var(--gold);color:#000;font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0">1</div>Rellenas el formulario con los datos de tu agencia</div>
        <div class="check-item"><div style="width:22px;height:22px;border-radius:50%;background:var(--gold);color:#000;font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0">2</div>Validación automática: email corporativo + CIF + web activa</div>
        <div class="check-item"><div style="width:22px;height:22px;border-radius:50%;background:var(--gold);color:#000;font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0">3</div>Si los 3 pasan → acceso inmediato. Si no → revisión manual &lt;48h</div>
      </div>
    </div>
    <div class="form-section-title">Datos de la empresa</div>
    <div class="field-row">
      <div class="field"><label>Nombre legal de la empresa *</label><input type="text" id="v-name" name="organization" autocomplete="organization" placeholder="Inmobiliaria García SL"></div>
      <div class="field"><label>CIF / NIF *</label><input type="text" id="v-cif" name="tax-id" autocomplete="off" placeholder="B12345678" style="text-transform:uppercase"></div>
    </div>
    <div class="field-row">
      <div class="field"><label>Web corporativa *</label><input type="url" id="v-web" name="url" autocomplete="url" placeholder="https://miinmobiliaria.com"></div>
      <div class="field"><label>Tipo de agencia</label>
        <select id="v-type"><option value="inmobiliaria_independiente">Inmobiliaria independiente</option><option value="franquicia">Franquicia</option><option value="promotora">Promotora</option><option value="gestora_patrimonios">Gestora de patrimonios</option><option value="tasadora_oficial">Tasadora oficial</option></select>
      </div>
    </div>
    <div class="field"><label>Dirección</label><input type="text" id="v-addr" name="street-address" autocomplete="street-address" placeholder="Carrer de Provença 123, Barcelona"></div>
    <div class="form-section-title">Datos de contacto</div>
    <div class="field-row">
      <div class="field"><label>Nombre completo *</label><input type="text" id="v-cname" name="name" autocomplete="name" placeholder="Juan García Pérez"></div>
      <div class="field"><label>Email corporativo * (no Gmail/Hotmail)</label><input type="email" id="v-cemail" name="email" autocomplete="email" placeholder=["juan","miinmobiliaria.com"].join("@")></div>
    </div>
    <div class="field-row">
      <div class="field"><label>Teléfono</label><input type="tel" id="v-cphone" name="tel" autocomplete="tel" inputmode="tel" placeholder="+34 612 345 678"></div>
      <div class="field"><label>Cargo</label><input type="text" id="v-crole" name="organization-title" autocomplete="organization-title" placeholder="Director, Agente..."></div>
    </div>
    <button class="btn btn-primary" onclick="submitVerification()" style="margin-top:16px;width:100%">Enviar solicitud de verificación</button>
  </div>`
  setTimeout(() => {
    showBubble('verif-alert','Para que la verificación sea automática e inmediata necesitas: (1) email corporativo (no Gmail/Hotmail), (2) CIF con formato válido, (3) web corporativa activa. Si los 3 pasan, tienes acceso al momento.', ['¿Qué email es válido?','¿Y si tengo Gmail?'])
  }, 800)
}

async function submitVerification() {
  const body = {
    company_name: document.getElementById('v-name').value.trim(),
    company_cif: document.getElementById('v-cif').value.trim().toUpperCase(),
    company_web: document.getElementById('v-web').value.trim(),
    company_address: document.getElementById('v-addr').value.trim()||null,
    agency_type: document.getElementById('v-type').value,
    contact_name: document.getElementById('v-cname').value.trim(),
    contact_email: document.getElementById('v-cemail').value.trim(),
    contact_phone: document.getElementById('v-cphone').value.trim()||null,
    contact_role: document.getElementById('v-crole').value.trim()||null
  }
  if (!body.company_name||!body.company_cif||!body.contact_name||!body.contact_email) { notify('Rellena todos los campos obligatorios.'); return }
  try {
    const r = await fn('verify-professional', { method:'POST', body:JSON.stringify(body) })
    if (r.verification) {
      notify(r.auto_verified ? '✅ ¡Verificación automática completada!' : '📋 Solicitud enviada — revisión en menos de 48h')
      alexSay(r.message||'Solicitud procesada.', [])
      setTimeout(() => renderVerificacion(), 1000)
    } else throw new Error(r.error||'Error')
  } catch(e) { notify('Error: ' + e.message) }
}
