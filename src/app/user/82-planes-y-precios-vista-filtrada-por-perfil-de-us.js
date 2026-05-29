// ══════════════════════════════════════════════════════════════════════════════
// PLANES Y PRECIOS — Vista filtrada por perfil de usuario
// ══════════════════════════════════════════════════════════════════════════════

async function renderPlanes(el) {
  if (!el) return
  el.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;padding:60px"><div class="spinner"></div></div>`

  try {
    // Cargar planes activos
    const { data: allPlans } = await supabase.from('plans').select('*').eq('active', true).order('sort_order')
    const plans = allPlans || []

    // Detectar estado de verificación del profesional
    const isVerifiedPro = USER?.user_metadata?.verification_status === 'verificado' ||
                           USER?.raw_user_meta_data?.verification_status === 'verificado'
    // También consultar en BD por si el metadata está desactualizado
    let verificationStatus = 'no_verificado'
    if (USER_TYPE === 'profesional') {
      const { data: verif } = await supabase.from('professional_verifications')
        .select('status').eq('user_id', USER.id).order('created_at', {ascending: false}).limit(1)
      verificationStatus = verif?.[0]?.status || 'no_verificado'
    }
    const proVerified = verificationStatus === 'verificado' || verificationStatus === 'auto_verified'

    // Separar por segmento
    const particularPlans = plans.filter(p => p.segment === 'particular' && p.billing !== 'free' && !p.id.startsWith('promo_'))
    const proPlans        = plans.filter(p => p.segment === 'professional' && !p.id.startsWith('wl_'))
    const wlPlans         = plans.filter(p => p.segment === 'professional' && p.id.startsWith('wl_'))
    const docPacks        = [] // se muestran siempre desde doc_extraction_packs

    // Cargar créditos de documentos del usuario
    const { data: docCredits } = await supabase.from('doc_credits').select('credits_total,credits_used').eq('user_id', USER.id).limit(1)
    const docLeft = docCredits?.[0] ? docCredits[0].credits_total - docCredits[0].credits_used : 0

    // Cargar packs de documentos
    const { data: docPacksData } = await supabase.from('doc_extraction_packs').select('*').eq('is_active', true).order('sort_order')
    const docPacksParticular = (docPacksData || []).filter(p => p.segment === 'particular')
    const docPacksPro        = (docPacksData || []).filter(p => p.segment === 'profesional')

    // ── RENDER ────────────────────────────────────────────────────────────────
    const isAdmin = IS_ADMIN
    const isPro   = USER_TYPE === 'profesional'
    const isPart  = !isPro && !isAdmin

    el.innerHTML = `
    <div class="view">
      <div class="view-head">
        <div class="view-title">💎 Planes y precios</div>
        <div class="view-sub">${
          isPro ? (proVerified
            ? 'Tienes acceso profesional verificado. También puedes usar los servicios de particular.'
            : 'Completa la verificación de agencia para desbloquear todos los planes profesionales.')
          : 'Todos los servicios disponibles para ti. Sin suscripción obligatoria.'
        }</div>
      </div>

      ${isPro && !proVerified ? `
      <!-- BANNER VERIFICACIÓN -->
      <div style="background:rgba(224,86,66,.08);border:1px solid rgba(224,86,66,.25);border-radius:12px;padding:14px 18px;margin-bottom:24px;display:flex;align-items:center;gap:14px">
        <div style="font-size:24px">🔒</div>
        <div style="flex:1">
          <div style="font-size:13px;font-weight:600;color:var(--coral);margin-bottom:3px">Planes profesionales bloqueados</div>
          <div style="font-size:12px;color:var(--text2)">Para acceder a los planes de agente y agencia necesitas verificar tu perfil profesional. Es automático si tu email corporativo y CIF son válidos.</div>
        </div>
        <button class="btn btn-primary btn-sm" onclick="navigate('verificacion')" style="flex-shrink:0">Verificar ahora →</button>
      </div>` : ''}

      ${/* ── SECCIÓN PROFESIONAL ── */isPro ? `
      <div style="margin-bottom:32px">
        <div style="font-size:15px;font-weight:700;color:var(--cream);margin-bottom:6px">Planes profesionales</div>
        <div style="font-size:12px;color:var(--text3);margin-bottom:16px">Suscripción mensual · Cancela cuando quieras · IVA no incluido</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px">
          ${proPlans.map(p => planCard(p, proVerified ? 'pro' : 'locked')).join('')}
        </div>
        ${!proVerified ? '' : `
        <div style="margin-top:16px">
          <div style="font-size:14px;font-weight:700;color:var(--cream);margin-bottom:6px">White-label / B2B</div>
          <div style="font-size:12px;color:var(--text3);margin-bottom:12px">Para agencias que quieren ofrecer TasaIA con su propia marca</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px">
            ${wlPlans.map(p => planCard(p, 'pro')).join('')}
          </div>
        </div>`}
      </div>` : ''}

      ${/* ── PACKS DOCUMENTOS PRO ── */ isPro && proVerified ? `
      <div style="margin-bottom:32px">
        <div style="font-size:15px;font-weight:700;color:var(--cream);margin-bottom:6px">📄 Packs de extracción de documentos — Profesional</div>
        <div style="font-size:12px;color:var(--text3);margin-bottom:16px">Sube escrituras, notas simples, IBI y cédulas. La IA extrae todos los datos. Coste mínimo por operación.</div>
        ${docLeft > 0 ? `<div style="background:rgba(200,146,58,.1);border:1px solid rgba(200,146,58,.25);border-radius:8px;padding:9px 14px;margin-bottom:12px;font-size:12px;color:var(--gold)">Tienes <strong>${docLeft}</strong> créditos de documentos disponibles</div>` : ''}
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px">
          ${docPacksPro.map(p => docPackCard(p)).join('')}
        </div>
      </div>` : ''}

      ${/* ── SERVICIOS DE PARTICULAR ── */`
      <div style="margin-bottom:32px">
        <div style="font-size:15px;font-weight:700;color:var(--cream);margin-bottom:4px">
          ${isPro ? (proVerified ? 'Servicios de particular (también disponibles para ti)' : '') : 'Servicios disponibles'}
        </div>
        ${isPro && !proVerified ? '' : `
        <div style="font-size:12px;color:var(--text3);margin-bottom:16px">
          ${isPro ? 'Como profesional verificado también puedes usar todos los servicios de particular.' : 'Pago único por servicio · No necesitas suscripción'}
        </div>

        <!-- Propietarios / Vendedores -->
        ${!isPro || proVerified ? `
        <div style="font-size:13px;font-weight:600;color:var(--gold);margin-bottom:10px;margin-top:8px">Si tienes un inmueble para vender o valorar</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;margin-bottom:20px">
          ${particularPlans.filter(p => p.id.startsWith('owner_') || p.id === 'tasador_oficial').map(p => planCard(p, 'particular')).join('')}
        </div>` : ''}

        <!-- Compradores -->
        ${!isPro || proVerified ? `
        <div style="font-size:13px;font-weight:600;color:var(--sky);margin-bottom:10px">Si estás buscando piso para comprar</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;margin-bottom:20px">
          ${particularPlans.filter(p => p.id.startsWith('buyer_') || p.id.startsWith('tenant_') || p.id === 'alerts_monthly').map(p => planCard(p, 'particular')).join('')}
        </div>` : ''}
        `}
      </div>`}

      ${/* ── PACKS DOCUMENTOS PARTICULAR ── */ !isPro || proVerified ? `
      <div style="margin-bottom:32px">
        <div style="font-size:15px;font-weight:700;color:var(--cream);margin-bottom:6px">📄 Packs de extracción de documentos</div>
        <div style="font-size:12px;color:var(--text3);margin-bottom:16px">Sube nota simple, escritura, IBI, cédula o certificado energético. La IA extrae todos los datos al instante.</div>
        ${docLeft > 0 ? `<div style="background:rgba(200,146,58,.1);border:1px solid rgba(200,146,58,.25);border-radius:8px;padding:9px 14px;margin-bottom:12px;font-size:12px;color:var(--gold)">Tienes <strong>${docLeft}</strong> créditos disponibles</div>` : ''}
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px">
          ${docPacksParticular.map(p => docPackCard(p)).join('')}
        </div>
      </div>` : ''}

      <!-- Tasador oficial — siempre visible si no es admin -->
      ${!isAdmin ? `
      <div style="background:linear-gradient(135deg,rgba(200,146,58,.06),rgba(200,146,58,.02));border:1px solid rgba(200,146,58,.2);border-radius:12px;padding:18px 20px;display:flex;gap:16px;align-items:flex-start">
        <div style="font-size:28px;flex-shrink:0">🏛️</div>
        <div style="flex:1">
          <div style="font-size:14px;font-weight:700;color:var(--cream);margin-bottom:4px">Tasación oficial con tasador colegiado</div>
          <div style="font-size:12px;color:var(--text2);margin-bottom:10px;line-height:1.6">Validez legal para hipotecas, herencias, divorcios y Hacienda. Tasador colegiado de nuestra red. <strong>Desde 149€</strong> — muy por debajo del mercado (250–400€). Resultado en 48–72h.</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
            <span style="font-size:11px;background:var(--surface);padding:3px 8px;border-radius:6px;color:var(--text3)">✓ Válida legalmente</span>
            <span style="font-size:11px;background:var(--surface);padding:3px 8px;border-radius:6px;color:var(--text3)">✓ Tasador colegiado</span>
            <span style="font-size:11px;background:var(--surface);padding:3px 8px;border-radius:6px;color:var(--text3)">✓ 48–72h</span>
            <span style="font-size:11px;background:var(--surface);padding:3px 8px;border-radius:6px;color:var(--text3)">✓ TasaIA hace el análisis previo</span>
          </div>
          <button class="btn btn-primary" onclick="requestTasadorOficial()">Solicitar tasación — 149€</button>
        </div>
      </div>` : ''}

    </div>`

  } catch(e) {
    el.innerHTML = `<div style="color:var(--coral);padding:40px;text-align:center">Error: ${e.message}</div>`
  }
}

// ── Card de plan individual ───────────────────────────────────────────────────
function planCard(plan, context) {
  const locked = context === 'locked'
  const price  = Number(plan.price_eur)
  const isPopular = ['buyer_pack5_pro','agent_pro','pro_25'].includes(plan.id)
  const isFree = price === 0

  const priceLabel = isFree ? 'Gratis'
    : plan.billing === 'monthly' ? `${price.toFixed(0).replace('.',',')}€/mes`
    : `${price.toString().replace('.',',')}€`

  const perOpLabel = plan.price_per_op_eur && !isFree
    ? `${Number(plan.price_per_op_eur).toFixed(2).replace('.',',')}€/op`
    : ''

  // Badges de lo que incluye
  const badges = []
  if (plan.has_pdf)           badges.push('PDF incluido')
  if (plan.has_white_label)   badges.push('White-label')
  if (plan.has_api)           badges.push('API')
  if (plan.valuations_limit)  badges.push(`${plan.valuations_limit} valoraciones`)
  if (plan.listings_limit)    badges.push(`${plan.listings_limit} análisis`)
  if (!plan.valuations_limit && !plan.listings_limit && plan.billing === 'monthly')
    badges.push('Operaciones ilimitadas')

  const accentColor = context === 'pro' ? 'var(--sage)' : context === 'locked' ? 'var(--text3)' : 'var(--gold)'
  const btnClass = locked ? 'btn btn-sm' : isPopular ? 'btn btn-primary btn-sm' : 'btn btn-sm'

  return `
  <div style="background:var(--raised);border-radius:12px;padding:16px;border:1px solid ${isPopular && !locked ? 'rgba(200,146,58,.35)' : 'var(--line)'};position:relative;${locked ? 'opacity:.55;pointer-events:none' : ''}">
    ${isPopular && !locked ? '<div style="position:absolute;top:-1px;left:50%;transform:translateX(-50%);background:var(--gold);color:#000;font-size:9px;font-weight:700;padding:2px 12px;border-radius:0 0 6px 6px;white-space:nowrap">MÁS POPULAR</div>' : ''}
    ${locked ? '<div style="position:absolute;top:10px;right:10px;font-size:14px">🔒</div>' : ''}

    <div style="font-size:13px;font-weight:700;color:var(--cream);margin-bottom:4px;margin-top:${isPopular ? '8px' : '0'}">${plan.name}</div>
    <div style="font-size:11px;color:var(--text3);margin-bottom:12px;line-height:1.4;min-height:32px">${plan.description_short || ''}</div>

    <div style="margin-bottom:12px">
      <span style="font-size:22px;font-weight:700;color:${accentColor}">${priceLabel}</span>
      ${perOpLabel ? `<span style="font-size:11px;color:var(--text3);margin-left:6px">${perOpLabel}</span>` : ''}
    </div>

    <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:14px">
      ${badges.map(b => `<span style="font-size:10px;background:var(--surface);color:var(--text3);padding:2px 7px;border-radius:5px">${b}</span>`).join('')}
    </div>

    <button class="${btnClass}" style="width:100%" onclick="buyPlan('${plan.id}','${plan.name}',${price},'${plan.billing}')">
      ${locked ? 'Verificar primero' : isFree ? 'Plan actual' : 'Contratar'}
    </button>
  </div>`
}

// ── Card de pack de documentos ────────────────────────────────────────────────
function docPackCard(pack) {
  const isPopular = pack.is_popular
  const price = Number(pack.price_eur)
  const perDoc = (price / pack.docs_included).toFixed(2).replace('.', ',')

  return `
  <div style="background:var(--raised);border-radius:10px;padding:14px;border:1px solid ${isPopular ? 'rgba(200,146,58,.35)' : 'var(--line)'};position:relative;text-align:center">
    ${isPopular ? '<div style="position:absolute;top:-1px;left:50%;transform:translateX(-50%);background:var(--gold);color:#000;font-size:9px;font-weight:700;padding:2px 10px;border-radius:0 0 5px 5px">POPULAR</div>' : ''}
    <div style="font-size:11px;color:var(--text3);margin-top:${isPopular ? '10px' : '0'};margin-bottom:4px">${pack.docs_included} documento${pack.docs_included > 1 ? 's' : ''}</div>
    <div style="font-size:20px;font-weight:700;color:${isPopular ? 'var(--gold)' : 'var(--cream)'};">${price.toFixed(2).replace('.',',')}€</div>
    <div style="font-size:10px;color:var(--text3);margin-bottom:12px">${perDoc}€/doc</div>
    <button class="${isPopular ? 'btn btn-primary btn-sm' : 'btn btn-sm'}" style="width:100%"
      onclick="buyDocPack('${pack.id}','${pack.name}',${price})">
      Comprar
    </button>
  </div>`
}

// ── Comprar plan (redirect a Stripe o notify si aún no activo) ────────────────
function buyPlan(planId, planName, price, billing) {
  if (planId === 'free' || price === 0) {
    notify('Ya tienes acceso al plan gratuito')
    return
  }
  showConfirmModal(
    `Contratar ${planName}`,
    `${billing === 'monthly' ? `${price}€/mes · cancela cuando quieras` : `Pago único de ${price}€`} · IVA no incluido`,
    `${billing === 'monthly' ? `Suscribir — ${price}€/mes` : `Pagar — ${price}€`}`,
    async () => {
      try {
        const { data, error } = await fn('create-checkout', {data: {
            plan_id: planId,
            success_url: window.location.origin + '/?plan_purchased=' + planId,
            cancel_url: window.location.origin,
          }})
        if (error || !data?.checkout_url) throw new Error('Stripe pendiente')
        window.location.href = data.checkout_url
      } catch(e) {
        notify('⚠️ Pago disponible próximamente. Tu solicitud ha quedado registrada.')
      }
    }
  )
}
