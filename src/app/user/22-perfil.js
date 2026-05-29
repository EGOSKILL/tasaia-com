// ═══════════════════════════════════════════════════════
//  PERFIL
// ═══════════════════════════════════════════════════════

// ─── Perfil: mostrar botón publicar si tiene valoración ───────────────────────
async function renderProfileListingSection(container) {
  try {
    const propsR = await fn('props-v2')
    const props = Array.isArray(propsR) ? propsR : (propsR?.properties || [])
    const valuedProps = props.filter(p => p.last_valuation_mid || p.final_mid)
    if (!valuedProps.length) return

    const lr = await fn('marketplace', { method:'POST', body: JSON.stringify({ action:'my_listings' }) }).catch(() => ({listings:[]}))
    const listings = lr.listings || []
    const listingByPropId = {}
    for (const l of listings) if (l.property_id) listingByPropId[l.property_id] = l

    let html = `<div style="margin-top:20px">
      <div style="font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:1px;margin-bottom:10px">Publicar en el marketplace</div>`

    for (const p of valuedProps) {
      const listing = listingByPropId[p.id]
      const val = p.last_valuation_mid || p.final_mid
      html += `
      <div style="display:flex;align-items:center;gap:12px;padding:12px;background:var(--surface);border:1px solid var(--line2);border-radius:12px;margin-bottom:8px">
        <div style="font-size:22px">🏠</div>
        <div style="flex:1;min-width:0">
          <div style="font-weight:600;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.title||p.neighborhood||'Mi propiedad'}</div>
          <div style="font-size:11px;color:var(--text3)">${p.usable_area_m2?p.usable_area_m2+'m² · ':''}<span style="color:var(--sage);font-weight:600">${fmtEur(val)}</span> valoración</div>
        </div>
        <div>
          ${!listing
            ? `<button class="btn btn-primary btn-sm" style="background:var(--gold);border-color:var(--gold);white-space:nowrap" onclick="openListingWizard('${p.id}')">📋 Publicar</button>`
            : listing.status === 'active'
              ? `<span class="tag ts" style="font-size:11px">🟢 Publicado</span>`
              : listing.status === 'draft'
                ? `<button class="btn btn-ghost btn-sm" style="color:var(--gold)" onclick="openListingWizard('${p.id}')">📋 Continuar borrador</button>`
                : `<button class="btn btn-ghost btn-sm" onclick="openListingWizard('${p.id}')">↻ Reactivar</button>`
          }
        </div>
      </div>`
    }
    html += '</div>'
    container.insertAdjacentHTML('beforeend', html)
  } catch {}
}

async function renderPerfil() {
  const mc = document.getElementById('main-content')
  mc.innerHTML = `
  <div class="view">
    <div class="view-head">
      <div class="view-title">Mi perfil</div>
      <div class="view-sub">Configura tu situación y cambia de perfil cuando quieras</div>
    </div>
    <!-- CAMBIAR PERFIL — visible aquí también -->
    <div style="margin-bottom:20px">
      <div style="font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:1px;margin-bottom:10px">Modo de uso activo</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <div onclick="switchProfile('propietario')" style="flex:1;min-width:100px;display:flex;align-items:center;gap:10px;padding:14px;border-radius:12px;cursor:pointer;border:2px solid ${USER_TYPE==='propietario'?'var(--gold)':'var(--line2)'};background:${USER_TYPE==='propietario'?'rgba(200,146,58,.08)':'var(--surface)'}">
          <span style="font-size:22px">🏠</span>
          <div><div style="font-size:13px;font-weight:600;color:var(--text)">Propietario</div><div style="font-size:10px;color:var(--text3)">Valorar mi piso</div></div>
          ${USER_TYPE==='propietario'?'<span style="margin-left:auto;color:var(--gold);font-size:16px">✓</span>':''}
        </div>
        <div onclick="switchProfile('comprador')" style="flex:1;min-width:100px;display:flex;align-items:center;gap:10px;padding:14px;border-radius:12px;cursor:pointer;border:2px solid ${USER_TYPE==='comprador'?'var(--sky)':'var(--line2)'};background:${USER_TYPE==='comprador'?'rgba(61,142,240,.08)':'var(--surface)'}">
          <span style="font-size:22px">🔍</span>
          <div><div style="font-size:13px;font-weight:600;color:var(--text)">Comprador</div><div style="font-size:10px;color:var(--text3)">Analizar anuncios</div></div>
          ${USER_TYPE==='comprador'?'<span style="margin-left:auto;color:var(--sky);font-size:16px">✓</span>':''}
        </div>
        ${(IS_ADMIN || (USER?.user_metadata?.user_type||USER?.raw_user_meta_data?.user_type)==='profesional') ? `
        <div onclick="switchProfile('profesional')" style="flex:1;min-width:100px;display:flex;align-items:center;gap:10px;padding:14px;border-radius:12px;cursor:pointer;border:2px solid ${USER_TYPE==='profesional'?'var(--sage)':'var(--line2)'};background:${USER_TYPE==='profesional'?'rgba(46,184,122,.08)':'var(--surface)'}">
          <span style="font-size:22px">🏢</span>
          <div><div style="font-size:13px;font-weight:600;color:var(--text)">Profesional</div><div style="font-size:10px;color:var(--text3)">Herramientas agencia</div></div>
          ${USER_TYPE==='profesional'?'<span style="margin-left:auto;color:var(--sage);font-size:16px">✓</span>':''}
        </div>` : ''}
      </div>
    </div>
    <div class="g2">
      <div class="card">
        <div class="card-header"><div class="card-title">👤 Perfil comprador</div></div>
        <div class="card-body">

          <!-- SECCIÓN 1: Situación personal -->
          <div class="form-section-title">Situación personal</div>
          <div class="field-row">
            <div class="field"><label>Unidad familiar</label>
              <select id="bp-sit" onchange="updateFamilyFields()">
                <option value="soltero">Vivo solo/a</option>
                <option value="pareja_sin_hijos">Pareja sin hijos</option>
                <option value="familia_joven">Familia con hijos pequeños</option>
                <option value="familia_numerosa">Familia numerosa (3+ hijos)</option>
                <option value="mayor_solo">Persona mayor sola</option>
                <option value="inversor">Inversor (no voy a vivir ahí)</option>
              </select>
            </div>
            <div class="field"><label>Número de hijos</label><input type="number" id="bp-kids" value="0" min="0" max="10"></div>
          </div>

          <!-- SECCIÓN 2: Ingresos -->
          <div class="form-section-title" style="margin-top:16px">Ingresos netos mensuales</div>
          <div style="font-size:11px;color:var(--text3);margin-bottom:10px">Solo usamos estos datos para calcular qué pisos están dentro de tu capacidad. No se comparten ni se usan para otro fin.</div>
          <div class="field-row">
            <div class="field"><label>Ingresos titular 1 (neto/mes)</label>
              <input type="number" id="bp-inc1" name="income-1" autocomplete="off" inputmode="decimal" placeholder="2500" min="0" oninput="updateAffordabilityPreview()">
            </div>
            <div class="field" id="bp-inc2-wrap"><label>Ingresos titular 2 (neto/mes)</label>
              <input type="number" id="bp-inc2" name="income-2" autocomplete="off" inputmode="decimal" placeholder="2000" min="0" oninput="updateAffordabilityPreview()">
            </div>
          </div>
          <div class="field-row">
            <div class="field"><label>Otros ingresos (alquiler, pensión...)</label>
              <input type="number" id="bp-incother" name="income-other" autocomplete="off" inputmode="decimal" placeholder="0" min="0" oninput="updateAffordabilityPreview()">
            </div>
            <div class="field"><label>Estabilidad laboral</label>
              <select id="bp-stability">
                <option value="indefinido">Contrato indefinido</option>
                <option value="funcionario">Funcionario/a</option>
                <option value="temporal">Contrato temporal</option>
                <option value="autonomo">Autónomo/a</option>
                <option value="empresario">Empresario/a</option>
                <option value="desempleado">Sin empleo actual</option>
              </select>
            </div>
          </div>

          <!-- SECCIÓN 3: Gastos fijos actuales -->
          <div class="form-section-title" style="margin-top:16px">Gastos fijos actuales</div>
          <div style="font-size:11px;color:var(--text3);margin-bottom:10px">Cuotas de préstamos, tarjetas u otras deudas que pagas ahora mismo cada mes.</div>
          <div class="field-row">
            <div class="field"><label>Préstamos/cuotas mensuales (€)</label>
              <input type="number" id="bp-loans" name="monthly-loans" autocomplete="off" inputmode="decimal" placeholder="0" min="0" oninput="updateAffordabilityPreview()">
            </div>
            <div class="field"><label>Tarjetas de crédito (€/mes)</label>
              <input type="number" id="bp-cards" name="credit-cards" autocomplete="off" inputmode="decimal" placeholder="0" min="0" oninput="updateAffordabilityPreview()">
            </div>
          </div>
          <div class="field-row">
            <div class="field"><label>Otros gastos fijos obligatorios (€/mes)</label>
              <input type="number" id="bp-otherfixed" name="other-expenses" autocomplete="off" inputmode="decimal" placeholder="0" min="0" oninput="updateAffordabilityPreview()">
            </div>
            <div class="field"><label>Gasto familiar mensual estimado (sin vivienda)</label>
              <input type="number" id="bp-familyexp" name="family-expenses" autocomplete="off" inputmode="decimal" placeholder="1500" min="0" oninput="updateAffordabilityPreview()">
            </div>
          </div>

          <!-- SECCIÓN 4: Ahorros y entrada -->
          <div class="form-section-title" style="margin-top:16px">Ahorros y entrada</div>
          <div class="field-row">
            <div class="field"><label>Ahorros totales disponibles (€)</label>
              <input type="number" id="bp-savings" name="savings" autocomplete="off" inputmode="decimal" placeholder="80000" min="0" oninput="updateAffordabilityPreview()">
            </div>
            <div class="field"><label>¿Tienes piso que vender?</label>
              <select id="bp-sellprop" onchange="updateSellField()">
                <option value="no">No</option>
                <option value="yes">Sí — vendo antes de comprar</option>
                <option value="maybe">Posiblemente</option>
              </select>
            </div>
          </div>
          <div class="field" id="bp-sellval-wrap" style="display:none">
            <label>Valor estimado del piso a vender (€)</label>
            <input type="number" id="bp-sellval" name="property-value" autocomplete="off" inputmode="decimal" placeholder="250000" min="0" oninput="updateAffordabilityPreview()">
          </div>

          <!-- SECCIÓN 5: Condiciones hipoteca estimada -->
          <div class="form-section-title" style="margin-top:16px">Hipoteca estimada</div>
          <div class="field-row">
            <div class="field"><label>Tipo de interés estimado (%)</label>
              <input type="number" id="bp-rate" value="3.5" min="1" max="8" step="0.1" oninput="updateAffordabilityPreview()">
            </div>
            <div class="field"><label>Plazo (años)</label>
              <input type="number" id="bp-years" value="25" min="5" max="40" oninput="updateAffordabilityPreview()">
            </div>
            <div class="field"><label>Financiación banco (%)</label>
              <input type="number" id="bp-fin" value="80" min="50" max="100" oninput="updateAffordabilityPreview()">
            </div>
          </div>

          <!-- PREVIEW DE CAPACIDAD FINANCIERA -->
          <div id="afford-preview" style="margin-top:16px;display:none"></div>

          <!-- SECCIÓN 6: Presupuesto y necesidades -->
          <div class="form-section-title" style="margin-top:16px">Presupuesto y necesidades</div>
          <div class="field"><label>Presupuesto máximo (€) <span style="font-size:10px;color:var(--text3)">— se calcula automáticamente o puedes sobreescribirlo</span></label>
            <input type="number" id="bp-budget" name="budget" autocomplete="off" inputmode="decimal" placeholder="400000">
          </div>
          <div class="checkrow" style="margin-top:10px">
            <label><input type="checkbox" id="bp-park"> Parking</label>
            <label><input type="checkbox" id="bp-quiet"> Zona tranquila</label>
            <label><input type="checkbox" id="bp-school"> Colegio cercano</label>
            <label><input type="checkbox" id="bp-park2"> Parque</label>
            <label><input type="checkbox" id="bp-elev"> Ascensor</label>
            <label><input type="checkbox" id="bp-garden"> Jardín/terraza</label>
            <label><input type="checkbox" id="bp-pets"> Mascotas</label>
            <label><input type="checkbox" id="bp-office"> Teletrabajo</label>
          </div>
          <button class="btn btn-primary" onclick="saveProfile()" style="margin-top:16px;width:100%">Guardar perfil completo</button>
        </div>
      </div>
      <!-- PACKS DE DOCUMENTOS -->
      <div class="card" style="margin-bottom:14px">
        <div class="card-header"><div class="card-title">📄 Extracción de documentos</div></div>
        <div class="card-body">
          <div style="font-size:12px;color:var(--text3);margin-bottom:12px">Sube nota simple, escritura, IBI, cédula o certificado energético y extraigo todos los datos automáticamente. Sin teclear nada.</div>
          <div id="doc-credits-status" style="margin-bottom:12px"></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <button class="btn btn-sm" onclick="buyDocPack('doc_particular_1','1 documento',0.49)" style="text-align:left;padding:10px 12px">
              <div style="font-size:12px;font-weight:600">1 documento</div>
              <div style="font-size:11px;color:var(--text3)">0,37€ · pago único</div>
            </button>
            <button class="btn btn-sm btn-primary" onclick="buyDocPack('doc_particular_5','Pack 5 docs',1.49)" style="text-align:left;padding:10px 12px">
              <div style="font-size:12px;font-weight:600">Pack 5 ⭐</div>
              <div style="font-size:11px;color:var(--text3)">1,12€ · 0,22€/doc</div>
            </button>
            <button class="btn btn-sm" onclick="buyDocPack('doc_particular_3','Pack 3 docs',0.99)" style="text-align:left;padding:10px 12px">
              <div style="font-size:12px;font-weight:600">Pack 3</div>
              <div style="font-size:11px;color:var(--text3)">0,74€ · 0,25€/doc</div>
            </button>
            <button class="btn btn-sm" onclick="buyDocPack('doc_particular_10','Pack 10 docs',2.49)" style="text-align:left;padding:10px 12px">
              <div style="font-size:12px;font-weight:600">Pack 10</div>
              <div style="font-size:11px;color:var(--text3)">1,87€ · 0,19€/doc</div>
            </button>
          </div>
          ${USER_TYPE === 'profesional' ? `
          <div style="margin-top:8px;font-size:11px;color:var(--text3);padding:8px;background:var(--surface);border-radius:7px">
            ¿Eres profesional? Tienes packs de mayor volumen disponibles en
            <button onclick="navigate('intent-leads')" style="background:none;border:none;color:var(--sky);cursor:pointer;font-size:11px;padding:0;text-decoration:underline">tu panel profesional →</button>
          </div>` : ''}

          <!-- ── Separador ─── -->
          <div style="height:1px;background:var(--line);margin:16px 0"></div>

          <!-- ── Biblioteca PDF inline ─── -->
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;flex-wrap:wrap;gap:8px">
            <div>
              <div style="font-size:13px;font-weight:600;color:var(--cream)">📁 Mis documentos guardados</div>
              <div style="font-size:11px;color:var(--text3);margin-top:1px">Escrituras, nota simple, IBI, certificados energéticos…</div>
            </div>
            <button onclick="openVaultUpload()"
              style="padding:7px 14px;background:linear-gradient(135deg,var(--gold),var(--gold2));border:none;border-radius:8px;font-size:12px;font-weight:700;color:#000;cursor:pointer;white-space:nowrap;font-family:DM Sans,sans-serif">
              ⬆️ Subir PDF
            </button>
          </div>
          <input type="file" id="vault-file-input" accept=".pdf" style="display:none" onchange="handleVaultInlineUpload(this)">
          <div id="vault-inline-catalog">
            <div style="text-align:center;padding:16px;color:var(--text3);font-size:12px">
              <div class="spinner" style="width:16px;height:16px;margin:0 auto 8px"></div>Cargando documentos...
            </div>
          </div>

          <!-- Modal metadatos -->
          <div id="vault-meta-modal" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,.8);z-index:2000;align-items:center;justify-content:center;padding:20px">
            <div style="background:var(--deep);border:1px solid var(--line2);border-radius:14px;padding:22px;width:100%;max-width:380px">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
                <div style="font-size:15px;font-weight:700;color:var(--cream)">📎 Clasificar documento</div>
                <button onclick="document.getElementById('vault-meta-modal').style.display='none'"
                  style="background:transparent;border:none;color:var(--text3);font-size:22px;cursor:pointer;line-height:1">×</button>
              </div>
              <div id="vault-meta-form"></div>
            </div>
          </div>

        </div>
      </div>

      <!-- TASADOR OFICIAL -->
      <div class="card" style="margin-bottom:14px">
        <div class="card-header">
          <div class="card-title">🏛️ Tasación oficial</div>
          <span class="tag ts">Desde 149€</span>
        </div>
        <div class="card-body">
          <div style="font-size:12px;color:var(--text2);margin-bottom:10px;line-height:1.5">Tasador colegiado de nuestra red. Válida para hipotecas, herencias, divorcios y Hacienda. <strong>Muy por debajo del precio de mercado</strong> (250–400€). Resultado en 48–72h.</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;font-size:11px">
            <span style="background:var(--surface);padding:3px 8px;border-radius:6px;color:var(--text3)">✓ Válida legalmente</span>
            <span style="background:var(--surface);padding:3px 8px;border-radius:6px;color:var(--text3)">✓ Tasador colegiado</span>
            <span style="background:var(--surface);padding:3px 8px;border-radius:6px;color:var(--text3)">✓ 48–72h</span>
          </div>
          <button class="btn btn-primary" onclick="requestTasadorOficial()" style="width:100%">Solicitar tasación — 149€</button>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><div class="card-title">🎫 Código promocional</div></div>
        <div class="card-body">
          <div id="perfil-alex"></div>
          <div style="display:flex;gap:8px">
            <input type="text" id="perfil-promo" name="promo-code" autocomplete="off" placeholder="TASA-XXXX-XXXX" style="flex:1;background:var(--raised);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:9px;font-size:13px;font-family:DM Mono,monospace;outline:none;text-transform:uppercase">
            <button class="btn btn-ghost btn-sm" onclick="redeemFromProfile()">Canjear</button>
          </div>
          <div id="perfil-promo-result" style="margin-top:10px"></div>
          <div style="margin-top:24px;padding-top:20px;border-top:1px solid var(--line)">
            <div style="font-size:12px;color:var(--text3);margin-bottom:8px">Cuenta</div>
            <div style="font-size:13px;color:var(--text2)">${USER?.email||'—'}</div>
            <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
              ${!window.matchMedia('(display-mode: standalone)').matches ? `
              <button class="btn btn-ghost btn-sm" onclick="triggerInstallApp()" style="flex:1;display:flex;align-items:center;gap:6px;justify-content:center">
                📲 Instalar app
              </button>` : `
              <div style="font-size:11px;color:var(--sage);padding:6px 10px;background:rgba(46,184,122,.08);border:1px solid rgba(46,184,122,.2);border-radius:7px;flex:1;text-align:center">
                ✅ App instalada
              </div>`}
              <button class="btn btn-danger btn-sm" onclick="doLogout()" style="flex:1">Cerrar sesión</button>
            </div>
          </div>
        </div>

        <!-- REFERIDOS -->
        <div class="card" style="margin-top:16px">
          <div class="card-header">
            <div>
              <div class="card-title">🎁 Programa de Referidos</div>
              <div class="card-sub">Invita a 10 personas · Gana análisis, informe Pro y descuentos</div>
            </div>
          </div>
          <div id="referral-panel-container">
            <div class="loading-center" style="padding:24px"><div class="spinner"></div></div>
          </div>
        </div>

      <!-- EMAIL PREFERENCES -->
        <div class="card" style="margin-top:16px" id="email-prefs-card">
          <div class="card-header">
            <div>
              <div class="card-title">📧 Preferencias de email</div>
              <div class="card-sub">Controla qué emails recibes de TasaIA</div>
            </div>
          </div>
          <div class="card-body" id="email-prefs-body">
            <div class="loading-center" style="padding:24px"><div class="spinner"></div></div>
          </div>
        </div>

      </div>
    </div>
  </div>`
  // loadDocCreditsStatus() — called after DOM is ready
  setTimeout(() => { loadEmailPrefsUI(); currentEmailPrefs = {}; renderReferralPanel(document.getElementById('referral-panel-container')); loadVaultInlineCatalog()
  // Inject ITE module if we have property data
  setTimeout(() => {
    const iteContainer = document.getElementById('ite-module-container')
    if (iteContainer && currentPropId) {
      const prop = window._currentPropertyData || {}
      renderIteModule(iteContainer, {
        address:      prop.address || prop.address_normalized || document.getElementById('p-address')?.value || '',
        municipality: prop.municipality || document.getElementById('p-district')?.value || '',
        cadastralRef: prop.cadastral_reference || document.getElementById('cadastral_reference')?.value || '',
        propertyId:   currentPropId,
        buildingYear: prop.year_built || parseInt(document.getElementById('p-year')?.value||'0') || null,
      })
    }
  }, 300) }, 100)
  setTimeout(loadDocCreditsStatus, 300)
  // Cargar perfil existente
  try {
    // Cargar perfil: primero intenta Edge Function, luego merge con datos financieros directos
    let p = await fn('buyer-profile').catch(() => null)
    if (p && USER?.id) {
      // Leer campos financieros directamente (Edge Function puede no devolverlos)
      const { data: pfin } = await supabase.from('buyer_profiles')
        .select('income_net_month_1,income_net_month_2,income_other_month,income_stability,expense_loans_month,expense_credit_cards,expense_other_fixed,family_monthly_expenses,savings_total,savings_for_purchase,has_property_to_sell,property_to_sell_value,mortgage_rate_pct,mortgage_years,financing_pct,max_safe_purchase,max_stretch_purchase,affordability_level,financial_health_score')
        .eq('user_id', USER.id).eq('active', true).limit(1)
      if (pfin && pfin[0]) Object.assign(p, pfin[0])
    }
    if (p?.buyer_situation) {
      const setVal = (id, val) => { const el = document.getElementById(id); if (el && val != null) el.value = val }
      const setChk = (id, val) => { const el = document.getElementById(id); if (el) el.checked = !!val }
      setVal('bp-sit',       p.buyer_situation)
      setVal('bp-kids',      p.children_count || 0)
      setVal('bp-budget',    p.max_budget || '')
      // Financial
      setVal('bp-inc1',      p.income_net_month_1 || '')
      setVal('bp-inc2',      p.income_net_month_2 || '')
      setVal('bp-incother',  p.income_other_month || '')
      setVal('bp-stability', p.income_stability || 'indefinido')
      setVal('bp-loans',     p.expense_loans_month || '')
      setVal('bp-cards',     p.expense_credit_cards || '')
      setVal('bp-otherfixed',p.expense_other_fixed || '')
      setVal('bp-familyexp', p.family_monthly_expenses || '')
      setVal('bp-savings',   p.savings_total || '')
      setVal('bp-sellval',   p.property_to_sell_value || '')
      setVal('bp-rate',      p.mortgage_rate_pct || 3.5)
      setVal('bp-years',     p.mortgage_years || 25)
      setVal('bp-fin',       p.financing_pct || 80)
      if (p.has_property_to_sell) {
        setVal('bp-sellprop', 'yes')
        const wrap = document.getElementById('bp-sellval-wrap')
        if (wrap) wrap.style.display = ''
      }
      // Checkboxes
      const checks = {'bp-park':'needs_parking','bp-quiet':'needs_quiet_zone','bp-school':'needs_school_nearby','bp-park2':'needs_park_nearby','bp-elev':'needs_elevator','bp-garden':'needs_garden_or_terrace','bp-pets':'has_pets','bp-office':'needs_home_office'}
      Object.entries(checks).forEach(([id,key]) => setChk(id, p[key]))
      // Show financial preview if data exists
      if ((p.income_net_month_1 || 0) > 0) updateAffordabilityPreview()
    }} catch {}
}

async function saveProfile() {
  try {
    const inc1     = Number(document.getElementById('bp-inc1')?.value)||0
    const inc2     = Number(document.getElementById('bp-inc2')?.value)||0
    const incOther = Number(document.getElementById('bp-incother')?.value)||0
    const savings  = Number(document.getElementById('bp-savings')?.value)||0
    const sellVal  = Number(document.getElementById('bp-sellval')?.value)||0
    const hasSell  = document.getElementById('bp-sellprop')?.value !== 'no'
    const totalSavings = savings + (hasSell ? sellVal * 0.85 : 0) // 85% del valor de venta (gastos)

    const payload = {
      buyer_situation: document.getElementById('bp-sit').value,
      children_count: Number(document.getElementById('bp-kids').value)||0,
      max_budget: Number(document.getElementById('bp-budget').value)||null,
      needs_parking: document.getElementById('bp-park').checked,
      needs_quiet_zone: document.getElementById('bp-quiet').checked,
      needs_school_nearby: document.getElementById('bp-school').checked,
      needs_park_nearby: document.getElementById('bp-park2').checked,
      needs_elevator: document.getElementById('bp-elev').checked,
      needs_garden_or_terrace: document.getElementById('bp-garden').checked,
      has_pets: document.getElementById('bp-pets').checked,
      needs_home_office: document.getElementById('bp-office').checked,
      financing_needed: true,
      // Datos financieros
      income_type: inc2 > 0 ? 'pareja' : 'individual',
      income_net_month_1: inc1,
      income_net_month_2: inc2,
      income_other_month: incOther,
      income_stability: document.getElementById('bp-stability')?.value || 'indefinido',
      expense_loans_month: Number(document.getElementById('bp-loans')?.value)||0,
      expense_credit_cards: Number(document.getElementById('bp-cards')?.value)||0,
      expense_other_fixed: Number(document.getElementById('bp-otherfixed')?.value)||0,
      family_monthly_expenses: Number(document.getElementById('bp-familyexp')?.value)||0,
      savings_total: savings,
      savings_for_purchase: totalSavings,
      has_property_to_sell: hasSell,
      property_to_sell_value: sellVal,
      mortgage_rate_pct: Number(document.getElementById('bp-rate')?.value)||3.5,
      mortgage_years: Number(document.getElementById('bp-years')?.value)||25,
      financing_pct: Number(document.getElementById('bp-fin')?.value)||80,
    }

    // Calcular y guardar scores financieros
    const totalIncome = inc1 + inc2 + incOther
    if (totalIncome > 0) {
      const afford = calcAffordabilityLocal(totalIncome, payload)
      payload.max_safe_purchase = afford.maxSafe
      payload.max_stretch_purchase = afford.maxStretch
      payload.affordability_level = afford.level
      payload.financial_health_score = afford.score
      // Actualizar campo de presupuesto si no lo ha rellenado manualmente
      const budgetEl = document.getElementById('bp-budget')
      if (!budgetEl.value) budgetEl.value = afford.maxSafe
    }

    // Paso 1: guardar campos base via Edge Function
    await fn('buyer-profile', { method:'POST', body:JSON.stringify(payload) })

    // Paso 2: guardar campos financieros directamente en Supabase
    // (la Edge Function aún no los procesa — bypass hasta actualización)
    if (USER?.id) {
      const financialPatch = {
        income_type:             payload.income_type,
        income_net_month_1:      payload.income_net_month_1,
        income_net_month_2:      payload.income_net_month_2,
        income_other_month:      payload.income_other_month,
        income_stability:        payload.income_stability,
        expense_loans_month:     payload.expense_loans_month,
        expense_credit_cards:    payload.expense_credit_cards,
        expense_other_fixed:     payload.expense_other_fixed,
        family_monthly_expenses: payload.family_monthly_expenses,
        savings_total:           payload.savings_total,
        savings_for_purchase:    payload.savings_for_purchase,
        has_property_to_sell:    payload.has_property_to_sell,
        property_to_sell_value:  payload.property_to_sell_value,
        mortgage_rate_pct:       payload.mortgage_rate_pct,
        mortgage_years:          payload.mortgage_years,
        financing_pct:           payload.financing_pct,
        max_safe_purchase:       payload.max_safe_purchase,
        max_stretch_purchase:    payload.max_stretch_purchase,
        affordability_level:     payload.affordability_level,
        financial_health_score:  payload.financial_health_score,
        financial_updated_at:    new Date().toISOString(),
      }
      // Eliminar nulls para no sobreescribir con vacíos
      Object.keys(financialPatch).forEach(k => { if (financialPatch[k] == null) delete financialPatch[k] })

      await supabase.from('buyer_profiles').update(financialPatch)
        .eq('user_id', USER.id).eq('active', true)
    }

    notify('✅ Perfil financiero guardado')
    alexSay('Perfecto. He calculado tu capacidad de compra real. Ahora te avisaré automáticamente cuando analices pisos que estén fuera de tu alcance.', [])
  } catch { notify('Error guardando perfil') }
}
