// ══════════════════════════════════════════════════════════════════════════════
// PANEL ADMIN: MOTOR DE VALORACIÓN V2
// Vista: admin-valoracion
// ══════════════════════════════════════════════════════════════════════════════

async function renderAdminValoracion(el) {
  el.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;padding:60px"><div class="spinner"></div></div>`
  try {
    const [valsRes, v2Res, adjRes, mzRes] = await Promise.all([
      supabase.from('valuations').select('id,created_at,confidence_score,final_mid,price_per_m2_used,calc_version').order('created_at',{ascending:false}).limit(200),
      supabase.from('valuation_v2').select('*,property:property_id(district,neighborhood,usable_area_m2,built_area_m2)').order('calculated_at',{ascending:false}).limit(50),
      supabase.from('valuation_adjustments').select('factor_category,direction,adjustment_eur,adjustment_pct').gte('created_at', new Date(Date.now()-30*86400000).toISOString()),
      supabase.from('microzone_prices').select('city,district,neighborhood,price_per_m2_avg,precision_level,confidence_score,reference_date').order('confidence_score',{ascending:false}).limit(50),
    ])

    const vals    = valsRes.data || []
    const v2list  = v2Res.data || []
    const adjList = adjRes.data || []
    const mzList  = mzRes.data || []

    const avgConf = vals.length > 0 ? Math.round(vals.reduce((a,v) => a + (v.confidence_score||0.7), 0) / vals.length * 100) : 0
    const avgVal  = vals.length > 0 ? Math.round(vals.reduce((a,v) => a + (v.final_mid||0), 0) / vals.length) : 0
    const v2count = v2list.length
    const positiveAdj = adjList.filter(a => a.direction === 'positivo').length
    const negativeAdj = adjList.filter(a => a.direction === 'negativo').length

    // Distribución por factor
    const factorDist = {}
    adjList.forEach(a => {
      factorDist[a.factor_category] = (factorDist[a.factor_category] || 0) + Math.abs(a.adjustment_eur || 0)
    })

    el.innerHTML = `
    <div style="padding:20px 0">

      <!-- KPIs -->
      <div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-bottom:24px">
        <div style="background:var(--raised);border-radius:10px;padding:14px">
          <div style="font-size:11px;color:var(--text3);margin-bottom:4px">Total valoraciones</div>
          <div style="font-size:24px;font-weight:700;color:var(--cream)">${vals.length}</div>
          <div style="font-size:11px;color:var(--text3)">${v2count} con motor v2</div>
        </div>
        <div style="background:var(--raised);border-radius:10px;padding:14px">
          <div style="font-size:11px;color:var(--text3);margin-bottom:4px">Confianza media</div>
          <div style="font-size:24px;font-weight:700;color:${avgConf >= 75 ? '#639922' : '#EF9F27'}">${avgConf}%</div>
          <div style="font-size:11px;color:var(--text3)">Promedio del sistema</div>
        </div>
        <div style="background:var(--raised);border-radius:10px;padding:14px">
          <div style="font-size:11px;color:var(--text3);margin-bottom:4px">Valoración media</div>
          <div style="font-size:24px;font-weight:700;color:var(--cream)">${fmtEur(avgVal)}</div>
          <div style="font-size:11px;color:var(--text3)">Todas las valoraciones</div>
        </div>
        <div style="background:var(--raised);border-radius:10px;padding:14px">
          <div style="font-size:11px;color:var(--text3);margin-bottom:4px">Ajustes positivos</div>
          <div style="font-size:24px;font-weight:700;color:#639922">${positiveAdj}</div>
          <div style="font-size:11px;color:var(--text3);margin-top:2px">Últimos 30 días</div>
        </div>
        <div style="background:var(--raised);border-radius:10px;padding:14px">
          <div style="font-size:11px;color:var(--text3);margin-bottom:4px">Ajustes negativos</div>
          <div style="font-size:24px;font-weight:700;color:#E24B4A">${negativeAdj}</div>
          <div style="font-size:11px;color:var(--text3)">Factores penalizadores</div>
        </div>
      </div>

      <!-- Distribución de impacto por factor -->
      ${Object.keys(factorDist).length > 0 ? `
      <div style="background:var(--raised);border-radius:12px;padding:16px;margin-bottom:20px">
        <div style="font-size:13px;font-weight:600;color:var(--cream);margin-bottom:14px">Impacto medio por factor (últimos 30 días)</div>
        <div style="display:flex;flex-direction:column;gap:8px">
          ${Object.entries(factorDist).sort(([,a],[,b]) => b-a).map(([factor, totalEur]) => {
            const pct = Math.round((totalEur / Object.values(factorDist).reduce((a,b) => a+b, 0)) * 100)
            const labels = {
              reforma:'Reforma', luz:'Luz/Orientación', terraza:'Terrazas', calidad_constructiva:'Calidad',
              microzona:'Microzona', edificio:'Edificio', distribucion:'Distribución',
              ruido:'Ruido', visual_image:'Imágenes', comportamiento:'Altura/Ascensor'
            }
            return `<div>
              <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:3px">
                <span style="color:var(--text2)">${labels[factor]||factor}</span>
                <span style="color:var(--text3)">${pct}%</span>
              </div>
              <div style="height:5px;background:var(--line);border-radius:3px">
                <div style="height:100%;width:${pct}%;background:var(--gold);border-radius:3px"></div>
              </div>
            </div>`
          }).join('')}
        </div>
      </div>` : ''}

      <!-- Tabla de valoraciones v2 recientes -->
      <div style="font-size:13px;font-weight:600;color:var(--cream);margin-bottom:12px">Valoraciones con motor v2</div>
      <div style="background:var(--raised);border-radius:12px;overflow:hidden;margin-bottom:24px">
        <table style="width:100%;border-collapse:collapse;font-size:12px">
          <thead>
            <tr style="border-bottom:1px solid var(--line)">
              <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Zona</th>
              <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Modo</th>
              <th style="text-align:right;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Valor mid</th>
              <th style="text-align:right;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">€/m²</th>
              <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Precisión</th>
              <th style="text-align:right;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Confianza</th>
              <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Ajuste total</th>
              <th style="padding:10px 14px"></th>
            </tr>
          </thead>
          <tbody>
            ${v2list.length === 0 ? `<tr><td colspan="8" style="padding:40px;text-align:center;color:var(--text3)">Aún no hay valoraciones con motor v2. Se generan al valorar propiedades.</td></tr>` :
            v2list.map(v => {
              const zone = v.property?.neighborhood || v.property?.district || '—'
              const confColor = (v.confidence_score||0) >= 0.80 ? '#639922' : (v.confidence_score||0) >= 0.65 ? '#EF9F27' : '#E24B4A'
              const adjColor = (v.total_adjustments_eur||0) >= 0 ? '#639922' : '#E24B4A'
              return `<tr style="border-bottom:1px solid var(--line)">
                <td style="padding:10px 14px;color:var(--cream)">${zone}</td>
                <td style="padding:10px 14px;color:var(--text3);font-size:11px">${(v.valuation_mode||'').replace(/_/g,' ')}</td>
                <td style="padding:10px 14px;text-align:right;font-weight:600;color:var(--cream)">${fmtEur(v.value_mid||0)}</td>
                <td style="padding:10px 14px;text-align:right;color:var(--text2)">${Math.round(v.value_per_m2_final||0).toLocaleString('es-ES')}€</td>
                <td style="padding:10px 14px">
                  <span style="font-size:10px;padding:2px 7px;border-radius:6px;background:var(--surface);color:var(--text3)">${v.base_precision_level||'barrio'}</span>
                </td>
                <td style="padding:10px 14px;text-align:right;font-weight:600;color:${confColor}">${Math.round((v.confidence_score||0)*100)}%</td>
                <td style="padding:10px 14px;color:${adjColor}">${(v.total_adjustments_eur||0) >= 0 ? '+' : ''}${fmtEur(v.total_adjustments_eur||0)}</td>
                <td style="padding:10px 14px"><button class="btn btn-sm" onclick="showValuationV2Detail('${v.valuation_id}')">Ver →</button></td>
              </tr>`
            }).join('')}
          </tbody>
        </table>
      </div>

      <!-- Precios microlocales -->
      <div style="font-size:13px;font-weight:600;color:var(--cream);margin-bottom:12px">Precios microlocales en BD</div>
      <div style="background:var(--raised);border-radius:12px;overflow:hidden;margin-bottom:20px">
        <table style="width:100%;border-collapse:collapse;font-size:12px">
          <thead>
            <tr style="border-bottom:1px solid var(--line)">
              <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Ciudad</th>
              <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Zona</th>
              <th style="text-align:right;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">€/m²</th>
              <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Precisión</th>
              <th style="text-align:right;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Confianza</th>
              <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Actualizado</th>
            </tr>
          </thead>
          <tbody>
            ${mzList.map(mz => {
              const confColor = (mz.confidence_score||0) >= 0.80 ? '#639922' : (mz.confidence_score||0) >= 0.65 ? '#EF9F27' : '#E24B4A'
              const precLabel = {
                calle_exacta:'🎯 Calle exacta', subzona:'📍 Subzona',
                radio_200m:'◎ Radio 200m', radio_500m:'◎ Radio 500m',
                barrio:'🏘 Barrio', distrito:'🗺 Distrito'
              }
              return `<tr style="border-bottom:1px solid var(--line)">
                <td style="padding:10px 14px;color:var(--cream)">${mz.city}</td>
                <td style="padding:10px 14px;color:var(--text2)">${mz.district}${mz.neighborhood ? ' · ' + mz.neighborhood : ''}</td>
                <td style="padding:10px 14px;text-align:right;font-weight:600;color:var(--gold)">${Math.round(mz.price_per_m2_avg||0).toLocaleString('es-ES')}€</td>
                <td style="padding:10px 14px;font-size:11px;color:var(--text3)">${precLabel[mz.precision_level]||mz.precision_level}</td>
                <td style="padding:10px 14px;text-align:right;font-weight:500;color:${confColor}">${Math.round((mz.confidence_score||0)*100)}%</td>
                <td style="padding:10px 14px;color:var(--text3)">${fmtDate(mz.reference_date)}</td>
              </tr>`
            }).join('')}
          </tbody>
        </table>
      </div>

      <!-- Botones de acción -->
      <div style="display:flex;gap:10px">
        <button class="btn btn-sm" onclick="addMicrozonePrice()">+ Añadir precio microlocal</button>
        <button class="btn btn-sm" onclick="recalcAllValuationsV2(this)">🔄 Recalcular todas v2</button>
      </div>
    </div>`

  } catch(e) {
    el.innerHTML = `<div style="color:var(--coral);padding:40px;text-align:center">Error: ${e.message}</div>`
  }
}

// Mostrar detalle de una valoración v2
async function showValuationV2Detail(valuationId) {
  if (!valuationId) return

  const modal = document.createElement('div')
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:1000;display:flex;align-items:center;justify-content:center;padding:20px;overflow:auto'
  modal.innerHTML = `<div style="background:var(--surface);border-radius:16px;width:100%;max-width:720px;max-height:90vh;overflow-y:auto;padding:24px">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
      <div style="font-size:16px;font-weight:700;color:var(--cream)">Desglose valoración v2</div>
      <button class="btn btn-sm" onclick="this.closest('.modal-v2').remove()">✕</button>
    </div>
    <div id="v2-detail-content"><div class="spinner"></div></div>
  </div>`
  modal.classList.add('modal-v2')
  modal.onclick = e => { if (e.target === modal) modal.remove() }
  document.body.appendChild(modal)

  const contentEl = modal.querySelector('#v2-detail-content')

  const [v2Res, adjRes, scoresRes] = await Promise.all([
    supabase.from('valuation_v2').select('*').eq('valuation_id', valuationId).single(),
    supabase.from('valuation_adjustments').select('*').eq('valuation_id', valuationId).order('sort_order'),
    supabase.from('valuation_scores').select('*').eq('valuation_id', valuationId).single(),
  ])

  const v2 = v2Res.data
  const adjs = adjRes.data || []
  const scores = scoresRes.data

  if (!v2) { contentEl.innerHTML = `<div style="color:var(--text3);text-align:center;padding:40px">Sin datos v2 para esta valoración</div>`; return }

  const confColor = (v2.confidence_score||0) >= 0.80 ? '#639922' : '#EF9F27'

  contentEl.innerHTML = `
    <!-- Valores principales -->
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:20px">
      <div style="background:var(--raised);border-radius:8px;padding:12px;text-align:center">
        <div style="font-size:11px;color:var(--text3)">Valor mínimo</div>
        <div style="font-size:18px;font-weight:700;color:var(--text2)">${fmtEur(v2.value_min||0)}</div>
      </div>
      <div style="background:rgba(200,146,58,.1);border:1px solid rgba(200,146,58,.3);border-radius:8px;padding:12px;text-align:center">
        <div style="font-size:11px;color:var(--gold)">Valor estimado</div>
        <div style="font-size:22px;font-weight:700;color:var(--gold)">${fmtEur(v2.value_mid||0)}</div>
        <div style="font-size:11px;color:var(--text3)">${Math.round(v2.value_per_m2_final||0).toLocaleString('es-ES')} €/m²</div>
      </div>
      <div style="background:var(--raised);border-radius:8px;padding:12px;text-align:center">
        <div style="font-size:11px;color:var(--text3)">Valor máximo</div>
        <div style="font-size:18px;font-weight:700;color:var(--text2)">${fmtEur(v2.value_max||0)}</div>
      </div>
    </div>

    <!-- Base de cálculo -->
    <div style="background:var(--raised);border-radius:8px;padding:12px;margin-bottom:16px">
      <div style="font-size:12px;font-weight:600;color:var(--text2);margin-bottom:8px">Base de cálculo</div>
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;font-size:12px">
        <div><span style="color:var(--text3)">Precio/m² microlocal: </span><span style="color:var(--cream);font-weight:600">${Math.round(v2.base_price_per_m2||0).toLocaleString('es-ES')} €</span></div>
        <div><span style="color:var(--text3)">Precisión del dato: </span><span style="color:var(--gold)">${v2.base_precision_level||'—'}</span></div>
        <div><span style="color:var(--text3)">m² computables: </span><span style="color:var(--cream)">${Math.round(v2.computable_m2||0)} m²</span> <span style="color:var(--text3);font-size:10px">(${Math.round(v2.interior_m2||0)} int + ${Math.round(v2.weighted_exterior_m2||0)} ext pond.)</span></div>
        <div><span style="color:var(--text3)">Precio base: </span><span style="color:var(--cream)">${fmtEur(v2.base_price_eur||0)}</span></div>
        <div><span style="color:var(--text3)">Ajuste total: </span><span style="color:${(v2.total_adjustments_eur||0) >= 0 ? '#639922' : '#E24B4A'};font-weight:600">${(v2.total_adjustments_eur||0) >= 0 ? '+' : ''}${fmtEur(v2.total_adjustments_eur||0)}</span></div>
        <div><span style="color:var(--text3)">Confianza: </span><span style="color:${confColor};font-weight:600">${Math.round((v2.confidence_score||0)*100)}%</span></div>
      </div>
    </div>

    <!-- Ajustes individuales -->
    <div style="font-size:12px;font-weight:600;color:var(--text2);margin-bottom:10px">Ajustes individuales (${adjs.length} factores)</div>
    <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:16px">
      ${adjs.map(a => {
        const isPos = a.direction === 'positivo'
        const col = isPos ? '#639922' : '#E24B4A'
        return `<div style="background:var(--raised);border-radius:7px;padding:9px 12px;display:flex;align-items:center;gap:10px">
          <div style="width:5px;height:40px;border-radius:3px;background:${col};flex-shrink:0"></div>
          <div style="flex:1">
            <div style="font-size:12px;font-weight:500;color:var(--cream)">${a.factor_name}</div>
            <div style="font-size:11px;color:var(--text3);margin-top:1px">${a.explanation_short||''}</div>
          </div>
          <div style="text-align:right;flex-shrink:0">
            <div style="font-size:13px;font-weight:600;color:${col}">${isPos ? '+' : ''}${fmtEur(a.adjustment_eur||0)}</div>
            <div style="font-size:10px;color:var(--text3)">${Math.round((a.adjustment_pct||0)*100)}%</div>
          </div>
        </div>`
      }).join('')}
    </div>

    <!-- Scores -->
    ${scores ? `
    <div style="font-size:12px;font-weight:600;color:var(--text2);margin-bottom:10px">Scores dimensionales</div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:16px">
      ${[
        ['Global', scores.score_global],
        ['Luz', scores.score_luz],
        ['Distribución', scores.score_distribucion],
        ['Exterioridad', scores.score_exterioridad],
        ['Calidad', scores.score_calidad],
        ['Edificio', scores.score_edificio],
        ['Ubicación', scores.score_ubicacion],
        ['Liquidez', scores.score_liquidez],
        ['Negociación', scores.score_negociacion],
        ['× Comprador', scores.score_atractivo_comprador],
        ['× Inversor', scores.score_atractivo_inversor],
        ['Confianza', scores.score_confianza],
      ].map(([lbl, val]) => {
        const v = val || 0
        const col = v >= 70 ? '#639922' : v >= 45 ? '#EF9F27' : '#E24B4A'
        return `<div style="background:var(--surface);border-radius:6px;padding:8px">
          <div style="font-size:10px;color:var(--text3)">${lbl}</div>
          <div style="font-size:18px;font-weight:700;color:${col}">${v}</div>
          <div style="height:3px;background:var(--line);border-radius:2px;margin-top:4px">
            <div style="height:100%;width:${v}%;background:${col};border-radius:2px"></div>
          </div>
        </div>`
      }).join('')}
    </div>` : ''}

    <!-- Explicaciones -->
    ${v2.summary_for_owner ? `
    <div style="background:rgba(200,146,58,.06);border:1px solid rgba(200,146,58,.2);border-radius:8px;padding:12px;margin-bottom:10px">
      <div style="font-size:11px;color:var(--gold);margin-bottom:5px">Resumen para propietario</div>
      <div style="font-size:12px;color:var(--text2)">${v2.summary_for_owner}</div>
    </div>` : ''}

    ${v2.key_positives?.length > 0 ? `
    <div style="font-size:11px;color:var(--text3);margin-bottom:6px">Lo que sube valor:</div>
    ${v2.key_positives.slice(0,4).map(p => `<div style="font-size:11px;color:#639922;padding:3px 0">✓ ${p}</div>`).join('')}` : ''}

    ${v2.key_negatives?.length > 0 ? `
    <div style="font-size:11px;color:var(--text3);margin:8px 0 6px">Lo que baja valor:</div>
    ${v2.key_negatives.slice(0,4).map(n => `<div style="font-size:11px;color:#E24B4A;padding:3px 0">✗ ${n}</div>`).join('')}` : ''}

    ${v2.missing_data_fields?.length > 0 ? `
    <div style="background:rgba(239,159,39,.06);border-radius:8px;padding:10px;margin-top:12px">
      <div style="font-size:11px;color:#854F0B;margin-bottom:5px">Para mejorar la confianza:</div>
      ${v2.missing_data_fields.slice(0,4).map(m => `<div style="font-size:11px;color:var(--text3);padding:2px 0">→ ${m}</div>`).join('')}
    </div>` : ''}
  `
}

async function recalcAllValuationsV2(btn) {
  btn.innerHTML = 'Calculando...'
  try {
    // Obtener las últimas valoraciones que tienen propiedad asociada
    const { data: vals } = await supabase.from('valuations').select('id,property_id,user_id').not('property_id','is',null).order('created_at',{ascending:false}).limit(50)
    let count = 0
    for (const v of (vals || [])) {
      await fn('valuation-engine-v2', {data: { property_id: v.property_id, valuation_id: v.id, user_id: v.user_id, mode: 'propietario_venta' }})
      count++
    }
    btn.innerHTML = `✅ ${count} valoraciones recalculadas`
    setTimeout(() => { btn.innerHTML = '🔄 Recalcular todas v2'; navigate('admin-valoracion') }, 2000)
  } catch(e) {
    btn.innerHTML = 'Error — reintentar'
  }
}

