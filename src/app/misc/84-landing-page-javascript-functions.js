// ══════════════════════════════════════════════════════════════════════════════
// LANDING PAGE — JavaScript functions
// ══════════════════════════════════════════════════════════════════════════════

// ── Tab switching (landing form) ──────────────────────────────────────────────
function switchLdTab(tab) {
  const login    = document.getElementById('form-login')
  const register = document.getElementById('form-register')
  const tabLogin = document.getElementById('tab-login')
  const tabReg   = document.getElementById('tab-reg')
  if (!login || !register) return

  if (tab === 'login') {
    login.style.display    = ''
    register.style.display = 'none'
    tabLogin?.classList.add('active')
    tabReg?.classList.remove('active')
  } else {
    login.style.display    = 'none'
    register.style.display = ''
    tabLogin?.classList.remove('active')
    tabReg?.classList.add('active')
  }
}

// Keep old switchAuthTab working too
function switchAuthTab(tab) { switchLdTab(tab) }

// ── Scroll to form ────────────────────────────────────────────────────────────
function ldScrollToForm(tab) {
  switchLdTab(tab)
  const anchor = document.getElementById('ld-form-anchor')
  if (anchor) {
    anchor.scrollIntoView({ behavior: 'smooth', block: 'center' })
    // Focus first field
    setTimeout(() => {
      const el = tab === 'login'
        ? document.getElementById('login-email')
        : document.getElementById('reg-name')
      if (el) el.focus()
    }, 400)
  }
}

// ── Smooth scroll to sections ─────────────────────────────────────────────────
function smoothScroll(sectionId) {
  const el = document.getElementById(sectionId)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// ── Profile tab switching ─────────────────────────────────────────────────────
function switchLdProfile(profile, btn) {
  // Deactivate all
  document.querySelectorAll('.ld-profile-content').forEach(el => el.classList.remove('active'))
  document.querySelectorAll('.ld-ptab').forEach(el => el.classList.remove('active'))
  // Activate selected
  const content = document.getElementById('ld-profile-' + profile)
  if (content) content.classList.add('active')
  if (btn) btn.classList.add('active')
}

// ── Password reset ────────────────────────────────────────────────────────────
async function sendPasswordReset() {
  const email = document.getElementById('login-email')?.value?.trim()
  if (!email) { ldShowMsg('Introduce tu email primero', 'error'); return }
  try {
    const { error } = await window._sb.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/reset-password'
    })
    if (error) throw error
    ldShowMsg('📧 Email de recuperación enviado. Revisa tu bandeja de entrada.', 'success')
  } catch(e) {
    ldShowMsg('Error: ' + e.message, 'error')
  }
}

function ldShowMsg(text, type) {
  const el = document.getElementById('auth-msg')
  if (!el) return
  el.style.display = ''
  el.textContent = text
  el.style.background = type === 'error' ? 'rgba(224,86,66,.12)' : 'rgba(46,184,122,.12)'
  el.style.color = type === 'error' ? 'var(--coral)' : 'var(--sage)'
  el.style.border = `1px solid ${type === 'error' ? 'rgba(224,86,66,.25)' : 'rgba(46,184,122,.25)'}`
}

// ── Scroll animations ─────────────────────────────────────────────────────────
function initScrollAnimations() {
  const els = document.querySelectorAll('.ld-fade-in')
  if (!els.length) return
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible')
        obs.unobserve(e.target)
      }
    })
  }, { threshold: 0.15 })
  els.forEach(el => obs.observe(el))
}

// ── Update landing language strings ──────────────────────────────────────────
const LD_STRINGS = {
  es: {
    eyebrow: 'Tasador inmobiliario con IA · En tiempo real',
    hero_title: 'El <em>tasador inmobiliario</em><br>que trabaja<br>con inteligencia artificial',
    hero_sub: 'Obtén la valoración real de cualquier inmueble en segundos. TasaIA analiza el mercado, detecta si un piso está caro o barato, evalúa riesgos ocultos y te conecta con tasadores homologados.',
    form_title: 'Empieza gratis ahora',
    form_sub: 'Sin tarjeta de crédito · Cancela cuando quieras',
    tab_login: 'Iniciar sesión',
    tab_register: 'Crear cuenta',
    btn_login: 'Entrar',
    btn_register: 'Crear cuenta gratis',
    nav_login: 'Iniciar sesión',
    nav_register: 'Registrarse gratis',
  },
  en: {
    eyebrow: 'AI-powered property valuation · Real time',
    hero_title: 'The <em>property appraiser</em><br>powered by<br>artificial intelligence',
    hero_sub: 'Get the real value of any property in seconds. TasaIA analyzes the market, detects if a listing is overpriced, evaluates hidden risks and connects you with certified appraisers.',
    form_title: 'Start free now',
    form_sub: 'No credit card required · Cancel anytime',
    tab_login: 'Sign in',
    tab_register: 'Create account',
    btn_login: 'Sign in',
    btn_register: 'Create free account',
    nav_login: 'Sign in',
    nav_register: 'Get started free',
  },
  fr: {
    eyebrow: 'Estimation immobilière IA · Temps réel',
    hero_title: "L'<em>estimateur immobilier</em><br>propulsé par<br>l'intelligence artificielle",
    hero_sub: 'Obtenez la valeur réelle de n\'importe quel bien en quelques secondes. TasaIA analyse le marché, détecte si une annonce est surévaluée et vous met en contact avec des experts agréés.',
    form_title: 'Commencer gratuitement',
    form_sub: 'Sans carte bancaire · Annulez quand vous voulez',
    tab_login: 'Connexion',
    tab_register: 'Créer un compte',
    btn_login: 'Se connecter',
    btn_register: 'Créer un compte gratuit',
    nav_login: 'Connexion',
    nav_register: 'S\'inscrire gratuitement',
  },
  it: {
    eyebrow: 'Valutazione immobiliare con IA · Tempo reale',
    hero_title: "Il <em>perito immobiliare</em><br>potenziato dall'<br>intelligenza artificiale",
    hero_sub: 'Ottieni il valore reale di qualsiasi immobile in pochi secondi. TasaIA analizza il mercato, rileva se un annuncio è sopravvalutato e ti mette in contatto con periti certificati.',
    form_title: 'Inizia gratuitamente',
    form_sub: 'Senza carta di credito · Annulla quando vuoi',
    tab_login: 'Accedi',
    tab_register: 'Crea account',
    btn_login: 'Accedi',
    btn_register: 'Crea account gratuito',
    nav_login: 'Accedi',
    nav_register: 'Registrati gratis',
  },
  de: {
    eyebrow: 'KI-Immobilienbewertung · Echtzeit',
    hero_title: 'Der <em>Immobilienbewerter</em><br>angetrieben durch<br>künstliche Intelligenz',
    hero_sub: 'Erhalten Sie den realen Wert jeder Immobilie in Sekunden. TasaIA analysiert den Markt, erkennt überteuerte Angebote und verbindet Sie mit zertifizierten Gutachtern.',
    form_title: 'Jetzt kostenlos starten',
    form_sub: 'Keine Kreditkarte erforderlich · Jederzeit kündbar',
    tab_login: 'Anmelden',
    tab_register: 'Konto erstellen',
    btn_login: 'Anmelden',
    btn_register: 'Kostenloses Konto erstellen',
    nav_login: 'Anmelden',
    nav_register: 'Kostenlos registrieren',
  }
}

function applyLandingLang(lang) {
  const str = LD_STRINGS[lang] || LD_STRINGS.es
  const set = (id, text, html = false) => {
    const el = document.getElementById(id)
    if (!el) return
    if (html) el.innerHTML = text; else el.textContent = text
  }
  set('ld-hero-eyebrow-text', str.eyebrow)
  set('ld-hero-title', str.hero_title, true)
  set('ld-hero-sub', str.hero_sub)
  set('ld-form-title', str.form_title)
  set('ld-form-sub', str.form_sub)
  set('tab-login', str.tab_login)
  set('tab-reg', str.tab_register)
  set('login-btn', str.btn_login)
  set('reg-btn', str.btn_register)
  set('ld-nav-login-btn', str.nav_login)
  // Nav register button is the last .ld-nav-register button
  const regBtn = document.querySelector('.ld-nav-register')
  if (regBtn) regBtn.textContent = str.nav_register
  // Update lang flag
  const flags = { es:'🇪🇸', en:'🇬🇧', fr:'🇫🇷', it:'🇮🇹', de:'🇩🇪' }
  const codes = { es:'ES', en:'EN', fr:'FR', it:'IT', de:'DE' }
  set('ld-lang-flag', flags[lang] || '🌐')
  set('ld-lang-code', codes[lang] || lang.toUpperCase())
}

// applyLangToAuth patch removed — now handled in applyLangToDOM

// ── Init landing on DOM ready ─────────────────────────────────────────────────
;(function initLanding() {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', _setupLanding)
  } else {
    _setupLanding()
  }
})()

function _setupLanding() {
  // Sync LANG with localStorage or URL path
  const pathSeg = location.pathname.split('/').filter(Boolean)[0] || ''
  const langFromPath = ['es','en','fr','it','de'].includes(pathSeg) ? pathSeg : null
  const savedLang = langFromPath || localStorage.getItem('ti_lang') || 'es'
  if (LANGS[savedLang]) LANG = savedLang
  // Apply to landing regardless of language (ensures consistent state)
  applyLandingLang(LANG)
  applyLangToDOM()
  // Init scroll animations
  setTimeout(initScrollAnimations, 100)
}
