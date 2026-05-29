// ═══════════════════════════════════════════════════════
//  SHOW APP
// ═══════════════════════════════════════════════════════
let IS_ADMIN = false

async function showApp() {
  const _as=document.getElementById('auth-screen'); if(_as) _as.style.display='none'
  const _ap=document.getElementById('app'); if(_ap) _ap.style.display='flex'

  // ══ Admin check: solo sergi.sorribas01@gmail.com ═══════════════════════════════
  // Verificación 1: email + UID hardcodeado en el cliente
  const _ADMIN_EMAIL = ['sergi.sorribas01','gmail.com'].join('@')
  const _ADMIN_UID   = 'c6741c2f-c414-4362-a5ab-9ae5e6b50669'
  const _isFounder = USER?.id === _ADMIN_UID && USER?.email === _ADMIN_EMAIL
  if (_isFounder) {
    // Verificación 2: confirmar con el servidor (EF también verifica UID+email)
    try {
      const adm = await fn('admin-stats-v2?section=users')
      if (adm && !adm.error) {
        IS_ADMIN = true
        USER_TYPE = 'admin'
        localStorage.setItem('ti_type', 'admin')
      } else {
        IS_ADMIN = false
      }
    } catch { IS_ADMIN = false }
  } else {
    IS_ADMIN = false
    // Si alguien tenia 'admin' guardado en localStorage y no es el fundador, lo borramos
    if (localStorage.getItem('ti_type') === 'admin') {
      localStorage.removeItem('ti_type')
    }
  }

  setupUIForType(USER_TYPE)
  document.getElementById('user-email-top').textContent = USER?.email?.split('@')[0] || 'usuario'
  document.getElementById('user-avatar-top').textContent = (USER?.email?.[0] || 'U').toUpperCase()

  // ── Handle payment return from Stripe ──────────────────────────────────
  const _urlP = new URLSearchParams(window.location.search)
  const _payment = _urlP.get('payment')
  const _payPlan = _urlP.get('plan')
  if (_payment === 'success') {
    // Clean URL
    window.history.replaceState({}, '', '/')
    navigate('dashboard')
    setTimeout(() => {
      showPaymentSuccessToast(_payPlan)
    }, 800)
  } else if (_payment === 'cancelled') {
    window.history.replaceState({}, '', '/')
    navigate('pricing')
    setTimeout(() => { notify('Pago cancelado. Puedes intentarlo de nuevo cuando quieras.') }, 400)
  } else {
    navigate('dashboard')
  }

  setTimeout(() => {
    const greets = {
      propietario: '¡Bienvenido! Crea la ficha de tu piso y yo te guío paso a paso. También puedes leer las últimas noticias del sector en el menú Noticias.',
      comprador: '¡Bienvenido! Pega la URL de un anuncio y te digo si está bien de precio. También tienes acceso al muro de noticias del sector.',
      profesional: '¡Bienvenido! Verifica tu agencia para acceder a todas las funcionalidades.',
      admin: '¡Bienvenido al panel de administración! Tienes alertas pendientes y propuestas de mejora de Mr. House esperando tu revisión. También puedes chatear con MAX, el agente de marketing.'
    }
    alexSay(greets[USER_TYPE] || greets.propietario,
      IS_ADMIN ? ['Ver alertas','Revisar propuestas Mr. House','Abrir Marketing MAX'] :
      USER_TYPE === 'propietario' ? ['Crear mi propiedad','Ver noticias del sector'] :
      USER_TYPE === 'comprador' ? ['Analizar un anuncio','Ver noticias'] :
      ['Verificar mi agencia','¿Qué incluye el plan?'])
  }, 600)
}

function setupUIForType(type) {
  const dot = document.getElementById('type-dot')
  if (dot) {
    dot.className = 'type-dot'
    if (type === 'admin') dot.classList.add('type-dot-coral')
    else if (type === 'profesional') dot.classList.add('type-dot-sage')
    else if (type === 'comprador') dot.classList.add('type-dot-sky')
  }

  const navs = {
    propietario: [
      {id:'dashboard',  icon:'🏠', label:'Inicio'},
      {id:'noticias',   icon:'📰', label:'Noticias'},
      {id:'marketplace',icon:'🏠', label:'Marketplace'},
      {id:'valorar',    icon:'✨', label:'Valorar'},
      {id:'analizar',   icon:'🔍', label:'Analizar'},
      {id:'informes',   icon:'🗂️', label:'Historial'},
      {id:'perfil',     icon:'👤', label:'Mi perfil'},
    ],
    comprador: [
      {id:'dashboard',    icon:'🏠', label:'Inicio'},
      {id:'noticias',     icon:'📰', label:'Noticias'},
      {id:'marketplace',  icon:'🏠', label:'Marketplace'},
      {id:'analizar',     icon:'🔍', label:'Analizar'},
      {id:'rentabilidad', icon:'📈', label:'Rentabilidad'},
      {id:'perfil',       icon:'👤', label:'Mi perfil'},
    ],
    profesional: [
      {id:'dashboard',    icon:'🏠', label:'Inicio'},
      {id:'noticias',     icon:'📰', label:'Noticias'},
      {id:'marketplace',  icon:'🏠', label:'Marketplace'},
      {id:'verificacion', icon:'✅', label:'Verificación'},
      {id:'mis-analisis', icon:'🔍', label:'Mis análisis'},
      {id:'intent-leads', icon:'🎯', label:'Leads intención'},
      {id:'informes',     icon:'🗂️', label:'Historial'},
      {id:'planes',       icon:'💎', label:'Planes'},
      {id:'perfil',       icon:'👤', label:'Mi perfil'},
    ],
    admin: [
      {id:'dashboard',     icon:'🏠', label:'Dashboard'},
      {id:'admin-alertas', icon:'🔔', label:'Alertas', badge:'2', badgeClass:'sb-badge-coral'},
    ],
  }

  const ADMIN_NAV_GROUPS = [
    {
      id:'grp-plataforma', icon:'📊', label:'Plataforma', defaultOpen: true,
      items:[
        {id:'dashboard',       icon:'🏠', label:'Dashboard'},
        {id:'admin-alertas',   icon:'🔔', label:'Alertas', badge:'2', badgeClass:'sb-badge-coral'},
        {id:'admin-analytics', icon:'📈', label:'Analytics'},
        {id:'admin-datos',     icon:'🗄️', label:'Datos generales'},
        {id:'admin-costs',     icon:'💰', label:'Costes TasaIA'},
      {id:'admin-creatify',  icon:'🎬', label:'Creatify Vídeos'},
      {id:'admin-curated',    icon:'🏠', label:'Marketplace Curado'},
      ]
    },
    {
      id:'grp-usuarios', icon:'👥', label:'Usuarios', defaultOpen: false,
      items:[
        {id:'admin-usuarios',    icon:'👥', label:'Todos los usuarios'},
        {id:'admin-impersonate', icon:'🎭', label:'Impersonar usuario'},
        {id:'admin-intent',      icon:'🎯', label:'Intent Score'},
      ]
    },
    {
      id:'grp-negocio', icon:'🏠', label:'Negocio', defaultOpen: false,
      items:[
        {id:'admin-marketplace', icon:'🏠', label:'Marketplace & Ventas'},
        {id:'admin-billing',     icon:'💳', label:'Facturación leads'},
        {id:'admin-promos',      icon:'🎫', label:'Códigos Promo'},
        {id:'admin-tasaciones',  icon:'🏛️', label:'Tasaciones'},
        {id:'admin-ite',         icon:'🏛️', label:'ITE / IEE'},
        {id:'admin-valoracion',  icon:'⚙️', label:'Motor valoración'},
      ]
    },
    {
      id:'grp-comunicacion', icon:'📧', label:'Comunicación', defaultOpen: false,
      items:[
        {id:'admin-email',    icon:'📧', label:'Email & Newsletter'},
        {id:'admin-marketing',icon:'📢', label:'Marketing MAX'},
        {id:'admin-mejoras',  icon:'🧠', label:'Mejoras Mr. House'},
      ]
    },
    {
      id:'grp-contenido', icon:'📰', label:'Contenido & Portales', defaultOpen: false,
      items:[
        {id:'admin-noticias',    icon:'📰', label:'Noticias'},
        {id:'admin-news-stats',  icon:'📊', label:'News Stats'},
        {id:'admin-portales',    icon:'🌐', label:'Portales Stats'},
        {id:'admin-portal-test', icon:'🔬', label:'Test Portales'},
      ]
    },
  ]

  const sb = navs[type] || navs.propietario

  if (type === 'admin') {
    if (!window._adminNavOpen) {
      window._adminNavOpen = {}
      ADMIN_NAV_GROUPS.forEach(g => { window._adminNavOpen[g.id] = g.defaultOpen })
    }

    const groupHTML = ADMIN_NAV_GROUPS.map(grp => {
      const isOpen = window._adminNavOpen[grp.id] !== false
      const itemsHTML = grp.items.map(n => {
        const badge = n.badge ? `<span class="sb-badge ${n.badgeClass||''}">${n.badge}</span>` : ''
        return `<div class="sb-item" id="sb-${n.id}" onclick="navigate('${n.id}')">${n.icon} ${n.label}${badge}</div>`
      }).join('')
      return `
      <div class="sb-group">
        <div class="sb-group-header${isOpen?' open':''}" onclick="toggleAdminNavGroup('${grp.id}',this)">
          <span class="sb-icon" style="font-size:13px">${grp.icon}</span>
          <span style="flex:1;font-size:11px">${grp.label}</span>
          <span class="sb-group-arrow">▶</span>
        </div>
        <div class="sb-group-items${isOpen?' open':''}">
          ${itemsHTML}
        </div>
      </div>`
    }).join('<div class="sb-divider"></div>')

    document.getElementById('sidebar-content').innerHTML = `
      <div style="padding:8px 14px 4px;display:flex;align-items:center;justify-content:space-between">
        <span style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:1.3px;color:var(--text3)">Admin</span>
        <button data-nav="perfil" onclick="navigate(this.dataset.nav)" title="Mi cuenta"
          style="background:none;border:none;cursor:pointer;color:var(--text3);font-size:14px;padding:2px 5px;border-radius:5px;line-height:1"
         >👤</button>
      </div>
      ${groupHTML}
    `
  } else {
    document.getElementById('sidebar-content').innerHTML = `
      <div class="sb-section">Navegación</div>
      ${sb.map(n => {
        const badge = n.badge ? `<span class="sb-badge ${n.badgeClass||''}">${n.badge}</span>` : ''
        return `<div class="sb-item" id="sb-${n.id}" onclick="navigate('${n.id}')">
          <span class="sb-icon">${n.icon}</span>${n.label}${badge}
        </div>`
      }).join('')}
    `
  }

  document.getElementById('topbar-nav').innerHTML = sb.slice(0, 4).map(n =>
    `<button class="tnav" id="tn-${n.id}" onclick="navigate('${n.id}')">${n.label}</button>`
  ).join('')

  renderBottomNav(type, sb)
}

function toggleAdminNavGroup(groupId, header) {
  if (!window._adminNavOpen) window._adminNavOpen = {}
  const willOpen = !header.classList.contains('open')
  window._adminNavOpen[groupId] = willOpen
  header.classList.toggle('open', willOpen)
  const items = header.nextElementSibling
  if (items) items.classList.toggle('open', willOpen)
}


function renderBottomNav(type, navItems) {
  const bn = document.getElementById('bottom-nav')
  if (!bn) return
  // Seleccionar los 5 items más importantes para mobile
  const mobileNav = {
    propietario: [
      {id:'dashboard',icon:'🏠',label:'Inicio'},
      {id:'noticias',icon:'📰',label:'Noticias'},
      {id:'valorar',icon:'✨',label:'Valorar'},
      {id:'informes',icon:'🗂️',label:'Historial'},
      {id:'perfil',icon:'👤',label:'Perfil'},
    ],
    comprador: [
      {id:'dashboard',icon:'🏠',label:'Inicio'},
      {id:'noticias',icon:'📰',label:'Noticias'},
      {id:'analizar',icon:'🔍',label:'Analizar'},
      {id:'rentabilidad',icon:'📈',label:'Renta'},
      {id:'perfil',icon:'👤',label:'Perfil'},
    ],
    profesional: [
      {id:'dashboard',icon:'🏠',label:'Inicio'},
      {id:'noticias',icon:'📰',label:'Noticias'},
      {id:'verificacion',icon:'✅',label:'Verif.'},
      {id:'mis-analisis',icon:'🔍',label:'Análisis'},
      {id:'perfil',icon:'👤',label:'Perfil'},
    ],
    admin: [
      {id:'dashboard',icon:'🏠',label:'Inicio'},
      {id:'admin-alertas',icon:'🔔',label:'Alertas'},
      {id:'admin-mejoras',icon:'🧠',label:'Mr. House'},
      {id:'admin-marketing',icon:'📢',label:'MAX'},
      {id:'admin-datos',icon:'📊',label:'Datos'},
    ]
  }
  const items = mobileNav[type] || mobileNav.propietario
  const ac = type==='comprador'?'active-sky':type==='profesional'||type==='admin'?'active-sage':'active'
  bn.innerHTML = items.map(n => `
    <button class="bnav-item" id="bn-${n.id}" onclick="navigate('${n.id}')" style="position:relative">
      <span class="bnav-icon">${n.icon}</span>
      <span>${n.label}</span>
      ${n.id==='admin-alertas'?'<div class="bnav-dot"></div>':''}
    </button>`).join('')
  // Set active state
  updateBottomNavActive(type)
}

function updateBottomNavActive(type) {
  const ac = type==='comprador'?'active-sky':type==='profesional'||type==='admin'?'active-sage':'active'
  document.querySelectorAll('.bnav-item').forEach(el => {
    el.classList.remove('active','active-sky','active-sage')
  })
  const active = document.getElementById(`bn-${currentView}`)
  if (active) active.classList.add(ac)
}
