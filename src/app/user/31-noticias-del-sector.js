// ═══════════════════════════════════════════════════════
//  NOTICIAS DEL SECTOR
// ═══════════════════════════════════════════════════════
async function renderNoticias() {
  const mc = document.getElementById('main-content')
  mc.innerHTML = `<div class="view"><div class="view-head"><div class="view-title">📰 Noticias del sector</div><div class="view-sub">Últimas noticias inmobiliarias relevantes para ti</div></div><div id="news-list"><div class="loading-center"><div class="spinner"></div></div></div></div>`
  try {
    const data = await fn(`news-feed?user_type=${USER_TYPE}&limit=20`)
    const list = Array.isArray(data) ? data : []
    const catColors = {precios_mercado:'tg',euribor:'tk',tipos_hipoteca:'tk',zonas_tensionadas:'tc',itp_cambios:'ta',inversion:'ts',normativa:'tz',tendencias:'tz',ley_vivienda:'tc'}
    const impactIcons = {positivo:'🟢',negativo:'🔴',neutro:'⚪',mixto:'🟡'}
    document.getElementById('news-list').innerHTML = list.length === 0
      ? `<div class="empty"><div class="empty-icon">📰</div><div class="empty-text">No hay noticias disponibles</div></div>`
      : list.map(n => `
        <div style="display:flex;gap:12px;padding:16px;background:var(--raised);border:1px solid var(--line2);border-radius:12px;margin-bottom:10px;transition:border-color .15s"
            >
          <div style="flex:1">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap">
              <span class="tag ${catColors[n.category]||'tz'}" style="font-size:10px">${n.category?.replace(/_/g,' ')}</span>
              <span style="font-size:13px">${impactIcons[n.impact_type]||'⚪'}</span>
              <span style="font-size:10px;color:var(--text3)">${fmtDate(n.published_at)}</span>
              ${n.cities_affected?.length?`<span style="font-size:10px;color:var(--text3)">· ${n.cities_affected[0]}</span>`:''}
              ${n.source?`<span style="font-size:10px;color:var(--text3);background:var(--surface);padding:2px 6px;border-radius:4px">${n.source}</span>`:''}
            </div>
            <div style="font-size:14px;font-weight:600;color:var(--cream);margin-bottom:5px;line-height:1.3">${n.title}</div>
            <div style="font-size:12.5px;color:var(--text2);line-height:1.5;margin-bottom:10px">${n.summary}</div>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
              ${n.source_url?`<a href="${n.source_url}" target="_blank" rel="noopener noreferrer"
                onclick="trackNewsClick('${encodeURIComponent(n.source_url||'')}','${(n.title||'').replace(/'/g,'').substring(0,60)}','${(n.source||'').replace(/'/g,'')}')"
                style="display:inline-flex;align-items:center;gap:5px;font-size:12px;color:var(--sky);font-weight:600;text-decoration:none;padding:5px 10px;background:rgba(61,142,240,.1);border:1px solid rgba(61,142,240,.2);border-radius:6px;transition:all .12s"
               >
                Leer en ${n.source||'fuente'} ↗
              </a>`:`<span style="font-size:11px;color:var(--text3)">Sin enlace disponible</span>`}
              <span style="font-size:10px;color:var(--text3)">${n.relevance_score||0}% relevancia</span>
            </div>
          </div>
        </div>`).join('')
  } catch(e) {
    const _nl = document.getElementById('news-list'); if(_nl) _nl.innerHTML = `<div class="empty"><div class="empty-icon">⚠️</div><div>${e.message}</div></div>`
  }
}

function openNews(id) {
  fn(`news-feed?user_type=${USER_TYPE}&limit=50`).then(data => {
    const news = (Array.isArray(data)?data:[]).find(n=>n.id===id)
    if (!news) return
    if (news.source_url) {
      trackNewsClick(news.source_url, news.title, news.source)
      window.open(news.source_url, '_blank', 'noopener,noreferrer')
    } else {
      notify('📰 ' + news.title.substring(0,60))
    }
  })
}

function trackNewsClick(url, title, source) {
  try {
    fn('news-stats', { method:'POST', body:JSON.stringify({
      article_url: url,
      article_title: title,
      source_name: source
    })})
  } catch {}
}

// Muro de noticias inline (widget para dashboards)
async function renderNewsWidget(containerId, userType, limit = 3) {
  const el = document.getElementById(containerId)
  if (!el) return
  try {
    const data = await fn(`news-feed?user_type=${userType}&limit=${limit}`)
    const list = Array.isArray(data) ? data : []
    const impactIcons = {positivo:'🟢',negativo:'🔴',neutro:'⚪',mixto:'🟡'}
    el.innerHTML = `
      <div class="card" style="margin-top:16px">
        <div class="card-header">
          <div class="card-title">📰 Últimas noticias del sector</div>
          <button class="btn btn-ghost btn-sm" onclick="navigate('noticias')">Ver todas →</button>
        </div>
        <div class="card-body" style="padding:0">
          ${list.length === 0
            ? '<div style="padding:16px;color:var(--text3);font-size:13px">Sin noticias disponibles</div>'
            : list.map(n=>`<div style="display:flex;align-items:flex-start;gap:10px;padding:12px 16px;border-bottom:1px solid var(--line)">
                <span style="font-size:16px;flex-shrink:0;margin-top:2px">${impactIcons[n.impact_type]||'⚪'}</span>
                <div style="flex:1">
                  <div style="font-size:12.5px;font-weight:600;color:var(--cream);line-height:1.3;margin-bottom:3px">${n.source_url?`<a href="${n.source_url}" target="_blank" rel="noopener noreferrer" onclick="trackNewsClick('${encodeURIComponent(n.source_url||'')}','${(n.title||'').replace(/'/g,'').substring(0,60)}','${(n.source||'').replace(/'/g,'')}')" style="color:var(--cream);text-decoration:none">${n.title} ↗</a>`:n.title}</div>
                  <div style="font-size:11px;color:var(--text3)">${fmtDate(n.published_at)}${n.cities_affected?.[0]?' · '+n.cities_affected[0]:''}${n.source?' · '+n.source:''}</div>
                </div>
              </div>`).join('')}
        </div>
      </div>`
  } catch { el.innerHTML = '' }
}
