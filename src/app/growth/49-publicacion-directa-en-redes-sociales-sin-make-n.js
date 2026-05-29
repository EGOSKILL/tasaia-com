// ══════════════════════════════════════════════════════════════════════
//  PUBLICACIÓN DIRECTA EN REDES SOCIALES — sin Make ni Zapier
// ══════════════════════════════════════════════════════════════════════

// ── Modal de configuración de credenciales ────────────────────────────
function showSocialConfigModal() {
  let modal = document.getElementById('social-config-modal')
  if (!modal) { modal = document.createElement('div'); modal.id = 'social-config-modal'; document.body.appendChild(modal) }
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.88);z-index:4000;display:flex;align-items:flex-start;justify-content:center;padding:20px;overflow-y:auto'
  modal.innerHTML = `
  <div style="background:var(--deep);border:1px solid var(--line2);border-radius:16px;padding:28px;width:100%;max-width:640px;margin:auto">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:24px">
      <div>
        <div style="font-size:17px;font-weight:700;color:var(--cream)">⚙️ Configurar redes sociales</div>
        <div style="font-size:12px;color:var(--text3);margin-top:2px">Configura una vez, publica siempre</div>
      </div>
      <button onclick="document.getElementById('social-config-modal').remove()" style="background:none;border:none;color:var(--text3);font-size:22px;cursor:pointer">×</button>
    </div>

    <!-- INSTAGRAM -->
    <div style="margin-bottom:20px;padding:16px;background:rgba(214,73,104,.06);border:1px solid rgba(214,73,104,.2);border-radius:12px">
      <div style="font-size:13px;font-weight:700;color:#e1306c;margin-bottom:10px">📸 Instagram Reels</div>
      <div style="font-size:12px;color:var(--text2);margin-bottom:12px;line-height:1.6">
        Necesitas: <strong>Instagram Business/Creator</strong> + <strong>Facebook Page</strong> vinculada.<br>
        Obtén el token en: <a href="https://developers.facebook.com/tools/explorer/" target="_blank" style="color:var(--sky)">Meta Graph Explorer</a> →
        Selecciona tu app → Genera token con permisos: <code>instagram_basic, instagram_content_publish, pages_read_engagement</code>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">
        <div>
          <label style="font-size:10px;color:var(--text3);display:block;margin-bottom:3px">Instagram User ID</label>
          <input type="text" id="ig-user-id" placeholder="17841XXXXXXXXX"
            style="width:100%;padding:8px 10px;border:1px solid var(--line2);border-radius:7px;background:var(--surface);color:var(--text);font-size:12px">
        </div>
        <div>
          <label style="font-size:10px;color:var(--text3);display:block;margin-bottom:3px">Page Access Token</label>
          <input type="password" id="ig-token" placeholder="EAAxxxxx..."
            style="width:100%;padding:8px 10px;border:1px solid var(--line2);border-radius:7px;background:var(--surface);color:var(--text);font-size:12px">
        </div>
      </div>
      <button class="btn btn-sm" onclick="saveSocialCred('instagram')"
        style="font-size:11px;background:rgba(214,73,104,.15);border-color:rgba(214,73,104,.3);color:#e1306c">
        💾 Guardar Instagram
      </button>
      <div id="ig-status" style="font-size:11px;margin-top:6px;color:var(--text3)"></div>
    </div>

    <!-- TIKTOK -->
    <div style="margin-bottom:20px;padding:16px;background:rgba(0,0,0,.15);border:1px solid rgba(255,255,255,.1);border-radius:12px">
      <div style="font-size:13px;font-weight:700;color:var(--cream);margin-bottom:10px">🎵 TikTok</div>
      <div style="font-size:12px;color:var(--text2);margin-bottom:12px;line-height:1.6">
        Necesitas una <strong>TikTok Developer App</strong> gratuita en
        <a href="https://developers.tiktok.com/" target="_blank" style="color:var(--sky)">developers.tiktok.com</a> →
        Crea app → Añade producto <em>Content Posting API</em> → Scope: <code>video.publish</code> →
        Genera Access Token desde el <em>Sandbox</em> o conecta tu cuenta.
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">
        <div>
          <label style="font-size:10px;color:var(--text3);display:block;margin-bottom:3px">TikTok Username</label>
          <input type="text" id="tt-user" placeholder="@tasaia_oficial"
            style="width:100%;padding:8px 10px;border:1px solid var(--line2);border-radius:7px;background:var(--surface);color:var(--text);font-size:12px">
        </div>
        <div>
          <label style="font-size:10px;color:var(--text3);display:block;margin-bottom:3px">Access Token</label>
          <input type="password" id="tt-token" placeholder="act.xxxxx..."
            style="width:100%;padding:8px 10px;border:1px solid var(--line2);border-radius:7px;background:var(--surface);color:var(--text);font-size:12px">
        </div>
      </div>
      <button class="btn btn-sm" onclick="saveSocialCred('tiktok')"
        style="font-size:11px;background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.15);color:var(--cream)">
        💾 Guardar TikTok
      </button>
      <div id="tt-status" style="font-size:11px;margin-top:6px;color:var(--text3)"></div>
    </div>

    <!-- YOUTUBE -->
    <div style="padding:16px;background:rgba(255,0,0,.04);border:1px solid rgba(255,0,0,.15);border-radius:12px">
      <div style="font-size:13px;font-weight:700;color:#ff4444;margin-bottom:10px">▶️ YouTube</div>
      <div style="font-size:12px;color:var(--text2);margin-bottom:12px;line-height:1.6">
        Necesitas: <a href="https://console.cloud.google.com/" target="_blank" style="color:var(--sky)">Google Cloud Console</a> →
        Crea proyecto → Activa <em>YouTube Data API v3</em> → Crea credenciales OAuth2 →
        Scope: <code>https://www.googleapis.com/auth/youtube.upload</code> →
        Usa el <em>OAuth Playground</em> para generar los tokens.
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">
        <div>
          <label style="font-size:10px;color:var(--text3);display:block;margin-bottom:3px">Access Token (OAuth2)</label>
          <input type="password" id="yt-token" placeholder="ya29.xxxxx..."
            style="width:100%;padding:8px 10px;border:1px solid var(--line2);border-radius:7px;background:var(--surface);color:var(--text);font-size:12px">
        </div>
        <div>
          <label style="font-size:10px;color:var(--text3);display:block;margin-bottom:3px">Refresh Token</label>
          <input type="password" id="yt-refresh" placeholder="1//xxxxx..."
            style="width:100%;padding:8px 10px;border:1px solid var(--line2);border-radius:7px;background:var(--surface);color:var(--text);font-size:12px">
        </div>
        <div>
          <label style="font-size:10px;color:var(--text3);display:block;margin-bottom:3px">Client ID</label>
          <input type="text" id="yt-clientid" placeholder="xxxxx.apps.googleusercontent.com"
            style="width:100%;padding:8px 10px;border:1px solid var(--line2);border-radius:7px;background:var(--surface);color:var(--text);font-size:12px">
        </div>
        <div>
          <label style="font-size:10px;color:var(--text3);display:block;margin-bottom:3px">Client Secret</label>
          <input type="password" id="yt-secret" placeholder="GOCSPX-xxxxx"
            style="width:100%;padding:8px 10px;border:1px solid var(--line2);border-radius:7px;background:var(--surface);color:var(--text);font-size:12px">
        </div>
      </div>
      <button class="btn btn-sm" onclick="saveSocialCred('youtube')"
        style="font-size:11px;background:rgba(255,0,0,.1);border-color:rgba(255,0,0,.2);color:#ff4444">
        💾 Guardar YouTube
      </button>
      <div id="yt-status" style="font-size:11px;margin-top:6px;color:var(--text3)"></div>
    </div>
  </div>`
}

async function saveSocialCred(platform) {
  const configs = {
    instagram: { token: document.getElementById('ig-token')?.value, account_id: document.getElementById('ig-user-id')?.value, account_name: 'Instagram', statusId: 'ig-status' },
    tiktok:    { token: document.getElementById('tt-token')?.value, account_id: '', account_name: document.getElementById('tt-user')?.value, statusId: 'tt-status' },
    youtube:   { token: document.getElementById('yt-token')?.value, account_id: '', account_name: 'YouTube', refresh_token: document.getElementById('yt-refresh')?.value, extra: { client_id: document.getElementById('yt-clientid')?.value, client_secret: document.getElementById('yt-secret')?.value }, statusId: 'yt-status' },
  }
  const cfg = configs[platform]
  if (!cfg?.token) { notify('Token obligatorio'); return }
  const stEl = document.getElementById(cfg.statusId)
  if (stEl) stEl.textContent = 'Guardando...'
  try {
    const r = await fn('social-publisher?action=save_credentials', { method: 'POST', body: JSON.stringify({ platform, access_token: cfg.token, account_id: cfg.account_id, account_name: cfg.account_name, refresh_token: cfg.refresh_token, extra: cfg.extra }) })
    if (r.error) throw new Error(r.error)
    if (stEl) { stEl.textContent = '✅ Guardado correctamente'; stEl.style.color = 'var(--sage)' }
    notify('✅ Credenciales de ' + platform + ' guardadas')
  } catch(e) {
    if (stEl) { stEl.textContent = '❌ ' + e.message; stEl.style.color = 'var(--coral)' }
  }
}

// ── Modal de publicación ──────────────────────────────────────────────
function showPublishModal(btnOrId, videoUrl, videoTitle, preselectedPlatform) {
  let creatifyId = btnOrId
  if (btnOrId && typeof btnOrId === 'object' && btnOrId.dataset) {
    creatifyId          = btnOrId.dataset.cid
    videoUrl            = decodeURIComponent(btnOrId.dataset.url || '')
    videoTitle          = btnOrId.dataset.title
    preselectedPlatform = btnOrId.dataset.platform
  }
  let modal = document.getElementById('publish-modal')
  if (!modal) { modal = document.createElement('div'); modal.id = 'publish-modal'; document.body.appendChild(modal) }
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.88);z-index:4000;display:flex;align-items:center;justify-content:center;padding:20px'

  const platforms = [
    { id:'instagram', label:'📸 Instagram Reels', color:'#e1306c', bg:'rgba(214,73,104,.1)', border:'rgba(214,73,104,.3)' },
    { id:'tiktok',    label:'🎵 TikTok',           color:'var(--cream)', bg:'rgba(255,255,255,.07)', border:'rgba(255,255,255,.15)' },
    { id:'youtube',   label:'▶️ YouTube',           color:'#ff4444', bg:'rgba(255,0,0,.08)', border:'rgba(255,0,0,.2)' },
  ]

  modal.innerHTML = `
  <div style="background:var(--deep);border:1px solid var(--line2);border-radius:16px;padding:28px;width:100%;max-width:500px">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px">
      <div style="font-size:16px;font-weight:700;color:var(--cream)">🚀 Publicar vídeo</div>
      <button onclick="document.getElementById('publish-modal').remove()" style="background:none;border:none;color:var(--text3);font-size:22px;cursor:pointer">×</button>
    </div>
    <div style="font-size:12px;color:var(--text3);margin-bottom:14px;font-family:DM Mono,monospace;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
      🎬 ${videoTitle || creatifyId}
    </div>

    <!-- Plataformas -->
    <div style="margin-bottom:16px">
      <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:8px">Selecciona plataforma</label>
      <div style="display:flex;gap:8px">
        ${platforms.map(p => `
        <label style="flex:1;cursor:pointer">
          <input type="radio" name="pub-platform" value="${p.id}" ${p.id===preselectedPlatform?'checked':''} style="display:none">
          <div class="pub-platform-btn" data-platform="${p.id}" onclick="selectPubPlatform(this)"
            style="padding:10px 6px;border-radius:9px;border:1.5px solid ${p.id===preselectedPlatform?p.border:'var(--line)'};background:${p.id===preselectedPlatform?p.bg:'transparent'};text-align:center;font-size:12px;font-weight:600;color:${p.id===preselectedPlatform?p.color:'var(--text3)'};transition:all .15s">
            ${p.label}
          </div>
        </label>`).join('')}
      </div>
    </div>

    <!-- Campos -->
    <div style="margin-bottom:12px">
      <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">Título</label>
      <input type="text" id="pub-title" value="${videoTitle || 'TasaIA — Valora tu piso con IA'}" maxlength="150"
        style="width:100%;padding:9px 12px;border:1px solid var(--line2);border-radius:8px;background:var(--surface);color:var(--text);font-size:13px">
    </div>
    <div style="margin-bottom:12px">
      <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">Descripción</label>
      <textarea id="pub-desc" rows="3"
        style="width:100%;padding:9px 12px;border:1px solid var(--line2);border-radius:8px;background:var(--surface);color:var(--text);font-size:12px;resize:vertical;font-family:inherit">Descubre cuánto vale realmente tu piso con nuestra IA. Análisis preciso en minutos. Pruébalo gratis en tasaia.com</textarea>
    </div>
    <div style="margin-bottom:16px">
      <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">Hashtags</label>
      <input type="text" id="pub-hashtags" value="#tasaia #valoracionpiso #inmobiliaria #ia #realestateai #piso"
        style="width:100%;padding:9px 12px;border:1px solid var(--line2);border-radius:8px;background:var(--surface);color:var(--text);font-size:12px">
    </div>

    <div id="pub-error" style="display:none;color:var(--coral);font-size:12px;margin-bottom:10px"></div>
    <div id="pub-progress" style="display:none;padding:10px;background:rgba(200,146,58,.07);border-radius:8px;font-size:12px;color:var(--gold);margin-bottom:10px"></div>

    <div style="display:flex;gap:8px">
      <button class="btn btn-ghost btn-sm" onclick="document.getElementById('publish-modal').remove()">Cancelar</button>
      <button class="btn btn-primary" id="pub-submit" style="flex:1"
        onclick="submitPublish('${creatifyId}','${videoUrl}')">
        🚀 Publicar ahora
      </button>
    </div>

    <div style="margin-top:10px;font-size:11px;color:var(--text3);text-align:center">
      ¿Primera vez? <button onclick="document.getElementById('publish-modal').remove();showSocialConfigModal()" style="background:none;border:none;color:var(--sky);cursor:pointer;font-size:11px;text-decoration:underline">Configura las credenciales</button>
    </div>
  </div>`
}

function selectPubPlatform(el) {
  const COLORS = { instagram:'#e1306c', tiktok:'var(--cream)', youtube:'#ff4444' }
  const BG = { instagram:'rgba(214,73,104,.1)', tiktok:'rgba(255,255,255,.07)', youtube:'rgba(255,0,0,.08)' }
  const BORDER = { instagram:'rgba(214,73,104,.3)', tiktok:'rgba(255,255,255,.15)', youtube:'rgba(255,0,0,.2)' }
  document.querySelectorAll('.pub-platform-btn').forEach(b => {
    b.style.borderColor = 'var(--line)'; b.style.background = 'transparent'; b.style.color = 'var(--text3)'
  })
  const p = el.dataset.platform
  el.style.borderColor = BORDER[p]; el.style.background = BG[p]; el.style.color = COLORS[p]
  el.closest('label').querySelector('input').checked = true
}

async function submitPublish(creatifyId, videoUrl) {
  const platform = document.querySelector('input[name="pub-platform"]:checked')?.value
  if (!platform) { notify('Selecciona una plataforma'); return }

  const btn = document.getElementById('pub-submit')
  const errEl = document.getElementById('pub-error')
  const progEl = document.getElementById('pub-progress')

  btn.disabled = true; btn.textContent = '⏳ Publicando...'
  errEl.style.display = 'none'
  progEl.style.display = 'block'

  const PROGRESS_MSGS = {
    instagram: ['📤 Subiendo vídeo a Instagram...', '⏳ Procesando Reel (puede tardar 1-3 min)...', '✅ Publicando en tu feed...'],
    tiktok:    ['📤 Iniciando subida a TikTok...', '⏳ Procesando vídeo...', '✅ Publicando...'],
    youtube:   ['📤 Descargando vídeo para YouTube...', '⏳ Subiendo a YouTube (puede tardar varios minutos)...', '✅ Procesando...'],
  }
  let step = 0
  const msgs = PROGRESS_MSGS[platform]
  const interval = setInterval(() => { if (step < msgs.length) progEl.textContent = msgs[step++] }, 8000)

  try {
    progEl.textContent = msgs[0]
    const r = await fn('social-publisher?action=publish', {
      method: 'POST',
      body: JSON.stringify({
        creatify_id: creatifyId,
        video_url:   videoUrl,
        platform,
        title:       document.getElementById('pub-title')?.value,
        description: document.getElementById('pub-desc')?.value,
        hashtags:    document.getElementById('pub-hashtags')?.value,
      })
    })
    clearInterval(interval)
    if (r.error) throw new Error(r.error)
    progEl.style.display = 'none'
    document.getElementById('publish-modal').remove()
    notify(`✅ ¡Publicado en ${platform}!${r.url ? ' Ver: ' + r.url : ''}`)
    // Reload gallery to show publish history
    setTimeout(() => loadCreatifyVideos(), 500)
  } catch(e) {
    clearInterval(interval)
    progEl.style.display = 'none'
    errEl.style.display = 'block'
    errEl.innerHTML = `❌ ${e.message}<br><span style="font-size:10px;color:var(--text3)">Verifica las credenciales en ⚙️ Configurar</span>`
    btn.disabled = false; btn.textContent = '🚀 Reintentar'
  }
}

