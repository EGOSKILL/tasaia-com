// ═══════════════════════════════════════════════════════════════════════
//  PROGRAMA DE REFERIDOS — Frontend
// ═══════════════════════════════════════════════════════════════════════

async function callReferralFn(action, payload) {
  return fetch(`${BASE}/functions/v1/referral`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: ANON },
    body: JSON.stringify({ action, ...payload })
  }).then(r => r.json()).catch(() => null)
}

function _claimReferralAfterRegister(userId, email, name) {
  try {
    const code = sessionStorage.getItem('ti_ref') || localStorage.getItem('ti_ref_pending')
    if (!code || !userId) return
    callReferralFn('claim', {
      code,
      referred_id:    userId,
      referred_email: email || '',
      referred_name:  name  || '',
    }).then(r => {
      if (r?.success) {
        sessionStorage.removeItem('ti_ref')
        localStorage.removeItem('ti_ref_pending')
        if (r.status === 'claimed') {
          setTimeout(() => {
            notify('🎉 ¡Código de referido aplicado! Completa tu primer análisis para activar la recompensa de quien te invitó.')
          }, 2000)
        }
      }
    }).catch(() => {})
  } catch(e) {}
}

// ── Panel de referidos en el perfil ──────────────────────────────────

// Barras de progreso hitos tasacion
function renderMilestoneProgress(milestones, friendsCount) {
  if (!milestones || !milestones.length) return ''
  var rows = milestones.map(function(m) {
    var reached = m.reached
    var pct = Math.min(100, Math.round(friendsCount / m.friends * 100))
    var color = reached ? 'var(--sage)' : m.discount_pct >= 50 ? 'var(--sage)' : 'var(--gold)'
    var rem = Math.max(0, m.friends - friendsCount)
    var txt = reached
      ? '<span style="color:var(--sage)">Hito alcanzado! Codigo enviado a tu email</span>'
      : 'Faltan <strong style="color:var(--text)">' + rem + ' amigos</strong> para desbloquear'
    return '<div style="margin-bottom:18px">'
      + '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">'
      + '<div style="display:flex;align-items:center;gap:10px">'
      + '<div style="font-size:20px">' + (reached ? '\u2705' : '\uD83D\uDD12') + '</div>'
      + '<div>'
      + '<div style="font-size:14px;font-weight:700;color:' + (reached ? color : 'var(--text)') + '">'
      + m.friends + ' amigos &rarr; <span style="color:' + color + '">' + m.discount_pct + '% descuento tasacion</span>'
      + '</div>'
      + '<div style="font-size:11.5px;color:var(--text3);margin-top:2px">' + txt + '</div>'
      + '</div></div>'
      + '<div style="font-family:DM Mono,monospace;font-size:22px;font-weight:700;color:' + color + '">' + m.discount_pct + '%</div>'
      + '</div>'
      + '<div style="height:8px;background:var(--line);border-radius:4px;overflow:hidden">'
      + '<div style="width:' + (reached ? 100 : pct) + '%;height:100%;background:' + color + ';border-radius:4px;transition:width .8s"></div>'
      + '</div>'
      + '<div style="display:flex;justify-content:space-between;margin-top:4px;font-size:10.5px;color:var(--text3)">'
      + '<span>' + friendsCount + ' amigos</span><span>Meta: ' + m.friends + '</span>'
      + '</div></div>'
  }).join('')
  return '<div class="card" style="margin-bottom:16px">'
    + '<div class="card-header"><div class="card-title">Hitos de descuento en tasacion</div></div>'
    + '<div class="card-body">' + rows + '</div>'
    + '</div>'
}

async function renderReferralPanel(container) {
  if (!container) return
  container.innerHTML = '<div class="loading-center" style="padding:24px"><div class="spinner"></div></div>'

  let d = null
  try { d = await callReferralFn('get_my_code', { user_id: USER?.id }) } catch(e) {}
  if (!d || !d.success) {
    container.innerHTML = '<div style="padding:20px;color:var(--text3);font-size:13px;text-align:center">No se pudo cargar el programa de referidos. <button class="btn btn-ghost btn-sm" onclick="renderReferralPanel()">Reintentar</button></div>'
    return
  }

  const rc   = d.referral_code
  const invs = d.invitations || []
  const link = `${window.location.origin}/?ref=${rc.code}`
  const remaining = rc.max_uses - rc.uses_count
  const statusMap = { registered: '⏳ Registrado', qualified: '✅ Primer análisis', rewarded: '🎁 Recompensa activa' }
  const statusColor = { registered: 'var(--text3)', qualified: 'var(--amber)', rewarded: 'var(--sage)' }

  container.innerHTML = `
    <!-- Hero: tu código ──────────────────────────────────────── -->
    <div style="background:linear-gradient(135deg,rgba(200,146,58,.1),rgba(200,146,58,.04));border:1px solid rgba(200,146,58,.25);border-radius:14px;padding:24px;margin-bottom:16px">
      <div style="font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:1.5px;margin-bottom:12px">🎁 Tu código personal de referidos</div>
      
      <!-- Código grande ──────── -->
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;flex-wrap:wrap">
        <div style="font-family:DM Mono,monospace;font-size:32px;font-weight:700;color:var(--gold);letter-spacing:4px">${rc.code}</div>
        <button onclick="navigator.clipboard.writeText('${rc.code}').then(()=>notify('✅ Código copiado'))"
          style="padding:7px 14px;background:rgba(200,146,58,.15);border:1px solid rgba(200,146,58,.3);color:var(--gold);border-radius:8px;font-size:12px;cursor:pointer;font-family:DM Sans,sans-serif">
          📋 Copiar código
        </button>
      </div>

      <!-- Link para compartir ── -->
      <div style="background:var(--raised);border:1px solid var(--line2);border-radius:8px;padding:10px 14px;display:flex;align-items:center;gap:10px;margin-bottom:14px;flex-wrap:wrap">
        <span style="font-size:12px;color:var(--text3);font-family:DM Mono,monospace;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${link}</span>
        <button onclick="navigator.clipboard.writeText('${link}').then(()=>notify('✅ Enlace copiado'))"
          style="padding:5px 12px;background:var(--surface);border:1px solid var(--line2);color:var(--text2);border-radius:6px;font-size:11.5px;cursor:pointer;white-space:nowrap;flex-shrink:0;font-family:DM Sans,sans-serif">
          Copiar link
        </button>
      </div>

      <!-- Botones de share ──── -->
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button onclick="shareReferralWhatsApp('${rc.code}', '${link}')"
          style="padding:8px 14px;background:rgba(37,211,102,.12);border:1px solid rgba(37,211,102,.25);color:#25d366;border-radius:8px;font-size:12.5px;cursor:pointer;font-family:DM Sans,sans-serif">
          💬 WhatsApp
        </button>
        <button onclick="shareReferralEmail('${rc.code}', '${link}')"
          style="padding:8px 14px;background:rgba(200,146,58,.1);border:1px solid rgba(200,146,58,.2);color:var(--gold);border-radius:8px;font-size:12.5px;cursor:pointer;font-family:DM Sans,sans-serif">
          ✉️ Email
        </button>
        <button onclick="navigator.share && navigator.share({title:'TasaIA - Tasador con IA',text:'Prueba TasaIA gratis con mi código ${rc.code}',url:'${link}'}).catch(()=>{})"
          style="padding:8px 14px;background:rgba(61,142,240,.1);border:1px solid rgba(61,142,240,.2);color:var(--sky);border-radius:8px;font-size:12.5px;cursor:pointer;font-family:DM Sans,sans-serif">
          📤 Compartir
        </button>
      </div>
    </div>

    <!-- Stats ────────────────────────────────────────────────── -->
    <div style="display:flex;gap:10px;margin-bottom:16px;flex-wrap:wrap">
      ${[
        [`${rc.uses_count} / ${rc.max_uses}`, 'Invitaciones usadas', 'var(--gold)'],
        [`${rc.rewards_earned}`, 'Recompensas obtenidas', 'var(--sage)'],
        [`${remaining}`, 'Invitaciones restantes', remaining>0?'var(--sky)':'var(--coral)'],
      ].map(([v,l,c]) => `
        <div style="flex:1;min-width:90px;background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:14px;text-align:center">
          <div style="font-family:'Cormorant Garamond',Georgia,serif;font-size:26px;font-weight:700;color:${c}">${v}</div>
          <div style="font-size:10.5px;color:var(--text3);margin-top:2px">${l}</div>
        </div>`).join('')}
    </div>

    <!-- Barra de progreso hitos tasación ───────────────────────── -->
    ${renderMilestoneProgress(d.next_milestones, rc.rewards_earned || 0)}

    <!-- Cómo funciona ─────────────────────────────────────────── -->
    <div class="card" style="margin-bottom:16px">
      <div class="card-header"><div class="card-title">🎁 ¿Cómo funciona el programa?</div></div>
      <div class="card-body" style="padding:14px 18px">
        <div style="display:flex;flex-direction:column;gap:0">
          ${[
            ['1', 'Comparte tu código o enlace personal', 'Mándalo por WhatsApp, email o redes sociales a cualquier persona interesada en inmuebles'],
            ['2', 'Tu contacto se registra en TasaIA', 'Cuando usen tu código al registrarse, quedan vinculados a ti automáticamente'],
            ['3', 'Hacen su primer análisis de anuncio', 'En cuanto completen su primer análisis, la recompensa se activa'],
            ['4', 'Recibes tu recompensa automáticamente', 'Cada amigo: 10 análisis + Informe Pro + 3 meses Skillback. Al llegar a 5 amigos: 25% dto. tasación. Al llegar a 10 amigos: 50% dto. tasación'],
          ].map(([n,t,d]) => `
            <div style="display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-bottom:1px solid var(--line)">
              <div style="width:26px;height:26px;border-radius:50%;background:var(--gold);color:#000;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:1px">${n}</div>
              <div>
                <div style="font-size:13.5px;font-weight:600;color:var(--text);margin-bottom:3px">${t}</div>
                <div style="font-size:12px;color:var(--text3);line-height:1.5">${d}</div>
              </div>
            </div>`).join('')}
        </div>
        
        <!-- Recompensa highlight ─── -->
        <div style="background:rgba(200,146,58,.07);border:1px solid rgba(200,146,58,.2);border-radius:10px;padding:14px;margin-top:14px">
          <div style="font-size:12px;font-weight:700;color:var(--gold);margin-bottom:10px">🎁 POR CADA AMIGO QUE SE CUALIFIQUE</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
            ${[['📊','10 análisis','de anuncios gratis'],['📄','Informe Pro','incluido'],['🎓','3 meses Skillback','aprendizaje online']].map(([e,t,s])=>`
              <div style="background:var(--raised);border:1px solid var(--line);border-radius:8px;padding:10px 12px;flex:1;min-width:80px;text-align:center">
                <div style="font-size:18px;margin-bottom:4px">${e}</div>
                <div style="font-size:12px;font-weight:600;color:var(--text)">${t}</div>
                <div style="font-size:10px;color:var(--text3)">${s}</div>
              </div>`).join('')}
          </div>
          <!-- Hitos tasación -->
          <div style="font-size:11px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.8px;margin-bottom:8px">🏛️ DESCUENTO EN TASACIÓN HOMOLOGADA — HITOS</div>
          <div style="display:flex;gap:8px">
            <div style="flex:1;background:var(--raised);border:1px solid rgba(200,146,58,.3);border-radius:8px;padding:12px;text-align:center">
              <div style="font-size:10px;color:var(--text3);margin-bottom:4px">5 AMIGOS</div>
              <div style="font-family:'Cormorant Garamond',Georgia,serif;font-size:28px;font-weight:700;color:var(--gold)">25%</div>
              <div style="font-size:10px;color:var(--text3)">descuento tasación</div>
            </div>
            <div style="display:flex;align-items:center;color:var(--text3);font-size:18px">→</div>
            <div style="flex:1;background:var(--raised);border:1px solid rgba(46,184,122,.3);border-radius:8px;padding:12px;text-align:center">
              <div style="font-size:10px;color:var(--text3);margin-bottom:4px">10 AMIGOS</div>
              <div style="font-family:'Cormorant Garamond',Georgia,serif;font-size:28px;font-weight:700;color:var(--sage)">50%</div>
              <div style="font-size:10px;color:var(--text3)">descuento tasación</div>
            </div>
          </div>
          <div style="margin-top:8px;font-size:11px;color:var(--text3)">⚡ Los códigos de descuento se generan automáticamente al alcanzar el hito y llegan a tu email.</div>
        </div>
      </div>
    </div>

    <!-- Lista de invitados ─────────────────────────────────────── -->
    <div class="card">
      <div class="card-header">
        <div class="card-title">👥 Mis invitaciones (${invs.length})</div>
      </div>
      ${invs.length ? `
        <div>
          ${invs.map(inv => {
            const sc = statusColor[inv.status] || 'var(--text3)'
            const sl = statusMap[inv.status] || inv.status
            const d = new Date(inv.registered_at).toLocaleDateString('es-ES',{day:'2-digit',month:'2-digit',year:'2-digit'})
            return `<div style="display:flex;align-items:center;gap:12px;padding:12px 18px;border-bottom:1px solid var(--line)">
              <div style="width:32px;height:32px;border-radius:50%;background:rgba(200,146,58,.12);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;color:var(--gold);flex-shrink:0">
                ${(inv.referred_name||inv.referred_email||'?').slice(0,1).toUpperCase()}
              </div>
              <div style="flex:1;min-width:0">
                <div style="font-size:13px;font-weight:500;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${inv.referred_name||inv.referred_email||'Usuario anónimo'}</div>
                <div style="font-size:11px;color:var(--text3)">Registrado el ${d}</div>
              </div>
              <div style="text-align:right;flex-shrink:0">
                <span style="font-size:11.5px;font-weight:600;color:${sc};background:${sc}1a;border:1px solid ${sc}33;padding:2px 8px;border-radius:8px">${sl}</span>
                ${inv.status==='rewarded'&&inv.reward_promo_code?`
                  <div style="font-size:10px;color:var(--text3);margin-top:3px;font-family:DM Mono,monospace">${inv.reward_promo_code}</div>
                  ${inv.skillback_code?`<div style="font-size:10px;color:var(--sky);margin-top:2px;font-family:DM Mono,monospace">🎓 ${inv.skillback_code}</div>`:''}
                `:'' }
              </div>
            </div>`
          }).join('')}
        </div>
      ` : `
        <div class="card-body" style="text-align:center;padding:32px">
          <div style="font-size:32px;margin-bottom:10px">📨</div>
          <div style="font-size:14px;color:var(--text2);margin-bottom:6px">Aún no has invitado a nadie</div>
          <div style="font-size:12px;color:var(--text3)">¡Comparte tu código y empieza a ganar recompensas!</div>
        </div>
      `}
    </div>`
}

function shareReferralWhatsApp(code, link) {
  const text = encodeURIComponent(`¡Prueba TasaIA gratis! Es un tasador inmobiliario con IA que analiza pisos en segundos. Regístrate con mi código ${code} → ${link}`)
  window.open(`https://wa.me/?text=${text}`, '_blank')
}

function shareReferralEmail(code, link) {
  const subj = encodeURIComponent(`Te invito a probar TasaIA — tasador con IA`)
  const body = encodeURIComponent(`Hola,\n\nTe invito a probar TasaIA, un tasador inmobiliario con inteligencia artificial que analiza pisos en segundos y detecta si están caros o baratos.\n\nRegístrate gratis con mi código ${code} en: ${link}\n\n¡Un saludo!`)
  window.location.href = `mailto:?subject=${subj}&body=${body}`
}

