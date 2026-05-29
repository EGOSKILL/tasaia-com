// ═══════════════════════════════════════════════════════
//  TasaIA Analytics — Tracking lightweight (no cookies)
// ═══════════════════════════════════════════════════════
;(function() {
  const TRACK_URL = 'https://hlwhwfctrilqbysgrqke.supabase.co/functions/v1/analytics-track'
  const ANON_KEY  = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhsd2h3ZmN0cmlscWJ5c2dycWtlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM5MTEzMzAsImV4cCI6MjA4OTQ4NzMzMH0.Cd7fpJ8Wc0GNbhCSHqMgY0Gtz7LG9IbJiFXG6MAHiK4'

  // ── Session ID: localStorage sin cookies ──────────────
  function getSessionId() {
    const KEY = 'ti_sid'
    const EXPIRY_KEY = 'ti_sid_exp'
    const SESSION_DURATION = 30 * 60 * 1000 // 30 min

    let sid = null
    try {
      const exp = parseInt(localStorage.getItem(EXPIRY_KEY) || '0')
      if (Date.now() < exp) {
        sid = localStorage.getItem(KEY)
      }
    } catch(e) {}

    if (!sid) {
      sid = Math.random().toString(36).slice(2) + Date.now().toString(36)
      try {
        localStorage.setItem(KEY, sid)
        localStorage.setItem(EXPIRY_KEY, String(Date.now() + SESSION_DURATION))
      } catch(e) {}
    } else {
      // Extend session
      try { localStorage.setItem(EXPIRY_KEY, String(Date.now() + SESSION_DURATION)) } catch(e) {}
    }
    return sid
  }

  // ── Returning visitor ─────────────────────────────────
  function isReturning() {
    try {
      const v = localStorage.getItem('ti_visited')
      if (v) return true
      localStorage.setItem('ti_visited', '1')
      return false
    } catch(e) { return false }
  }

  // ── UTM params from URL ───────────────────────────────
  function getUTM() {
    const p = new URLSearchParams(location.search)
    const utm = {}
    ;['source','medium','campaign','content','term'].forEach(k => {
      const v = p.get('utm_' + k)
      if (v) utm['utm_' + k] = v
    })
    // Save UTMs to session storage for SPA navigation
    if (Object.keys(utm).length) {
      try { sessionStorage.setItem('ti_utm', JSON.stringify(utm)) } catch(e) {}
    }
    // Try to recover saved UTMs
    try {
      const saved = JSON.parse(sessionStorage.getItem('ti_utm') || '{}')
      return { ...saved, ...utm }
    } catch(e) { return utm }
  }

  // ── Device detection ──────────────────────────────────
  function getViewport() {
    return {
      screen_w:   screen.width,
      screen_h:   screen.height,
      viewport_w: window.innerWidth,
    }
  }

  // ── Track pageview ────────────────────────────────────
  window._tiTrack = function(overrides) {
    const t0 = performance.now()
    const isPwa = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true

    const payload = {
      type:         'pageview',
      session_id:   getSessionId(),
      user_id:      (typeof USER !== 'undefined' && USER?.id) ? USER.id : null,
      page:         location.pathname,
      page_title:   document.title,
      referrer:     document.referrer,
      language:     navigator.language,
      is_pwa:       isPwa,
      is_returning: isReturning(),
      lang_pref:    (typeof LANG !== 'undefined' ? LANG : null) || (function(){ try { return localStorage.getItem('ti_lang') } catch(e) { return 'es' } })(),
      load_time_ms: Math.round(performance.now()),
      ...getUTM(),
      ...getViewport(),
      ...(overrides || {})
    }

    // Fire & forget — non-blocking
    fetch(TRACK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': ANON_KEY },
      body: JSON.stringify(payload),
      keepalive: true
    }).catch(() => {})
  }

  // ── Track conversion event ────────────────────────────
  window._tiEvent = function(eventName, value, metadata) {
    const payload = {
      type:        'event',
      session_id:  getSessionId(),
      user_id:     (typeof USER !== 'undefined' && USER?.id) ? USER.id : null,
      event_name:  eventName,
      event_value: value || null,
      page:        location.pathname,
      metadata:    metadata || {},
    }
    fetch(TRACK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': ANON_KEY },
      body: JSON.stringify(payload),
      keepalive: true
    }).catch(() => {})
  }

  // ── SPA view tracking — hooked into navigate() ───────
  // Called from app.js navigate() via window._tiView
  window._tiView = function(view) {
    const VIEW_NAMES = {
      'dashboard':      'Dashboard',
      'valorar':        'Valorar mi piso',
      'analizar':       'Analizar anuncio',
      'marketplace':    'Marketplace',
      'informes':       'Historial',
      'mis-analisis':   'Mis análisis',
      'mis-propiedades':'Mis propiedades',
      'perfil':         'Perfil',
      'pricing':        'Precios',
      'planes':         'Planes',
      'noticias':       'Noticias',
      'rentabilidad':   'Rentabilidad',
      'alertas':        'Alertas',
      'supercalculadora':'Supercalculadora',
      'comprar-alquilar':'Comprar vs Alquilar',
      'portales':       'Portales',
    }
    const title = VIEW_NAMES[view] || view
    // Update URL without reload
    const newUrl = '/?view=' + view
    history.replaceState(null, '', newUrl)
    document.title = 'TasaIA — ' + title

    window._tiTrack({ page: newUrl, page_title: 'TasaIA — ' + title, view })

    // GA4 if available
    if (typeof gtag !== 'undefined') {
      gtag('event', 'page_view', { page_title: 'TasaIA — ' + title, page_location: location.href, page_path: newUrl })
    }
  }

  // ── Fire on load ──────────────────────────────────────
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => window._tiTrack())
  } else {
    window._tiTrack()
  }

})();
