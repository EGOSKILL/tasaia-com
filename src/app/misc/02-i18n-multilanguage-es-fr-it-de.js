// ═══════════════════════════════════════════════════════════════════════
//  i18n — MULTILANGUAGE  (ES / FR / IT / DE)
// ═══════════════════════════════════════════════════════════════════════
const LANGS = {
  es: {
    flag:'🇪🇸', name:'Español',
    // Nav
    nav_home:'Inicio', nav_news:'Noticias', nav_analyze:'Analizar', nav_value:'Valorar',
    nav_reports:'Informes', nav_profile:'Perfil', nav_portfolio:'Mis propiedades',
    nav_analyses:'Mis análisis', nav_yield:'Rentabilidad', nav_portals:'Portales',
    // Auth
    auth_tagline:'El asesor inmobiliario IA del vendedor',
    auth_hero:'La inteligencia entre tú y la agencia inmobiliaria',
    auth_sub:'Inteligencia artificial entrenada con el mercado inmobiliario europeo.',
    auth_login:'Iniciar sesión', auth_register:'Crear cuenta',
    auth_email:'Email', auth_password:'Contraseña', auth_name:'Nombre', auth_surname:'Apellidos',
    auth_enter:'Entrar', auth_create:'Crear cuenta gratuita',
    auth_toggle_q:'¿No tienes cuenta?', auth_toggle_a:'Regístrate gratis',
    auth_i_am:'Soy...', auth_owner:'Propietario', auth_buyer:'Comprador', auth_pro:'Profesional',
    auth_owner_desc:'Quiero valorar mi piso', auth_buyer_desc:'Estoy buscando piso o quiero invertir', auth_pro_desc:'Soy agente o trabajo en inmobiliaria',
    // Actions
    btn_analyze:'Analizar →', btn_value:'Valorar →', btn_continue:'Continuar →', btn_back:'← Atrás', btn_save:'Guardar', btn_download:'Descargar PDF', btn_cancel:'Cancelar',
    // Value flow
    val_title:'Valorar mi propiedad', val_sub:'Mr. House te guía en cada paso',
    step_basic:'Datos básicos', step_photos:'Fotos', step_modules:'Módulos', step_result:'Resultado',
    // Fields
    field_city:'Ciudad', field_district:'Distrito', field_hood:'Barrio', field_title:'Título descriptivo',
    field_m2:'Superficie útil (m²)', field_rooms:'Habitaciones', field_baths:'Baños',
    field_floor:'Planta', field_year:'Año construcción', field_reno:'Año reforma',
    field_price:'Precio de compra (€)', field_date:'Fecha de compra',
    // Dashboard
    dash_props:'Propiedades', dash_vals:'Valoraciones', dash_plan:'Plan activo', dash_offer:'Oferta',
    // Misc
    loading:'Calculando valoración...', error_fill:'Rellena los campos obligatorios.',
    notify_saved:'✅ Guardado correctamente', logout:'Salir',
    choose_start:'Mr. House te acompaña — empieza por donde quieras',
    opt_photos:'Empezar subiendo fotos', opt_form:'Rellenar datos a mano', opt_doc:'Subir un documento',
  },
  fr: {
    flag:'🇫🇷', name:'Français',
    nav_home:'Accueil', nav_news:'Actualités', nav_analyze:'Analyser', nav_value:'Évaluer',
    nav_reports:'Rapports', nav_profile:'Profil', nav_portfolio:'Mes biens',
    nav_analyses:'Mes analyses', nav_yield:'Rentabilité', nav_portals:'Portails',
    auth_tagline:'Évaluateur Immobilier avec IA',
    auth_hero:'Connaissez la vraie valeur de n\'importe quel bien',
    auth_sub:'Intelligence artificielle entraînée sur le marché immobilier européen.',
    auth_login:'Se connecter', auth_register:'Créer un compte',
    auth_email:'Email', auth_password:'Mot de passe', auth_name:'Prénom', auth_surname:'Nom',
    auth_enter:'Connexion', auth_create:'Créer un compte gratuit',
    auth_toggle_q:'Pas encore de compte ?', auth_toggle_a:'Inscrivez-vous gratuitement',
    auth_i_am:'Je suis...', auth_owner:'Propriétaire', auth_buyer:'Acheteur', auth_pro:'Professionnel',
    auth_owner_desc:'Je veux estimer mon bien', auth_buyer_desc:'Je cherche un bien ou veux investir', auth_pro_desc:'Je suis agent ou travaille en immobilier',
    btn_analyze:'Analyser →', btn_value:'Évaluer →', btn_continue:'Continuer →', btn_back:'← Retour', btn_save:'Sauvegarder', btn_download:'Télécharger PDF', btn_cancel:'Annuler',
    val_title:'Évaluer mon bien', val_sub:'Mr. House vous guide à chaque étape',
    step_basic:'Données de base', step_photos:'Photos', step_modules:'Modules', step_result:'Résultat',
    field_city:'Ville', field_district:'Arrondissement', field_hood:'Quartier', field_title:'Titre descriptif',
    field_m2:'Surface utile (m²)', field_rooms:'Chambres', field_baths:'Salles de bain',
    field_floor:'Étage', field_year:'Année de construction', field_reno:'Année de rénovation',
    field_price:'Prix d\'achat (€)', field_date:'Date d\'achat',
    dash_props:'Biens', dash_vals:'Évaluations', dash_plan:'Plan actif', dash_offer:'Offre',
    loading:'Calcul de l\'estimation...', error_fill:'Remplissez les champs obligatoires.',
    notify_saved:'✅ Sauvegardé', logout:'Déconnexion',
    choose_start:'Mr. House vous accompagne — commencez où vous voulez',
    opt_photos:'Commencer par les photos', opt_form:'Saisir les données manuellement', opt_doc:'Téléverser un document',
  },
  it: {
    flag:'🇮🇹', name:'Italiano',
    nav_home:'Home', nav_news:'Notizie', nav_analyze:'Analizza', nav_value:'Valuta',
    nav_reports:'Rapporti', nav_profile:'Profilo', nav_portfolio:'I miei immobili',
    nav_analyses:'Le mie analisi', nav_yield:'Rendimento', nav_portals:'Portali',
    auth_tagline:'Valutatore Immobiliare con IA',
    auth_hero:'Conosci il valore reale di qualsiasi immobile',
    auth_sub:'Intelligenza artificiale addestrata sul mercato immobiliare europeo.',
    auth_login:'Accedi', auth_register:'Crea account',
    auth_email:'Email', auth_password:'Password', auth_name:'Nome', auth_surname:'Cognome',
    auth_enter:'Accedi', auth_create:'Crea account gratuito',
    auth_toggle_q:'Non hai un account?', auth_toggle_a:'Registrati gratis',
    auth_i_am:'Sono...', auth_owner:'Proprietario', auth_buyer:'Acquirente', auth_pro:'Professionista',
    auth_owner_desc:'Voglio valutare il mio immobile', auth_buyer_desc:'Cerco casa o voglio investire', auth_pro_desc:'Sono agente o lavoro nel settore',
    btn_analyze:'Analizza →', btn_value:'Valuta →', btn_continue:'Continua →', btn_back:'← Indietro', btn_save:'Salva', btn_download:'Scarica PDF', btn_cancel:'Annulla',
    val_title:'Valuta il mio immobile', val_sub:'Mr. House ti guida in ogni passaggio',
    step_basic:'Dati di base', step_photos:'Foto', step_modules:'Moduli', step_result:'Risultato',
    field_city:'Città', field_district:'Quartiere', field_hood:'Zona', field_title:'Titolo descrittivo',
    field_m2:'Superficie utile (m²)', field_rooms:'Camere', field_baths:'Bagni',
    field_floor:'Piano', field_year:'Anno di costruzione', field_reno:'Anno di ristrutturazione',
    field_price:'Prezzo di acquisto (€)', field_date:'Data di acquisto',
    dash_props:'Immobili', dash_vals:'Valutazioni', dash_plan:'Piano attivo', dash_offer:'Offerta',
    loading:'Calcolo valutazione...', error_fill:'Compila i campi obbligatori.',
    notify_saved:'✅ Salvato correttamente', logout:'Esci',
    choose_start:'Mr. House ti accompagna — inizia da dove vuoi',
    opt_photos:'Inizia caricando foto', opt_form:'Inserisci dati manualmente', opt_doc:'Carica un documento',
  },
  de: {
    flag:'🇩🇪', name:'Deutsch',
    nav_home:'Start', nav_news:'Nachrichten', nav_analyze:'Analysieren', nav_value:'Bewerten',
    nav_reports:'Berichte', nav_profile:'Profil', nav_portfolio:'Meine Immobilien',
    nav_analyses:'Meine Analysen', nav_yield:'Rendite', nav_portals:'Portale',
    auth_tagline:'KI-Immobilienbewertung',
    auth_hero:'Kennen Sie den wahren Wert jeder Immobilie',
    auth_sub:'Künstliche Intelligenz, trainiert auf dem europäischen Immobilienmarkt.',
    auth_login:'Anmelden', auth_register:'Konto erstellen',
    auth_email:'E-Mail', auth_password:'Passwort', auth_name:'Vorname', auth_surname:'Nachname',
    auth_enter:'Anmelden', auth_create:'Kostenloses Konto erstellen',
    auth_toggle_q:'Noch kein Konto?', auth_toggle_a:'Kostenlos registrieren',
    auth_i_am:'Ich bin...', auth_owner:'Eigentümer', auth_buyer:'Käufer', auth_pro:'Fachmann',
    auth_owner_desc:'Ich möchte meine Immobilie bewerten', auth_buyer_desc:'Ich suche eine Immobilie oder möchte investieren', auth_pro_desc:'Ich bin Makler oder arbeite in der Branche',
    btn_analyze:'Analysieren →', btn_value:'Bewerten →', btn_continue:'Weiter →', btn_back:'← Zurück', btn_save:'Speichern', btn_download:'PDF herunterladen', btn_cancel:'Abbrechen',
    val_title:'Meine Immobilie bewerten', val_sub:'Mr. House begleitet Sie Schritt für Schritt',
    step_basic:'Grunddaten', step_photos:'Fotos', step_modules:'Module', step_result:'Ergebnis',
    field_city:'Stadt', field_district:'Bezirk', field_hood:'Stadtteil', field_title:'Beschreibender Titel',
    field_m2:'Nutzfläche (m²)', field_rooms:'Zimmer', field_baths:'Badezimmer',
    field_floor:'Etage', field_year:'Baujahr', field_reno:'Renovierungsjahr',
    field_price:'Kaufpreis (€)', field_date:'Kaufdatum',
    dash_props:'Immobilien', dash_vals:'Bewertungen', dash_plan:'Aktiver Plan', dash_offer:'Angebot',
    loading:'Bewertung wird berechnet...', error_fill:'Bitte füllen Sie alle Pflichtfelder aus.',
    notify_saved:'✅ Gespeichert', logout:'Abmelden',
    choose_start:'Mr. House begleitet Sie — beginnen Sie wo Sie möchten',
    opt_photos:'Mit Fotos beginnen', opt_form:'Daten manuell eingeben', opt_doc:'Dokument hochladen',
  },
  en: {
    flag:'🇬🇧', name:'English',
    nav_home:'Home', nav_news:'News', nav_analyze:'Analyze', nav_value:'Value',
    nav_reports:'Reports', nav_profile:'Profile', nav_portfolio:'My properties',
    nav_analyses:'My analyses', nav_yield:'Yield', nav_portals:'Portals',
    auth_tagline:'AI Real Estate Valuator',
    auth_hero:'Know the real value of any property',
    auth_sub:'Artificial intelligence trained on the European real estate market.',
    auth_login:'Log in', auth_register:'Create account',
    auth_email:'Email', auth_password:'Password', auth_name:'First name', auth_surname:'Last name',
    auth_enter:'Sign in', auth_create:'Create free account',
    auth_toggle_q:'No account yet?', auth_toggle_a:'Sign up for free',
    auth_i_am:'I am...', auth_owner:'Owner', auth_buyer:'Buyer', auth_pro:'Professional',
    auth_owner_desc:'I want to value my property', auth_buyer_desc:'Looking for a property or want to invest', auth_pro_desc:'I am an agent or work in real estate',
    btn_analyze:'Analyze →', btn_value:'Value →', btn_continue:'Continue →', btn_back:'← Back', btn_save:'Save', btn_download:'Download PDF', btn_cancel:'Cancel',
    val_title:'Value my property', val_sub:'Mr. House guides you every step of the way',
    step_basic:'Basic data', step_photos:'Photos', step_modules:'Modules', step_result:'Result',
    field_city:'City', field_district:'District', field_hood:'Neighbourhood', field_title:'Descriptive title',
    field_m2:'Usable area (m²)', field_rooms:'Bedrooms', field_baths:'Bathrooms',
    field_floor:'Floor', field_year:'Year built', field_reno:'Year renovated',
    field_price:'Purchase price (€)', field_date:'Purchase date',
    dash_props:'Properties', dash_vals:'Valuations', dash_plan:'Active plan', dash_offer:'Offer',
    loading:'Calculating valuation...', error_fill:'Please fill in the required fields.',
    notify_saved:'✅ Saved successfully', logout:'Log out',
    choose_start:'Mr. House is with you — start wherever you like',
    opt_photos:'Start by uploading photos', opt_form:'Fill in data manually', opt_doc:'Upload a document',
  },
}

let LANG = (()=>{
  const p = location.pathname.split('/').filter(Boolean)[0] || ''
  if (['es','en','fr','it','de'].includes(p)) {
    localStorage.setItem('ti_lang', p)
    return p
  }
  const stored = localStorage.getItem('ti_lang')
  return (stored && ['es','en','fr','it','de'].includes(stored)) ? stored : 'es'
})()

function t(key) {
  return LANGS[LANG]?.[key] || LANGS['es']?.[key] || key
}

function setLang(lang) {
  if (!LANGS[lang]) return
  LANG = lang
  localStorage.setItem('ti_lang', lang)
  closeLangMenu()

  // Update URL without reload (SEO + back-button friendly)
  const newPath = lang === 'es' ? '/' : '/' + lang + '/'
  if (location.pathname !== newPath) {
    history.replaceState(null, '', newPath)
  }

  // Apply to all layers
  document.documentElement.lang = lang
  applyLangToDOM()
  applyLandingLang(lang)

  // If inside the app, re-render current view
  const app = document.getElementById('app')
  if (app && app.style.display !== 'none') {
    if (typeof setupUIForType === 'function') setupUIForType(USER_TYPE)
    if (typeof navigate === 'function') navigate(currentView)
  }
}

function applyLangToAuth() {
  // Auth tagline
  const tag = document.querySelector('.auth-logo-tag')
  if (tag) tag.textContent = t('auth_tagline')
  const heroTitle = document.querySelector('.auth-hero-title')
  if (heroTitle) heroTitle.innerHTML = t('auth_hero').replace('de ', 'de <em>').replace(' de', '</em> de') || heroTitle.innerHTML
  // Tabs
  const tabLogin = document.getElementById('tab-login')
  const tabReg   = document.getElementById('tab-reg')
  if (tabLogin) tabLogin.textContent = t('auth_login')
  if (tabReg)   tabReg.textContent   = t('auth_register')
  // Buttons
  const loginBtn = document.getElementById('login-btn')
  const regBtn   = document.getElementById('reg-btn')
  if (loginBtn && !loginBtn.querySelector('.spinner')) loginBtn.textContent = t('auth_enter')
  if (regBtn   && !regBtn.querySelector('.spinner'))   regBtn.textContent   = t('auth_create')
  // Labels
  const labels = {
    'l-email': t('auth_email'), 'l-pass': t('auth_password'),
    'r-name': t('auth_name'), 'r-surname': t('auth_surname'), 'r-email': t('auth_email'), 'r-pass': t('auth_password')
  }
  Object.entries(labels).forEach(([id, label]) => {
    const el = document.getElementById(id)
    if (el) { const lbl = el.previousElementSibling || document.querySelector(`label[for="${id}"]`); if (lbl && lbl.tagName === 'LABEL') lbl.childNodes[0].textContent = label }
  })
  // User type cards
  const typeNames = { prop: [t('auth_owner'), t('auth_owner_desc')], comp: [t('auth_buyer'), t('auth_buyer_desc')], pro: [t('auth_pro'), t('auth_pro_desc')] }
  Object.entries(typeNames).forEach(([type, [name, desc]]) => {
    const card = document.getElementById('type-' + type)
    if (card) {
      const nameEl = card.querySelector('.user-type-name'); if (nameEl) nameEl.textContent = name
      const descEl = card.querySelector('.user-type-desc'); if (descEl) descEl.textContent = desc
    }
  })
}

function applyLangToDOM() {
  document.documentElement.lang = LANG
  // In-app topbar lang button
  const btn = document.getElementById('lang-btn')
  if (btn) btn.innerHTML = LANGS[LANG].flag + ' ' + LANGS[LANG].name + ' <span style="font-size:9px;opacity:.6">▼</span>'
  // Landing lang button
  const flags = { es:'🇪🇸', en:'🇬🇧', fr:'🇫🇷', it:'🇮🇹', de:'🇩🇪' }
  const flagEl = document.getElementById('ld-lang-flag')
  const codeEl = document.getElementById('ld-lang-code')
  if (flagEl) flagEl.textContent = flags[LANG] || '🌐'
  if (codeEl) codeEl.textContent = LANG.toUpperCase()
  // Apply to auth form (old IDs — safe to call, silently skips missing els)
  applyLangToAuth()
}

function buildLangMenu() {
  const menu = document.getElementById('lang-menu')
  if (!menu) return
  menu.innerHTML = Object.entries(LANGS).map(function(entry) {
    var k = entry[0], v = entry[1]
    return '<div data-lang="' + k + '" onclick="setLang(this.dataset.lang)" style="display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:7px;cursor:pointer;font-size:12px;color:var(--text2);transition:background .12s">' + v.flag + ' ' + v.name + '</div>'
  }).join('')
}

function showSessionExpiredBanner() {
  if (document.getElementById('session-expired-banner')) return
  const b = document.createElement('div')
  b.id = 'session-expired-banner'
  b.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:9999;background:var(--coral);color:#fff;padding:10px 16px;text-align:center;font-size:13px;font-weight:600'
  b.innerHTML = '⚠️ Tu sesión ha expirado. <button onclick="doLogout()" style="background:#fff;color:var(--coral);border:none;padding:4px 12px;border-radius:6px;cursor:pointer;font-weight:700;font-size:12px">Cerrar sesión y volver a entrar →</button>'
  document.body.prepend(b)
}
