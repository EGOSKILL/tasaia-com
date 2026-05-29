// Service Worker para PWA offline
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' })
      .then(reg => {
        setInterval(() => reg.update(), 60 * 60 * 1000)
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing
          nw?.addEventListener('statechange', () => {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) showUpdateAvailable()
          })
        })
      }).catch(() => {})
  })
}

// Handle share_target and manifest shortcuts
;(function handleShareTarget() {
  const p = new URLSearchParams(location.search)
  const sharedUrl = p.get('url') || p.get('text') || ''
  if (sharedUrl && sharedUrl.startsWith('http')) {
    window.addEventListener('appReady', () => {
      const el = document.getElementById('listing-url') || document.getElementById('dash-url')
      if (el) { el.value = sharedUrl; navigate('analizar') }
    }, { once: true })
  }
  const accion = p.get('accion')
  if (accion) {
    window.addEventListener('appReady', () => {
      if (accion === 'valorar') navigate('valorar')
      else if (accion === 'analizar') navigate('analizar')
    }, { once: true })
  }
})();

function showUpdateAvailable() {
  if (document.getElementById('update-notice')) return
  const el = document.createElement('div')
  el.id = 'update-notice'
  el.style.cssText = 'position:fixed;bottom:calc(var(--mob-nav-h,60px) + var(--safe-bot,0px) + 12px);left:12px;right:12px;background:var(--raised);border:1px solid rgba(200,146,58,.3);border-radius:12px;padding:12px 16px;display:flex;align-items:center;gap:10px;z-index:600;box-shadow:0 4px 20px rgba(0,0,0,.4);font-size:13px'
  el.innerHTML = '<span style="font-size:18px">🔄</span><div style="flex:1;color:var(--text2)">Nueva versión disponible</div><button onclick="location.reload()" style="background:var(--gold);color:#000;border:none;border-radius:7px;padding:6px 14px;font-size:12px;font-weight:600;cursor:pointer">Actualizar</button><button onclick="this.parentElement.remove()" style="background:transparent;border:none;color:var(--text3);font-size:18px;cursor:pointer;padding:4px">×</button>'
  document.body.appendChild(el)
  setTimeout(() => el?.remove(), 15000)
}

// ═══════════════════════════════════════════════════════════
//  PWA INSTALL — Android + iOS + Manual trigger
// ═══════════════════════════════════════════════════════════
let deferredPrompt = null

// Detect platforms
const _isIOS     = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream
const _isAndroid = /android/i.test(navigator.userAgent)
const _isMobile  = _isIOS || _isAndroid
const _isStandalone = window.matchMedia('(display-mode: standalone)').matches
                   || window.navigator.standalone === true

// ── Android Chrome: capture the install prompt ─────────────────────────────
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  deferredPrompt = e
  // Show after 5s (not 45s) — most users decide quickly
  setTimeout(() => {
    if (!_isStandalone && !localStorage.getItem('ti_install_dismissed')) {
      showInstallBanner()
    }
  }, 5000)
})

window.addEventListener('appinstalled', () => {
  deferredPrompt = null
  document.getElementById('install-banner')?.remove()
  localStorage.setItem('ti_install_dismissed', '1')
  // Show success briefly
  setTimeout(() => {
    const n = document.createElement('div')
    n.style.cssText = 'position:fixed;top:20px;left:50%;transform:translateX(-50%);background:var(--sage);color:#000;padding:10px 20px;border-radius:10px;font-size:13px;font-weight:600;z-index:9999'
    n.textContent = '✅ TasaIA instalada en tu pantalla de inicio'
    document.body.appendChild(n)
    setTimeout(() => n.remove(), 3000)
  }, 500)
})

// ── iOS Safari: fire immediately on scroll/tap (no native prompt) ──────────
;(function() {
  if (!_isIOS || _isStandalone || localStorage.getItem('ti_install_dismissed')) return
  // Show iOS banner after 4s on first visit, or after 3 interactions
  let interactions = 0
  const checkAndShow = () => {
    interactions++
    if (interactions >= 2) {
      setTimeout(showInstallBanner, 500)
      document.removeEventListener('touchstart', checkAndShow)
      document.removeEventListener('scroll', checkAndShow)
    }
  }
  setTimeout(showInstallBanner, 4000) // also after 4s regardless
  document.addEventListener('touchstart', checkAndShow, { passive: true })
  document.addEventListener('scroll', checkAndShow, { passive: true })
})();

// ── Main banner renderer ───────────────────────────────────────────────────
function showInstallBanner() {
  if (document.getElementById('install-banner')) return
  if (_isStandalone) return // already installed

  const b = document.createElement('div')
  b.id = 'install-banner'

  if (_isIOS) {
    // iOS: step-by-step with visual arrows
    b.innerHTML = `
      <div style="display:flex;gap:10px;align-items:flex-start;flex:1">
        <div style="font-size:28px;flex-shrink:0;line-height:1">🍎</div>
        <div style="flex:1">
          <div style="font-size:13px;font-weight:700;color:var(--cream);margin-bottom:6px">
            Instala TasaIA en tu iPhone / iPad
          </div>
          <div style="display:flex;flex-direction:column;gap:5px;font-size:12px;color:var(--text2)">
            <div style="display:flex;align-items:center;gap:6px">
              <span style="background:rgba(200,146,58,.2);padding:2px 7px;border-radius:5px;color:var(--gold);font-weight:600;font-size:11px;flex-shrink:0">1</span>
              Toca el botón <strong style="color:var(--cream)">⬆ Compartir</strong> en Safari
            </div>
            <div style="display:flex;align-items:center;gap:6px">
              <span style="background:rgba(200,146,58,.2);padding:2px 7px;border-radius:5px;color:var(--gold);font-weight:600;font-size:11px;flex-shrink:0">2</span>
              Selecciona <strong style="color:var(--cream)">"Añadir a pantalla de inicio"</strong>
            </div>
            <div style="display:flex;align-items:center;gap:6px">
              <span style="background:rgba(200,146,58,.2);padding:2px 7px;border-radius:5px;color:var(--gold);font-weight:600;font-size:11px;flex-shrink:0">3</span>
              Pulsa <strong style="color:var(--cream)">"Añadir"</strong> — ya está 🎉
            </div>
          </div>
        </div>
      </div>
      <button onclick="document.getElementById('install-banner')?.remove();localStorage.setItem('ti_install_dismissed','1')"
        style="background:transparent;border:none;color:var(--text3);font-size:20px;cursor:pointer;flex-shrink:0;padding:4px;align-self:flex-start">×</button>
    `
    // Arrow pointing to Safari share button (bottom center on iPhone)
    b.style.bottom = 'calc(env(safe-area-inset-bottom,0px) + 90px)'
    b.insertAdjacentHTML('beforeend', `
      <div style="position:absolute;bottom:-10px;left:50%;transform:translateX(-50%);width:0;height:0;border-left:10px solid transparent;border-right:10px solid transparent;border-top:10px solid var(--deep)"></div>
    `)
  } else {
    // Android / Desktop Chrome
    b.innerHTML = `
      <div style="font-size:24px;flex-shrink:0">📲</div>
      <div style="flex:1">
        <div style="font-size:13px;font-weight:700;color:var(--cream);margin-bottom:2px">Instala TasaIA como app</div>
        <div style="font-size:11.5px;color:var(--text3)">Acceso rápido · Sin navegador · Funciona offline</div>
      </div>
      <button id="install-btn-ok"
        style="padding:9px 16px;background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;border:none;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;flex-shrink:0;white-space:nowrap">
        Instalar →
      </button>
      <button onclick="document.getElementById('install-banner')?.remove();localStorage.setItem('ti_install_dismissed','1')"
        style="background:transparent;border:none;color:var(--text3);font-size:20px;cursor:pointer;flex-shrink:0;padding:4px">×</button>
    `
    // Wire up after insertion
    setTimeout(() => {
      document.getElementById('install-btn-ok')?.addEventListener('click', installApp)
    }, 50)
  }

  document.body.appendChild(b)

  // Auto-dismiss after 20s (not intrusive)
  setTimeout(() => {
    const el = document.getElementById('install-banner')
    if (el) el.style.animation = 'slideDown .4s ease forwards'
    setTimeout(() => document.getElementById('install-banner')?.remove(), 400)
  }, 20000)
}

// ── Install trigger (Android / Chrome) ─────────────────────────────────────
async function installApp() {
  if (!deferredPrompt) {
    // Fallback: show manual instructions if prompt not available
    showManualInstallModal()
    return
  }
  document.getElementById('install-banner')?.remove()
  deferredPrompt.prompt()
  const { outcome } = await deferredPrompt.userChoice
  deferredPrompt = null
  if (outcome === 'dismissed') localStorage.setItem('ti_install_dismissed', '1')
}

// ── Manual install modal (for Chrome "..." menu case) ──────────────────────
function showManualInstallModal() {
  document.getElementById('install-modal')?.remove()
  const m = document.createElement('div')
  m.id = 'install-modal'
  m.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:3000;display:flex;align-items:flex-end;justify-content:center;padding:20px'

  const ua = navigator.userAgent.toLowerCase()
  const isSamsung = ua.includes('samsungbrowser')
  const isFirefox = ua.includes('firefox')
  const isChrome = ua.includes('chrome') && !ua.includes('edge')

  let steps = ''
  if (_isIOS) {
    steps = `
      <div style="display:flex;align-items:center;gap:10px;padding:12px;background:var(--surface);border-radius:10px;margin-bottom:8px">
        <div style="width:28px;height:28px;border-radius:50%;background:var(--gold);color:#000;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0">1</div>
        <span style="font-size:13px;color:var(--text2)">Toca el botón <strong style="color:var(--cream)">⬆</strong> (Compartir) en la barra inferior de Safari</span>
      </div>
      <div style="display:flex;align-items:center;gap:10px;padding:12px;background:var(--surface);border-radius:10px;margin-bottom:8px">
        <div style="width:28px;height:28px;border-radius:50%;background:var(--gold);color:#000;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0">2</div>
        <span style="font-size:13px;color:var(--text2)">Desplázate y toca <strong style="color:var(--cream)">"Añadir a pantalla de inicio"</strong></span>
      </div>
      <div style="display:flex;align-items:center;gap:10px;padding:12px;background:var(--surface);border-radius:10px">
        <div style="width:28px;height:28px;border-radius:50%;background:var(--gold);color:#000;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0">3</div>
        <span style="font-size:13px;color:var(--text2)">Pulsa <strong style="color:var(--cream)">"Añadir"</strong> en la parte superior derecha</span>
      </div>
    `
  } else if (isSamsung) {
    steps = `
      <div style="font-size:13px;color:var(--text2);background:var(--surface);padding:12px;border-radius:10px">
        En Samsung Internet: toca el menú <strong style="color:var(--cream)">⋮</strong> → <strong style="color:var(--cream)">"Añadir página a"</strong> → <strong style="color:var(--cream)">"Pantalla de inicio"</strong>
      </div>
    `
  } else {
    steps = `
      <div style="display:flex;align-items:center;gap:10px;padding:12px;background:var(--surface);border-radius:10px;margin-bottom:8px">
        <div style="width:28px;height:28px;border-radius:50%;background:var(--gold);color:#000;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0">1</div>
        <span style="font-size:13px;color:var(--text2)">Toca el menú <strong style="color:var(--cream)">⋮</strong> (tres puntos) en la esquina superior derecha</span>
      </div>
      <div style="display:flex;align-items:center;gap:10px;padding:12px;background:var(--surface);border-radius:10px;margin-bottom:8px">
        <div style="width:28px;height:28px;border-radius:50%;background:var(--gold);color:#000;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0">2</div>
        <span style="font-size:13px;color:var(--text2)">Selecciona <strong style="color:var(--cream)">"Añadir a pantalla de inicio"</strong></span>
      </div>
      <div style="display:flex;align-items:center;gap:10px;padding:12px;background:var(--surface);border-radius:10px">
        <div style="width:28px;height:28px;border-radius:50%;background:var(--gold);color:#000;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0">3</div>
        <span style="font-size:13px;color:var(--text2)">Pulsa <strong style="color:var(--cream)">"Instalar"</strong> o <strong style="color:var(--cream)">"Añadir"</strong> para confirmar</span>
      </div>
    `
  }

  m.innerHTML = `
    <div style="background:var(--deep);border:1px solid var(--line2);border-radius:20px 20px 0 0;padding:24px;width:100%;max-width:480px;max-height:85dvh;overflow-y:auto">
      <div style="text-align:center;margin-bottom:20px">
        <div style="font-size:40px;margin-bottom:8px">${_isIOS ? '🍎' : '📲'}</div>
        <div style="font-size:17px;font-weight:700;color:var(--cream);margin-bottom:4px">Instala TasaIA</div>
        <div style="font-size:12px;color:var(--text3)">Como una app nativa en tu dispositivo</div>
      </div>
      <div style="margin-bottom:20px">\${steps}</div>
      <div style="background:rgba(200,146,58,.06);border:1px solid rgba(200,146,58,.15);border-radius:10px;padding:12px;margin-bottom:16px;font-size:12px;color:var(--text2)">
        💡 Una vez instalada: acceso desde tu pantalla de inicio, carga más rápida y sin barra del navegador
      </div>
      <button onclick="document.getElementById('install-modal')?.remove()"
        style="width:100%;padding:13px;background:var(--raised);border:1px solid var(--line2);color:var(--text2);border-radius:10px;font-size:14px;cursor:pointer;font-family:'DM Sans',sans-serif">
        Entendido, lo haré ahora
      </button>
    </div>
  `
  m.onclick = e => { if (e.target === m) m.remove() }
  document.body.appendChild(m)
}
