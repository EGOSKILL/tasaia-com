// ══════════════════════════════════════════════════════════════
//  PESTAÑA: INMUEBLES
// ══════════════════════════════════════════════════════════════
function renderMktAdminListings(body) {
  const { listings, kpis } = _mktAdminData

  body.innerHTML = `
  <!-- KPIs rápidos -->
  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;margin-bottom:18px">
    ${[
      ['🏠','Total listados',kpis.totalListings,'var(--text)'],
      ['✅','Publicados',kpis.activeListings,'var(--sage)'],
      ['🎉','Vendidos',kpis.soldListings,'var(--gold)'],
      ['💰','Precio medio venta',kpis.avgSalePrice>0?formatPrice(Math.round(kpis.avgSalePrice)):'—','var(--amber)'],
    ].map(([ic,lb,vl,co])=>`
      <div style="background:var(--surface);border:1px solid var(--line);border-radius:11px;padding:12px">
        <div style="font-size:9.5px;color:var(--text3);text-transform:uppercase;letter-spacing:.8px">${ic} ${lb}</div>
        <div style="font-family:'Cormorant Garamond',Georgia,serif;font-size:24px;font-weight:700;color:${co};margin-top:2px">${vl}</div>
      </div>`).join('')}
  </div>

  <div class="card">
    <div class="card-header">
      <div class="card-title">📋 Todos los listados (${listings.length})</div>
    </div>
    ${listings.length ? `<div style="overflow-x:auto">
    <table style="width:100%;border-collapse:collapse;min-width:700px">
      <thead><tr style="border-bottom:2px solid var(--line)">
        ${['Inmueble','Zona','Precio','vs IA','Estado','Vistas','Leads','Asignado','Acciones'].map(h=>`
          <th style="text-align:left;padding:9px 12px;font-size:10.5px;color:var(--text3);text-transform:uppercase;letter-spacing:.7px;white-space:nowrap">${h}</th>`).join('')}
      </tr></thead>
      <tbody>
        ${listings.map(l => {
          const st = MKT_STATUS_LABELS[l.status] || MKT_STATUS_LABELS.draft
          const delta = l.price_vs_valuation_pct
          const deltaStr = delta != null ? (delta>=0?`+${delta}%`:`${delta}%`) : '—'
          const deltaC = delta==null?'var(--text3)':Math.abs(delta)<=5?'var(--sage)':delta>5?'var(--amber)':'var(--coral)'
          return `<tr style="border-bottom:1px solid var(--line)">
            <td style="padding:10px 12px;max-width:180px">
              <div style="font-size:12.5px;font-weight:500;color:var(--cream);white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${l.title}">${l.title}</div>
              <div style="font-size:10.5px;color:var(--text3)">${new Date(l.created_at).toLocaleDateString('es-ES')}</div>
            </td>
            <td style="padding:10px 12px;font-size:12px;color:var(--text2)">${l.district||'—'}</td>
            <td style="padding:10px 12px;font-family:DM Mono,monospace;font-size:12.5px;color:var(--gold);white-space:nowrap">${formatPrice(l.asking_price_eur)}</td>
            <td style="padding:10px 12px;font-size:12px;font-weight:600;color:${deltaC}">${deltaStr}</td>
            <td style="padding:10px 12px">
              <span style="background:${st.bg};color:${st.color};font-size:10px;padding:2px 8px;border-radius:7px;white-space:nowrap">${st.label}</span>
            </td>
            <td style="padding:10px 12px;font-size:12px;color:var(--text2);text-align:center">${l.views_count||0}</td>
            <td style="padding:10px 12px;font-size:12px;color:${l.leads_count>0?'var(--amber)':'var(--text3)'};text-align:center">${l.leads_count||0}</td>
            <td style="padding:10px 12px"><span style="font-size:10.5px;color:${l.assigned_agent_id?'var(--sage)':'var(--text3)'}">${l.assigned_agent_id?'✅ Sí':'⏳ Pendiente'}</span></td>
            <td style="padding:10px 12px">
              <div style="display:flex;gap:5px">
                <button class="btn btn-ghost btn-sm" style="padding:3px 8px;font-size:10.5px" onclick="adminAssignProfessional('${l.id}')">👤 Asignar</button>
                ${l.status==='active'?`<button class="btn btn-ghost btn-sm" style="padding:3px 8px;font-size:10.5px;color:var(--gold)" onclick="adminFeatureListing('${l.id}')">⭐</button>`:''}
                ${l.status==='under_offer'||l.status==='arras_signed'?`<button class="btn btn-ghost btn-sm" style="padding:3px 8px;font-size:10.5px;color:var(--sage)" onclick="adminMarkSold('${l.id}')">✅ Venta</button>`:''}
              </div>
            </td>
          </tr>`
        }).join('')}
      </tbody>
    </table></div>` : `<div style="text-align:center;padding:50px;color:var(--text3)"><div style="font-size:40px;margin-bottom:12px">🏠</div>Sin inmuebles publicados todavía</div>`}
  </div>`
}

