// ══════════════════════════════════════════════════════════════════════
//  PÁGINA DE PRECIOS — Todo incluido 9,90€/mes
// ══════════════════════════════════════════════════════════════════════
function renderPricingPage(mc) {
  if (!mc) mc = document.getElementById('main-content')
  if (!mc) return

  mc.innerHTML = `
  <div class="view" style="max-width:860px;margin:0 auto">
    <div class="view-head">
      <div class="view-title">💎 Planes</div>
      <div class="view-sub">Elige lo que necesitas · Sin permanencia · Cancela cuando quieras</div>
    </div>

    <!-- OFERTA DESTACADA: TODO INCLUIDO -->
    <div style="margin-bottom:24px;padding:28px 24px;background:rgba(200,146,58,.07);border:2px solid rgba(200,146,58,.4);border-radius:18px;text-align:center;position:relative">
      <div style="position:absolute;top:-13px;left:50%;transform:translateX(-50%);background:var(--gold);color:#1a1814;font-size:11px;font-weight:700;padding:4px 16px;border-radius:20px;letter-spacing:.5px">MÁS POPULAR</div>
      <div style="font-size:28px;margin-bottom:8px">⭐</div>
      <div style="font-family:Cormorant Garamond,serif;font-size:32px;font-weight:700;color:var(--gold);margin-bottom:4px">Todo Incluido</div>
      <div style="font-size:14px;color:var(--text2);margin-bottom:18px">Acceso completo a toda la plataforma · Sin límites · Sin sorpresas</div>
      <div style="font-family:DM Mono,monospace;font-size:48px;font-weight:700;color:var(--cream);margin-bottom:4px">9,90<span style="font-size:24px">€</span></div>
      <div style="font-size:13px;color:var(--text3);margin-bottom:22px">al mes · sin permanencia · cancela cuando quieras</div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;margin-bottom:22px;text-align:left">
        ${[
          ['✅','Valoraciones de inmuebles','Ilimitadas con Supercalculadora IA'],
          ['✅','Análisis de anuncios','Todos los portales: Idealista, Fotocasa...'],
          ['✅','Informes PDF','Descargables, para cada operación'],
          ['✅','Módulo de rentabilidad','ROI, hipoteca, fiscalidad'],
          ['✅','Exteriores & parking','Análisis por orientación y tipología'],
          ['✅','Índice INE histórico','Evolución de precios desde compra'],
          ['✅','Calculadora hipotecaria','Cuota, escenarios, amortización'],
          ['✅','Mr. House sin límites','Agente IA en cada paso'],
          ['✅','Alertas de mercado','Oportunidades en tu zona'],
          ['✅','Análisis comprar vs alquilar','Break-even, coste mensual, veredicto'],
        ].map(([ico,t,s])=>`
        <div style="display:flex;align-items:flex-start;gap:8px;padding:8px 10px;background:rgba(46,184,122,.06);border-radius:8px">
          <span style="font-size:14px;flex-shrink:0">${ico}</span>
          <div>
            <div style="font-size:12px;font-weight:600;color:var(--text)">${t}</div>
            <div style="font-size:11px;color:var(--text3)">${s}</div>
          </div>
        </div>`).join('')}
      </div>

      <button class="btn btn-primary" style="font-size:15px;padding:14px 36px;border-radius:10px;width:100%;max-width:320px"
        data-checkout="pro_mensual" onclick="checkout(this.dataset.checkout)">
        Suscribirme — 9,90€/mes
      </button>
      <div style="font-size:11px;color:var(--text3);margin-top:8px">Sin tarjeta de crédito hasta confirmar · Cancela desde perfil</div>
    </div>

    <!-- ANÁLISIS DE CONTRATO — SECCIÓN DESTACADA -->
    <div style="margin-bottom:28px">
      <div style="font-size:12px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:1px;margin-bottom:14px">🤝 Análisis de contrato y negociación</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px">
        ${[
          {id:'analisis_pro_contrato', label:'Análisis PRO', price:'12,90', badge:'', color:'var(--gold)',
           items:['Tabla completa de escenarios','Score 0–100 del encargo','Impuestos reales + neto final','Cláusula parking incluida']},
          {id:'negociacion_pro_plus', label:'Negociación PRO+', price:'24,90', badge:'RECOMENDADO', color:'var(--sage)',
           items:['Todo el Análisis PRO','Contraoferta lista (8 secciones)','Email en 4 versiones + WhatsApp','Justificación con 6 argumentos']},
          {id:'pack_completo_contrato', label:'Pack Completo', price:'29,90', badge:'MEJOR VALOR', color:'var(--coral)',
           items:['Todo PRO + todo PRO+','Acceso 60 días ilimitado','Seguimiento de contraoferta','Ajuste si hay nueva propuesta']},
        ].map(p=>`
        <div style="padding:18px;background:var(--raised);border:1.5px solid ${p.badge==='RECOMENDADO'?'var(--sage)':p.badge==='MEJOR VALOR'?'rgba(231,76,60,.35)':'var(--line)'};border-radius:14px;position:relative;display:flex;flex-direction:column">
          ${p.badge?`<div style="position:absolute;top:-11px;left:16px;background:${p.badge==='RECOMENDADO'?'var(--sage)':'var(--coral)'};color:#fff;font-size:9px;font-weight:700;padding:3px 10px;border-radius:20px;letter-spacing:.7px">${p.badge}</div>`:''}
          <div style="font-size:13px;font-weight:700;color:${p.color};margin-bottom:6px">${p.label}</div>
          <div style="font-family:DM Mono,monospace;font-size:28px;font-weight:700;color:var(--cream);margin-bottom:12px">${p.price}<span style="font-size:14px">€</span></div>
          <div style="flex:1;margin-bottom:14px">
            ${p.items.map(i=>`<div style="display:flex;align-items:flex-start;gap:6px;margin-bottom:5px;font-size:12px;color:var(--text2)"><span style="color:var(--sage);flex-shrink:0;margin-top:1px">✓</span>${i}</div>`).join('')}
          </div>
          <button class="btn btn-primary btn-sm" onclick="checkout('${p.id}')" style="width:100%;background:${p.badge==='RECOMENDADO'?'var(--sage)':'var(--surface3)'};border-color:${p.color}">
            Activar — ${p.price}€
          </button>
        </div>`).join('')}
      </div>
    </div>

    <!-- PLANES DE PAGO ÚNICO -->
    <div style="font-size:12px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:1px;margin-bottom:12px">O paga solo lo que uses</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-bottom:24px">
      ${[
        {id:'owner_basic', emoji:'🏠', name:'Valorar mi piso', price:'5,99€', desc:'Valoración completa + PDF. Un único piso.', badge:''},
        {id:'buyer_single', emoji:'🔍', name:'Analizar un anuncio', price:'4,49€', desc:'1 análisis de portal + informe + negociación.', badge:''},
        {id:'buyer_pack5_pro', emoji:'📦', name:'Pack 5 análisis', price:'9,67€', desc:'5 análisis completos con PDF. 1,93€/ud.', badge:'AHORRO'},
        {id:'buyer_pack10_pro', emoji:'📦', name:'Pack 10 análisis', price:'18,67€', desc:'10 análisis + PDF. 1,87€/ud — el más económico.', badge:'MÁS ECONÓMICO'},
        {id:'tenant_basic', emoji:'🤔', name:'¿Comprar o alquilar?', price:'2,17€', desc:'Análisis break-even + PDF + veredicto.', badge:''},
        {id:'alerts_monthly', emoji:'🔔', name:'Alertas de zona', price:'2,17€/mes', desc:'Avisos cuando baja el precio en tu zona.', badge:''},
      ].map(p=>`
      <div style="padding:16px;background:var(--raised);border:1px solid var(--line);border-radius:12px;display:flex;flex-direction:column">
        ${p.badge?`<div style="font-size:10px;font-weight:700;color:var(--sage);margin-bottom:6px">${p.badge}</div>`:''}
        <div style="font-size:20px;margin-bottom:6px">${p.emoji}</div>
        <div style="font-size:13px;font-weight:600;color:var(--text);margin-bottom:3px">${p.name}</div>
        <div style="font-size:11px;color:var(--text3);flex:1;margin-bottom:10px">${p.desc}</div>
        <div style="display:flex;align-items:center;justify-content:space-between">
          <div style="font-family:DM Mono,monospace;font-size:16px;font-weight:700;color:var(--cream)">${p.price}</div>
          <button class="btn btn-ghost btn-sm" onclick="checkout('${p.id}')" style="font-size:12px">Comprar</button>
        </div>
      </div>`).join('')}
    </div>

    <!-- PLAN FREE -->
    <div style="padding:14px 18px;background:var(--raised);border:1px solid var(--line);border-radius:10px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:24px">
      <div>
        <div style="font-size:13px;font-weight:600;color:var(--text)">🎁 Plan gratuito</div>
        <div style="font-size:12px;color:var(--text3)">1 valoración básica + 3 análisis de anuncios · Sin tarjeta</div>
      </div>
      <div style="font-size:13px;font-weight:700;color:var(--sage)">Gratis para siempre</div>
    </div>

    <!-- PROFESIONALES -->
    <div style="font-size:12px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:1px;margin-bottom:12px">Para profesionales</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px">
      ${[
        {id:'agent_basic', name:'Starter', price:'21,75€/mes', ops:'10 ops/mes'},
        {id:'agent_pro',   name:'Pro',     price:'36,75€/mes', ops:'30 ops/mes + marca blanca'},
        {id:'agent_team',  name:'Team',    price:'51,75€/mes', ops:'60 ops/mes + equipo'},
        {id:'pro_advanced',name:'Agency',  price:'96,75€/mes', ops:'Ilimitado + API'},
      ].map(p=>`
      <div style="padding:14px;background:var(--raised);border:1px solid var(--line);border-radius:10px">
        <div style="font-size:12px;font-weight:600;color:var(--text);margin-bottom:2px">${p.name}</div>
        <div style="font-size:11px;color:var(--text3);margin-bottom:8px">${p.ops}</div>
        <div style="display:flex;align-items:center;justify-content:space-between">
          <div style="font-family:DM Mono,monospace;font-size:13px;font-weight:700;color:var(--cream)">${p.price}</div>
          <button class="btn btn-ghost btn-sm" onclick="checkout('${p.id}')" style="font-size:11px">Contratar</button>
        </div>
      </div>`).join('')}
    </div>

    <div style="margin-top:20px;padding:12px 16px;background:var(--raised);border-radius:8px;font-size:11px;color:var(--text3);text-align:center">
      💡 Todos los precios incluyen IVA · Pago seguro via Stripe · Facturas automáticas · Cancela en cualquier momento desde tu perfil
    </div>
  </div>`
}


// ── Toast de pago completado ──────────────────────────────────────────────────
function showPaymentSuccessToast(planId) {
  const PLAN_NAMES = {
    owner_basic: 'Valoración + Informe PDF',
    buyer_single: 'Análisis de anuncio',
    buyer_pack5_pro: 'Pack 5 análisis',
    buyer_pack10_pro: 'Pack 10 análisis',
    pro_mensual: 'Todo Incluido',
    tenant_basic: 'Comprar vs Alquilar',
    alerts_monthly: 'Alertas de zona',
    agent_basic: 'Profesional Starter',
    agent_pro: 'Profesional Pro',
    agent_team: 'Profesional Team',
    pro_advanced: 'Profesional Agency',
  }
  const planName = PLAN_NAMES[planId] || planId || 'tu plan'
  const isSub = ['pro_mensual','alerts_monthly','agent_basic','agent_pro','agent_team','pro_advanced'].includes(planId)

  // Show success modal
  let modal = document.getElementById('payment-success-modal')
  if (!modal) { modal = document.createElement('div'); modal.id = 'payment-success-modal'; document.body.appendChild(modal) }
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.85);z-index:4000;display:flex;align-items:center;justify-content:center;padding:20px'
  modal.innerHTML = `
  <div style="background:var(--deep);border:1.5px solid rgba(46,184,122,.4);border-radius:18px;padding:32px 28px;width:100%;max-width:440px;text-align:center">
    <div style="font-size:56px;margin-bottom:16px">🎉</div>
    <div style="font-family:Cormorant Garamond,serif;font-size:26px;font-weight:700;color:var(--cream);margin-bottom:8px">¡Pago completado!</div>
    <div style="font-size:14px;color:var(--sage);font-weight:600;margin-bottom:6px">${planName}</div>
    <div style="font-size:13px;color:var(--text2);margin-bottom:24px;line-height:1.6">
      ${isSub ? 'Tu suscripción ya está activa. Tienes acceso completo a todas las funcionalidades.' : 'Tu crédito está listo. Puedes usarlo ahora mismo.'}
    </div>
    <button class="btn btn-primary" style="width:100%;padding:14px;font-size:14px;font-weight:700"
      onclick="document.getElementById('payment-success-modal').remove();navigate('valorar')">
      ✨ ${isSub ? 'Empezar a usar TasaIA' : 'Usar mi crédito ahora'}
    </button>
    <button class="btn btn-ghost btn-sm" style="margin-top:8px;width:100%"
      onclick="document.getElementById('payment-success-modal').remove()">
      Ver dashboard
    </button>
  </div>`
}


async function checkout(planId) {
  if (typeof window._tiEvent === 'function') window._tiEvent('checkout_intent', planId, { plan: planId })
  try {
    const r = await fn('checkout-v2', { method:'POST', body:JSON.stringify({ plan_id:planId, success_url:window.location.href+'?payment=success', cancel_url:window.location.href }) })
    if (typeof window._tiEvent==='function') window._tiEvent('checkout_start', null, {plan: planId||''})
    if (r.checkout_url) window.location.href = r.checkout_url
    else throw new Error(r.error||'Stripe no configurado aún')
  } catch(e) { notify('Para activar el pago: configura los price IDs de Stripe. Usa un código promo mientras tanto.') }
}
