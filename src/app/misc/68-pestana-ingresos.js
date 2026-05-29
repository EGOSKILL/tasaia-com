// ══════════════════════════════════════════════════════════════
//  PESTAÑA: INGRESOS
// ══════════════════════════════════════════════════════════════
function renderMktAdminRevenue(body) {
  const { revenue, kpis } = _mktAdminData

  // Por tipo
  const byType = kpis.byType || {}
  const maxGross = Object.values(byType).reduce((a,b)=>Math.max(a,b.gross),0)||1

  body.innerHTML = `
  <!-- KPIs financieros -->
  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-bottom:18px">
    ${[
      ['💰','Ingresos brutos totales', kpis.totalGross>0?kpis.totalGross.toFixed(2)+'€':'0€', 'var(--gold)'],
      ['📈','Ingresos netos (est.)',    kpis.totalNet>0?kpis.totalNet.toFixed(2)+'€':'0€',   'var(--sage)'],
      ['✅','Cobrado',                  kpis.paidAmount>0?kpis.paidAmount.toFixed(2)+'€':'0€','var(--sky)'],
      ['⏳','Pendiente de cobro',       kpis.pendingAmount>0?kpis.pendingAmount.toFixed(2)+'€':'0€','var(--amber)'],
    ].map(([ic,lb,vl,co])=>`
      <div style="background:var(--surface);border:1px solid var(--line);border-radius:11px;padding:14px 12px">
        <div style="font-size:9.5px;color:var(--text3);text-transform:uppercase;letter-spacing:.8px">${ic} ${lb}</div>
        <div style="font-family:'Cormorant Garamond',Georgia,serif;font-size:26px;font-weight:700;color:${co};margin-top:3px">${vl}</div>
      </div>`).join('')}
  </div>

  <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:18px">
    <!-- Desglose por tipo -->
    <div class="card">
      <div class="card-header"><div class="card-title">📊 Ingresos por tipo</div></div>
      <div class="card-body">
        ${Object.keys(REVENUE_TYPE_META).map(key => {
          const meta = REVENUE_TYPE_META[key]
          const data = byType[key] || { count:0, gross:0 }
          const pct  = Math.round(data.gross/maxGross*100)
          return `<div style="margin-bottom:10px">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:3px">
              <div style="font-size:12px;color:var(--text2);display:flex;align-items:center;gap:5px">
                <span>${meta.icon}</span><span>${meta.label}</span>
                <span style="font-size:10px;color:var(--text3)">${data.count}x</span>
              </div>
              <span style="font-family:DM Mono,monospace;font-size:12px;font-weight:600;color:${meta.color}">${data.gross>0?data.gross.toFixed(2)+'€':'0€'}</span>
            </div>
            <div style="height:4px;background:var(--line);border-radius:2px;overflow:hidden">
              <div style="width:${pct||0}%;height:100%;background:${meta.color};border-radius:2px;transition:width .6s"></div>
            </div>
          </div>`
        }).join('')}
      </div>
    </div>

    <!-- Flujo económico -->
    <div class="card">
      <div class="card-header"><div class="card-title">🔄 Flujo económico por operación</div></div>
      <div class="card-body">
        <div style="font-size:11.5px;color:var(--text3);margin-bottom:14px">Ingresos de TasaIA en cada fase del proceso:</div>
        ${[
          ['📊','Usuario valora','Gratuita / 0€','El valor está en captar el lead'],
          ['📄','Saca informe Pro','9,99€','Ingreso directo TasaIA'],
          ['🏠','Publica su piso','0€','Captación gratuita — TasaIA conecta con agentes'],
          ['🎯','Lead a agente (bronze)','49€','TasaIA → agente paga por contacto'],
          ['🎯','Lead a agente (silver)','89€','Tier medio — inmueble validado'],
          ['🎯','Lead a agente (gold)','149€','Con valoración IA + contacto verificado'],
          ['🏛️','Referido notario','200€','Por cada firma completada'],
          ['🏆','Success fee (0.5%)','~1.000€ en piso 200k','% del precio de venta'],
        ].map(([ic,fase,ingreso,nota])=>`
          <div style="display:flex;align-items:flex-start;gap:10px;padding:7px 0;border-bottom:1px solid var(--line)">
            <span style="font-size:15px;flex-shrink:0;width:20px">${ic}</span>
            <div style="flex:1;min-width:0">
              <div style="font-size:12px;font-weight:500;color:var(--text)">${fase}</div>
              <div style="font-size:10.5px;color:var(--text3)">${nota}</div>
            </div>
            <div style="font-size:12px;font-weight:700;color:var(--gold);white-space:nowrap">${ingreso}</div>
          </div>`).join('')}
      </div>
    </div>
  </div>

  <!-- Tabla de ingresos -->
  <div class="card">
    <div class="card-header">
      <div class="card-title">💳 Registro de ingresos (${revenue.length})</div>
      <button class="btn btn-ghost btn-sm" onclick="adminExportRevenue()">⬇️ CSV</button>
    </div>
    ${revenue.length ? `<div style="overflow-x:auto">
    <table style="width:100%;border-collapse:collapse;min-width:600px">
      <thead><tr style="border-bottom:2px solid var(--line)">
        ${['Tipo','Descripción','Bruto','Neto','Estado','Fecha'].map(h=>`
          <th style="text-align:left;padding:9px 12px;font-size:10.5px;color:var(--text3);text-transform:uppercase;letter-spacing:.7px">${h}</th>`).join('')}
      </tr></thead>
      <tbody>
        ${revenue.map(r => {
          const meta = REVENUE_TYPE_META[r.revenue_type] || { icon:'💰', label:r.revenue_type, color:'var(--text)' }
          const sc = r.payment_status==='paid'?'var(--sage)':r.payment_status==='pending'?'var(--amber)':'var(--coral)'
          return `<tr style="border-bottom:1px solid var(--line)">
            <td style="padding:9px 12px">
              <span style="font-size:11px;display:flex;align-items:center;gap:4px;color:${meta.color}">${meta.icon} ${meta.label}</span>
            </td>
            <td style="padding:9px 12px;font-size:12px;color:var(--text2);max-width:200px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${r.description||''}">${r.description||'—'}</td>
            <td style="padding:9px 12px;font-family:DM Mono,monospace;font-size:12.5px;font-weight:600;color:var(--gold)">${r.gross_eur?.toFixed(2)||'0.00'}€</td>
            <td style="padding:9px 12px;font-family:DM Mono,monospace;font-size:12px;color:var(--text2)">${r.net_eur?.toFixed(2)||'—'}€</td>
            <td style="padding:9px 12px">
              <span style="font-size:10.5px;font-weight:600;color:${sc}">${r.payment_status}</span>
            </td>
            <td style="padding:9px 12px;font-size:11.5px;color:var(--text3)">${new Date(r.created_at).toLocaleDateString('es-ES')}</td>
          </tr>`
        }).join('')}
      </tbody>
    </table></div>` : `<div style="text-align:center;padding:50px;color:var(--text3)"><div style="font-size:40px;margin-bottom:12px">💰</div>Sin ingresos registrados todavía</div>`}
  </div>`
}

