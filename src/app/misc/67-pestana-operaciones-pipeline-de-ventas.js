// ══════════════════════════════════════════════════════════════
//  PESTAÑA: OPERACIONES (Pipeline de ventas)
// ══════════════════════════════════════════════════════════════
function renderMktAdminOperations(body) {
  const { operations, kpis } = _mktAdminData

  // Pipeline visual: contar por estado
  const pipeline = Object.entries(OP_STATUS_LABELS).map(([key, meta]) => ({
    key, meta, count: (kpis.byStatus[key]||0)
  }))

  body.innerHTML = `
  <!-- Pipeline visual -->
  <div style="overflow-x:auto;margin-bottom:18px">
    <div style="display:flex;gap:0;min-width:700px;background:var(--surface);border:1px solid var(--line);border-radius:12px;overflow:hidden">
      ${pipeline.filter(p=>p.key!=='cancelled').map((p,i,arr)=>`
        <div style="flex:1;padding:14px 10px;text-align:center;border-right:${i<arr.length-1?'1px solid var(--line)':'none'};${p.count>0?'background:rgba(255,255,255,.02)':''}">
          <div style="font-size:18px;margin-bottom:4px">${p.meta.icon}</div>
          <div style="font-family:'Cormorant Garamond',Georgia,serif;font-size:22px;font-weight:700;color:${p.count>0?p.meta.color:'var(--text3)'}">${p.count}</div>
          <div style="font-size:9px;color:var(--text3);text-transform:uppercase;letter-spacing:.5px;line-height:1.3;margin-top:2px">${p.meta.label}</div>
        </div>`).join('')}
    </div>
  </div>

  <div class="card">
    <div class="card-header">
      <div class="card-title">📊 Todas las operaciones (${operations.length})</div>
    </div>
    ${operations.length ? `<div style="overflow-x:auto">
    <table style="width:100%;border-collapse:collapse;min-width:700px">
      <thead><tr style="border-bottom:2px solid var(--line)">
        ${['Operación','Estado','Precio listing','Precio final','Δ negociación','Lead enviado','Cierre','Acciones'].map(h=>`
          <th style="text-align:left;padding:9px 12px;font-size:10.5px;color:var(--text3);text-transform:uppercase;letter-spacing:.7px;white-space:nowrap">${h}</th>`).join('')}
      </tr></thead>
      <tbody>
        ${operations.map(op => {
          const st = OP_STATUS_LABELS[op.status] || OP_STATUS_LABELS.searching
          const neg = op.final_price_eur && op.listing_price_eur
            ? Math.round((op.final_price_eur/op.listing_price_eur-1)*100)
            : null
          return `<tr style="border-bottom:1px solid var(--line)">
            <td style="padding:10px 12px;font-size:12px;color:var(--text2);font-family:DM Mono,monospace;max-width:100px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${op.id.slice(0,8)}…</td>
            <td style="padding:10px 12px">
              <span style="font-size:11px;font-weight:600;color:${st.color}">${st.icon} ${st.label}</span>
            </td>
            <td style="padding:10px 12px;font-family:DM Mono,monospace;font-size:12.5px;color:var(--text2)">${formatPrice(op.listing_price_eur)}</td>
            <td style="padding:10px 12px;font-family:DM Mono,monospace;font-size:12.5px;color:var(--gold)">${op.final_price_eur?formatPrice(op.final_price_eur):'—'}</td>
            <td style="padding:10px 12px;font-size:12px;color:${neg==null?'var(--text3)':neg<0?'var(--coral)':'var(--sage)'}">${neg!=null?(neg>=0?`+${neg}%`:`${neg}%`):'—'}</td>
            <td style="padding:10px 12px;font-size:11.5px;color:var(--text3)">${op.lead_sent_at?new Date(op.lead_sent_at).toLocaleDateString('es-ES'):'—'}</td>
            <td style="padding:10px 12px;font-size:11.5px;color:var(--sage)">${op.completed_at?new Date(op.completed_at).toLocaleDateString('es-ES'):'—'}</td>
            <td style="padding:10px 12px">
              <button class="btn btn-ghost btn-sm" style="padding:3px 8px;font-size:10.5px" onclick="adminUpdateOpStatus('${op.id}','${op.listing_id}','${op.status}',${op.listing_price_eur||0})">✏️ Estado</button>
            </td>
          </tr>`
        }).join('')}
      </tbody>
    </table></div>` : `<div style="text-align:center;padding:50px;color:var(--text3)"><div style="font-size:40px;margin-bottom:12px">📊</div>Sin operaciones iniciadas<br><span style="font-size:12px">Se crean cuando alguien contacta un inmueble</span></div>`}
  </div>`
}

