// ══════════════════════════════════════════════════════════════════════════════
// SISTEMA DE ASEQUIBILIDAD FINANCIERA — TasaIA
// ══════════════════════════════════════════════════════════════════════════════

// ── Lógica local de asequibilidad (no requiere backend) ─────────────────────

function calcAffordabilityLocal(totalIncomeNet, profile) {
  const rate        = (profile.mortgage_rate_pct || 3.5) / 100 / 12
  const years       = (profile.mortgage_years || 25) * 12
  const finPct      = (profile.financing_pct || 80) / 100
  // Obligaciones financieras reales (Banco de España solo cuenta estas):
  // préstamos + tarjetas. El alquiler actual NO cuenta (lo reemplaza la hipoteca)
  const financialDebts = (profile.expense_loans_month || 0) + (profile.expense_credit_cards || 0)
  // Gastos de vida (para calcular disponible real, NO para el ratio bancario)
  const livingCosts = (profile.expense_other_fixed || 0) + (profile.family_monthly_expenses || 0)
  const savings     = profile.savings_for_purchase || profile.savings_total || 0
  const familyExp   = profile.family_monthly_expenses || 0

  // Regla bancaria española: max 35% deuda/ingresos SOLO con obligaciones financieras
  const maxDebtMonth   = totalIncomeNet * 0.35
  const maxMortgageFee = maxDebtMonth - financialDebts
  // Para el texto informativo usamos el ratio real incluyendo todo
  const debts = financialDebts

  // Calcular precio máximo desde la cuota máxima
  let maxSafe = 0
  let maxStretch = 0
  if (maxMortgageFee > 0 && rate > 0) {
    const maxLoan = maxMortgageFee * (Math.pow(1 + rate, years) - 1) / (rate * Math.pow(1 + rate, years))
    maxSafe = Math.round(maxLoan / finPct)
  }
  // Stretch: hasta 40% de ratio (límite bancario duro)
  const maxDebtStretch = totalIncomeNet * 0.40
  const maxMortgageStretch = maxDebtStretch - debts
  if (maxMortgageStretch > 0 && rate > 0) {
    const maxLoanStretch = maxMortgageStretch * (Math.pow(1 + rate, years) - 1) / (rate * Math.pow(1 + rate, years))
    maxStretch = Math.round(maxLoanStretch / finPct)
  }

  // Limitar por ahorros disponibles (necesitas 20% + 10% gastos = 30% del precio)
  // Solo limitar si el usuario tiene datos de ahorros (savings > 0)
  if (savings > 0) {
    const maxByEntrada = Math.round(savings / 0.30)
    const maxByEntradaStretch = Math.round(savings / 0.25)
    maxSafe    = Math.min(maxSafe, maxByEntrada)
    maxStretch = Math.min(maxStretch, maxByEntradaStretch)
  }

  // Score financiero general
  // Ratio deuda financiera (el que mide el banco)
  const currentDebtRatio = financialDebts / totalIncomeNet * 100
  // Disponible real tras todos los gastos
  const disposable = totalIncomeNet - financialDebts - livingCosts
  let score = 100
  score -= Math.max(0, currentDebtRatio - 10) * 2  // penalizar deudas actuales
  score -= (disposable < 800 ? (800 - disposable) / 20 : 0)
  score = Math.round(Math.max(0, Math.min(100, score)))

  const level = maxMortgageFee <= 0 ? 'inviable' :
                currentDebtRatio > 35 ? 'al_limite' :
                (debts > totalIncomeNet * 0.20 ? 'ajustada' :
                (disposable < 600 ? 'ajustada' : 'holgada'))

  return { maxSafe, maxStretch, level, score, maxMortgageFee: Math.round(maxMortgageFee), debts, currentDebtRatio: Math.round(currentDebtRatio) }
}

// ── Evaluar asequibilidad de un precio concreto ──────────────────────────────

function evalAffordability(price, profile) {
  const totalIncome = (profile.income_net_month_1 || 0) + (profile.income_net_month_2 || 0) + (profile.income_other_month || 0)
  if (totalIncome <= 0) return null  // sin datos financieros

  const rate      = (profile.mortgage_rate_pct || 3.5) / 100 / 12
  const years     = (profile.mortgage_years || 25) * 12
  const finPct    = (profile.financing_pct || 80) / 100
  const debts     = (profile.expense_loans_month || 0) + (profile.expense_credit_cards || 0) + (profile.expense_other_fixed || 0)
  const savings   = profile.savings_for_purchase || profile.savings_total || 0
  const familyExp = profile.family_monthly_expenses || 0
  const members   = 1 + (profile.children_count || 0) + (profile.dependent_adults || 0)

  // Cálculo hipoteca
  const loanAmount = price * finPct
  const entryNeeded = price * (1 - finPct) + price * 0.10  // entrada + gastos compra (ITP, notaría...)
  let mortgageFee = 0
  if (rate > 0) {
    mortgageFee = loanAmount * (rate * Math.pow(1 + rate, years)) / (Math.pow(1 + rate, years) - 1)
  } else {
    mortgageFee = loanAmount / years
  }

  const totalDebt = debts + mortgageFee
  const debtRatio = totalDebt / totalIncome * 100
  const disposable = totalIncome - mortgageFee - debts - familyExp
  const savingsGap = Math.max(0, entryNeeded - savings)
  const monthlyGap = disposable

  // Normas de saneamiento financiero (Banco de España + buenas prácticas)
  const rules = []
  const warnings = []

  // Regla 1: Ratio deuda/ingresos ≤ 35% (norma bancaria)
  if (debtRatio > 45) {
    rules.push(`⛔ Ratio deuda/ingresos: ${Math.round(debtRatio)}% — supera el límite bancario del 45%`)
  } else if (debtRatio > 35) {
    rules.push(`⚠️ Ratio deuda/ingresos: ${Math.round(debtRatio)}% — supera el recomendable 35%`)
  } else {
    rules.push(`✓ Ratio deuda/ingresos: ${Math.round(debtRatio)}% — dentro del límite bancario`)
  }

  // Regla 2: Entrada disponible
  if (savingsGap > 0) {
    rules.push(`⛔ Entrada insuficiente: necesitas ${Math.round(entryNeeded).toLocaleString('es-ES')}€, tienes ${Math.round(savings).toLocaleString('es-ES')}€ — faltan ${Math.round(savingsGap).toLocaleString('es-ES')}€`)
  } else {
    rules.push(`✓ Tienes suficiente para la entrada (${Math.round(entryNeeded).toLocaleString('es-ES')}€ necesarios)`)
  }

  // Regla 3: Renta disponible tras hipoteca
  const minDisposable = 400 + (members - 1) * 250  // mínimo vital por miembro
  if (disposable < minDisposable) {
    rules.push(`⚠️ Renta disponible tras hipoteca: ${Math.round(disposable)}€/mes — por debajo del mínimo recomendado (${minDisposable}€ para ${members} personas)`)
  } else {
    rules.push(`✓ Renta disponible tras hipoteca: ${Math.round(disposable).toLocaleString('es-ES')}€/mes`)
  }

  // Regla 4: Cuota no más de 30% ingresos (recomendación conservadora)
  const mortgagePct = mortgageFee / totalIncome * 100
  if (mortgagePct > 40) {
    warnings.push(`La cuota hipotecaria (${Math.round(mortgageFee)}€/mes) representa el ${Math.round(mortgagePct)}% de tus ingresos — muy elevado`)
  } else if (mortgagePct > 30) {
    warnings.push(`La cuota hipotecaria supera el 30% de ingresos — ajustado`)
  }

  // Regla 5: Deudas actuales previas
  if (debts > totalIncome * 0.15) {
    warnings.push(`Deudas actuales (${Math.round(debts)}€/mes) ya consumen el ${Math.round(debts/totalIncome*100)}% de ingresos antes de la hipoteca`)
  }

  // Nivel de asequibilidad
  let level, isAffordable, verdict, icon
  if (savingsGap > 0 || debtRatio > 45) {
    level = 'inviable'; isAffordable = false; icon = '🔴'
    verdict = 'Fuera de tu capacidad financiera actual'
  } else if (debtRatio > 35 || disposable < minDisposable) {
    level = 'al_limite'; isAffordable = false; icon = '🟠'
    verdict = 'En el límite — riesgo financiero real'
  } else if (debtRatio > 28 || mortgagePct > 30) {
    level = 'ajustada'; isAffordable = true; icon = '🟡'
    verdict = 'Viable pero ajustado — poco margen'
  } else {
    level = 'holgada'; isAffordable = true; icon = '🟢'
    verdict = 'Dentro de tu capacidad financiera'
  }

  // Mensaje si es curiosidad (inviable pero el usuario lo está mirando igualmente)
  let curiosityMsg = null
  if (!isAffordable) {
    curiosityMsg = level === 'inviable' && savingsGap > 0
      ? `Si estás mirando por curiosidad, está bien explorar 😊 — pero recuerda que con los ahorros actuales te faltan ${Math.round(savingsGap).toLocaleString('es-ES')}€ de entrada para este precio. Puede tener sentido si planeas vender antes o ahorrar ${Math.round(savingsGap/12).toLocaleString('es-ES')}€/mes durante ${Math.round(savingsGap/Math.max(1,(totalIncome-debts-familyExp)*0.3))} meses.`
      : `Si estás mirando por curiosidad está bien, pero con este precio tu ratio de endeudamiento sería del ${Math.round(debtRatio)}%, lo que dificultaría la aprobación hipotecaria. Los bancos suelen rechazar ratios superiores al 40%.`
  }

  return {
    isAffordable, level, verdict, icon,
    mortgageFee: Math.round(mortgageFee),
    loanAmount: Math.round(loanAmount),
    entryNeeded: Math.round(entryNeeded),
    debtRatio: Math.round(debtRatio * 10) / 10,
    disposable: Math.round(disposable),
    savingsGap: Math.round(savingsGap),
    monthlyGap: Math.round(monthlyGap),
    mortgagePct: Math.round(mortgagePct),
    rules, warnings, curiosityMsg,
    totalIncome: Math.round(totalIncome)
  }
}

// ── Render del banner de asequibilidad en análisis de anuncios ───────────────

function renderAffordabilityBanner(price, containerId, profile) {
  const el = document.getElementById(containerId)
  if (!el || !profile) return

  const result = evalAffordability(price, profile)
  if (!result) {
    el.innerHTML = `<div style="background:var(--raised);border-radius:10px;padding:12px 16px;font-size:12px;color:var(--text3);display:flex;align-items:center;gap:8px">
      <span>💡</span> Añade tu perfil financiero en <button data-nav="perfil" onclick="navigate(this.dataset.nav)" style="background:none;border:none;color:var(--sky);cursor:pointer;font-size:12px;text-decoration:underline;padding:0">Mi perfil</button> para ver si este piso está dentro de tu alcance.
    </div>`
    return
  }

  const colors = {
    holgada:   { bg: 'rgba(99,153,34,.08)',   border: '#639922', text: '#27500A' },
    ajustada:  { bg: 'rgba(239,159,39,.08)',  border: '#EF9F27', text: '#633806' },
    al_limite: { bg: 'rgba(224,86,66,.08)',   border: '#E24B4A', text: '#791F1F' },
    inviable:  { bg: 'rgba(224,86,66,.12)',   border: '#E24B4A', text: '#791F1F' },
  }
  const c = colors[result.level] || colors.ajustada

  el.innerHTML = `
  <div style="background:${c.bg};border:1px solid ${c.border};border-radius:10px;padding:14px 16px;margin-bottom:14px">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
      <div style="display:flex;align-items:center;gap:8px">
        <span style="font-size:16px">${result.icon}</span>
        <div>
          <div style="font-size:13px;font-weight:600;color:${c.text}">${result.verdict}</div>
          <div style="font-size:11px;color:var(--text3);margin-top:1px">Calculado con tu perfil financiero</div>
        </div>
      </div>
      <div style="text-align:right;flex-shrink:0">
        <div style="font-size:18px;font-weight:700;color:${c.text}">${result.mortgageFee.toLocaleString('es-ES')}€/mes</div>
        <div style="font-size:10px;color:var(--text3)">cuota estimada</div>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px">
      <div style="background:var(--surface);border-radius:7px;padding:8px">
        <div style="font-size:10px;color:var(--text3)">Ratio deuda/ingreso</div>
        <div style="font-size:14px;font-weight:600;color:${result.debtRatio > 35 ? '#E24B4A' : result.debtRatio > 28 ? '#EF9F27' : '#639922'}">${result.debtRatio}%</div>
        <div style="font-size:10px;color:var(--text3)">límite banco: 35%</div>
      </div>
      <div style="background:var(--surface);border-radius:7px;padding:8px">
        <div style="font-size:10px;color:var(--text3)">Entrada necesaria</div>
        <div style="font-size:14px;font-weight:600;color:${result.savingsGap > 0 ? '#E24B4A' : '#639922'}">${result.entryNeeded.toLocaleString('es-ES')}€</div>
        <div style="font-size:10px;color:var(--text3)">${result.savingsGap > 0 ? '⚠️ Faltan ' + result.savingsGap.toLocaleString('es-ES') + '€' : '✓ Cubierta'}</div>
      </div>
      <div style="background:var(--surface);border-radius:7px;padding:8px">
        <div style="font-size:10px;color:var(--text3)">Renta disponible</div>
        <div style="font-size:14px;font-weight:600;color:${result.disposable < 500 ? '#E24B4A' : result.disposable < 1000 ? '#EF9F27' : '#639922'}">${result.disposable.toLocaleString('es-ES')}€/mes</div>
        <div style="font-size:10px;color:var(--text3)">tras hipoteca y gastos</div>
      </div>
    </div>

    ${result.rules.map(r => `<div style="font-size:11px;color:var(--text2);padding:2px 0">${r}</div>`).join('')}
    ${result.warnings.length > 0 ? result.warnings.map(w => `<div style="font-size:11px;color:#854F0B;padding:2px 0;margin-top:2px">⚠️ ${w}</div>`).join('') : ''}

    ${result.curiosityMsg ? `
    <div style="margin-top:10px;padding:10px 12px;background:var(--surface);border-radius:7px;border-left:3px solid ${c.border};font-size:12px;color:var(--text2);line-height:1.5">
      ${result.curiosityMsg}
    </div>` : ''}
  </div>`
}

// ── Preview en tiempo real en el formulario de perfil ────────────────────────

function updateAffordabilityPreview() {
  const el = document.getElementById('afford-preview')
  if (!el) return

  const inc1 = Number(document.getElementById('bp-inc1')?.value) || 0
  const inc2 = Number(document.getElementById('bp-inc2')?.value) || 0
  const incOther = Number(document.getElementById('bp-incother')?.value) || 0
  const total = inc1 + inc2 + incOther
  if (total < 100) { el.style.display = 'none'; return }

  const profile = {
    income_net_month_1: inc1, income_net_month_2: inc2, income_other_month: incOther,
    expense_loans_month: Number(document.getElementById('bp-loans')?.value) || 0,
    expense_credit_cards: Number(document.getElementById('bp-cards')?.value) || 0,
    expense_other_fixed: Number(document.getElementById('bp-otherfixed')?.value) || 0,
    family_monthly_expenses: Number(document.getElementById('bp-familyexp')?.value) || 0,
    savings_total: Number(document.getElementById('bp-savings')?.value) || 0,
    savings_for_purchase: (Number(document.getElementById('bp-savings')?.value) || 0) +
      (document.getElementById('bp-sellprop')?.value !== 'no' ? (Number(document.getElementById('bp-sellval')?.value)||0) * 0.85 : 0),
    mortgage_rate_pct: Number(document.getElementById('bp-rate')?.value) || 3.5,
    mortgage_years: Number(document.getElementById('bp-years')?.value) || 25,
    financing_pct: Number(document.getElementById('bp-fin')?.value) || 80,
  }

  const afford = calcAffordabilityLocal(total, profile)
  const budgetEl = document.getElementById('bp-budget')
  if (budgetEl && !budgetEl.value) budgetEl.value = afford.maxSafe

  const levelColors = {
    holgada:   { bg: 'rgba(99,153,34,.08)',  border: '#639922', text: '#27500A', label: 'Capacidad holgada' },
    ajustada:  { bg: 'rgba(239,159,39,.08)', border: '#EF9F27', text: '#633806', label: 'Capacidad ajustada' },
    al_limite: { bg: 'rgba(224,86,66,.08)',  border: '#E24B4A', text: '#791F1F', label: 'Capacidad al límite' },
    inviable:  { bg: 'rgba(224,86,66,.12)',  border: '#E24B4A', text: '#791F1F', label: 'Situación inviable' },
  }
  const c = levelColors[afford.level] || levelColors.ajustada

  el.style.display = ''
  el.innerHTML = `
  <div style="background:${c.bg};border:1px solid ${c.border};border-radius:10px;padding:14px 16px">
    <div style="font-size:12px;font-weight:600;color:${c.text};margin-bottom:10px">
      Tu capacidad de compra estimada
    </div>
    <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:10px">
      <div style="background:var(--surface);border-radius:7px;padding:10px">
        <div style="font-size:10px;color:var(--text3);margin-bottom:3px">Precio máximo recomendado</div>
        <div style="font-size:20px;font-weight:700;color:${c.text}">${Math.round(afford.maxSafe).toLocaleString('es-ES')}€</div>
        <div style="font-size:10px;color:var(--text3)">Con ratio deuda ≤ 35%</div>
      </div>
      <div style="background:var(--surface);border-radius:7px;padding:10px">
        <div style="font-size:10px;color:var(--text3);margin-bottom:3px">Precio máximo posible</div>
        <div style="font-size:20px;font-weight:700;color:var(--text2)">${Math.round(afford.maxStretch).toLocaleString('es-ES')}€</div>
        <div style="font-size:10px;color:var(--text3)">Con ratio hasta 40% (al límite)</div>
      </div>
    </div>
    <div style="display:flex;gap:16px;font-size:12px;flex-wrap:wrap">
      <div><span style="color:var(--text3)">Cuota máxima segura: </span><span style="color:${c.text};font-weight:500">${afford.maxMortgageFee.toLocaleString('es-ES')}€/mes</span></div>
      <div><span style="color:var(--text3)">Deudas actuales/ingresos: </span><span style="color:${afford.currentDebtRatio > 20 ? '#E24B4A' : '#639922'};font-weight:500">${afford.currentDebtRatio}%</span></div>
    </div>
    ${afford.level === 'al_limite' || afford.level === 'al_limite' || afford.level === 'inviable' ? `
    <div style="margin-top:8px;font-size:11px;color:#791F1F">
      ${afford.maxMortgageFee <= 0
        ? '⚠️ Tus deudas financieras actuales superan el límite bancario (35%). Reducir préstamos o tarjetas aumentaría tu capacidad hipotecaria.'
        : `⚠️ Capacidad hipotecaria ajustada. Cuota máxima disponible: ${Math.max(0,afford.maxMortgageFee).toLocaleString('es-ES')}€/mes.`}
    </div>` : ''}
  </div>`
}

// ── Helpers de UI del perfil ──────────────────────────────────────────────────

function updateFamilyFields() {
  const sit = document.getElementById('bp-sit')?.value
  const inc2wrap = document.getElementById('bp-inc2-wrap')
  if (inc2wrap) inc2wrap.style.display = ['pareja_sin_hijos','familia_joven','familia_numerosa'].includes(sit) ? '' : 'none'
}

function updateSellField() {
  const val = document.getElementById('bp-sellprop')?.value
  const wrap = document.getElementById('bp-sellval-wrap')
  if (wrap) wrap.style.display = val !== 'no' ? '' : 'none'
  updateAffordabilityPreview()
}

// ── Integración con renderAnalizar — inyectar banner de asequibilidad ─────────

const _origRenderAnalisisResult = typeof renderAnalisisResult === 'function' ? renderAnalisisResult : null

async function checkAndInjectAffordability(price, containerId) {
  if (!price || price <= 0) return
  try {
    const profile = await fn('buyer-profile').catch(() => null)
    if (!profile) return
    renderAffordabilityBanner(price, containerId, profile)
  } catch(e) { /* silencioso */ }
}

// ── Packs de documentos y tasador oficial ──────────────────────────────────

async function loadDocCreditsStatus() {
  const el = document.getElementById('doc-credits-status')
  if (!el || !USER?.id) return
  try {
    const { data: credits } = await supabase.from('doc_credits')
      .select('credits_total,credits_used').eq('user_id', USER.id).limit(1)
    const c = credits?.[0]
    if (c && c.credits_total > 0) {
      const left = c.credits_total - c.credits_used
      el.innerHTML = `<div style="background:rgba(200,146,58,.1);border:1px solid rgba(200,146,58,.25);border-radius:8px;padding:8px 12px;display:flex;align-items:center;justify-content:space-between">
        <span style="font-size:12px;color:var(--gold)">Créditos disponibles</span>
        <span style="font-size:16px;font-weight:700;color:var(--gold)">${left}</span>
      </div>`
    }
  } catch(e) {}
}

function buyDocPack(packId, packName, price) {
  showConfirmModal(
    `Comprar ${packName}`,
    `${fmtEur(price)} · Pago único · Los créditos no caducan`,
    `Pagar ${fmtEur(price)}`,
    async () => {
      try {
        const { data, error } = await fn('create-checkout', {data: {
            type: 'doc_pack',
            pack_id: packId,
            price_eur: price,
            success_url: window.location.origin + '/?doc_pack_purchased=true',
            cancel_url: window.location.origin,
          }})
        if (error || !data?.checkout_url) throw new Error('Stripe pendiente de activar')
        window.location.href = data.checkout_url
      } catch(e) {
        notify('⚠️ Pago disponible próximamente. Pack reservado.')
      }
    }
  )
}

function requestTasadorOficial() {
  // Modal de solicitud de tasador
  const existing = document.getElementById('tasador-modal-overlay')
  if (existing) existing.remove()

  const overlay = document.createElement('div')
  overlay.id = 'tasador-modal-overlay'
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:2000;display:flex;align-items:center;justify-content:center;padding:20px'
  overlay.innerHTML = `
  <div style="background:var(--surface);border-radius:16px;padding:24px;width:100%;max-width:480px;border:1px solid var(--line2)">
    <div style="font-size:16px;font-weight:700;color:var(--cream);margin-bottom:6px">🏛️ Tasación oficial — 149€</div>
    <div style="font-size:12px;color:var(--text3);margin-bottom:20px">Tasador colegiado · Validez legal · Resultado en 48–72h</div>

    <div class="field-row" style="margin-bottom:12px">
      <div class="field">
        <label>Nombre completo</label>
        <input type="text" id="tas-name" name="name" autocomplete="name" placeholder="Tu nombre" value="${USER?.user_metadata?.full_name || ''}">
      </div>
      <div class="field">
        <label>Teléfono de contacto</label>
        <input type="tel" id="tas-phone" name="tel" autocomplete="tel" inputmode="tel" placeholder="+34 6XX XXX XXX">
      </div>
    </div>

    <div class="field" style="margin-bottom:12px">
      <label>Dirección exacta del inmueble</label>
      <input type="text" id="tas-address" name="street-address" autocomplete="street-address" inputmode="text" placeholder="Calle, número, piso, ciudad">
    </div>

    <div class="field" style="margin-bottom:12px">
      <label>Finalidad de la tasación</label>
      <select id="tas-purpose">
        <option value="hipoteca">Hipoteca / Refinanciación</option>
        <option value="herencia">Herencia / Donación</option>
        <option value="divorcio">Divorcio / Separación</option>
        <option value="declaracion_hacienda">Declaración Hacienda / Plusvalía</option>
        <option value="venta">Referencia para venta</option>
        <option value="otro">Otro</option>
      </select>
    </div>

    <div class="field" style="margin-bottom:20px">
      <label>Fecha preferida (orientativa)</label>
      <input type="date" id="tas-date" name="preferred-date" autocomplete="off" min="${new Date().toISOString().split('T')[0]}">
    </div>

    <div style="display:flex;gap:10px">
      <button onclick="document.getElementById('tasador-modal-overlay').remove()" style="flex:1;padding:11px;background:var(--raised);border:1px solid var(--line2);color:var(--text2);border-radius:9px;cursor:pointer">Cancelar</button>
      <button onclick="submitTasadorRequest()" style="flex:1;padding:11px;background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;border:none;border-radius:9px;cursor:pointer;font-weight:600">Solicitar y pagar 149€</button>
    </div>
  </div>`
  overlay.onclick = e => { if (e.target === overlay) overlay.remove() }
  document.body.appendChild(overlay)
}

async function submitTasadorRequest() {
  const name    = document.getElementById('tas-name')?.value?.trim()
  const phone   = document.getElementById('tas-phone')?.value?.trim()
  const address = document.getElementById('tas-address')?.value?.trim()
  const purpose = document.getElementById('tas-purpose')?.value
  const date    = document.getElementById('tas-date')?.value

  if (!name || !phone || !address) {
    notify('Por favor rellena nombre, teléfono y dirección')
    return
  }

  try {
    // Guardar solicitud en BD
    await supabase.from('appraiser_requests').insert({
      user_id:         USER.id,
      contact_name:    name,
      contact_phone:   phone,
      address:         address,
      purpose:         purpose,
      preferred_date:  date || null,
      status:          'pending',
      amount_paid_eur: 149,
    })
    document.getElementById('tasador-modal-overlay')?.remove()
    notify('✅ Solicitud recibida. Te contactaremos en menos de 24h para confirmar el tasador y la fecha.')
  } catch(e) {
    notify('Error al enviar solicitud: ' + e.message)
  }
}

// Cargar créditos de documentos al entrar en el perfil

