// ═══════════════════════════════════════════════════════
//  ADMIN — MEJORAS ALEX
// ═══════════════════════════════════════════════════════
async function renderAdminMejoras() {
  const mc = document.getElementById('main-content')
  mc.innerHTML = `<div class="view"><div class="view-head"><div class="view-title">🧠 Propuestas de mejora de Mr. House</div><div class="view-sub">Generadas automáticamente cada mes a partir del feedback de usuarios</div></div><div id="mejoras-content"><div class="loading-center"><div class="spinner"></div></div></div></div>`
  try {
    const data = await fn('alex-improvements', {method:'GET'})
    const list = Array.isArray(data) ? data : []
    const statusColors = {pending:'ta',approved:'ts',in_progress:'tk',implemented:'ts',rejected:'tc'}
    const statusLabels = {pending:'Pendiente',approved:'Aprobada',in_progress:'En progreso',implemented:'Implementada',rejected:'Rechazada'}
    const catColors = {ux_flow:'tg',feature_new:'ts',feature_improve:'tk',bug_fix:'tc',onboarding:'ta',retention:'ts',conversion:'tg',performance:'tz'}
    document.getElementById('mejoras-content').innerHTML = `
      <div style="display:flex;gap:10px;margin-bottom:20px">
        <button class="btn btn-primary btn-sm" onclick="generateProposals()">🤖 Generar propuestas del mes</button>
        <div style="font-size:12px;color:var(--text3);display:flex;align-items:center">${list.length} propuestas totales</div>
      </div>
      <div id="generate-status"></div>
      ${list.length === 0
        ? `<div class="empty"><div class="empty-icon">🧠</div><div class="empty-text">No hay propuestas aún. Genera las del mes con el botón.</div></div>`
        : list.map(p=>`
          <div style="background:var(--raised);border:1px solid var(--line2);border-radius:12px;padding:16px;margin-bottom:12px">
            <div style="display:flex;align-items:flex-start;gap:10px;margin-bottom:10px">
              <div style="flex:1">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:5px">
                  <span style="font-size:14px;font-weight:600;color:var(--cream)">${p.title}</span>
                  <span class="tag ${statusColors[p.proposal_status]||'tz'}" style="font-size:10px">${statusLabels[p.proposal_status]||p.proposal_status}</span>
                  <span class="tag ${catColors[p.category]||'tz'}" style="font-size:10px">${(p.category||'').replace(/_/g,' ')}</span>
                </div>
                <div style="display:flex;gap:8px;margin-bottom:8px">
                  <span class="tag tg" style="font-size:10px">Impacto: ${p.impact_score||'?'}/10</span>
                  <span class="tag ta" style="font-size:10px">Esfuerzo: ${p.effort_score||'?'}/10</span>
                  <span class="tag ts" style="font-size:10px">ROI: ${p.roi_score||'?'}/10</span>
                  <span class="tag tz" style="font-size:10px">${p.feedback_count||0} feedbacks</span>
                </div>
              </div>
              <div style="font-size:11px;color:var(--text3)">${p.month}</div>
            </div>
            <div style="font-size:12.5px;color:var(--text2);margin-bottom:8px;line-height:1.5">${p.description}</div>
            ${p.implementation?`<div style="font-size:12px;color:var(--text3);background:var(--surface);padding:8px 10px;border-radius:7px;border-left:2px solid var(--gold);margin-bottom:10px;line-height:1.5">💻 ${p.implementation}</div>`:''}
            ${p.proposal_status==='pending'?`
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn btn-sage btn-sm" onclick="decideProposal('${p.id}','approve','Aprobada y en roadmap')">✅ Aprobar</button>
              <button class="btn btn-ghost btn-sm" onclick="decideProposal('${p.id}','reject','No prioritaria en este momento')">❌ Rechazar</button>
              <button class="btn btn-ghost btn-sm" onclick="decideProposal('${p.id}','approve','En progreso')">🔧 Implementar ahora</button>
            </div>`:p.admin_decision?`<div style="font-size:11px;color:var(--text3)">Decisión: ${p.admin_decision}</div>`:''}
          </div>`).join('')}
    `
  } catch(e) {
    document.getElementById('mejoras-content').innerHTML = `<div class="empty"><div class="empty-icon">⚠️</div><div>${e.message}</div></div>`
  }
}

async function generateProposals() {
  const statusEl = document.getElementById('generate-status')
  if (statusEl) statusEl.innerHTML = '<div class="loading-center" style="padding:20px"><div class="spinner"></div><div style="margin-top:8px;font-size:13px;color:var(--text2)">Mr. House analizando feedback del último mes...</div></div>'
  try {
    const r = await fn('alex-improvements?section=generate', {method:'GET'})
    if (r.count >= 0) {
      notify(`✅ ${r.count} propuestas generadas para ${r.month}`)
      if (statusEl) statusEl.innerHTML = ''
      setTimeout(() => renderAdminMejoras(), 500)
    }
  } catch(e) {
    notify('Error generando propuestas: ' + e.message)
    if (statusEl) statusEl.innerHTML = ''
  }
}

async function decideProposal(id, action, decision) {
  await fn(`alex-improvements?id=${id}`, { method:'PATCH', body:JSON.stringify({ action, admin_decision: decision }) })
  notify(`✅ Propuesta ${action === 'approve' ? 'aprobada' : 'rechazada'}`)
  renderAdminMejoras()
}
