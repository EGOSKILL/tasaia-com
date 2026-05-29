// ── LANGUAGE SWITCHER — standalone, no dependency on app.js ──────────────
// Baked-in translations for the landing page
var _LD = {
  es: {
    eyebrow: 'El asesor inmobiliario IA del vendedor · En tiempo real',
    title: 'La inteligencia<br>entre tú y<br><em>la agencia inmobiliaria</em>',
    sub: 'TasaIA analiza tu nota de encargo, detecta cláusulas problemáticas, calcula cuánto pierdes y genera la contraoferta lista para enviar. Tu ventaja en la negociación.',
    form_title: 'Empieza gratis ahora',
    form_sub: 'Sin tarjeta de crédito · Cancela cuando quieras',
    tab_login: 'Iniciar sesión', tab_reg: 'Crear cuenta',
    btn_login: 'Entrar', btn_reg: 'Crear cuenta gratis',
    nav_login: 'Iniciar sesión', nav_reg: 'Registrarse gratis',
    flag: '🇪🇸', code: 'ES'
  },
  en: {
    eyebrow: 'AI-powered property valuation · Real time',
    title: 'The <em>property appraiser</em><br>powered by<br>artificial intelligence',
    sub: 'Get the real value of any property in seconds. TasaIA analyzes the market, detects if a listing is overpriced, evaluates hidden risks and connects you with certified appraisers.',
    form_title: 'Start free now',
    form_sub: 'No credit card required · Cancel anytime',
    tab_login: 'Sign in', tab_reg: 'Create account',
    btn_login: 'Sign in', btn_reg: 'Create free account',
    nav_login: 'Sign in', nav_reg: 'Get started free',
    flag: '🇬🇧', code: 'EN'
  },
  fr: {
    eyebrow: 'Estimation immobilière IA · Temps réel',
    title: "L'<em>estimateur immobilier</em><br>propulsé par<br>l'intelligence artificielle",
    sub: "Obtenez la valeur réelle de n'importe quel bien en quelques secondes. TasaIA analyse le marché, détecte si une annonce est surévaluée et vous met en contact avec des experts agréés.",
    form_title: 'Commencer gratuitement',
    form_sub: 'Sans carte bancaire · Annulez quand vous voulez',
    tab_login: 'Connexion', tab_reg: 'Créer un compte',
    btn_login: 'Se connecter', btn_reg: 'Créer un compte gratuit',
    nav_login: 'Connexion', nav_reg: "S'inscrire gratuitement",
    flag: '🇫🇷', code: 'FR'
  },
  it: {
    eyebrow: 'Valutazione immobiliare con IA · Tempo reale',
    title: "Il <em>perito immobiliare</em><br>potenziato dall'<br>intelligenza artificiale",
    sub: 'Ottieni il valore reale di qualsiasi immobile in pochi secondi. TasaIA analizza il mercato, rileva se un annuncio è sopravvalutato e ti mette in contatto con periti certificati.',
    form_title: 'Inizia gratuitamente',
    form_sub: 'Senza carta di credito · Annulla quando vuoi',
    tab_login: 'Accedi', tab_reg: 'Crea account',
    btn_login: 'Accedi', btn_reg: 'Crea account gratuito',
    nav_login: 'Accedi', nav_reg: 'Registrati gratis',
    flag: '🇮🇹', code: 'IT'
  },
  de: {
    eyebrow: 'KI-Immobilienbewertung · Echtzeit',
    title: 'Der <em>Immobilienbewerter</em><br>angetrieben durch<br>künstliche Intelligenz',
    sub: 'Erhalten Sie den realen Wert jeder Immobilie in Sekunden. TasaIA analysiert den Markt, erkennt überteuerte Angebote und verbindet Sie mit zertifizierten Gutachtern.',
    form_title: 'Jetzt kostenlos starten',
    form_sub: 'Keine Kreditkarte erforderlich · Jederzeit kündbar',
    tab_login: 'Anmelden', tab_reg: 'Konto erstellen',
    btn_login: 'Anmelden', btn_reg: 'Kostenloses Konto erstellen',
    nav_login: 'Anmelden', nav_reg: 'Kostenlos registrieren',
    flag: '🇩🇪', code: 'DE'
  }
};

function ldSwitchLang(lang) {
  var s = _LD[lang] || _LD.es;
  var $ = function(id) { return document.getElementById(id); };
  var set = function(id, v, html) {
    var el = $(id); if (!el) return;
    if (html) el.innerHTML = v; else el.textContent = v;
  };
  // Update all landing text
  set('ld-hero-eyebrow-text', s.eyebrow);
  set('ld-hero-title', s.title, true);
  set('ld-hero-sub', s.sub);
  set('ld-form-title', s.form_title);
  set('ld-form-sub', s.form_sub);
  set('tab-login', s.tab_login);
  set('tab-reg', s.tab_reg);
  set('login-btn', s.btn_login);
  set('reg-btn', s.btn_reg);
  set('ld-nav-login-btn', s.nav_login);
  var regBtn = document.querySelector('.ld-nav-register');
  if (regBtn) regBtn.textContent = s.nav_reg;
  set('ld-lang-flag', s.flag);
  set('ld-lang-code', s.code);
  // Close menu
  var menu = $('ld-lang-menu');
  if (menu) menu.classList.remove('open');
  // Persist
  try { localStorage.setItem('ti_lang', lang); } catch(e) {}
  // Sync with app.js LANG global if loaded
  if (typeof window.LANG !== 'undefined') window.LANG = lang;
  if (typeof applyLangToDOM === 'function') try { applyLangToDOM(); } catch(e) {}
  // Update html lang attr
  document.documentElement.lang = lang;
}

// ── Referral code from URL ───────────────────────────────────────
;(function() {
  var p = new URLSearchParams(location.search)
  var code = p.get('ref') || p.get('referral') || ''
  // Also detect /ref/CODE path
  var pathM = location.pathname.match(/^\/ref\/([A-Z0-9-]+)$/i)
  if (!code && pathM) code = pathM[1]
  code = code.toUpperCase().trim()
  if (!code) return
  // Store for after registration
  try { sessionStorage.setItem('ti_ref', code) } catch(e) {}
  // Show badge when DOM ready
  var show = function() {
    var banners = document.querySelectorAll('#ref-code-banner')
    banners.forEach(function(b) {
      b.style.display = 'flex'
      var el = b.querySelector('.ref-code')
      if (el) el.textContent = code
    })
    // Validate code and show referrer name
    fetch('https://hlwhwfctrilqbysgrqke.supabase.co/functions/v1/referral', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'validate', code: code })
    }).then(function(r) { return r.json() }).then(function(d) {
      if (d.valid) {
        banners.forEach(function(b) {
          b.innerHTML = '<span>🎁</span> Invitado por <strong>' + (d.referrer||'') + '</strong> — código <strong style="font-family:monospace">' + code + '</strong> aplicado'
        })
        // Switch to register tab
        if (typeof switchLdTab === 'function') switchLdTab('register')
      }
    }).catch(function() {})
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show)
  else setTimeout(show, 300)
})();

// Apply saved language on DOM ready
;(function() {
  var apply = function() {
    var stored = '';
    try { stored = localStorage.getItem('ti_lang') || ''; } catch(e) {}
    var pathSeg = location.pathname.split('/').filter(Boolean)[0] || '';
    var lang = (['es','en','fr','it','de'].indexOf(pathSeg) >= 0 ? pathSeg : null) || stored || 'es';
    if (lang !== 'es') ldSwitchLang(lang);
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', apply);
  } else {
    apply();
  }
})();
