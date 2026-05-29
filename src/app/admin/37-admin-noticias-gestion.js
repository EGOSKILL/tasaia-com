// ═══════════════════════════════════════════════════════
//  ADMIN — NOTICIAS (gestión)
// ═══════════════════════════════════════════════════════
async function renderAdminNoticias() {
  const mc = document.getElementById('main-content')
  mc.innerHTML = `
    <div class="view">
      <div class="view-head"><div class="view-title">📰 Gestión de Noticias</div><div class="view-sub">Noticias del sector inmobiliario — se muestran a todos los usuarios</div></div>
      <div style="margin-bottom:16px;display:flex;gap:10px">
        <button class="btn btn-primary btn-sm" onclick="refreshNews()">🔄 Actualizar con IA (web search)</button>
        <div style="font-size:12px;color:var(--text3);display:flex;align-items:center">Última actualización: ahora mismo</div>
      </div>
      <div id="news-refresh-status"></div>
      <div id="admin-news-list"><div class="loading-center"><div class="spinner"></div></div></div>
    </div>`
  loadAdminNews()
}

async function loadAdminNews() {
  try {
    const data = await fn('news-feed?limit=30')
    const list = Array.isArray(data) ? data : []
    const catColors = {precios_mercado:'tg',euribor:'tk',tipos_hipoteca:'tk',zonas_tensionadas:'tc',itp_cambios:'ta',inversion:'ts',normativa:'tz'}
    document.getElementById('admin-news-list').innerHTML = list.map(n=>`
      <div style="display:flex;gap:10px;padding:12px;background:var(--raised);border:1px solid var(--line);border-radius:9px;margin-bottom:7px">
        <div style="flex:1">
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:4px">
            <span class="tag ${catColors[n.category]||'tz'}" style="font-size:10px">${n.category}</span>
            <span class="tag ${n.impact_type==='positivo'?'ts':n.impact_type==='negativo'?'tc':'tz'}" style="font-size:10px">${n.impact_type||'neutro'}</span>
            <span style="font-size:10px;color:var(--text3)">${fmtDate(n.published_at)}</span>
          </div>
          <div style="font-size:13px;font-weight:600;color:var(--cream);margin-bottom:3px">${n.title}</div>
          <div style="font-size:11.5px;color:var(--text2)">${n.summary?.substring(0,120)}...</div>
        </div>
        <div style="font-size:10px;color:var(--text3);flex-shrink:0">${n.relevance_score||0}%</div>
      </div>`).join('')
  } catch { document.getElementById('admin-news-list').innerHTML = '<div class="empty"><div>Error cargando</div></div>' }
}

async function refreshNews() {
  const el = document.getElementById('news-refresh-status')
  if (el) el.innerHTML = '<div class="loading-center" style="padding:14px"><div class="spinner"></div><div style="margin-top:8px;font-size:13px;color:var(--text2)">Buscando noticias actuales en la web...</div></div>'
  try {
    const r = await fn('news-feed', { method:'POST', body:JSON.stringify({ action:'refresh' }) })
    if (el) el.innerHTML = ''
    notify(`✅ ${r.inserted} noticias nuevas añadidas`)
    loadAdminNews()
  } catch(e) {
    if (el) el.innerHTML = ''
    notify('Error: ' + e.message)
  }
}
