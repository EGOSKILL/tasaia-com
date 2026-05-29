// ═══════════════════════════════════════════════════════
//  INQUILINO — Análisis comprar vs alquilar
// ═══════════════════════════════════════════════════════
async function renderInquilino() {
  const mc = document.getElementById('main-content')
  showBubble('db-alex',
    '¿Estás pagando alquiler y te preguntas si merece la pena comprar? Introduce tu renta actual y los datos del piso que te interesa. Calculo el break-even, la hipoteca, todos los gastos y te digo con números exactos si comprar o seguir alquilando.',
    ['¿Qué es el break-even?','¿Cuánto necesito de entrada?']
  )

  mc.innerHTML = `
  <div class="view">
    <div class="view-head">
      <div class="view-title">🔑 ¿Comprar o seguir alquilando?</div>
      <div class="view-sub">Introduce tu situación actual y el piso que te interesa — Mr. House hace el análisis completo</div>
    </div>

    <!-- FORMULARIO -->
    <div class="g2" style="gap:14px;margin-bottom:16px">

      <!-- COLUMNA 1: Tu alquiler actual -->
      <div class="card">
        <div class="card-header">
          <div><div class="card-title">🏠 Tu alquiler actual</div><div class="card-sub">Lo que pagas ahora</div></div>
        </div>
        <div class="card-body">
          <div class="field">
            <label>Renta mensual *</label>
            <div style="position:relative">
              <input type="number" id="inq-rent" name="monthly-rent" autocomplete="off" inputmode="decimal" placeholder="1.200" style="background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:10px 40px 10px 12px;border-radius:9px;font-size:14px;width:100%;outline:none">
              <span style="position:absolute;right:12px;top:50%;transform:translateY(-50%);color:var(--text3);font-size:13px">€/mes</span>
            </div>
          </div>
          <div class="field">
            <label>Fianza pagada</label>
            <input type="number" id="inq-deposit" name="deposit" autocomplete="off" inputmode="decimal" placeholder="2.400"
              style="background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:9px;font-size:13px;width:100%;outline:none">
          </div>
          <div class="field">
            <label>Incremento anual esperado (%)</label>
            <select id="inq-increase" style="background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:9px;font-size:13px;width:100%;outline:none">
              <option value="2">2% (IPC bajo)</option>
              <option value="3" selected>3% (LAU máximo actual)</option>
              <option value="5">5% (zona tensionada sin regulación)</option>
              <option value="8">8% (mercado libre)</option>
            </select>
          </div>
          <div class="field">
            <label>Tipo de contrato</label>
            <select id="inq-lease" style="background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:9px;font-size:13px;width:100%;outline:none">
              <option value="indefinido">Indefinido (5 años mín.)</option>
              <option value="temporal">Temporal (&lt;12 meses)</option>
              <option value="nuevo">Nuevo contrato</option>
            </select>
          </div>
        </div>
      </div>

      <!-- COLUMNA 2: El piso que quieres comprar -->
      <div class="card">
        <div class="card-header">
          <div><div class="card-title">🏡 El piso que podrías comprar</div><div class="card-sub">Introduce los datos o pega una URL de anuncio</div></div>
        </div>
        <div class="card-body">
          <div class="field">
            <label>URL del anuncio (opcional)</label>
            <input type="url" id="inq-url" name="listing-url" autocomplete="url" inputmode="url" placeholder="https://www.habitaclia.com/comprar-piso-en-barcelona.htm"
              style="background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:9px;font-size:12px;width:100%;outline:none"
              onblur="prefillFromUrl()">
          </div>
          <div class="field">
            <label>Precio de compra *</label>
            <div style="position:relative">
              <input type="number" id="inq-price" name="asking-price" autocomplete="off" inputmode="decimal" placeholder="320.000"
                style="background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:10px 40px 10px 12px;border-radius:9px;font-size:14px;width:100%;outline:none">
              <span style="position:absolute;right:12px;top:50%;transform:translateY(-50%);color:var(--text3);font-size:13px">€</span>
            </div>
          </div>
          <div class="field-row">
            <div class="field">
              <label>Ciudad</label>
              <select id="inq-city" style="background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:9px;font-size:13px;width:100%;outline:none">
                <option>Barcelona</option><option>Madrid</option><option>Valencia</option>
                <option>San Sebastián</option><option>Zaragoza</option>
                <option disabled>──────</option>
                <option>París</option><option>Milán</option><option>Roma</option>
                <option>Venecia</option><option>Berlín</option>
              </select>
            </div>
            <div class="field">
              <label>m² útiles</label>
              <input type="number" id="inq-m2" name="built-area" autocomplete="off" inputmode="decimal" placeholder="75"
                style="background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:9px;font-size:13px;width:100%;outline:none">
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- FINANCIACIÓN -->
    <div class="card" style="margin-bottom:16px">
      <div class="card-header">
        <div><div class="card-title">💰 Tu situación financiera</div><div class="card-sub">Para calcular si puedes permitirte comprar ahora</div></div>
      </div>
      <div class="card-body">
        <div class="g2" style="gap:12px">
          <div class="field">
            <label>Ahorros disponibles para la entrada</label>
            <div style="position:relative">
              <input type="number" id="inq-savings" name="savings" autocomplete="off" inputmode="decimal" placeholder="80.000"
                style="background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:10px 40px 10px 12px;border-radius:9px;font-size:14px;width:100%;outline:none">
              <span style="position:absolute;right:12px;top:50%;transform:translateY(-50%);color:var(--text3);font-size:13px">€</span>
            </div>
          </div>
          <div class="field">
            <label>% a financiar con hipoteca</label>
            <select id="inq-financing" style="background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:9px;font-size:13px;width:100%;outline:none">
              <option value="70">70% (entrada 30%)</option>
              <option value="80" selected>80% (entrada 20%) — habitual</option>
              <option value="90">90% (entrada 10%) — jóvenes/1ª vivienda</option>
            </select>
          </div>
          <div class="field">
            <label>Tipo de interés hipoteca (TIN)</label>
            <select id="inq-rate" style="background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:9px;font-size:13px;width:100%;outline:none">
              <option value="3.0">3.0% (variable bajo)</option>
              <option value="3.5" selected>3.5% (fijo estándar 2025)</option>
              <option value="4.0">4.0% (fijo conservador)</option>
              <option value="4.5">4.5% (escenario subida)</option>
            </select>
          </div>
          <div class="field">
            <label>Plazo hipoteca</label>
            <select id="inq-years" style="background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:9px;font-size:13px;width:100%;outline:none">
              <option value="20">20 años</option>
              <option value="25" selected>25 años</option>
              <option value="30">30 años</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <button class="btn btn-primary" onclick="runTenantAnalysis()" style="width:100%;padding:16px;font-size:15px;margin-bottom:16px">
      🔑 Analizar: ¿Comprar o seguir alquilando? →
    </button>

    <!-- RESULTADO -->
    <div id="tenant-result" style="display:none"></div>
  </div>`
}

// Tips Mr. House para inquilino
function showInquilinoTip(field) {
  return // Popup eliminado
  const tips = {
    rent: { icon:'💳', title:'Renta mensual', tip:'Lo que pagas actualmente al mes de alquiler (sin incluir suministros, solo el alquiler). Es la base de comparación con la hipoteca.', donde:'Lo tienes en el contrato de arrendamiento o en el recibo bancario mensual.' },
    deposit: { icon:'🔐', title:'Fianza', tip:'El dinero que diste como fianza al entrar (normalmente 1-2 mensualidades). Te lo devolverán al salir — pero mientras tanto es capital inmovilizado que no genera rentabilidad.', donde:'En tu contrato de arrendamiento, cláusula de fianza.' },
    price: { icon:'💰', title:'Precio de compra', tip:'El precio que piden por el inmueble que te interesa. Ojo: el precio de compra + gastos (ITP, notaría) = inversión total real. Te lo calculo automáticamente.', donde:'En el anuncio de Idealista, Fotocasa o Habitaclia.' },
    savings: { icon:'🏦', title:'Ahorros disponibles', tip:'El dinero que tienes disponible para la entrada. Necesitas cubrir el 20% del precio + todos los gastos de compra (ITP, notaría, registro, gestoría). Asegúrate de conservar un colchón de 6 meses de gastos.', donde:'Suma tus cuentas bancarias + inversiones liquidables en menos de 3 meses.' },
  }
  const tip = tips[field]
  if (!tip) return
  document.getElementById('mrhouse-popup')?.remove()
  const popup = document.createElement('div')
  popup.id = 'mrhouse-popup'
  popup.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:400;display:flex;align-items:center;justify-content:center;padding:20px'
  popup.innerHTML = `
    <div style="background:var(--deep);border:1px solid var(--line2);border-radius:16px;padding:0;max-width:380px;width:100%;animation:bubbleIn .2s ease;overflow:hidden">
      <div style="background:linear-gradient(135deg,#1a1206,#2a1a08);padding:16px 20px;display:flex;align-items:center;gap:12px">
        <div style="width:44px;height:44px;border-radius:50%;background:linear-gradient(135deg,#1a1206,#3d2a10);border:2px solid var(--gold);display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0">🏡</div>
        <div style="flex:1">
          <div style="font-size:10px;color:var(--gold);font-weight:700;letter-spacing:1px;text-transform:uppercase;margin-bottom:2px">Mr. House · TasaIA</div>
          <div style="font-size:15px;font-weight:700;color:var(--cream)">${tip.icon} ${tip.title}</div>
        </div>
        <button onclick="document.getElementById('mrhouse-popup').remove()" style="background:transparent;border:none;color:var(--text3);font-size:20px;cursor:pointer;padding:4px">×</button>
      </div>
      <div style="padding:16px 20px">
        <div style="font-size:13.5px;color:var(--text);line-height:1.7;margin-bottom:12px">${tip.tip}</div>
        <div style="background:rgba(61,142,240,.08);border:1px solid rgba(61,142,240,.2);border-radius:8px;padding:10px 12px;margin-bottom:14px">
          <div style="font-size:10px;color:var(--sky);text-transform:uppercase;letter-spacing:.8px;font-weight:700;margin-bottom:4px">📍 Dónde encontrarlo</div>
          <div style="font-size:12.5px;color:var(--cream);line-height:1.5">${tip.donde}</div>
        </div>
        <button onclick="document.getElementById('mrhouse-popup').remove()" style="width:100%;padding:12px;background:var(--gold);color:#000;border:none;border-radius:10px;font-size:13.5px;font-weight:700;cursor:pointer;font-family:DM Sans,sans-serif">✓ Entendido</button>
      </div>
    </div>`
  popup.onclick = (e) => { if(e.target===popup) popup.remove() }
  document.body.appendChild(popup)
}

async function runTenantAnalysis() {
  const rent = parseFloat(document.getElementById('inq-rent')?.value)
  const price = parseFloat(document.getElementById('inq-price')?.value)
  if (!rent || !price) { notify('Introduce la renta mensual y el precio del piso'); return }

  const btn = document.querySelector('[onclick="runTenantAnalysis()"]')
  btn.innerHTML = '<div class="spinner" style="width:18px;height:18px;border-width:2.5px;margin:0 auto"></div>'
  btn.disabled = true

  const resultEl = document.getElementById('tenant-result')
  resultEl.style.display = 'block'
  resultEl.innerHTML = '<div class="loading-center" style="padding:40px"><div class="spinner" style="width:28px;height:28px;border-width:3px"></div><div style="margin-top:12px;color:var(--text2);font-size:13px">🏡 Mr. House analizando tu situación...</div></div>'

  try {
    const data = await fn('tenant-analysis', {
      method: 'POST',
      body: JSON.stringify({
        monthly_rent: rent,
        rent_deposit: parseFloat(document.getElementById('inq-deposit')?.value)||0,
        rent_annual_increase_pct: parseFloat(document.getElementById('inq-increase')?.value)||3,
        purchase_price: price,
        purchase_city: document.getElementById('inq-city')?.value||'Barcelona',
        purchase_m2: parseFloat(document.getElementById('inq-m2')?.value)||80,
        own_funds_available: parseFloat(document.getElementById('inq-savings')?.value)||0,
        financing_pct: parseFloat(document.getElementById('inq-financing')?.value)||80,
        mortgage_rate_pct: parseFloat(document.getElementById('inq-rate')?.value)||3.5,
        mortgage_years: parseInt(document.getElementById('inq-years')?.value)||25,
      })
    })
    renderTenantResult(data)
  } catch(e) {
    resultEl.innerHTML = `<div class="card"><div class="card-body"><div style="color:var(--coral)">Error: ${e.message}</div></div></div>`
  }

  btn.innerHTML = '🔑 Analizar: ¿Comprar o seguir alquilando? →'
  btn.disabled = false
}

function renderTenantResult(d) {
  const resultEl = document.getElementById('tenant-result')
  const fmt = (n) => new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n||0)
  const fmtPct = (n) => (n>0?'+':'') + Number(n||0).toFixed(1) + '%'

  const verdictColor = { comprar:'var(--sage)', alquilar:'var(--sky)', neutro:'var(--amber)', esperar:'var(--coral)' }
  const verdictIcon = { comprar:'✅', alquilar:'🏠', neutro:'⚖️', esperar:'⏳' }
  const verdictLabel = { comprar:'COMPRAR', alquilar:'SEGUIR ALQUILANDO', neutro:'SITUACIÓN AJUSTADA', esperar:'ESPERAR Y AHORRAR' }
  const vc = verdictColor[d.verdict] || 'var(--text)'

  // Factors
  const factors = d.key_factors || []
  const recs = d.recommendations || []

  resultEl.innerHTML = `
  <!-- VEREDICTO PRINCIPAL -->
  <div class="card" style="margin-bottom:14px;border:2px solid ${vc};background:${vc}11">
    <div class="card-body" style="padding:20px;text-align:center">
      <div style="font-size:40px;margin-bottom:8px">${verdictIcon[d.verdict]||'📊'}</div>
      <div style="font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:2px;margin-bottom:6px">Veredicto Mr. House</div>
      <div style="font-size:26px;font-weight:800;color:${vc};margin-bottom:12px;letter-spacing:.5px">${verdictLabel[d.verdict]||d.verdict?.toUpperCase()}</div>
      <div style="font-size:13.5px;color:var(--text);line-height:1.7;max-width:500px;margin:0 auto">${d.verdict_summary||''}</div>
      <div style="margin-top:12px;display:flex;align-items:center;justify-content:center;gap:8px">
        <div style="background:${vc}22;border:1px solid ${vc}44;border-radius:20px;padding:6px 16px;font-size:12px;color:${vc};font-weight:600">
          Score: ${d.verdict_score||0}/100
        </div>
        <div style="background:rgba(255,255,255,.05);border-radius:20px;padding:6px 16px;font-size:12px;color:var(--text2)">
          Break-even: ${d.breakeven_years} años
        </div>
      </div>
    </div>
  </div>

  <!-- KPIs COMPARATIVA -->
  <div class="g4" style="margin-bottom:14px">
    <div class="kpi kpi-coral">
      <div class="kpi-label">Cuota hipoteca</div>
      <div class="kpi-value">${fmt(d.monthly_mortgage)}</div>
      <div class="kpi-note">al mes · ${d.mortgage_years||25} años</div>
    </div>
    <div class="kpi kpi-sky">
      <div class="kpi-label">Coste total propietario</div>
      <div class="kpi-value">${fmt(d.monthly_cost_buy)}</div>
      <div class="kpi-note">hipoteca + IBI + comunidad</div>
    </div>
    <div class="kpi kpi-gold">
      <div class="kpi-label">Tu alquiler actual</div>
      <div class="kpi-value">${fmt(d.monthly_cost_rent)}</div>
      <div class="kpi-note">al mes</div>
    </div>
    <div class="kpi ${d.monthly_diff > 0 ? 'kpi-coral' : 'kpi-sage'}">
      <div class="kpi-label">Diferencia mensual</div>
      <div class="kpi-value">${d.monthly_diff > 0 ? '+' : ''}${fmt(d.monthly_diff)}</div>
      <div class="kpi-note">${d.monthly_diff > 0 ? 'más caro comprando' : 'más barato comprando'}</div>
    </div>
  </div>

  <!-- GASTOS COMPRA + COMPARATIVA 5 AÑOS -->
  <div class="g2" style="margin-bottom:14px">
    <div class="card">
      <div class="card-header"><div class="card-title">💸 Gastos de adquisición</div></div>
      <div class="card-body">
        <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line);font-size:12.5px"><span style="color:var(--text3)">Precio de compra</span><span class="mono" style="color:var(--text)">${fmt(d.total_investment - (d.total_acquisition_costs||0))}</span></div>
        <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line);font-size:12.5px"><span style="color:var(--text3)">ITP (${d.itp_pct||10}%)</span><span class="mono" style="color:var(--coral)">${fmt(d.itp_amount)}</span></div>
        <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line);font-size:12.5px"><span style="color:var(--text3)">Notaría + Registro</span><span class="mono" style="color:var(--coral)">${fmt((d.total_acquisition_costs||0) - (d.itp_amount||0) - 1400)}</span></div>
        <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line);font-size:12.5px"><span style="color:var(--text3)">Gestoría + Tasación</span><span class="mono" style="color:var(--coral)">${fmt(1400)}</span></div>
        <div style="display:flex;justify-content:space-between;padding:8px 0;font-size:13px;font-weight:700"><span style="color:var(--text)">Capital propio necesario</span><span class="mono" style="color:var(--gold)">${fmt(d.total_investment - Math.round((d.total_investment - (d.total_acquisition_costs||0)) * (d.financing_pct||80)/100))}</span></div>
      </div>
    </div>

    <div class="card">
      <div class="card-header"><div class="card-title">📊 Comparativa a 5 años</div></div>
      <div class="card-body">
        <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line);font-size:12.5px"><span style="color:var(--text3)">Total pagado alquilando</span><span class="mono" style="color:var(--coral)">${fmt(d.total_rent_5yr)}</span></div>
        <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line);font-size:12.5px"><span style="color:var(--text3)">Total pagado comprando</span><span class="mono" style="color:var(--coral)">${fmt(d.total_buy_5yr)}</span></div>
        <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line);font-size:12.5px"><span style="color:var(--text3)">Revalorización piso (+4%)</span><span class="mono" style="color:var(--sage)">${fmt(d.total_investment * 0.218)}</span></div>
        <div style="display:flex;justify-content:space-between;padding:8px 0;font-size:13px;font-weight:700"><span style="color:var(--text)">Ventaja de comprar a 5 años</span><span class="mono" style="color:${(d.net_position_5yr||0)>0?'var(--sage)':'var(--coral)'}">${(d.net_position_5yr||0)>0?'+':''}${fmt(d.net_position_5yr)}</span></div>
      </div>
    </div>
  </div>

  <!-- FACTORES CLAVE -->
  <div class="card" style="margin-bottom:14px">
    <div class="card-header"><div class="card-title">⚖️ Factores clave del análisis</div></div>
    <div class="card-body">
      ${factors.map(f => `
        <div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--line)">
          <div style="width:28px;height:28px;border-radius:50%;background:${f.positive?'rgba(46,184,122,.15)':'rgba(224,86,66,.1)'};display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:14px">${f.positive?'✅':'⚠️'}</div>
          <div style="flex:1">
            <div style="font-size:12.5px;color:var(--text);font-weight:500">${f.factor}</div>
          </div>
          <div style="font-size:13px;font-weight:600;color:${f.positive?'var(--sage)':'var(--coral)'};font-family:DM Mono,monospace">${f.value}</div>
        </div>`).join('')}
    </div>
  </div>

  <!-- RECOMENDACIONES -->
  <div class="card" style="margin-bottom:14px">
    <div class="card-header"><div class="card-title">🏡 Recomendaciones de Mr. House</div></div>
    <div class="card-body">
      ${recs.map((r,i) => `
        <div style="display:flex;gap:12px;padding:10px 0;border-bottom:1px solid var(--line)">
          <div style="width:24px;height:24px;border-radius:50%;background:var(--deep);border:1.5px solid var(--gold);color:var(--gold);font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0">${i+1}</div>
          <div style="font-size:13px;color:var(--text);line-height:1.65">${r}</div>
        </div>`).join('')}
    </div>
  </div>

  <!-- INFORME PDF -->
  <div style="display:flex;gap:10px;flex-wrap:wrap">
    <button class="btn btn-primary" onclick="downloadTenantReport('${d.id}')" style="flex:2;padding:14px">
      📄 Descargar Informe Inquilino PDF (5 págs.)
    </button>
    <button class="btn btn-ghost btn-sm" onclick="renderInquilino()" style="flex:1">
      ← Nuevo análisis
    </button>
  </div>`

  alexSay(
    verdictLabel[d.verdict] === 'COMPRAR'
      ? `Mi veredicto es claro: con tus números, comprar tiene sentido. El break-even son ${d.breakeven_years} años y la revalorización a 5 años compensa los gastos. Ahora te toca negociar bien el precio.`
      : verdictLabel[d.verdict] === 'SEGUIR ALQUILANDO'
      ? `Con tus números actuales, comprar saldría demasiado caro vs tu alquiler. Sigue alquilando mientras ahorras más y espera un mercado más favorable.`
      : `La decisión es ajustada. El break-even son ${d.breakeven_years} años — si piensas quedarte más de eso, comprar tiene sentido. Si no, alquila.`,
    ['Explicame el break-even', '¿Cómo negocio el precio?']
  )
}

async function downloadTenantReport(analysisId) {
  notify('⏳ Generando informe inquilino...')
  try {
    const data = await fn('generate-full-report', {
      method: 'POST',
      body: JSON.stringify({
        listing_id: null,
        tenant_analysis_id: analysisId,
        report_type: 'tenant',
        buyer_region: document.getElementById('inq-city')?.value || 'Barcelona',
        purchase_price: parseFloat(document.getElementById('inq-price')?.value)||0,
        city: document.getElementById('inq-city')?.value || 'Barcelona'
      })
    })
    if (!data.html) throw new Error('No se generó el informe')
    const w = window.open('', '_blank')
    w.document.write(data.html)
    w.document.close()
    setTimeout(() => { w.focus(); w.print() }, 1200)
    notify('✅ Informe abierto — Ctrl+P para guardar como PDF')
  } catch(e) {
    notify('❌ Error generando el informe. Inténtalo de nuevo.')
  }
}

