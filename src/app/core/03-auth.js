// ═══════════════════════════════════════════════════════
//  AUTH
// ═══════════════════════════════════════════════════════
let selectedType = 'propietario'

const alexAuthMsgs = {
  propietario: 'Perfecto. Como propietario te ayudo a descubrir cuánto vale realmente tu piso y si la valoración del mercado es justa para ti.',
  comprador: '¿Buscas piso o quieres invertir? Te ayudo a analizar cualquier anuncio que veas, detectar si está caro y calcular la rentabilidad real del alquiler.',
  profesional: 'Como profesional inmobiliario accederás a herramientas avanzadas: valoraciones múltiples, gestión de clientes y análisis de mercado. Necesitarás verificar tu agencia.'
}

function selectType(type) {
  selectedType = type
  USER_TYPE = type
  ;['prop','comp','pro'].forEach(t => {
    const el = document.getElementById('type-'+t)
    if (el) el.classList.remove('active')
  })
  const map = {propietario:'prop',comprador:'comp',profesional:'pro'}
  const _typeEl = document.getElementById('type-'+map[type]); if (_typeEl) _typeEl.classList.add('active')
  const _alexText = document.getElementById('auth-alex-text')
  if (_alexText) _alexText.innerHTML =
    `<strong style="color:var(--gold)">Mr. House:</strong> ${alexAuthMsgs[type]}`
  if (type === 'profesional') {
    const _cf = document.getElementById('r-company-field'); if(_cf) _cf.style.display = 'flex'
  } else {
    const _cf2 = document.getElementById('r-company-field'); if(_cf2) _cf2.style.display = 'none'
  }
}

function switchAuthTab(tab) {
  const isLogin = tab === 'login'
  document.getElementById('tab-login').classList.toggle('active', isLogin)
  document.getElementById('tab-reg').classList.toggle('active', !isLogin)
  document.getElementById('form-login').style.display = isLogin ? 'block' : 'none'
  document.getElementById('form-register').style.display = isLogin ? 'none' : 'block'
  document.getElementById('auth-toggle-text').textContent = isLogin ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?'
  document.getElementById('auth-toggle-link').textContent = isLogin ? 'Regístrate gratis' : 'Inicia sesión'
}

function showAuthError(msg) {
  // Support both old #auth-error and new #auth-msg
  const el = document.getElementById('auth-msg') || document.getElementById('auth-error')
  if (!el) return
  el.textContent = msg; el.style.display = 'block'
  el.style.background = 'rgba(224,86,66,.12)'; el.style.color = 'var(--coral)'; el.style.border = '1px solid rgba(224,86,66,.25)'; el.style.borderRadius = '8px'; el.style.padding = '10px 12px'
  const ok = document.getElementById('auth-success'); if (ok) ok.style.display = 'none'
}
function showAuthSuccess(msg) {
  const el = document.getElementById('auth-msg') || document.getElementById('auth-success')
  if (!el) return
  el.textContent = msg; el.style.display = 'block'
  el.style.background = 'rgba(46,184,122,.12)'; el.style.color = 'var(--sage)'; el.style.border = '1px solid rgba(46,184,122,.25)'; el.style.borderRadius = '8px'; el.style.padding = '10px 12px'
  const err = document.getElementById('auth-error'); if (err) err.style.display = 'none'
}

async function doLogin() {
  const email = (document.getElementById('login-email') || document.getElementById('l-email'))?.value?.trim() || ''
  const pass  = (document.getElementById('login-pass')  || document.getElementById('l-pass'))?.value || ''
  if (!email || !pass) { showAuthError('Introduce email y contraseña.'); return }
  document.getElementById('login-btn').innerHTML = '<div class="spinner"></div>'
  try {
    const d = await api('/auth/v1/token?grant_type=password', {
      method:'POST', body:JSON.stringify({email,password:pass})
    })
    if (!d.access_token) throw new Error(d.error_description || 'Credenciales incorrectas')
    TOKEN = d.access_token; USER = d.user
    localStorage.setItem('ti_token', TOKEN)
    localStorage.setItem('ti_user', JSON.stringify(USER))
    localStorage.setItem('ti_type', selectedType)
    if (d.refresh_token) localStorage.setItem('ti_refresh', d.refresh_token)
    showApp()
  } catch(e) {
    showAuthError(e.message)
    document.getElementById('login-btn').textContent = 'Entrar'
  }
}

async function doRegister() {
  const name    = (document.getElementById('reg-name')  || document.getElementById('r-name'))?.value?.trim() || ''
  const surname = document.getElementById('r-surname')?.value?.trim() || ''
  const email   = (document.getElementById('reg-email') || document.getElementById('r-email'))?.value?.trim() || ''
  const pass    = (document.getElementById('reg-pass')  || document.getElementById('r-pass'))?.value || ''
  if (!name || !email || !pass) { showAuthError('Rellena todos los campos obligatorios.'); return }
  if (pass.length < 6) { showAuthError('La contraseña debe tener al menos 6 caracteres.'); return }
  document.getElementById('reg-btn').innerHTML = '<div class="spinner"></div>'
  try {
    const d = await api('/auth/v1/signup', {
      method:'POST', body:JSON.stringify({email,password:pass,data:{
        full_name: name + ' ' + surname,
        user_type: (function(){
          const sel = document.getElementById('reg-type')
          return sel ? sel.value : (selectedType || 'propietario')
        })(),
        company: document.getElementById('r-company')?.value || null
      }})
    })
    if (d.error) throw new Error(d.error.message || d.message || JSON.stringify(d.error))
    if (d.access_token) {
      // Login inmediato — confirm email OFF
      TOKEN = d.access_token; USER = d.user
      localStorage.setItem('ti_token', TOKEN)
      localStorage.setItem('ti_user', JSON.stringify(USER))
      localStorage.setItem('ti_type', selectedType)
      if (pendingPromo) { await redeemPromo(pendingPromo); pendingPromo = null }
      showApp()
      // Send welcome email (fire & forget)
      sendWelcomeEmail(email, name + (surname ? ' ' + surname : ''), USER?.id)
      if (typeof _tiEvent === 'function') _tiEvent('register', USER_TYPE || 'user')
      // Claim referral code if present
      _claimReferralAfterRegister(USER?.id, USER?.email, name)
    } else if (d.user || d.id) {
      // Usuario creado pero sin token — login automático
      document.getElementById('reg-btn').textContent = 'Entrando...'
      const lr = await api('/auth/v1/token?grant_type=password', {
        method:'POST', body:JSON.stringify({email, password:pass})
      })
      if (lr.access_token) {
        TOKEN = lr.access_token; USER = lr.user
        localStorage.setItem('ti_token', TOKEN)
        localStorage.setItem('ti_user', JSON.stringify(USER))
        const _utype = (document.getElementById('reg-type')?.value) || selectedType || 'propietario'
        localStorage.setItem('ti_type', _utype)
        if (lr.refresh_token) localStorage.setItem('ti_refresh', lr.refresh_token)
        if (pendingPromo) { await redeemPromo(pendingPromo); pendingPromo = null }
        showApp()
        // Send welcome email (fire & forget)
        sendWelcomeEmail(email, name + (surname ? ' ' + surname : ''), USER?.id)
      } else {
        // Login automático falló — esperar 800ms y reintentar (el trigger de auto-confirm puede tardar)
        setTimeout(async () => {
          try {
            const retry = await api('/auth/v1/token?grant_type=password', {
              method:'POST', body:JSON.stringify({email, password:pass})
            })
            if (retry.access_token) {
              TOKEN = retry.access_token; USER = retry.user
              localStorage.setItem('ti_token', TOKEN)
              localStorage.setItem('ti_user', JSON.stringify(USER))
              const _utype = (document.getElementById('reg-type')?.value) || selectedType || 'propietario'
              localStorage.setItem('ti_type', _utype)
              if (retry.refresh_token) localStorage.setItem('ti_refresh', retry.refresh_token)
              showApp()
              sendWelcomeEmail(email, name + (surname ? ' ' + surname : ''), USER?.id)
            } else {
              showAuthSuccess('✅ Cuenta creada. Inicia sesión con tu email y contraseña.')
              const btn = document.getElementById('reg-btn')
              if (btn) btn.textContent = 'Crear cuenta gratis'
              setTimeout(() => switchLdTab ? switchLdTab('login') : null, 1500)
            }
          } catch(e2) {
            showAuthSuccess('✅ Cuenta creada. Inicia sesión para acceder.')
            const btn = document.getElementById('reg-btn')
            if (btn) btn.textContent = 'Crear cuenta gratis'
            setTimeout(() => switchLdTab ? switchLdTab('login') : null, 1500)
          }
        }, 800)
      }
    } else {
      // Sin token y sin user — intentar login directo igualmente
      setTimeout(async () => {
        try {
          const retry = await api('/auth/v1/token?grant_type=password', {
            method:'POST', body:JSON.stringify({email, password:pass})
          })
          if (retry.access_token) {
            TOKEN = retry.access_token; USER = retry.user
            localStorage.setItem('ti_token', TOKEN)
            localStorage.setItem('ti_user', JSON.stringify(USER))
            const _utype = (document.getElementById('reg-type')?.value) || selectedType || 'propietario'
            localStorage.setItem('ti_type', _utype)
            if (retry.refresh_token) localStorage.setItem('ti_refresh', retry.refresh_token)
            showApp()
            sendWelcomeEmail(email, name + (surname ? ' ' + surname : ''), USER?.id)
          } else {
            showAuthSuccess('✅ Cuenta creada. Inicia sesión para acceder.')
            const btn = document.getElementById('reg-btn')
            if (btn) btn.textContent = 'Crear cuenta gratis'
            setTimeout(() => switchLdTab ? switchLdTab('login') : null, 1500)
          }
        } catch(e2) {
          showAuthSuccess('✅ Cuenta creada. Inicia sesión para acceder.')
          const btn = document.getElementById('reg-btn')
          if (btn) btn.textContent = 'Crear cuenta gratis'
          setTimeout(() => switchLdTab ? switchLdTab('login') : null, 1500)
        }
      }, 800)
    }
  } catch(e) {
    showAuthError(e.message);
    (document.getElementById('reg-btn') || {}).textContent = 'Crear cuenta gratis'
  }
}
