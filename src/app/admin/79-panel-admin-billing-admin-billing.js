// ══════════════════════════════════════════════════════════════════════
// PANEL ADMIN BILLING — admin-billing
// ══════════════════════════════════════════════════════════════════════

async function renderAdminBilling(el) {
  el.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;padding:60px"><div class="spinner"></div></div>`
  try {
    const [invoicesRes, packPurchasesRes, leadPurchasesRes] = await Promise.all([
      supabase.from('lead_invoices').select('*,profile:user_id(email,full_name)').order('created_at',{ascending:false}).limit(100),
      supabase.from('lead_pack_purchases').select('*,pack:pack_id(name,leads_included),profile:user_id(email,full_name)').order('created_at',{ascending:false}).limit(100),
      supabase.from('lead_purchases').select('*,lead:lead_id(district,lead_tier,estimated_value),profile:buyer_user_id(email,full_name)').order('created_at',{ascending:false}).limit(100),
    ])

    const invoices      = invoicesRes.data || []
    const packPurchases = packPurchasesRes.data || []
    const leadPurchases = leadPurchasesRes.data || []

    // Métricas
    const totalRevenue    = invoices.filter(i => i.status === 'paid').reduce((a,i) => a + (i.total_eur||0), 0)
    const pendingRevenue  = invoices.filter(i => i.status === 'pending').reduce((a,i) => a + (i.total_eur||0), 0)
    const totalPackSales  = packPurchases.filter(p => p.status === 'active').length
    const totalLeadSales  = leadPurchases.filter(p => p.status === 'active').length
    const conversionRate  = leadPurchases.length > 0 ? Math.round(leadPurchases.filter(p => p.outcome === 'operacion_cerrada').length / leadPurchases.length * 100) : 0

    // Ventas por pack
    const packSalesMap = {}
    packPurchases.forEach(p => {
      const name = p.pack?.name || p.pack_id
      packSalesMap[name] = (packSalesMap[name] || { count: 0, revenue: 0 })
      packSalesMap[name].count++
      packSalesMap[name].revenue += p.amount_eur || 0
    })

    el.innerHTML = `
    <div style="padding:20px 0">

      <!-- KPIs -->
      <div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-bottom:24px">
        <div style="background:var(--raised);border-radius:10px;padding:14px">
          <div style="font-size:11px;color:var(--text3);margin-bottom:4px">Revenue total</div>
          <div style="font-size:22px;font-weight:700;color:var(--gold)">${fmtEur(totalRevenue)}</div>
          <div style="font-size:11px;color:var(--text3)">Facturas pagadas</div>
        </div>
        <div style="background:var(--raised);border-radius:10px;padding:14px">
          <div style="font-size:11px;color:var(--text3);margin-bottom:4px">Pendiente cobro</div>
          <div style="font-size:22px;font-weight:700;color:${pendingRevenue > 0 ? '#EF9F27' : 'var(--text3)'}">${fmtEur(pendingRevenue)}</div>
          <div style="font-size:11px;color:var(--text3)">${invoices.filter(i=>i.status==='pending').length} facturas</div>
        </div>
        <div style="background:var(--raised);border-radius:10px;padding:14px">
          <div style="font-size:11px;color:var(--text3);margin-bottom:4px">Packs vendidos</div>
          <div style="font-size:22px;font-weight:700;color:var(--cream)">${totalPackSales}</div>
          <div style="font-size:11px;color:var(--text3)">${packPurchases.length} total</div>
        </div>
        <div style="background:var(--raised);border-radius:10px;padding:14px">
          <div style="font-size:11px;color:var(--text3);margin-bottom:4px">Leads vendidos</div>
          <div style="font-size:22px;font-weight:700;color:var(--cream)">${totalLeadSales}</div>
          <div style="font-size:11px;color:var(--text3)">Individuales + pack</div>
        </div>
        <div style="background:var(--raised);border-radius:10px;padding:14px">
          <div style="font-size:11px;color:var(--text3);margin-bottom:4px">Conversión lead→venta</div>
          <div style="font-size:22px;font-weight:700;color:${conversionRate > 15 ? '#639922' : '#EF9F27'}">${conversionRate}%</div>
          <div style="font-size:11px;color:var(--text3)">Operaciones cerradas</div>
        </div>
      </div>

      <!-- Ventas por pack -->
      ${Object.keys(packSalesMap).length > 0 ? `
      <div style="background:var(--raised);border-radius:12px;padding:16px;margin-bottom:20px">
        <div style="font-size:13px;font-weight:600;color:var(--cream);margin-bottom:14px">Ventas por pack</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px">
          ${Object.entries(packSalesMap).map(([name, data]) => `
          <div style="background:var(--surface);border-radius:8px;padding:12px">
            <div style="font-size:12px;font-weight:600;color:var(--cream)">${name}</div>
            <div style="font-size:20px;font-weight:700;color:var(--gold);margin-top:4px">${data.count}</div>
            <div style="font-size:11px;color:var(--text3)">ventas · ${fmtEur(data.revenue)}</div>
          </div>`).join('')}
        </div>
      </div>` : ''}

      <!-- Tabs admin billing -->
      ${(invoices.length + packPurchases.length + leadPurchases.length) === 0 ? `
      <div style="background:rgba(61,142,240,.08);border:1px solid rgba(61,142,240,.2);border-radius:10px;padding:14px 18px;margin-bottom:16px;display:flex;gap:10px">
        <span style="font-size:20px">💡</span>
        <div>
          <div style="font-size:13px;font-weight:600;color:var(--cream);margin-bottom:3px">Sin actividad de facturación todavía</div>
          <div style="font-size:12px;color:var(--text3)">Aquí aparecerán facturas, packs y leads en cuanto se produzca la primera transacción.</div>
        </div>
      </div>` : ''}
      <div style="display:flex;gap:4px;margin-bottom:16px;border-bottom:1px solid var(--line)">
        <button onclick="switchBillingTab('facturas',this)" class="billing-tab" style="padding:8px 16px;font-size:13px;background:transparent;border:none;color:var(--cream);border-bottom:2px solid var(--gold);cursor:pointer;font-weight:600">Facturas</button>
        <button onclick="switchBillingTab('packs',this)" class="billing-tab" style="padding:8px 16px;font-size:13px;background:transparent;border:none;color:var(--text2);border-bottom:2px solid transparent;cursor:pointer">Packs comprados</button>
        <button onclick="switchBillingTab('leads',this)" class="billing-tab" style="padding:8px 16px;font-size:13px;background:transparent;border:none;color:var(--text2);border-bottom:2px solid transparent;cursor:pointer">Leads individuales</button>
      </div>

      <!-- Tab: Facturas -->
      <div id="btab-facturas">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">
          <div style="display:flex;gap:6px">
            <button onclick="filterInvoices('all',this)" class="inv-filter active" style="font-size:11px;padding:4px 12px;border-radius:20px;border:1px solid var(--line2);background:var(--raised);color:var(--text2);cursor:pointer">Todas</button>
            <button onclick="filterInvoices('pending',this)" class="inv-filter" style="font-size:11px;padding:4px 12px;border-radius:20px;border:1px solid var(--line2);background:transparent;color:var(--text2);cursor:pointer">Pendientes</button>
            <button onclick="filterInvoices('paid',this)" class="inv-filter" style="font-size:11px;padding:4px 12px;border-radius:20px;border:1px solid var(--line2);background:transparent;color:var(--text2);cursor:pointer">Pagadas</button>
          </div>
          <button onclick="exportInvoicesCSV()" style="font-size:11px;padding:4px 12px;border-radius:8px;border:1px solid var(--line2);background:transparent;color:var(--text2);cursor:pointer">Exportar CSV ↓</button>
        </div>

        <div style="background:var(--raised);border-radius:12px;overflow:hidden">
          <table style="width:100%;border-collapse:collapse;font-size:13px" id="invoices-table">
            <thead>
              <tr style="border-bottom:1px solid var(--line)">
                <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Factura</th>
                <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Profesional</th>
                <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Concepto</th>
                <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Fecha</th>
                <th style="text-align:right;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Base</th>
                <th style="text-align:right;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">IVA 21%</th>
                <th style="text-align:right;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Total</th>
                <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              ${invoices.map(inv => {
                const user = inv.profile?.full_name || inv.profile?.email?.split('@')[0] || '—'
                const sm = { paid:['Pagada','#639922','rgba(99,153,34,.1)'], pending:['Pendiente','#EF9F27','rgba(239,159,39,.1)'], failed:['Fallida','#E24B4A','rgba(224,86,66,.1)'], refunded:['Reembolsada','#888780','rgba(136,135,128,.1)'] }
                const [sl,sc,sb] = sm[inv.status] || sm.pending
                const typeMap = { lead_single:'Lead individual', lead_pack:'Pack de leads', subscription:'Suscripción' }
                return `<tr data-status="${inv.status}" style="border-bottom:1px solid var(--line)">
                  <td style="padding:10px 14px;color:var(--gold);font-family:monospace;font-size:11px">${inv.invoice_number||'—'}</td>
                  <td style="padding:10px 14px;color:var(--cream);font-size:12px">${user}</td>
                  <td style="padding:10px 14px;color:var(--text2);font-size:12px">${typeMap[inv.invoice_type]||inv.invoice_type}</td>
                  <td style="padding:10px 14px;color:var(--text3);font-size:12px">${fmtDate(inv.created_at)}</td>
                  <td style="padding:10px 14px;text-align:right;color:var(--text2);font-size:12px">${fmtEur(inv.amount_eur)}</td>
                  <td style="padding:10px 14px;text-align:right;color:var(--text3);font-size:12px">${fmtEur(inv.tax_amount||0)}</td>
                  <td style="padding:10px 14px;text-align:right;font-weight:600;color:var(--cream)">${fmtEur(inv.total_eur)}</td>
                  <td style="padding:10px 14px"><span style="font-size:11px;padding:2px 8px;border-radius:8px;background:${sb};color:${sc}">${sl}</span></td>
                  <td style="padding:10px 14px">
                    ${inv.status === 'pending' ? `<button onclick="markInvoicePaid('${inv.id}')" style="font-size:11px;padding:3px 8px;background:rgba(99,153,34,.12);color:#3B6D11;border:1px solid rgba(99,153,34,.25);border-radius:6px;cursor:pointer">Marcar pagada</button>` : ''}
                  </td>
                </tr>`
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Tab: Packs comprados -->
      <div id="btab-packs" style="display:none">
        <div style="background:var(--raised);border-radius:12px;overflow:hidden">
          <table style="width:100%;border-collapse:collapse;font-size:13px">
            <thead>
              <tr style="border-bottom:1px solid var(--line)">
                <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Profesional</th>
                <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Pack</th>
                <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Créditos</th>
                <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Fecha</th>
                <th style="text-align:right;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Importe</th>
                <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Estado</th>
              </tr>
            </thead>
            <tbody>
              ${packPurchases.length === 0 ? `<tr><td colspan="8" style="text-align:center;padding:40px;color:var(--text3)">
                  <div style="font-size:28px;margin-bottom:8px">📭</div>
                  <div style="font-size:13px">No hay datos todavía — las filas aparecerán cuando haya actividad</div>
                </td></tr>` : packPurchases.map(pp => {
                const user = pp.profile?.full_name || pp.profile?.email?.split('@')[0] || '—'
                const usedPct = pp.leads_total > 0 ? Math.round(pp.leads_used/pp.leads_total*100) : 0
                const sm = { active:['Activo','#639922','rgba(99,153,34,.1)'], exhausted:['Agotado','#888780','rgba(136,135,128,.1)'], expired:['Expirado','#E24B4A','rgba(224,86,66,.1)'], pending:['Pendiente','#EF9F27','rgba(239,159,39,.1)'] }
                const [sl,sc,sb] = sm[pp.status] || sm.pending
                return `<tr style="border-bottom:1px solid var(--line)">
                  <td style="padding:10px 14px;color:var(--cream)">${user}</td>
                  <td style="padding:10px 14px;color:var(--text2)">${pp.pack?.name || pp.pack_id}</td>
                  <td style="padding:10px 14px">
                    <div style="font-size:12px;color:var(--text2)">${pp.leads_used}/${pp.leads_total}</div>
                    ${miniBar(pp.leads_used, pp.leads_total, '#c8923a')}
                  </td>
                  <td style="padding:10px 14px;color:var(--text3);font-size:12px">${fmtDate(pp.created_at)}</td>
                  <td style="padding:10px 14px;text-align:right;font-weight:600;color:var(--cream)">${fmtEur(pp.amount_eur)}</td>
                  <td style="padding:10px 14px"><span style="font-size:11px;padding:2px 8px;border-radius:8px;background:${sb};color:${sc}">${sl}</span></td>
                </tr>`
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Tab: Leads individuales -->
      <div id="btab-leads" style="display:none">
        <div style="background:var(--raised);border-radius:12px;overflow:hidden">
          <table style="width:100%;border-collapse:collapse;font-size:13px">
            <thead>
              <tr style="border-bottom:1px solid var(--line)">
                <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Agente</th>
                <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Zona</th>
                <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Tier</th>
                <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Fecha</th>
                <th style="text-align:right;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Importe</th>
                <th style="text-align:left;padding:10px 14px;font-size:11px;font-weight:400;color:var(--text3)">Resultado</th>
              </tr>
            </thead>
            <tbody>
              ${leadPurchases.length === 0 ? `<tr><td colspan="8" style="text-align:center;padding:40px;color:var(--text3)">
                  <div style="font-size:28px;margin-bottom:8px">📭</div>
                  <div style="font-size:13px">No hay datos todavía — las filas aparecerán cuando haya actividad</div>
                </td></tr>` : leadPurchases.map(lp => {
                const user = lp.profile?.full_name || lp.profile?.email?.split('@')[0] || '—'
                const outcomeMap = { visita_realizada:'Visita', oferta_realizada:'Oferta', operacion_cerrada:'Cerrado ✓', no_contesta:'No contesta', invalido:'Inválido' }
                const outcomeTxt = lp.outcome ? (outcomeMap[lp.outcome] || lp.outcome) : '—'
                const outColor = lp.outcome === 'operacion_cerrada' ? '#639922' : lp.outcome === 'invalido' ? '#E24B4A' : 'var(--text3)'
                return `<tr style="border-bottom:1px solid var(--line)">
                  <td style="padding:10px 14px;color:var(--cream)">${user}</td>
                  <td style="padding:10px 14px;color:var(--text2)">${lp.lead?.district || '—'}</td>
                  <td style="padding:10px 14px">${tierBadge(lp.lead?.lead_tier || 'basico')}</td>
                  <td style="padding:10px 14px;color:var(--text3);font-size:12px">${fmtDate(lp.created_at)}</td>
                  <td style="padding:10px 14px;text-align:right;font-weight:600;color:var(--cream)">${fmtEur(lp.amount_eur)}</td>
                  <td style="padding:10px 14px;font-size:12px;color:${outColor}">${outcomeTxt}</td>
                </tr>`
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

    </div>`

    window._adminInvoices = invoices

  } catch(e) {
    console.error('Billing error:', e)
    el.innerHTML = `<div style="padding:32px;text-align:center;color:var(--text3)">
      <div style="font-size:28px;margin-bottom:8px">⚠️</div>
      <div style="font-size:13px;color:var(--coral);margin-bottom:6px">Error cargando facturación</div>
      <div style="font-size:11px">${e.message}</div>
      <button class="btn btn-ghost btn-sm" style="margin-top:12px" onclick="navigate('admin-billing')">↺ Reintentar</button>
    </div>`
  }
}

function switchBillingTab(tab, btn) {
  ;['facturas','packs','leads'].forEach(t => {
    const el = document.getElementById(`btab-${t}`)
    if (el) el.style.display = t === tab ? '' : 'none'
  })
  document.querySelectorAll('.billing-tab').forEach(b => {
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

function filterInvoices(status, btn) {
  document.querySelectorAll('.inv-filter').forEach(b => {
    b.style.background = 'transparent'
    b.style.color = 'var(--text2)'
  })
  btn.style.background = 'var(--raised)'
  btn.style.color = 'var(--cream)'

  document.querySelectorAll('#invoices-table tbody tr').forEach(row => {
    const s = row.dataset.status
    row.style.display = (status === 'all' || s === status) ? '' : 'none'
  })
}

async function markInvoicePaid(invoiceId) {
  await supabase.from('lead_invoices').update({ status: 'paid', paid_at: new Date().toISOString() }).eq('id', invoiceId)
  notify('✅ Factura marcada como pagada')
  navigate('admin-billing')
}

function exportInvoicesCSV() {
  const invoices = window._adminInvoices || []
  const rows = [['Numero','Email','Concepto','Fecha','Base','IVA','Total','Estado']]
  invoices.forEach(i => rows.push([i.invoice_number||'', i.profile?.email||'', i.invoice_type||'', i.created_at?.substring(0,10)||'', i.amount_eur||0, i.tax_amount||0, i.total_eur||0, i.status||'']))
  const csv = rows.map(r => r.join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = 'facturas-tasaia.csv'; a.click()
  URL.revokeObjectURL(url)
}



// ── ADMIN VALUATION PANEL V2 ────────────────────────────────────────────
