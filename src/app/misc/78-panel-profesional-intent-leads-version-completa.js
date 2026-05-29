// ══════════════════════════════════════════════════════════════════════
// PANEL PROFESIONAL — intent-leads (versión completa)
// ══════════════════════════════════════════════════════════════════════

async function renderIntentLeads(el) {
  el.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;padding:60px"><div class="spinner"></div></div>`
  try {
    // Cargar todo en paralelo
    const [packsRes, creditsRes, purchasesRes, myLeadsRes, availableRes] = await Promise.all([
      supabase.from('lead_packs').select('*').eq('is_active', true).order('price_eur'),
      supabase.from('lead_credits').select('*').eq('user_id', USER.id).limit(1),
      supabase.from('lead_pack_purchases').select('*,pack:pack_id(name,leads_included)').eq('user_id', USER.id).eq('status','active').order('created_at',{ascending:false}),
      supabase.from('lead_purchases').select(`*,lead:lead_id(owner_name,owner_phone,owner_email,district,estimated_value,owner_intent,owner_timeline,lead_tier,owner_user_id,consent_given_at,owner_phone_confirmed)`).eq('buyer_user_id', USER.id).eq('status','active').order('created_at',{ascending:false}),
      supabase.from('marketplace_leads').select(`id,district,estimated_value,owner_intent,owner_timeline,lead_tier,price_eur,max_buyers,purchased_by,expires_at,owner_user_id`).eq('status','available').limit(30),
    ])

    const packs      = packsRes.data || []
    const credits    = (creditsRes.data && creditsRes.data[0]) || { credits_total: 0, credits_used: 0, credits_expired: 0 }
    const packBought = purchasesRes.data || []
    const myLeads    = myLeadsRes.data || []
    const available  = availableRes.data || []

    const creditsLeft = (credits.credits_total || 0) - (credits.credits_used || 0) - (credits.credits_expired || 0)

    // Cargar intent scores de leads del marketplace
    const ownerIds = [...new Set([
      ...myLeads.map(p => p.lead?.owner_user_id),
      ...available.map(l => l.owner_user_id)
    ].filter(Boolean))]

    let scoresMap = {}
    if (ownerIds.length > 0) {
      const { data: scores } = await supabase.from('user_intent_scores')
        .select('user_id,intent_score,intent_level,intent_label,dominant_zone,analyses_last_7d,days_since_last_activity,alert_cooling,score_behavior,score_focus,score_interaction,score_decision,active_days_streak,has_valued_own_property,premium_reports_bought')
        .in('user_id', ownerIds)
      ;(scores || []).forEach(s => { scoresMap[s.user_id] = s })
    }

    const readyLeads = myLeads.filter(p => (scoresMap[p.lead?.owner_user_id]?.intent_score || 0) >= 70).length
    const avgScore   = myLeads.length > 0 ? Math.round(myLeads.reduce((a,p) => a + (scoresMap[p.lead?.owner_user_id]?.intent_score || 0), 0) / myLeads.length) : 0
    const totalInvested = myLeads.reduce((a, p) => a + (p.amount_eur || 0), 0) + packBought.reduce((a, p) => a + (p.amount_eur || 0), 0)

    // Ordenar marketplace por score desc
    const sortedAvailable = [...available].sort((a,b) => (scoresMap[b.owner_user_id]?.intent_score||0) - (scoresMap[a.owner_user_id]?.intent_score||0))

    el.innerHTML = `
    <div style="padding:20px 0">

      <!-- KPIs superiores -->
      <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:24px">
        <div style="background:var(--raised);border-radius:10px;padding:14px 16px">
          <div style="font-size:11px;color:var(--text3);margin-bottom:6px">Créditos disponibles</div>
          <div style="font-size:28px;font-weight:700;color:${creditsLeft > 0 ? 'var(--gold)' : 'var(--text3)'}">${creditsLeft}</div>
          <div style="font-size:11px;color:var(--text3);margin-top:3px">${credits.credits_total || 0} totales · ${credits.credits_used || 0} usados</div>
          ${creditsLeft > 0 ? `<div style="margin-top:8px;height:3px;background:var(--line);border-radius:2px"><div style="height:100%;width:${Math.min(100, Math.round(creditsLeft/Math.max(1,credits.credits_total)*100))}%;background:var(--gold);border-radius:2px"></div></div>` : ''}
        </div>
        <div style="background:var(--raised);border-radius:10px;padding:14px 16px">
          <div style="font-size:11px;color:var(--text3);margin-bottom:6px">Mis leads activos</div>
          <div style="font-size:28px;font-weight:700;color:var(--cream)">${myLeads.length}</div>
          <div style="font-size:11px;color:var(--text3);margin-top:3px">${readyLeads} listos para contactar</div>
          ${myLeads.length > 0 ? `<div style="margin-top:8px;height:3px;background:var(--line);border-radius:2px"><div style="height:100%;width:${Math.round(readyLeads/myLeads.length*100)}%;background:#639922;border-radius:2px"></div></div>` : ''}
        </div>
        <div style="background:var(--raised);border-radius:10px;padding:14px 16px">
          <div style="font-size:11px;color:var(--text3);margin-bottom:6px">Score medio</div>
          <div style="font-size:28px;font-weight:700;color:${avgScore >= 70 ? '#639922' : avgScore >= 40 ? '#EF9F27' : 'var(--text3)'}">${avgScore || '—'}</div>
          <div style="font-size:11px;color:var(--text3);margin-top:3px">Intent score promedio</div>
        </div>
        <div style="background:var(--raised);border-radius:10px;padding:14px 16px">
          <div style="font-size:11px;color:var(--text3);margin-bottom:6px">Inversión total</div>
          <div style="font-size:28px;font-weight:700;color:var(--cream)">${fmtEur(totalInvested)}</div>
          <div style="font-size:11px;color:var(--text3);margin-top:3px">${packBought.length} pack${packBought.length !== 1 ? 's' : ''} activo${packBought.length !== 1 ? 's' : ''}</div>
        </div>
      </div>

      <!-- Packs activos (si tiene) -->
      ${packBought.length > 0 ? `
      <div style="background:rgba(200,146,58,.06);border:1px solid rgba(200,146,58,.2);border-radius:12px;padding:14px 16px;margin-bottom:24px">
        <div style="font-size:12px;font-weight:600;color:var(--gold);margin-bottom:10px">Tus packs activos</div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          ${packBought.map(pp => `
          <div style="background:var(--raised);border-radius:8px;padding:10px 14px;flex:1;min-width:160px">
            <div style="font-size:13px;font-weight:600;color:var(--cream)">${pp.pack?.name || 'Pack'}</div>
            <div style="display:flex;align-items:center;gap:8px;margin-top:6px">
              <div style="font-size:22px;font-weight:700;color:var(--gold)">${pp.leads_total - pp.leads_used}</div>
              <div style="font-size:11px;color:var(--text3)">créditos<br>restantes</div>
            </div>
            <div style="margin-top:6px">${miniBar(pp.leads_total - pp.leads_used, pp.leads_total, '#c8923a')}</div>
            <div style="font-size:10px;color:var(--text3);margin-top:4px">${pp.leads_used}/${pp.leads_total} usados · ${pp.expires_at ? 'Expira ' + fmtDate(pp.expires_at) : 'Sin expiración'}</div>
          </div>`).join('')}
        </div>
      </div>` : ''}

      <!-- TABS -->
      <div style="display:flex;gap:4px;margin-bottom:20px;border-bottom:1px solid var(--line);padding-bottom:0" id="leads-tabs">
        <button onclick="switchLeadTab('marketplace',this)" class="lead-tab active" style="padding:8px 16px;font-size:13px;background:transparent;border:none;color:var(--cream);border-bottom:2px solid var(--gold);cursor:pointer;font-weight:600">
          Marketplace <span style="font-size:11px;background:rgba(200,146,58,.15);color:var(--gold);padding:1px 6px;border-radius:8px;margin-left:4px">${sortedAvailable.length}</span>
        </button>
        <button onclick="switchLeadTab('myleads',this)" class="lead-tab" style="padding:8px 16px;font-size:13px;background:transparent;border:none;color:var(--text2);border-bottom:2px solid transparent;cursor:pointer">
          Mis leads <span style="font-size:11px;background:var(--raised);color:var(--text3);padding:1px 6px;border-radius:8px;margin-left:4px">${myLeads.length}</span>
        </button>
        <button onclick="switchLeadTab('packs',this)" class="lead-tab" style="padding:8px 16px;font-size:13px;background:transparent;border:none;color:var(--text2);border-bottom:2px solid transparent;cursor:pointer">
          Packs y precios
        </button>
        <button onclick="switchLeadTab('facturas',this)" class="lead-tab" style="padding:8px 16px;font-size:13px;background:transparent;border:none;color:var(--text2);border-bottom:2px solid transparent;cursor:pointer">
          Mis facturas
        </button>
      </div>

      <!-- TAB: Marketplace -->
      <div id="tab-marketplace">
        <!-- Filtros -->
        <div style="display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap">
          <select id="filter-tier" onchange="filterLeadMarket()" style="font-size:12px;padding:5px 10px;background:var(--raised);border:1px solid var(--line2);color:var(--text2);border-radius:8px">
            <option value="">Todos los tiers</option>
            <option value="premium">Solo premium</option>
            <option value="cualificado">Cualificados</option>
            <option value="basico">Básicos</option>
          </select>
          <select id="filter-score" onchange="filterLeadMarket()" style="font-size:12px;padding:5px 10px;background:var(--raised);border:1px solid var(--line2);color:var(--text2);border-radius:8px">
            <option value="0">Cualquier score</option>
            <option value="70">Score 70+ (alto)</option>
            <option value="40">Score 40+ (medio)</option>
          </select>
          <select id="filter-intent" onchange="filterLeadMarket()" style="font-size:12px;padding:5px 10px;background:var(--raised);border:1px solid var(--line2);color:var(--text2);border-radius:8px">
            <option value="">Cualquier intención</option>
            <option value="vender_rapido">Venta urgente</option>
            <option value="mejor_precio">Mejor precio</option>
            <option value="alquilar">Alquiler</option>
          </select>
          <div style="flex:1"></div>
          <div style="font-size:12px;color:var(--text3);padding:5px 0">${sortedAvailable.length} leads disponibles</div>
        </div>

        <!-- Cards de leads -->
        <div id="market-leads-grid" style="display:flex;flex-direction:column;gap:10px">
          ${sortedAvailable.map(lead => {
            const score = scoresMap[lead.owner_user_id] || {}
            const s = score.intent_score || 0
            const buyers = Array.isArray(lead.purchased_by) ? lead.purchased_by.length : 0
            const spotsLeft = (lead.max_buyers || 3) - buyers
            const tag = intentTagline(s)
            const isHigh = s >= 70
            const isMid  = s >= 40

            // Pricing dinámico
            const basePrice = lead.price_eur || 20
            const canUsePack = creditsLeft > 0

            return `<div class="market-lead-card" data-tier="${lead.lead_tier}" data-score="${s}" data-intent="${lead.owner_intent||''}"
              style="background:var(--raised);border-radius:12px;padding:16px;border:1px solid ${isHigh ? 'rgba(99,153,34,.25)' : 'var(--line)'};position:relative;${spotsLeft <= 1 ? 'border-color:rgba(200,146,58,.3)' : ''}">

              ${isHigh ? '<div style="position:absolute;top:-1px;right:16px;background:#639922;color:#fff;font-size:10px;padding:2px 10px;border-radius:0 0 6px 6px;font-weight:600">ALTA INTENCIÓN</div>' : ''}
              ${spotsLeft <= 1 && spotsLeft > 0 ? '<div style="position:absolute;top:-1px;left:16px;background:#EF9F27;color:#000;font-size:10px;padding:2px 10px;border-radius:0 0 6px 6px;font-weight:600">ÚLTIMA PLAZA</div>' : ''}

              <div style="display:flex;gap:14px;align-items:flex-start">
                <!-- Score -->
                ${scoreCircle(s, 60)}

                <!-- Info principal -->
                <div style="flex:1;min-width:0">
                  <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
                    <div style="font-size:15px;font-weight:600;color:var(--cream)">${lead.district || 'Zona no especificada'}</div>
                    ${tierBadge(lead.lead_tier || 'basico')}
                  </div>
                  <div style="font-size:12px;color:${tag.color};font-weight:500;margin-bottom:8px">${tag.text}</div>

                  <!-- Datos del lead -->
                  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px">
                    <div style="background:var(--surface);border-radius:7px;padding:8px">
                      <div style="font-size:10px;color:var(--text3)">Valor estimado</div>
                      <div style="font-size:13px;font-weight:600;color:var(--cream)">${lead.estimated_value ? fmtEur(lead.estimated_value) : '—'}</div>
                    </div>
                    <div style="background:var(--surface);border-radius:7px;padding:8px">
                      <div style="font-size:10px;color:var(--text3)">Intención</div>
                      <div style="font-size:12px;font-weight:500;color:var(--text2)">${lead.owner_intent === 'vender_rapido' ? 'Venta urgente' : lead.owner_intent === 'mejor_precio' ? 'Mejor precio' : lead.owner_intent === 'alquilar' ? 'Alquiler' : 'Informándose'}</div>
                    </div>
                    <div style="background:var(--surface);border-radius:7px;padding:8px">
                      <div style="font-size:10px;color:var(--text3)">Plazo</div>
                      <div style="font-size:12px;font-weight:500;color:var(--text2)">${lead.owner_timeline === 'inmediato' ? 'Inmediato' : lead.owner_timeline === '3_meses' ? '3 meses' : lead.owner_timeline === '6_meses' ? '6 meses' : 'Sin urgencia'}</div>
                    </div>
                  </div>

                  <!-- Actividad del usuario (Intent breakdown) -->
                  ${s > 0 ? `
                  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
                    ${score.analyses_last_7d > 0 ? `<span style="font-size:11px;background:var(--surface);padding:2px 8px;border-radius:6px;color:var(--text3)">${score.analyses_last_7d} análisis esta semana</span>` : ''}
                    ${score.active_days_streak > 1 ? `<span style="font-size:11px;background:var(--surface);padding:2px 8px;border-radius:6px;color:var(--text3)">${score.active_days_streak} días seguidos activo</span>` : ''}
                    ${score.has_valued_own_property ? `<span style="font-size:11px;background:rgba(99,153,34,.1);padding:2px 8px;border-radius:6px;color:#3B6D11">Valoró su propiedad</span>` : ''}
                    ${score.premium_reports_bought > 0 ? `<span style="font-size:11px;background:rgba(99,153,34,.1);padding:2px 8px;border-radius:6px;color:#3B6D11">${score.premium_reports_bought} informe${score.premium_reports_bought>1?'s':''} premium</span>` : ''}
                    ${score.days_since_last_activity <= 1 ? `<span style="font-size:11px;background:rgba(200,146,58,.1);padding:2px 8px;border-radius:6px;color:var(--gold)">Activo hoy</span>` : ''}
                  </div>

                  <!-- Mini subscores -->
                  <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:10px">
                    ${[['Comportamiento',score.score_behavior,'#378ADD'],['Foco',score.score_focus,'#1D9E75'],['Interacción',score.score_interaction,'#EF9F27'],['Decisión',score.score_decision,'#D85A30']].map(([lbl,val,col]) => {
                      const v = Math.round(val||0)
                      return `<div style="background:var(--surface);border-radius:6px;padding:5px 7px">
                        <div style="font-size:9px;color:var(--text3)">${lbl}</div>
                        <div style="font-size:13px;font-weight:600;color:${col}">${v}</div>
                        ${miniBar(v,100,col)}
                      </div>`
                    }).join('')}
                  </div>` : '<div style="font-size:11px;color:var(--text3);margin-bottom:10px">Score no calculado aún</div>'}

                  <!-- Plazas y precio -->
                  <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
                    <div style="font-size:11px;color:var(--text3)">
                      ${spotsLeft > 0 ? `${spotsLeft} plaza${spotsLeft !== 1 ? 's' : ''} disponible${spotsLeft !== 1 ? 's' : ''}` : 'Sin plazas'}
                      ${Array.from({length: lead.max_buyers||3}).map((_,i) => `<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${i < buyers ? 'var(--text3)' : '#639922'};margin-left:3px"></span>`).join('')}
                    </div>
                    <div style="flex:1"></div>

                    ${spotsLeft > 0 ? `
                    <div style="display:flex;align-items:center;gap:8px">
                      ${canUsePack ? `
                      <button onclick="buyLeadWithCredit('${lead.id}','${lead.district||''}',${s})" style="padding:7px 14px;background:rgba(200,146,58,.15);border:1px solid rgba(200,146,58,.3);color:var(--gold);border-radius:8px;font-size:12px;font-weight:600;cursor:pointer">
                        Usar crédito
                      </button>` : ''}
                      <div>
                        <div style="font-size:18px;font-weight:700;color:${isHigh ? '#639922' : 'var(--cream)'}">
                          ${fmtEur(basePrice)}
                        </div>
                        <div style="font-size:10px;color:var(--text3);text-align:right">pago único</div>
                      </div>
                      <button onclick="buyLeadDirect('${lead.id}','${lead.district||''}',${basePrice},${s})" style="padding:7px 14px;background:${isHigh ? 'linear-gradient(135deg,var(--gold),var(--gold2))' : 'var(--surface)'};border:1px solid ${isHigh ? 'var(--gold)' : 'var(--line2)'};color:${isHigh ? '#000' : 'var(--text2)'};border-radius:8px;font-size:12px;font-weight:600;cursor:pointer">
                        Comprar →
                      </button>
                    </div>` : `<div style="font-size:12px;color:var(--text3);padding:7px 14px;background:var(--surface);border-radius:8px">Agotado</div>`}
                  </div>
                </div>
              </div>
            </div>`
          }).join('')}

          ${sortedAvailable.length === 0 ? `
          <div style="background:var(--raised);border-radius:12px;padding:48px;text-align:center;color:var(--text3)">
            No hay leads disponibles ahora mismo.<br>
            <span style="font-size:12px">Los leads se publican cuando propietarios y compradores activan su consentimiento.</span>
          </div>` : ''}
        </div>
      </div>

      <!-- TAB: Mis leads -->
      <div id="tab-myleads" style="display:none">
        ${myLeads.length === 0 ? `
        <div style="background:var(--raised);border-radius:12px;padding:48px;text-align:center;color:var(--text3)">
          Aún no has comprado ningún lead.<br>
          <button onclick="switchLeadTab('marketplace',document.querySelector('.lead-tab'))" style="margin-top:12px;padding:8px 20px;background:var(--gold);color:#000;border:none;border-radius:8px;cursor:pointer;font-weight:600">Ver marketplace →</button>
        </div>` :
        myLeads.map(p => {
          const lead = p.lead || {}
          const score = scoresMap[lead.owner_user_id] || {}
          const s = score.intent_score || 0
          const tag = intentTagline(s)
          const hasContact = !!lead.consent_given_at && lead.owner_phone_confirmed
          const isReady = s >= 70

          return `
          <div style="background:var(--raised);border-radius:12px;padding:16px;margin-bottom:12px;border:1px solid ${isReady ? 'rgba(99,153,34,.2)' : 'var(--line)'}">
            <div style="display:flex;gap:14px;align-items:flex-start">
              ${scoreCircle(s, 56)}
              <div style="flex:1;min-width:0">

                <!-- Header -->
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap">
                  <div style="font-size:14px;font-weight:600;color:var(--cream)">${lead.district || 'Zona no especificada'}</div>
                  ${tierBadge(lead.lead_tier || 'basico')}
                  <div style="font-size:11px;color:${tag.color}">${tag.text}</div>
                  <div style="flex:1"></div>
                  <div style="font-size:11px;color:var(--text3)">Comprado ${fmtDate(p.created_at)}</div>
                </div>

                <!-- Datos del lead -->
                <div style="display:flex;gap:16px;flex-wrap:wrap;margin-bottom:12px">
                  ${lead.estimated_value ? `<span style="font-size:12px;color:var(--text2)">💰 ${fmtEur(lead.estimated_value)}</span>` : ''}
                  <span style="font-size:12px;color:var(--text2)">🎯 ${lead.owner_intent === 'vender_rapido' ? 'Venta urgente' : lead.owner_intent === 'mejor_precio' ? 'Mejor precio' : 'Informándose'}</span>
                  ${score.analyses_last_7d > 0 ? `<span style="font-size:12px;color:var(--text2)">📊 ${score.analyses_last_7d} análisis/sem</span>` : ''}
                  <span style="font-size:12px;color:var(--text2)">📍 ${score.dominant_zone || lead.district || '—'}</span>
                </div>

                <!-- Contacto revelado -->
                ${hasContact ? `
                <div style="background:var(--surface);border-radius:8px;padding:12px;margin-bottom:12px">
                  <div style="font-size:11px;color:var(--text3);margin-bottom:6px">Datos de contacto verificados</div>
                  <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:center">
                    ${lead.owner_name ? `<span style="font-size:13px;font-weight:600;color:var(--cream)">${lead.owner_name}</span>` : ''}
                    ${lead.owner_phone ? `<a href="tel:${lead.owner_phone}" onclick="markLeadContacted('${p.id}')" style="font-size:13px;color:var(--sky);text-decoration:none;background:rgba(61,142,240,.1);padding:5px 12px;border-radius:8px">📞 ${lead.owner_phone}</a>` : ''}
                    ${lead.owner_email ? `<a href="mailto:${lead.owner_email}" style="font-size:12px;color:var(--sky);text-decoration:none">✉️ ${lead.owner_email}</a>` : ''}
                  </div>
                </div>` : `
                <div style="background:rgba(239,159,39,.07);border:1px solid rgba(239,159,39,.2);border-radius:8px;padding:10px 14px;margin-bottom:12px">
                  <div style="font-size:12px;color:#854F0B">⏳ Pendiente de confirmación por SMS del propietario</div>
                </div>`}

                <!-- Seguimiento del contacto -->
                <div style="display:flex;gap:8px;flex-wrap:wrap">
                  ${p.outcome === null ? `
                  <button onclick="markLeadOutcome('${p.id}','visita_realizada')" style="font-size:11px;padding:5px 12px;background:rgba(99,153,34,.12);color:#3B6D11;border:1px solid rgba(99,153,34,.25);border-radius:7px;cursor:pointer">✓ Visita</button>
                  <button onclick="markLeadOutcome('${p.id}','oferta_realizada')" style="font-size:11px;padding:5px 12px;background:rgba(61,142,240,.1);color:var(--sky);border:1px solid rgba(61,142,240,.2);border-radius:7px;cursor:pointer">💼 Oferta</button>
                  <button onclick="markLeadOutcome('${p.id}','operacion_cerrada')" style="font-size:11px;padding:5px 12px;background:rgba(200,146,58,.12);color:var(--gold);border:1px solid rgba(200,146,58,.25);border-radius:7px;cursor:pointer">🏆 Cerrado</button>
                  <button onclick="markLeadOutcome('${p.id}','no_contesta')" style="font-size:11px;padding:5px 12px;background:var(--surface);color:var(--text3);border:1px solid var(--line);border-radius:7px;cursor:pointer">No contesta</button>` :
                  `<div style="font-size:12px;padding:5px 12px;background:var(--surface);border-radius:7px;color:var(--text2)">Estado: <strong>${p.outcome?.replace(/_/g,' ')}</strong></div>`}
                  <div style="flex:1"></div>
                  ${p.guarantee_until && new Date(p.guarantee_until) > new Date() && !p.outcome ? `
                  <button onclick="requestLeadRefund('${p.id}')" style="font-size:11px;padding:5px 12px;background:rgba(224,86,66,.08);color:var(--coral);border:1px solid rgba(224,86,66,.2);border-radius:7px;cursor:pointer">Solicitar reembolso</button>` : ''}
                </div>
              </div>
            </div>
          </div>`
        }).join('')}
      </div>

      <!-- TAB: Packs -->
      <div id="tab-packs" style="display:none">
        <div style="margin-bottom:16px">
          <div style="font-size:13px;color:var(--text2);margin-bottom:6px">Los packs te dan créditos con descuento vs comprar leads individualmente. El precio por lead baja hasta un 40%.</div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px">
          ${packs.map(pack => {
            const isPopular = pack.is_popular
            const savings = pack.discount_pct > 0 ? `Ahorras ${pack.discount_pct}%` : null
            const pricePerLead = (pack.price_eur / pack.leads_included).toFixed(1)
            const tierLabels = (pack.lead_tiers || []).map(t => t === 'basico' ? 'Básicos' : t === 'cualificado' ? 'Cualificados' : 'Premium').join(' + ')

            return `
            <div style="background:var(--raised);border-radius:12px;padding:18px;border:${isPopular ? '2px solid var(--gold)' : '1px solid var(--line)'};position:relative;${isPopular ? 'box-shadow:0 0 0 4px rgba(200,146,58,.08)' : ''}">
              ${isPopular ? '<div style="position:absolute;top:-1px;left:50%;transform:translateX(-50%);background:var(--gold);color:#000;font-size:10px;font-weight:700;padding:2px 14px;border-radius:0 0 8px 8px">MÁS POPULAR</div>' : ''}
              <div style="font-size:14px;font-weight:700;color:var(--cream);margin-bottom:4px;margin-top:${isPopular?'10px':'0'}">${pack.name}</div>
              <div style="font-size:11px;color:var(--text3);margin-bottom:14px">${pack.description}</div>

              <!-- Precio -->
              <div style="margin-bottom:14px">
                <div style="font-size:30px;font-weight:700;color:${isPopular ? 'var(--gold)' : 'var(--cream)'}">
                  ${fmtEur(pack.price_eur)}
                </div>
                <div style="display:flex;align-items:center;gap:8px;margin-top:3px">
                  <span style="font-size:12px;color:var(--text3)">${fmtEur(pricePerLead)}/lead</span>
                  ${savings ? `<span style="font-size:11px;background:rgba(99,153,34,.15);color:#3B6D11;padding:1px 7px;border-radius:6px">${savings}</span>` : ''}
                </div>
              </div>

              <!-- Features -->
              <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:16px">
                <div style="display:flex;align-items:center;gap:7px;font-size:12px;color:var(--text2)">
                  <span style="color:#639922">✓</span> ${pack.leads_included} créditos de leads
                </div>
                <div style="display:flex;align-items:center;gap:7px;font-size:12px;color:var(--text2)">
                  <span style="color:#639922">✓</span> ${tierLabels}
                </div>
                ${pack.min_intent_score > 0 ? `
                <div style="display:flex;align-items:center;gap:7px;font-size:12px;color:var(--text2)">
                  <span style="color:#639922">✓</span> Intent Score mín. ${pack.min_intent_score}
                </div>` : ''}
                <div style="display:flex;align-items:center;gap:7px;font-size:12px;color:var(--text2)">
                  <span style="color:#639922">✓</span> Válido ${pack.validity_days} días
                </div>
                ${pack.id === 'enterprise' ? `
                <div style="display:flex;align-items:center;gap:7px;font-size:12px;color:var(--gold)">
                  <span>★</span> Account manager dedicado
                </div>
                <div style="display:flex;align-items:center;gap:7px;font-size:12px;color:var(--gold)">
                  <span>★</span> Acceso ilimitado al marketplace
                </div>` : ''}
              </div>

              <button onclick="buyPack('${pack.id}','${pack.name}',${pack.price_eur},${pack.leads_included})"
                style="width:100%;padding:10px;background:${isPopular ? 'linear-gradient(135deg,var(--gold),var(--gold2))' : 'var(--surface)'};border:1px solid ${isPopular ? 'var(--gold)' : 'var(--line2)'};color:${isPopular ? '#000' : 'var(--text2)'};border-radius:9px;font-size:13px;font-weight:600;cursor:pointer">
                ${pack.id === 'enterprise' ? 'Contactar →' : 'Comprar pack →'}
              </button>
            </div>`
          }).join('')}
        </div>
      </div>

      <!-- TAB: Facturas -->
      <div id="tab-facturas" style="display:none" id="facturas-container">
        <div id="facturas-list">
          <div class="spinner"></div>
        </div>
      </div>

    </div>`

    // Cargar facturas en background
    loadMyInvoices()

    // Guardar datos globales para filtros
    window._marketLeads = sortedAvailable
    window._marketScores = scoresMap

  } catch(e) {
    el.innerHTML = `<div style="color:var(--coral);padding:40px;text-align:center">Error: ${e.message}</div>`
  }
}

// Cambiar tab
function switchLeadTab(tab, btn) {
  ;['marketplace','myleads','packs','facturas'].forEach(t => {
    const el = document.getElementById(`tab-${t}`)
    if (el) el.style.display = t === tab ? '' : 'none'
  })
  document.querySelectorAll('.lead-tab').forEach(b => {
    b.style.color = 'var(--text2)'
    b.style.borderBottom = '2px solid transparent'
    b.style.fontWeight = '400'
  })
  if (btn) {
    btn.style.color = 'var(--cream)'
    btn.style.borderBottom = '2px solid var(--gold)'
    btn.style.fontWeight = '600'
  }
}

// Filtrar marketplace
function filterLeadMarket() {
  const tier   = document.getElementById('filter-tier')?.value || ''
  const score  = parseInt(document.getElementById('filter-score')?.value || '0')
  const intent = document.getElementById('filter-intent')?.value || ''

  document.querySelectorAll('.market-lead-card').forEach(card => {
    const cardTier   = card.dataset.tier || ''
    const cardScore  = parseInt(card.dataset.score || '0')
    const cardIntent = card.dataset.intent || ''

    const matchTier   = !tier   || cardTier === tier
    const matchScore  = cardScore >= score
    const matchIntent = !intent || cardIntent === intent

    card.style.display = (matchTier && matchScore && matchIntent) ? '' : 'none'
  })
}

// Cargar facturas
async function loadMyInvoices() {
  const el = document.getElementById('facturas-list')
  if (!el) return

  const { data: invoices } = await supabase.from('lead_invoices')
    .select('*').eq('user_id', USER.id).order('created_at', { ascending: false })

  if (!invoices || invoices.length === 0) {
    el.innerHTML = `<div style="background:var(--raised);border-radius:12px;padding:48px;text-align:center;color:var(--text3)">Aún no tienes facturas generadas.</div>`
    return
  }

  el.innerHTML = `
  <div style="background:var(--raised);border-radius:12px;overflow:hidden">
    <table style="width:100%;border-collapse:collapse;font-size:13px">
      <thead>
        <tr style="border-bottom:1px solid var(--line)">
          <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Nº Factura</th>
          <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Concepto</th>
          <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Fecha</th>
          <th style="text-align:right;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Total (IVA)</th>
          <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Estado</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        ${invoices.length === 0 ? `<tr><td colspan="8" style="text-align:center;padding:40px;color:var(--text3)">
                  <div style="font-size:28px;margin-bottom:8px">📭</div>
                  <div style="font-size:13px">No hay datos todavía — las filas aparecerán cuando haya actividad</div>
                </td></tr>` : invoices.map(inv => {
          const statusMap = { paid: ['Pagada','#639922','rgba(99,153,34,.1)'], pending: ['Pendiente','#EF9F27','rgba(239,159,39,.1)'], failed: ['Fallida','#E24B4A','rgba(224,86,66,.1)'], refunded: ['Reembolsada','#888780','rgba(136,135,128,.1)'] }
          const [slbl, scol, sbg] = statusMap[inv.status] || statusMap.pending
          const typeMap = { lead_single: 'Lead individual', lead_pack: 'Pack de leads', subscription: 'Suscripción' }
          return `<tr style="border-bottom:1px solid var(--line)">
            <td style="padding:10px 14px;color:var(--gold);font-family:monospace;font-size:12px">${inv.invoice_number || '—'}</td>
            <td style="padding:10px 14px;color:var(--text2)">${typeMap[inv.invoice_type] || inv.invoice_type}</td>
            <td style="padding:10px 14px;color:var(--text3)">${fmtDate(inv.created_at)}</td>
            <td style="padding:10px 14px;text-align:right;font-weight:600;color:var(--cream)">${fmtEur(inv.total_eur)}</td>
            <td style="padding:10px 14px"><span style="font-size:11px;padding:2px 8px;border-radius:8px;background:${sbg};color:${scol}">${slbl}</span></td>
            <td style="padding:10px 14px"><button class="btn btn-sm" onclick="downloadInvoice('${inv.id}')">PDF ↓</button></td>
          </tr>`
        }).join('')}
      </tbody>
    </table>
  </div>`
}

// Comprar lead con crédito
function buyLeadWithCredit(leadId, zone, score) {
  showConfirmModal(
    `Usar 1 crédito para el lead de ${zone}`,
    `Intent Score: ${score} · Se deducirá 1 crédito de tu saldo actual`,
    'Usar crédito',
    async () => {
      try {
        const { data, error } = await fn('buy-lead', {data: { lead_id: leadId, payment_method: 'credits' }})
        if (error) throw error
        notify('✅ Lead comprado con crédito. Contacto disponible en "Mis leads"')
        navigate('intent-leads')
      } catch(e) {
        notify('Error: ' + e.message)
      }
    }
  )
}

// Comprar lead con pago directo
function buyLeadDirect(leadId, zone, price, score) {
  showConfirmModal(
    `Comprar lead · ${zone}`,
    `Intent Score: ${score} · Precio: ${fmtEur(price)} · Garantía 72h`,
    `Pagar ${fmtEur(price)}`,
    async () => {
      try {
        const { data, error } = await fn('create-checkout', {data: {
            type: 'lead_single',
            lead_id: leadId,
            price_eur: price,
            success_url: window.location.origin + '/?lead_purchased=true',
            cancel_url: window.location.origin,
          }})
        if (error || !data?.checkout_url) throw new Error('Stripe pendiente de activar')
        if (typeof window._tiEvent==='function') window._tiEvent('checkout_start', null, {})
        if (data.checkout_url) window.location.href = data.checkout_url
      } catch(e) {
        notify('⚠️ Pago disponible mañana cuando se active Stripe. El lead queda reservado para ti.')
      }
    }
  )
}

// Comprar pack
function buyPack(packId, packName, price, leads) {
  if (packId === 'enterprise') {
    notify('Un account manager te contactará en 24h')
    return
  }
  showConfirmModal(
    `Comprar ${packName}`,
    `${leads} créditos de leads · ${fmtEur(price)} · IVA incluido`,
    `Pagar ${fmtEur(price)}`,
    async () => {
      try {
        const { data, error } = await fn('create-checkout', {data: {
            type: 'lead_pack',
            pack_id: packId,
            price_eur: price,
            success_url: window.location.origin + '/?pack_purchased=' + packId,
            cancel_url: window.location.origin,
          }})
        if (error || !data?.checkout_url) throw new Error('Stripe pendiente de activar')
        if (typeof window._tiEvent==='function') window._tiEvent('checkout_start', null, {})
        if (data.checkout_url) window.location.href = data.checkout_url
      } catch(e) {
        notify('⚠️ Pago disponible mañana cuando se active Stripe. Pack reservado.')
      }
    }
  )
}

// Modal de confirmación reutilizable
function showConfirmModal(title, desc, btnLabel, onConfirm) {
  const existing = document.getElementById('confirm-modal-overlay')
  if (existing) existing.remove()

  const overlay = document.createElement('div')
  overlay.id = 'confirm-modal-overlay'
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:2000;display:flex;align-items:center;justify-content:center;padding:20px'
  overlay.innerHTML = `
  <div style="background:var(--surface);border-radius:16px;padding:24px;width:100%;max-width:400px;border:1px solid var(--line2)">
    <div style="font-size:16px;font-weight:700;color:var(--cream);margin-bottom:8px">${title}</div>
    <div style="font-size:13px;color:var(--text2);margin-bottom:24px">${desc}</div>
    <div style="display:flex;gap:10px">
      <button onclick="document.getElementById('confirm-modal-overlay').remove()" style="flex:1;padding:11px;background:var(--raised);border:1px solid var(--line2);color:var(--text2);border-radius:9px;cursor:pointer;font-size:13px">Cancelar</button>
      <button id="confirm-btn" onclick="" style="flex:1;padding:11px;background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;border:none;border-radius:9px;cursor:pointer;font-size:13px;font-weight:600">${btnLabel}</button>
    </div>
  </div>`
  overlay.onclick = e => { if (e.target === overlay) overlay.remove() }
  document.getElementById('confirm-btn')?.addEventListener('click', () => {})
  document.body.appendChild(overlay)

  const btn = overlay.querySelector('#confirm-btn')
  btn.onclick = async () => {
    btn.innerHTML = '<div class="spinner" style="width:14px;height:14px;border-width:2px;margin:0 auto"></div>'
    btn.disabled = true
    await onConfirm()
    overlay.remove()
  }
}
