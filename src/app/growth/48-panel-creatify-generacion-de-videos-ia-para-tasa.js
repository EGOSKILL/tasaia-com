// ══════════════════════════════════════════════════════════════════════
//  PANEL CREATIFY — generación de vídeos IA para TasaIA
// ══════════════════════════════════════════════════════════════════════

async function renderAdminCreatify() {
  const mc = document.getElementById('main-content')
  if (!mc) return
  mc.innerHTML = `
  <div class="view">
    <div class="view-head" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px">
      <div>
        <div class="view-title">🎬 Creatify — Vídeos IA</div>
        <div class="view-sub">Genera vídeos de marketing para TasaIA con IA · Avatar · URL→Vídeo · AI Shorts</div>
      </div>
      <div style="display:flex;gap:8px">
        <button class="btn btn-ghost btn-sm" onclick="loadCreatifyCredits()">💳 Ver créditos</button>
        <button class="btn btn-primary" onclick="showCreatifyForm()">+ Nuevo vídeo</button>
      </div>
    </div>

    <!-- CRÉDITOS -->
    <div id="creatify-sync-badge" style="display:none;margin-bottom:10px;padding:8px 14px;background:rgba(46,184,122,.07);border:1px solid rgba(46,184,122,.2);border-radius:8px;font-size:12px;color:var(--sage)"></div>
    <div id="creatify-credits" style="display:none;margin-bottom:16px;padding:12px 16px;background:rgba(200,146,58,.07);border:1px solid rgba(200,146,58,.25);border-radius:10px;font-size:13px;color:var(--gold)"></div>

    <!-- FORMULARIO NUEVO VÍDEO -->
    <div id="creatify-form" style="display:none;margin-bottom:20px">
      <div class="card">
        <div class="card-header"><div class="card-title">🎬 Crear nuevo vídeo</div></div>
        <div class="card-body">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px">
            <div>
              <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">Tipo de vídeo</label>
              <select id="cv-type" onchange="updateCreatifyForm()" style="width:100%;padding:9px 12px;border:1px solid var(--line2);border-radius:8px;background:var(--surface);color:var(--text);font-size:13px">
                <option value="link_to_video">🔗 URL → Vídeo (automático desde tasaia.com)</option>
                <option value="lipsync_v2">🎙️ Avatar hablando (multi-escena)</option>
                <option value="ai_shorts">📱 AI Short (Reels/TikTok)</option>
                <option value="aurora">⭐ Aurora (foto → vídeo avatar)</option>
              </select>
            </div>
            <div>
              <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">Título del vídeo</label>
              <input type="text" id="cv-title" placeholder="TasaIA — Valora tu piso con IA" style="width:100%;padding:9px 12px;border:1px solid var(--line2);border-radius:8px;background:var(--surface);color:var(--text);font-size:13px">
            </div>
          </div>

          <!-- URL to Video fields -->
          <div id="cv-url-fields">
            <div style="margin-bottom:10px">
              <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">URL a convertir en vídeo</label>
              <input type="url" id="cv-url" value="https://www.tasaia.com" style="width:100%;padding:9px 12px;border:1px solid var(--line2);border-radius:8px;background:var(--surface);color:var(--text);font-size:13px">
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px">
              <div>
                <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">Formato</label>
                <select id="cv-ratio" style="width:100%;padding:9px 12px;border:1px solid var(--line2);border-radius:8px;background:var(--surface);color:var(--text);font-size:13px">
                  <option value="16x9">16:9 — YouTube/Web</option>
                  <option value="9x16">9:16 — Reels/TikTok</option>
                  <option value="1x1">1:1 — Instagram</option>
                </select>
              </div>
              <div>
                <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">Idioma</label>
                <select id="cv-lang" style="width:100%;padding:9px 12px;border:1px solid var(--line2);border-radius:8px;background:var(--surface);color:var(--text);font-size:13px">
                  <option value="es">🇪🇸 Español</option>
                  <option value="en">🇬🇧 English</option>
                  <option value="ca">🏴󠁥󠁳󠁣󠁴󠁿 Català</option>
                </select>
              </div>
              <div>
                <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">Duración (seg)</label>
                <select id="cv-duration" style="width:100%;padding:9px 12px;border:1px solid var(--line2);border-radius:8px;background:var(--surface);color:var(--text);font-size:13px">
                  <option value="15">15s</option>
                  <option value="30">30s</option>
                  <option value="60">60s</option>
                </select>
              </div>
            </div>
          </div>

          <!-- AI Shorts / Script fields -->
          <div id="cv-script-fields" style="display:none">
            <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">Script del vídeo</label>
            <textarea id="cv-script" rows="5" placeholder="Escribe aquí el guión. Por ejemplo: ¿Cuánto vale realmente tu piso? Con TasaIA lo descubres en minutos, gratis. Inteligencia artificial que analiza el mercado real, no promedios..." style="width:100%;padding:9px 12px;border:1px solid var(--line2);border-radius:8px;background:var(--surface);color:var(--text);font-size:13px;resize:vertical;font-family:inherit"></textarea>
          </div>

          <!-- Aurora fields -->
          <div id="cv-aurora-fields" style="display:none">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
              <div>
                <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">Imagen avatar (JPG/PNG)</label>
                <div style="display:flex;gap:6px;align-items:center">
                  <input type="url" id="cv-aurora-img" placeholder="https://... o sube abajo"
                    style="flex:1;padding:8px 10px;border:1px solid var(--line2);border-radius:7px;background:var(--surface);color:var(--text);font-size:12px">
                  <label style="cursor:pointer;padding:7px 10px;background:rgba(61,142,240,.1);border:1px solid rgba(61,142,240,.2);border-radius:7px;font-size:11px;color:var(--sky);white-space:nowrap">
                    📁 Subir
                    <input type="file" accept="image/jpeg,image/png,image/webp" style="display:none"
                      onchange="cvUploadFile(this,'cv-aurora-img','image')">
                  </label>
                </div>
                <div id="cv-aurora-img-preview" style="display:none;margin-top:6px"></div>
              </div>
              <div>
                <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">Audio (MP3)</label>
                <div style="display:flex;gap:6px;align-items:center">
                  <input type="url" id="cv-aurora-audio" placeholder="https://... o sube abajo"
                    style="flex:1;padding:8px 10px;border:1px solid var(--line2);border-radius:7px;background:var(--surface);color:var(--text);font-size:12px">
                  <label style="cursor:pointer;padding:7px 10px;background:rgba(61,142,240,.1);border:1px solid rgba(61,142,240,.2);border-radius:7px;font-size:11px;color:var(--sky);white-space:nowrap">
                    📁 Subir
                    <input type="file" accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg" style="display:none"
                      onchange="cvUploadFile(this,'cv-aurora-audio','audio')">
                  </label>
                </div>
                <div id="cv-aurora-audio-preview" style="display:none;margin-top:6px"></div>
              </div>
            </div>
          </div>

          <!-- Avatar selector -->
          <div id="cv-avatar-section" style="margin-top:10px">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
              <div>
                <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">Avatar ID (opcional)</label>
                <input type="text" id="cv-avatar" placeholder="Déjalo vacío para auto-seleccionar" style="width:100%;padding:9px 12px;border:1px solid var(--line2);border-radius:8px;background:var(--surface);color:var(--text);font-size:13px">
              </div>
              <div>
                <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">Voice ID (opcional)</label>
                <input type="text" id="cv-voice" placeholder="Déjalo vacío para auto-seleccionar" style="width:100%;padding:9px 12px;border:1px solid var(--line2);border-radius:8px;background:var(--surface);color:var(--text);font-size:13px">
              </div>
            </div>
            <div style="margin-top:6px;display:flex;gap:8px">
              <button class="btn btn-ghost btn-sm" onclick="loadCreatifyAvatars()" style="font-size:11px">👤 Ver avatares disponibles</button>
              <button class="btn btn-ghost btn-sm" onclick="loadCreatifyVoices()" style="font-size:11px">🔊 Ver voces disponibles</button>
            </div>
          </div>

          <!-- Upload thumbnail / background image for lipsync/shorts -->
          <div id="cv-bg-upload-section" style="margin-top:10px">
            <label style="font-size:11px;color:var(--text3);display:block;margin-bottom:4px">Imagen de fondo / thumbnail (opcional)</label>
            <div style="display:flex;gap:6px;align-items:center">
              <input type="url" id="cv-bg-img" placeholder="URL imagen de fondo (opcional)"
                style="flex:1;padding:8px 10px;border:1px solid var(--line2);border-radius:7px;background:var(--surface);color:var(--text);font-size:12px">
              <label style="cursor:pointer;padding:7px 10px;background:rgba(61,142,240,.1);border:1px solid rgba(61,142,240,.2);border-radius:7px;font-size:11px;color:var(--sky);white-space:nowrap">
                📁 Subir imagen
                <input type="file" accept="image/jpeg,image/png,image/webp" style="display:none"
                  onchange="cvUploadFile(this,'cv-bg-img','image')">
              </label>
            </div>
            <div id="cv-bg-img-preview" style="display:none;margin-top:6px"></div>
          </div>

          <!-- Avatars/Voices list -->
          <div id="cv-assets-list" style="display:none;margin-top:10px;max-height:200px;overflow-y:auto;background:var(--raised);border-radius:8px;padding:10px"></div>

          <div id="cv-error" style="display:none;color:var(--coral);font-size:12px;margin-top:8px"></div>

          <div style="display:flex;gap:8px;margin-top:14px">
            <button class="btn btn-ghost btn-sm" onclick="document.getElementById('creatify-form').style.display='none'">Cancelar</button>
            <button class="btn btn-primary" id="cv-submit" onclick="submitCreatifyVideo()" style="flex:1">
              🚀 Generar vídeo
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- GALERÍA DE VÍDEOS -->
    <div id="creatify-gallery">
      <div class="loading-center"><div class="spinner"></div></div>
    </div>

    <!-- PUBLICACIÓN DIRECTA EN REDES SOCIALES -->
    <div class="card" style="margin-top:20px;border:1px solid rgba(46,184,122,.2);background:rgba(46,184,122,.02)">
      <div class="card-header" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">
        <div>
          <div class="card-title">🚀 Publicación directa en redes sociales</div>
          <div class="card-sub">Sin Make ni Zapier · Instagram · TikTok · YouTube</div>
        </div>
        <button class="btn btn-ghost btn-sm" onclick="showSocialConfigModal()" style="font-size:12px">⚙️ Configurar credenciales</button>
      </div>
      <div class="card-body">
        <div id="social-status-bar" style="margin-bottom:14px"></div>
        <div style="font-size:13px;color:var(--text2);margin-bottom:14px;line-height:1.6">
          Configura una vez tus credenciales de cada plataforma. Después, en cada vídeo terminado aparecen los botones 
          <strong>📸 Instagram</strong>, <strong>🎵 TikTok</strong> y <strong>▶️ YouTube</strong> para publicar directamente con un clic.
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin-bottom:16px">
          <div style="padding:14px;background:var(--raised);border-radius:10px;border:1px solid var(--line)">
            <div style="font-size:13px;font-weight:700;color:var(--cream);margin-bottom:8px">🔗 Webhook Creatify</div>
            <div style="font-size:11px;color:var(--text3);margin-bottom:8px">Configúralo en Creatify → Settings → Webhooks</div>
            <div style="font-family:DM Mono,monospace;font-size:10px;background:var(--deep);padding:8px 10px;border-radius:6px;color:var(--sage);word-break:break-all">
              https://hlwhwfctrilqbysgrqke.supabase.co/functions/v1/creatify-agent?action=webhook
            </div>
            <button class="btn btn-ghost btn-sm" style="margin-top:8px;font-size:11px;width:100%" onclick="copyToClipboard('https://hlwhwfctrilqbysgrqke.supabase.co/functions/v1/creatify-agent?action=webhook')">
              📋 Copiar URL del webhook
            </button>
          </div>
          <div style="padding:14px;background:var(--raised);border-radius:10px;border:1px solid var(--line)">
            <div style="font-size:13px;font-weight:700;color:var(--cream);margin-bottom:8px">⚡ Make.com — Flujo sugerido</div>
            <div style="font-size:12px;color:var(--text2);line-height:1.7">
              1. <strong>Watch Rows (Supabase)</strong> → tabla creatify_videos, status=done<br>
              2. <strong>Download file</strong> → video_output URL<br>
              3. <strong>Upload to Instagram Reels</strong> / TikTok / YouTube<br>
              4. <strong>Update Row</strong> → marcar como publicado
            </div>
          </div>
          <div style="padding:14px;background:var(--raised);border-radius:10px;border:1px solid var(--line)">
            <div style="font-size:13px;font-weight:700;color:var(--cream);margin-bottom:8px">🔄 Zapier — Flujo sugerido</div>
            <div style="font-size:12px;color:var(--text2);line-height:1.7">
              1. <strong>Trigger: New Row (Supabase)</strong> → creatify_videos<br>
              2. <strong>Filter</strong> → solo status = "done"<br>
              3. <strong>Action: Create Video (TikTok/Instagram)</strong><br>
              4. <strong>Action: Send Slack notification</strong>
            </div>
          </div>
        </div>
        <div style="padding:10px 14px;background:rgba(200,146,58,.06);border:1px solid rgba(200,146,58,.2);border-radius:8px;font-size:12px;color:var(--text2)">
          💡 <strong>Conexión con Supabase en Make/Zapier:</strong> usa el proyecto <code style="font-family:monospace">hlwhwfctrilqbysgrqke</code>, tabla <code style="font-family:monospace">creatify_videos</code>, filtra por <code style="font-family:monospace">status = done</code> y <code style="font-family:monospace">video_output IS NOT NULL</code>.
        </div>
      </div>
    </div>
  </div>`

  loadCreatifyVideos()
  loadSocialStatus()
}

async function loadSocialStatus() {
  const bar = document.getElementById('social-status-bar')
  if (!bar) return
  try {
    const data = await fn('social-publisher?action=status', {method:'GET'})
    const creds = data?.credentials ?? []
    const ICONS = { instagram:'📸', tiktok:'🎵', youtube:'▶️' }
    if (creds.length === 0) {
      bar.innerHTML = `<div style="font-size:12px;color:var(--text3);padding:8px 12px;background:var(--raised);border-radius:8px">
        ℹ️ Sin redes configuradas · <button onclick="showSocialConfigModal()" style="background:none;border:none;color:var(--sky);cursor:pointer;font-size:12px;text-decoration:underline">Configurar ahora</button>
      </div>`
    } else {
      bar.innerHTML = `<div style="display:flex;gap:8px;flex-wrap:wrap">${creds.map(c=>`
        <div style="padding:6px 12px;background:rgba(46,184,122,.08);border:1px solid rgba(46,184,122,.2);border-radius:20px;font-size:12px;color:var(--sage)">
          ${ICONS[c.platform]||'🌐'} <strong>${c.platform}</strong> — ${c.account_name||'configurado'}
        </div>`).join('')}</div>`
    }
  } catch {}
}

function updateCreatifyForm() {
  const type = document.getElementById('cv-type')?.value
  const urlF    = document.getElementById('cv-url-fields')
  const scriptF = document.getElementById('cv-script-fields')
  const auroraF = document.getElementById('cv-aurora-fields')
  const avatarS = document.getElementById('cv-avatar-section')

  urlF.style.display    = type === 'link_to_video' ? 'block' : 'none'
  scriptF.style.display = ['ai_shorts','lipsync_v2'].includes(type) ? 'block' : 'none'
  auroraF.style.display = type === 'aurora' ? 'block' : 'none'
  avatarS.style.display = type !== 'aurora' ? 'block' : 'none'
}

function showCreatifyForm() {
  document.getElementById('creatify-form').style.display = 'block'
  updateCreatifyForm()
  document.getElementById('creatify-form').scrollIntoView({ behavior: 'smooth' })
}

async function loadCreatifyVideos() {
  const gallery = document.getElementById('creatify-gallery')
  if (!gallery) return
  gallery.innerHTML = '<div class="loading-center" style="padding:40px"><div class="spinner"></div><div style="color:var(--text3);font-size:12px;margin-top:10px">Sincronizando con Creatify...</div></div>'
  try {
    const data = await fn('creatify-agent', {method:'GET'})
    const videos = data?.videos || []
    // Show sync info
    const syncBadge = document.getElementById('creatify-sync-badge')
    if (syncBadge && data?.total_in_creatify !== undefined) {
      syncBadge.style.display = 'block'
      syncBadge.innerHTML = `✅ Sincronizados ${data.synced ?? 0} vídeos de Creatify · ${data.total_in_creatify} en tu cuenta`
    }
    if (!videos.length) {
      gallery.innerHTML = `
      <div style="text-align:center;padding:60px 20px;color:var(--text3)">
        <div style="font-size:48px;margin-bottom:16px">🎬</div>
        <div style="font-size:16px;font-weight:600;color:var(--cream);margin-bottom:8px">Sin vídeos todavía</div>
        <div style="font-size:13px;margin-bottom:20px">Crea tu primer vídeo de TasaIA con IA</div>
        <button class="btn btn-primary" onclick="showCreatifyForm()">+ Crear primer vídeo</button>
      </div>`
      return
    }
    const TYPE_LABELS = {
      link_to_video: '🔗 URL→Vídeo', lipsync_v2: '🎙️ Avatar',
      ai_shorts: '📱 Short', aurora: '⭐ Aurora', ai_editing: '✂️ Edición'
    }
    const STATUS_COLORS = {
      done: 'var(--sage)', processing: 'var(--gold)', pending: 'var(--text3)', failed: 'var(--coral)'
    }
    gallery.innerHTML = `
    <div style="font-size:12px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:1px;margin-bottom:12px">
      ${videos.length} vídeo${videos.length===1?'':'s'} generados
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:14px">
      ${videos.map(v => `
      <div style="background:var(--raised);border:1px solid var(--line);border-radius:12px;overflow:hidden">
        ${v.video_output ? `
        <video src="${v.video_output}" controls preload="none" poster="${v.thumbnail_url||''}"
          style="width:100%;aspect-ratio:16/9;object-fit:cover;background:#000"></video>` :
        v.thumbnail_url ? `<img src="${v.thumbnail_url}" style="width:100%;aspect-ratio:16/9;object-fit:cover">` :
        `<div style="width:100%;aspect-ratio:16/9;background:var(--deep);display:flex;align-items:center;justify-content:center;font-size:32px">🎬</div>`}
        <div style="padding:12px">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">
            <div style="font-size:13px;font-weight:600;color:var(--cream)">${v.title||'Sin título'}</div>
            <span style="font-size:10px;padding:2px 8px;border-radius:20px;background:${STATUS_COLORS[v.status]||'var(--text3)'}22;color:${STATUS_COLORS[v.status]||'var(--text3)'}">
              ${v.status}
            </span>
          </div>
          <div style="font-size:11px;color:var(--text3);margin-bottom:8px">
            ${TYPE_LABELS[v.type]||v.type} · ${v.aspect_ratio||'16x9'} · ${v.language||'es'} · ${new Date(v.created_at).toLocaleDateString('es-ES')}
          </div>
          ${v.error_msg ? `<div style="font-size:11px;color:var(--coral);margin-bottom:6px">⚠️ ${v.error_msg}</div>` : ''}
          <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:4px">
            ${v.status === 'processing' || v.status === 'pending' ? `<button class="btn btn-ghost btn-sm" style="font-size:10px" onclick="checkCreatifyStatus('${v.creatify_id}','${v.type}')">↻ Estado</button>` : ''}
            ${v.video_output ? `<a href="${v.video_output}" target="_blank" class="btn btn-sage btn-sm" style="font-size:10px;text-decoration:none">⬇️</a>` : ''}
            ${v.video_output ? `<button class="btn btn-ghost btn-sm" style="font-size:10px" onclick="copyToClipboard('${v.video_output}')">&#x1F4CB;</button>` : ''}
          </div>
          ${v.video_output ? `
          <div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:6px;padding-top:6px;border-top:1px solid var(--line)">
            <span style="font-size:10px;color:var(--text3);align-self:center">Publicar:</span>
            <button class="btn btn-ghost btn-sm" style="font-size:10px;padding:3px 7px;background:rgba(214,73,104,.1);border-color:rgba(214,73,104,.3);color:#e1306c" onclick="showPublishModal(this)" data-cid="${v.creatify_id}" data-url="${v.video_output}" data-title="${(v.title||'').substring(0,60)}" data-platform="instagram">&#x1F4F8; Instagram</button>
            <button class="btn btn-ghost btn-sm" style="font-size:10px;padding:3px 7px;background:rgba(0,0,0,.15);border-color:rgba(255,255,255,.12);color:var(--cream)" onclick="showPublishModal(this)" data-cid="${v.creatify_id}" data-url="${v.video_output}" data-title="${(v.title||'').substring(0,60)}" data-platform="tiktok">&#x1F3B5; TikTok</button>
            <button class="btn btn-ghost btn-sm" style="font-size:10px;padding:3px 7px;background:rgba(255,0,0,.08);border-color:rgba(255,0,0,.2);color:#ff4444" onclick="showPublishModal(this)" data-cid="${v.creatify_id}" data-url="${v.video_output}" data-title="${(v.title||'').substring(0,60)}" data-platform="youtube">&#x25B6; YouTube</button>
          </div>` : ''}
      </div>`).join('')}
    </div>`
  } catch(e) {
    gallery.innerHTML = `<div style="color:var(--coral);padding:20px">Error: ${e.message}</div>`
  }
}

async function loadCreatifyCredits() {
  const el = document.getElementById('creatify-credits')
  if (!el) return
  el.style.display = 'block'
  el.textContent = 'Cargando créditos...'
  try {
    const data = await fn('creatify-agent?action=credits')
    if (data.error) { el.textContent = '❌ ' + data.error; return }
    const remaining = data.remaining_credits ?? data.credits ?? data.balance ?? JSON.stringify(data)
    el.innerHTML = `💳 Créditos Creatify: <strong>${remaining}</strong> disponibles · <span style="font-size:12px;opacity:.7">Cada 15s de vídeo cuesta 20 créditos</span>`
  } catch(e) {
    el.textContent = '❌ Error cargando créditos: ' + e.message
  }
}

async function loadCreatifyAvatars() {
  const el = document.getElementById('cv-assets-list')
  if (!el) return
  el.style.display = 'block'
  el.innerHTML = '<div style="color:var(--text3);font-size:12px;padding:10px">Cargando avatares...</div>'
  try {
    const data = await fn('creatify-agent?action=avatars')
    const customAvatars = data?.custom ?? []
    const stockAvatars  = (data?.stock ?? []).slice(0, 12)
    if (!customAvatars.length && !stockAvatars.length) {
      let dbg = data?.debug ? JSON.stringify(data.debug, null, 2) : ''
      el.innerHTML = '<div style="color:var(--text3);font-size:12px">Sin avatares' + (dbg ? '<br><pre style="font-size:9px;overflow:auto;max-height:150px">' + dbg + '</pre>' : '') + '</div>'
      return
    }
    function card(a, isCustom) {
      const id   = String(a.avatar_id || a.id || '')
      const name = String(a.name || a.avatar_name || 'Avatar')
      const img  = a.avatar_full_body_preview_url || a.preview_image_url || a.thumbnail_url || a.image_url || ''
      const rdy  = !a.training_status || ['ready','done','completed'].includes(a.training_status)
      const br   = isCustom ? 'rgba(200,146,58,.5)' : 'var(--line)'
      const hbr  = isCustom ? 'var(--gold)' : 'var(--text3)'
      const nc   = isCustom ? 'var(--gold)' : 'var(--cream)'
      let h = '<div data-avid="' + id + '" onclick="selectCreatifyAvatar(this.dataset.avid)" '
      h += 'style="cursor:pointer;padding:8px;background:var(--deep);border-radius:8px;border:1.5px solid ' + br + ';text-align:center;position:relative" '
      h += '>'
      if (isCustom) h += '<div style="position:absolute;top:4px;right:4px;background:var(--gold);color:#000;font-size:8px;font-weight:700;padding:2px 5px;border-radius:4px">TUYO</div>'
      if (img) h += '<img src="' + img + '" style="width:100%;aspect-ratio:9/16;object-fit:cover;border-radius:6px;margin-bottom:4px">'
      else     h += '<div style="font-size:28px;margin:12px 0">👤</div>'
      h += '<div style="font-size:11px;font-weight:700;color:' + nc + ';margin-bottom:2px">' + name + '</div>'
      h += '<div style="font-size:9px;color:var(--text3);font-family:monospace">' + id.slice(0,14) + '...</div>'
      if (!rdy) h += '<div style="font-size:9px;color:var(--coral)">⏳ ' + (a.training_status||'procesando') + '</div>'
      h += '</div>'
      return h
    }
    let html = ''
    if (customAvatars.length > 0) {
      html += '<div style="font-size:10px;font-weight:700;color:var(--gold);text-transform:uppercase;letter-spacing:1px;margin-bottom:8px">⭐ Tus avatares (' + customAvatars.length + ') — haz clic para usar</div>'
      html += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px;margin-bottom:16px">'
      customAvatars.forEach(function(a) { html += card(a, true) })
      html += '</div>'
    }
    if (stockAvatars.length > 0) {
      html += '<div style="font-size:10px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:1px;margin-bottom:8px">Avatares Creatify (' + stockAvatars.length + ' de ' + (data?.stock?.length ?? 0) + ')</div>'
      html += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px">'
      stockAvatars.forEach(function(a) { html += card(a, false) })
      html += '</div>'
    }
    el.innerHTML = html
  } catch(e) {
    el.innerHTML = '<div style="color:var(--coral);font-size:12px;padding:10px">Error: ' + e.message + '</div>'
  }
}


async function loadCreatifyVoices() {
  const el = document.getElementById('cv-assets-list')
  if (!el) return
  el.style.display = 'block'
  el.innerHTML = '<div style="color:var(--text3);font-size:12px">Cargando voces...</div>'
  try {
    const data = await fn('creatify-agent?action=voices')
    const items = Array.isArray(data) ? data : data.results || []
    const esVoices = items.filter(v => (v.language||'').toLowerCase().includes('es') || (v.locale||'').toLowerCase().includes('es'))
    const show = esVoices.length > 0 ? esVoices : items.slice(0, 20)
    el.innerHTML = `
    <div style="font-size:10px;font-weight:700;color:var(--text3);margin-bottom:8px;text-transform:uppercase">
      ${show.length} voces ${esVoices.length > 0 ? 'en español' : 'disponibles'} · Clic para seleccionar
    </div>
    <div style="display:flex;flex-direction:column;gap:4px">
      ${show.map(v => `
      <div onclick="selectCreatifyVoice('${v.voice_id||v.id}')"
        style="cursor:pointer;display:flex;align-items:center;justify-content:space-between;padding:8px 10px;background:var(--deep);border-radius:7px;border:1px solid var(--line)"
       >
        <div>
          <div style="font-size:12px;font-weight:600;color:var(--cream)">${v.name||'Voz'}</div>
          <div style="font-size:10px;color:var(--text3)">${v.language||''} · ${v.gender||''} · ${(v.voice_id||v.id||'').slice(0,16)}...</div>
        </div>
        <span style="font-size:10px;color:var(--gold)">Seleccionar</span>
      </div>`).join('')}
    </div>`
  } catch(e) {
    el.innerHTML = `<div style="color:var(--coral);font-size:12px">${e.message}</div>`
  }
}

function selectCreatifyAvatar(id) {
  const el = document.getElementById('cv-avatar')
  if (el) { el.value = id; notify('✅ Avatar seleccionado: ' + id.slice(0,16) + '...') }
  document.getElementById('cv-assets-list').style.display = 'none'
}

function selectCreatifyVoice(id) {
  const el = document.getElementById('cv-voice')
  if (el) { el.value = id; notify('✅ Voz seleccionada: ' + id.slice(0,16) + '...') }
  document.getElementById('cv-assets-list').style.display = 'none'
}

async function checkCreatifyStatus(creatifyId, type) {
  notify('Actualizando estado...')
  try {
    const data = await fn(`creatify-agent?action=status&id=${creatifyId}&type=${type}`)
    if (data.status === 'done') {
      notify('✅ ¡Vídeo listo! Recargando galería...')
      setTimeout(() => loadCreatifyVideos(), 500)
    } else if (data.status === 'failed') {
      notify('❌ Error en el vídeo: ' + (data.failed_reason || 'desconocido'))
      setTimeout(() => loadCreatifyVideos(), 500)
    } else {
      notify(`⏳ Estado: ${data.status || 'procesando'}... Inténtalo en unos minutos`)
    }
  } catch(e) {
    notify('Error: ' + e.message)
  }
}

// ─── Creatify: subida de archivos a Supabase Storage ────────────────────────
async function cvUploadFile(input, targetInputId, fileType) {
  const file = input.files?.[0]
  if (!file) return

  const previewId = targetInputId + '-preview'
  const preview = document.getElementById(previewId)
  const targetInput = document.getElementById(targetInputId)

  // Show loading state
  if (preview) {
    preview.style.display = 'block'
    preview.innerHTML = `<div style="font-size:11px;color:var(--text3);display:flex;align-items:center;gap:6px">
      <div class="spinner" style="width:12px;height:12px;border-width:2px"></div> Subiendo ${file.name}...
    </div>`
  }

  try {
    // Read file as base64
    const b64 = await new Promise((res, rej) => {
      const reader = new FileReader()
      reader.onload  = () => res(reader.result.split(',')[1])
      reader.onerror = () => rej(new Error('Error leyendo archivo'))
      reader.readAsDataURL(file)
    })

    // Upload via Supabase Storage REST API
    const ext  = file.name.split('.').pop().toLowerCase()
    const path = `creatify/${fileType}s/${Date.now()}_${USER?.id?.slice(0,8) || 'u'}.${ext}`
    const mime = file.type || (fileType === 'image' ? 'image/jpeg' : 'audio/mpeg')

    // Convert base64 back to binary
    const binary = atob(b64)
    const bytes  = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
    const blob = new Blob([bytes], { type: mime })

    const uploadRes = await fetch(`${BASE}/storage/v1/object/creatify-assets/${path}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${TOKEN}`,
        'apikey': ANON,
        'Content-Type': mime,
        'x-upsert': 'true'
      },
      body: blob
    })

    if (!uploadRes.ok) {
      const err = await uploadRes.text()
      throw new Error('Error subiendo: ' + err.slice(0, 100))
    }

    // Get public URL
    const publicUrl = `${BASE}/storage/v1/object/public/creatify-assets/${path}`

    // Set the URL in the target input
    if (targetInput) targetInput.value = publicUrl

    // Show preview
    if (preview) {
      if (fileType === 'image') {
        preview.innerHTML = `<div style="display:flex;align-items:center;gap:8px">
          <img src="${publicUrl}" style="width:60px;height:60px;object-fit:cover;border-radius:6px;border:1px solid var(--line)">
          <div>
            <div style="font-size:11px;color:var(--sage);font-weight:600">✅ Imagen subida</div>
            <div style="font-size:10px;color:var(--text3)">${file.name}</div>
          </div>
        </div>`
      } else {
        preview.innerHTML = `<div style="font-size:11px;color:var(--sage)">
          ✅ Audio subido · ${file.name}
          <audio controls src="${publicUrl}" style="display:block;margin-top:4px;height:28px;width:200px"></audio>
        </div>`
      }
    }
    notify(`✅ ${fileType === 'image' ? 'Imagen' : 'Audio'} subido correctamente`)

  } catch(e) {
    if (preview) {
      preview.innerHTML = `<div style="font-size:11px;color:var(--coral)">❌ ${e.message}</div>`
    }
    notify('Error subiendo archivo: ' + e.message)
    console.error('cvUploadFile error:', e)
  }

  // Reset file input so same file can be re-selected
  input.value = ''
}


async function submitCreatifyVideo() {
  const btn = document.getElementById('cv-submit')
  const err = document.getElementById('cv-error')
  if (btn) { btn.disabled = true; btn.textContent = '⏳ Enviando a Creatify...' }
  if (err) err.style.display = 'none'

  try {
    const type   = document.getElementById('cv-type')?.value
    const title  = document.getElementById('cv-title')?.value || 'TasaIA Vídeo'
    const avatar = document.getElementById('cv-avatar')?.value || undefined
    const voice  = document.getElementById('cv-voice')?.value || undefined
    const ratio  = document.getElementById('cv-ratio')?.value || '16x9'
    const lang   = document.getElementById('cv-lang')?.value || 'es'

    let payload = { type, title, aspect_ratio: ratio, language: lang }
    if (avatar) payload.avatar_id = avatar
    if (voice)  payload.voice_id  = voice

    const bgImg = document.getElementById('cv-bg-img')?.value?.trim()
    if (bgImg) payload.background_image_url = bgImg

    if (type === 'link_to_video') {
      const url = document.getElementById('cv-url')?.value
      if (!url) throw new Error('Introduce una URL')
      payload.url_input = url
      payload.duration  = parseInt(document.getElementById('cv-duration')?.value || '15')
    } else if (type === 'ai_shorts') {
      const script = document.getElementById('cv-script')?.value
      if (!script) throw new Error('Escribe el script del vídeo')
      payload.script = script
      payload.aspect_ratio = '9x16'
    } else if (type === 'lipsync_v2') {
      const script = document.getElementById('cv-script')?.value
      if (!script) throw new Error('Escribe el guión')
      // Convert script to single scene
      payload.scenes = [{ script, avatar_id: avatar, voice_id: voice }]
      delete payload.avatar_id
      delete payload.voice_id
    } else if (type === 'aurora') {
      const img   = document.getElementById('cv-aurora-img')?.value
      const audio = document.getElementById('cv-aurora-audio')?.value
      if (!img || !audio) throw new Error('URL de imagen y audio son obligatorios')
      payload.image_url = img
      payload.audio_url = audio
    }

    const data = await fn('creatify-agent', { method: 'POST', body: JSON.stringify(payload) })
    if (data.error) throw new Error(data.error)

    notify('🎬 Vídeo enviado a Creatify. Estará listo en 3–10 minutos.')
    document.getElementById('creatify-form').style.display = 'none'
    setTimeout(() => loadCreatifyVideos(), 1000)

  } catch(e) {
    if (err) { err.style.display = 'block'; err.textContent = '❌ ' + e.message }
    notify('Error: ' + e.message)
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '🚀 Generar vídeo' }
  }
}

