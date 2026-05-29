// ══════════════════════════════════════════════════════════════════════════
// PANEL ADMIN — vista 'admin-intent'
// ══════════════════════════════════════════════════════════════════════════

async function renderAdminIntent(el) {
  el.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;padding:60px">
    <div class="spinner"></div>
  </div>`

  try {
    // Cargar scores + datos de profiles
    const { data: scores, error } = await supabase
      .from('user_intent_scores')
      .select(`
        *,
        profiles:user_id (email, full_name, user_type, created_at)
      `)
      .order('intent_score', { ascending: false })
      .limit(200)

    if (error) throw error

    const total = scores.length
    const high   = scores.filter(s => s.intent_level === 'high').length
    const medium = scores.filter(s => s.intent_level === 'medium').length
    const low    = scores.filter(s => s.intent_level === 'low').length
    const alerts = scores.filter(s => s.alert_high_intent || s.alert_cooling || s.alert_spike)

    const pHigh   = total > 0 ? Math.round(high   / total * 100) : 0
    const pMedium = total > 0 ? Math.round(medium / total * 100) : 0
    const pLow    = total > 0 ? Math.round(low    / total * 100) : 0
    const avgScore = total > 0 ? Math.round(scores.reduce((a,s) => a + s.intent_score, 0) / total) : 0

    el.innerHTML = `
    <div style="padding:20px 0">

      <!-- Métricas superiores -->
      <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:20px">
        <div style="background:var(--raised);border-radius:10px;padding:14px">
          <div style="font-size:12px;color:var(--text3);margin-bottom:4px">Usuarios totales</div>
          <div style="font-size:24px;font-weight:600;color:var(--cream)">${total}</div>
          <div style="font-size:11px;color:var(--text3);margin-top:3px">Con actividad reciente</div>
        </div>
        <div style="background:var(--raised);border-radius:10px;padding:14px">
          <div style="font-size:12px;color:#791F1F;margin-bottom:4px">Intención baja</div>
          <div style="font-size:24px;font-weight:600;color:#E24B4A">${pLow}%</div>
          <div style="font-size:11px;color:var(--text3);margin-top:3px">${low} usuarios · 0–40</div>
        </div>
        <div style="background:var(--raised);border-radius:10px;padding:14px">
          <div style="font-size:12px;color:#633806;margin-bottom:4px">Intención media</div>
          <div style="font-size:24px;font-weight:600;color:#EF9F27">${pMedium}%</div>
          <div style="font-size:11px;color:var(--text3);margin-top:3px">${medium} usuarios · 40–70</div>
        </div>
        <div style="background:var(--raised);border-radius:10px;padding:14px">
          <div style="font-size:12px;color:#3B6D11;margin-bottom:4px">Intención alta</div>
          <div style="font-size:24px;font-weight:600;color:#639922">${pHigh}%</div>
          <div style="font-size:11px;color:var(--text3);margin-top:3px">${high} leads calientes</div>
        </div>
      </div>

      <!-- Barra distribución -->
      <div style="background:var(--raised);border-radius:10px;padding:14px;margin-bottom:20px">
        <div style="font-size:12px;color:var(--text3);margin-bottom:8px">Distribución de intención</div>
        <div style="display:flex;height:8px;border-radius:4px;overflow:hidden;gap:2px">
          <div style="background:#E24B4A;flex:${pLow || 1};border-radius:4px 0 0 4px"></div>
          <div style="background:#EF9F27;flex:${pMedium || 1}"></div>
          <div style="background:#639922;flex:${pHigh || 1};border-radius:0 4px 4px 0"></div>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text3);margin-top:5px">
          <span>Bajo ${pLow}%</span><span>Medio ${pMedium}%</span><span>Alto ${pHigh}%</span>
        </div>
      </div>

      <!-- Alertas -->
      ${alerts.length > 0 ? `
      <div style="margin-bottom:20px">
        <div style="font-size:13px;font-weight:600;color:var(--cream);margin-bottom:10px">
          Alertas activas · ${alerts.length}
        </div>
        ${alerts.slice(0,5).map(s => {
          const name = s.profiles?.full_name || s.profiles?.email?.split('@')[0] || 'Usuario'
          if (s.alert_spike) return `
            <div style="background:rgba(99,153,34,.08);border:1px solid rgba(99,153,34,.2);border-left:3px solid #639922;border-radius:0 8px 8px 0;padding:10px 14px;margin-bottom:6px;display:flex;align-items:center;justify-content:space-between">
              <div>
                <div style="font-size:13px;color:var(--cream)">${name} — pico de actividad, score subió a ${s.intent_score}</div>
                <div style="font-size:11px;color:var(--text3);margin-top:2px">Zona: ${s.dominant_zone || 'desconocida'} · ${s.analyses_last_7d} análisis en 7 días</div>
              </div>
              <button class="btn btn-sm" onclick="showAdminUserIntent('${s.user_id}','${name}')">Ver →</button>
            </div>`
          if (s.alert_high_intent) return `
            <div style="background:rgba(99,153,34,.08);border:1px solid rgba(99,153,34,.2);border-left:3px solid #639922;border-radius:0 8px 8px 0;padding:10px 14px;margin-bottom:6px;display:flex;align-items:center;justify-content:space-between">
              <div>
                <div style="font-size:13px;color:var(--cream)">${name} superó score 75 — ${s.intent_score} puntos</div>
                <div style="font-size:11px;color:var(--text3);margin-top:2px">Zona: ${s.dominant_zone || 'desconocida'} · Listo para contactar</div>
              </div>
              <button class="btn btn-sm" onclick="showAdminUserIntent('${s.user_id}','${name}')">Ver →</button>
            </div>`
          return `
            <div style="background:rgba(239,159,39,.06);border:1px solid rgba(239,159,39,.2);border-left:3px solid #EF9F27;border-radius:0 8px 8px 0;padding:10px 14px;margin-bottom:6px;display:flex;align-items:center;justify-content:space-between">
              <div>
                <div style="font-size:13px;color:var(--cream)">${name} se está enfriando — de ${Math.round(s.intent_score + 15)} a ${s.intent_score} en 4 días</div>
                <div style="font-size:11px;color:var(--text3);margin-top:2px">Sin actividad desde hace ${s.days_since_last_activity} días</div>
              </div>
              <button class="btn btn-sm">Reactivar →</button>
            </div>`
        }).join('')}
      </div>` : ''}

      <!-- Filtros tabla -->
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">
        <div style="font-size:13px;font-weight:600;color:var(--cream)">Todos los usuarios</div>
        <div style="display:flex;gap:6px" id="intent-filters">
          <button class="btn btn-sm btn-primary" onclick="filterIntentTable('all',this)">Todos</button>
          <button class="btn btn-sm" onclick="filterIntentTable('high',this)">Solo altos</button>
          <button class="btn btn-sm" onclick="filterIntentTable('medium',this)">Medios</button>
          <button class="btn btn-sm" onclick="filterIntentTable('cooling',this)">Enfriándose</button>
        </div>
      </div>

      <!-- Tabla -->
      <div style="background:var(--raised);border-radius:10px;overflow:hidden">
        <table style="width:100%;border-collapse:collapse;font-size:13px" id="intent-table">
          <thead>
            <tr style="border-bottom:1px solid var(--line)">
              <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Usuario</th>
              <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Intent score</th>
              <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Análisis 7d</th>
              <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Zona</th>
              <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Última actividad</th>
              <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Estado</th>
              <th style="padding:10px 14px"></th>
            </tr>
          </thead>
          <tbody id="intent-tbody">
            ${scores.map(s => {
              const name = s.profiles?.full_name || s.profiles?.email?.split('@')[0] || 'Usuario'
              const c = intentColor(s.intent_score)
              const status = s.alert_cooling ? 'Enfriándose' : s.days_since_last_activity <= 1 ? 'Activo ahora' : s.days_since_last_activity <= 7 ? 'Activo' : 'Inactivo'
              const statusColor = s.alert_cooling ? '#EF9F27' : s.days_since_last_activity <= 7 ? '#639922' : '#888780'
              const lastAct = s.days_since_last_activity === 999 ? 'Nunca' :
                s.days_since_last_activity === 0 ? 'Hoy' :
                s.days_since_last_activity === 1 ? 'Ayer' :
                `Hace ${s.days_since_last_activity}d`
              return `<tr data-level="${s.intent_level}" data-cooling="${s.alert_cooling}" style="border-bottom:1px solid var(--line)">
                <td style="padding:10px 14px;font-weight:500;color:var(--cream)">${name}</td>
                <td style="padding:10px 14px">
                  ${intentBar(s.intent_score)}${intentPill(s.intent_score)}
                </td>
                <td style="padding:10px 14px;color:var(--text2)">${s.analyses_last_7d}</td>
                <td style="padding:10px 14px;color:var(--text2)">${s.dominant_zone || '—'}</td>
                <td style="padding:10px 14px;color:var(--text3)">${lastAct}</td>
                <td style="padding:10px 14px">
                  <span style="font-size:11px;padding:2px 8px;border-radius:10px;background:${statusColor}20;color:${statusColor}">${status}</span>
                </td>
                <td style="padding:10px 14px">
                  <button class="btn btn-sm" onclick="showAdminUserIntent('${s.user_id}','${name}')">Ver →</button>
                </td>
              </tr>`
            }).join('')}
          </tbody>
        </table>
      </div>

      <!-- Recalcular -->
      <div style="margin-top:16px;display:flex;justify-content:flex-end">
        <button class="btn btn-sm" onclick="recalcAllIntentScores(this)">
          🔄 Recalcular todos los scores
        </button>
      </div>
    </div>`

    // Guardar scores en window para filtrado
    window._intentScores = scores

  } catch (e) {
    el.innerHTML = `<div style="color:var(--coral);padding:40px;text-align:center">Error: ${e.message}</div>`
  }
}

// Filtrar tabla de intent scores
function filterIntentTable(filter, btn) {
  document.querySelectorAll('#intent-filters .btn').forEach(b => {
    b.classList.remove('btn-primary')
  })
  btn.classList.add('btn-primary')

  const rows = document.querySelectorAll('#intent-tbody tr')
  rows.forEach(row => {
    const level = row.dataset.level
    const cooling = row.dataset.cooling === 'true'
    let show = true
    if (filter === 'high')    show = level === 'high'
    if (filter === 'medium')  show = level === 'medium'
    if (filter === 'cooling') show = cooling
    row.style.display = show ? '' : 'none'
  })
}

// Vista detalle de un usuario
async function showAdminUserIntent(userId, userName) {
  const modal = document.createElement('div')
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:1000;display:flex;align-items:center;justify-content:center;padding:20px'
  modal.innerHTML = `<div style="background:var(--surface);border-radius:14px;width:100%;max-width:600px;max-height:85vh;overflow-y:auto;padding:24px">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
      <div style="font-size:16px;font-weight:600;color:var(--cream)">${userName}</div>
      <button class="btn btn-sm" onclick="this.closest('.modal-overlay').remove()">✕</button>
    </div>
    <div id="modal-intent-content"><div class="spinner"></div></div>
  </div>`
  modal.classList.add('modal-overlay')
  modal.onclick = e => { if (e.target === modal) modal.remove() }
  document.body.appendChild(modal)

  const contentEl = modal.querySelector('#modal-intent-content')

  const { data: score } = await supabase
    .from('user_intent_scores')
    .select('*')
    .eq('user_id', userId)
    .single()

  const { data: history } = await supabase
    .from('intent_score_history')
    .select('intent_score, intent_level, recorded_at')
    .eq('user_id', userId)
    .order('recorded_at', { ascending: false })
    .limit(14)

  if (!score) {
    contentEl.innerHTML = `<div style="color:var(--text3);text-align:center;padding:40px">Sin datos de intent score todavía</div>`
    return
  }

  const c = intentColor(score.intent_score)

  contentEl.innerHTML = `
    <!-- Score principal -->
    <div style="display:flex;align-items:center;gap:20px;margin-bottom:24px">
      <div style="width:80px;height:80px;border-radius:50%;background:${c.bg};display:flex;flex-direction:column;align-items:center;justify-content:center;flex-shrink:0">
        <div style="font-size:26px;font-weight:700;color:${c.text}">${score.intent_score}</div>
        <div style="font-size:10px;color:${c.dot}">${c.label}</div>
      </div>
      <div>
        <div style="font-size:16px;font-weight:600;color:var(--cream)">${score.intent_label}</div>
        <div style="font-size:12px;color:var(--text3);margin-top:4px">Actualizado ${score.calculated_at ? fmtDate(score.calculated_at) : 'hace un momento'}</div>
        <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">
          ${score.alert_high_intent ? '<span style="font-size:11px;background:rgba(99,153,34,.15);color:#3B6D11;padding:2px 8px;border-radius:10px">Listo para contactar</span>' : ''}
          ${score.alert_cooling ? '<span style="font-size:11px;background:rgba(239,159,39,.15);color:#854F0B;padding:2px 8px;border-radius:10px">Enfriándose</span>' : ''}
          ${score.alert_spike ? '<span style="font-size:11px;background:rgba(99,153,34,.15);color:#3B6D11;padding:2px 8px;border-radius:10px">Pico de actividad</span>' : ''}
        </div>
      </div>
    </div>

    <!-- Subscores -->
    <div style="font-size:12px;font-weight:600;color:var(--text2);margin-bottom:10px">Desglose del score</div>
    <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:20px">
      ${[
        ['Comportamiento (35%)', score.score_behavior, `${score.analyses_last_7d} análisis · ${score.active_days_streak} días streak`],
        ['Foco (25%)', score.score_focus, `Zona: ${score.dominant_zone || '—'} · Concentración ${Math.round((score.geographic_concentration||0)*100)}%`],
        ['Interacción (20%)', score.score_interaction, `${score.premium_reports_bought} informes premium · ${score.has_valued_own_property ? 'Valoró su piso' : 'No valoró su piso'}`],
        ['Decisión (20%)', score.score_decision, `${score.max_revisits_same_property} revisitas · ${score.shortlist_size} en seguimiento`],
      ].map(([label, val, detail]) => {
        const pct = Math.round(val || 0)
        const barColor = pct >= 70 ? '#639922' : pct >= 40 ? '#EF9F27' : '#E24B4A'
        return `<div style="background:var(--raised);border-radius:8px;padding:10px 14px">
          <div style="display:flex;justify-content:space-between;margin-bottom:6px">
            <span style="font-size:12px;color:var(--text2)">${label}</span>
            <span style="font-size:12px;font-weight:600;color:${barColor}">${pct}</span>
          </div>
          <div style="height:4px;background:var(--line);border-radius:2px">
            <div style="height:100%;width:${pct}%;background:${barColor};border-radius:2px"></div>
          </div>
          <div style="font-size:11px;color:var(--text3);margin-top:4px">${detail}</div>
        </div>`
      }).join('')}
    </div>

    <!-- Factores -->
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:20px">
      <div style="background:var(--raised);border-radius:8px;padding:10px 14px">
        <div style="font-size:11px;color:var(--text3)">Factor decay</div>
        <div style="font-size:18px;font-weight:600;color:${(score.decay_factor||1) >= 0.8 ? '#639922' : '#EF9F27'}">${Math.round((score.decay_factor||1)*100)}%</div>
        <div style="font-size:11px;color:var(--text3)">${score.days_since_last_activity === 999 ? 'Sin actividad' : `${score.days_since_last_activity}d sin actividad`}</div>
      </div>
      <div style="background:var(--raised);border-radius:8px;padding:10px 14px">
        <div style="font-size:11px;color:var(--text3)">Factor boost</div>
        <div style="font-size:18px;font-weight:600;color:${(score.boost_factor||1) > 1.1 ? '#639922' : 'var(--cream)'}">${(score.boost_factor||1).toFixed(2)}×</div>
        <div style="font-size:11px;color:var(--text3)">${(score.boost_factor||1) > 1.2 ? 'Aceleración detectada' : 'Actividad normal'}</div>
      </div>
    </div>

    <!-- Historial -->
    ${history && history.length > 1 ? `
    <div style="font-size:12px;font-weight:600;color:var(--text2);margin-bottom:10px">Evolución reciente</div>
    <div style="display:flex;align-items:flex-end;gap:3px;height:48px;margin-bottom:20px">
      ${history.slice().reverse().map(h => {
        const pct = h.intent_score / 100
        const barC = h.intent_score >= 70 ? '#639922' : h.intent_score >= 40 ? '#EF9F27' : '#E24B4A'
        return `<div title="${h.intent_score} — ${fmtDate(h.recorded_at)}" style="flex:1;background:${barC};border-radius:2px 2px 0 0;height:${Math.max(4, Math.round(pct*48))}px;opacity:.85"></div>`
      }).join('')}
    </div>` : ''}

    <!-- Botón recalcular -->
    <button class="btn btn-sm" style="width:100%" onclick="recalcOneUserIntent('${userId}', this)">
      🔄 Recalcular score ahora
    </button>
  `
}

// Recalcular score de un usuario
async function recalcOneUserIntent(userId, btn) {
  btn.innerHTML = '<div class="spinner" style="width:14px;height:14px;border-width:2px"></div>'
  try {
    await fn('calculate-intent-score', {
      method: 'POST',
      body: JSON.stringify({ user_id: userId })
    })
    btn.innerHTML = '✅ Recalculado'
    setTimeout(() => btn.closest('.modal-overlay')?.remove(), 1000)
  } catch (e) {
    btn.innerHTML = 'Error — reintentar'
  }
}

// Recalcular todos
async function recalcAllIntentScores(btn) {
  btn.innerHTML = '<div class="spinner" style="width:14px;height:14px;border-width:2px"></div> Calculando...'
  try {
    const result = await fn('calculate-intent-score', {
      method: 'POST',
      body: JSON.stringify({})
    })
    btn.innerHTML = `✅ ${result.processed || '?'} usuarios recalculados`
    setTimeout(() => {
      btn.innerHTML = '🔄 Recalcular todos los scores'
      navigate('admin-intent')
    }, 2000)
  } catch (e) {
    btn.innerHTML = 'Error — reintentar'
  }
}

