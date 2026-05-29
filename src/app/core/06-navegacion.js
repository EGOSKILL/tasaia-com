// ═══════════════════════════════════════════════════════
//  NAVEGACIÓN
// ═══════════════════════════════════════════════════════
function navigate(view, params) {
  navigate._params = params || null
  // SPA analytics — fire on every view change
  if (typeof window._tiView === 'function') {
    window._tiView(view)
  } else if (typeof _tiTrack === 'function') {
    _tiTrack({ page: '/?view=' + view, view })
  }
  currentView = view
  // Active states
  document.querySelectorAll('.sb-item').forEach(el => el.classList.remove('active','active-sky','active-sage'))
  document.querySelectorAll('.tnav').forEach(el => el.classList.remove('active'))
  const sb = document.getElementById(`sb-${view}`)
  const tn = document.getElementById(`tn-${view}`)
  const ac = USER_TYPE==='comprador'?'active-sky':USER_TYPE==='profesional'?'active-sage':'active'
  if (sb) {
    sb.classList.add(ac)
    // Auto-open parent group if item is inside a collapsed group
    const parentItems = sb.closest('.sb-group-items')
    if (parentItems && !parentItems.classList.contains('open')) {
      const groupHeader = parentItems.previousElementSibling
      if (groupHeader) {
        const groupId = groupHeader.getAttribute('onclick')?.match(/toggleAdminNavGroup\('([^']+)'/)?.[1]
        if (groupId) {
          parentItems.classList.add('open')
          groupHeader.classList.add('open')
          if (window._adminNavOpen) window._adminNavOpen[groupId] = true
        }
      }
    }
  }
  if (tn) tn.classList.add('active')

  const mc = document.getElementById('main-content')
  const renderers = {
    dashboard: renderDashboard,
    valorar: renderValorar,
    'mis-propiedades': renderMisPropiedades,
    'prop-detail': renderPropDetail,
    analizar: renderAnalizar,
    'mis-analisis': renderMisAnalisis,
    'contrato': renderContratoAnalyzer,
    'contrato-resultado': renderContratoResultado,
    rentabilidad: renderRentabilidad,
    portales: renderPortales,
    informes: renderInformes,
    perfil: renderPerfil,
    verificacion: renderVerificacion,
    clientes: renderClientes,
    valoraciones: renderValorar,
    settings: renderPerfil,
    noticias: renderNoticias,
    marketplace: renderMarketplace,
    'admin-alertas': renderAdminAlertas,
    'admin-mejoras': renderAdminMejoras,
    'admin-marketing': renderAdminMarketing,
    'admin-noticias': renderAdminNoticias,
    'admin-datos': renderAdminDatos,
    'admin-usuarios': renderAdminUsuarios,
    'admin-impersonate': renderAdminImpersonate,
    'admin-promos': renderAdminPromos,
    'admin-portales': renderAdminPortalStats,
    'admin-portal-test': renderAdminPortalTest,
    'admin-news-stats': renderAdminNewsStats,
    'admin-costs': renderAdminCosts,
    'admin-creatify': renderAdminCreatify,
    'admin-curated': renderAdminCurated,
    'inquilino': renderInquilino,
    'admin-intent': () => renderAdminIntent(document.getElementById('main-content')),
    'admin-billing': () => renderAdminBilling(document.getElementById('main-content')),
    'planes': () => renderPlanes(document.getElementById('main-content')),
    'pricing': () => renderPricingPage(document.getElementById('main-content')),
    'admin-valoracion': () => renderAdminValoracion(document.getElementById('main-content')),
    'admin-tasaciones': () => renderAdminTasaciones(document.getElementById('main-content')),
    'admin-marketplace': () => renderAdminMarketplace(),
    'admin-ite': renderAdminIte,
    'admin-costes': renderAdminCostes,
    'intent-leads': () => renderIntentLeads(document.getElementById('main-content')),
    'admin-email': renderAdminEmail,
    'admin-analytics': renderAdminAnalytics,
  }
  // ══ GUARD: rutas admin solo para el fundador ════════════════════════════════
  if (view.startsWith('admin-') || view === 'admin') {
    const _isFounder = IS_ADMIN && USER?.id === 'c6741c2f-c414-4362-a5ab-9ae5e6b50669' && USER?.email === ['sergi.sorribas01','gmail.com'].join('@')
    if (!_isFounder) {
      console.warn('[TasaIA] Acceso denegado a ruta admin:', view)
      mc.innerHTML = '<div style="padding:40px;text-align:center;color:var(--text3)"><div style="font-size:48px;margin-bottom:12px">??</div><div style="font-size:15px;color:var(--coral)">Acceso restringido</div></div>'
      return
    }
  }
  const fn2 = renderers[view] || renderDashboard
  mc.innerHTML = ''
  fn2(navigate._params)

  // Update bottom nav active state
  updateBottomNavActive(USER_TYPE)
  // Alex contextual
  alexContext(view)
}
