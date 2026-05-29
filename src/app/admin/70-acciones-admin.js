// ══════════════════════════════════════════════════════════════
//  ACCIONES ADMIN
// ══════════════════════════════════════════════════════════════
function adminAssignProfessional(listingId) {
  const tier = prompt('Tier del lead (bronze/silver/gold):','silver')
  if (!tier) return
  mktFetch('assign_professional', { listing_id:listingId, professional_type:'agent', tier }).then(r => {
    if (r?.success) { notify('✅ Profesional asignado y lead registrado'); mktAdminLoad() }
    else notify('❌ Error: '+(r?.error||'desconocido'))
  })
}

function adminFeatureListing(listingId) {
  mktFetch('update_listing', { listing_id:listingId, updates:{ featured:true, featured_until:new Date(Date.now()+30*86400000).toISOString() } }).then(r => {
    if (r?.success) { notify('⭐ Inmueble destacado 30 días'); mktAdminLoad() }
    else notify('❌ Error')
  })
}

function adminMarkSold(listingId) {
  const price = parseFloat(prompt('Precio de venta final (€):','0'))
  if (!price) return
  // Find operation
  const op = _mktAdminData?.operations?.find(o=>o.listing_id===listingId&&o.status!=='completed'&&o.status!=='cancelled')
  if (!op) { notify('No se encontró operación activa para este listing'); return }
  mktFetch('complete_sale', { listing_id:listingId, operation_id:op.id, final_price_eur:price }).then(r => {
    if (r?.success) {
      notify(`✅ Venta cerrada. Success fee: ${r.success_fee_eur?.toFixed(2)}€`)
      mktAdminLoad()
    } else notify('❌ Error: '+(r?.error||'desconocido'))
  })
}

function adminUpdateOpStatus(opId, listingId, currentStatus, listingPrice) {
  const statuses = Object.keys(OP_STATUS_LABELS)
  const current = statuses.indexOf(currentStatus)
  const next = statuses[(current+1) % statuses.length]
  if (!confirm(`¿Avanzar estado de "${OP_STATUS_LABELS[currentStatus].label}" → "${OP_STATUS_LABELS[next].label}"?`)) return

  // PATCH direct
  fetch(`${BASE}/rest/v1/sale_operations?id=eq.${opId}`, {
    method: 'PATCH',
    headers: { apikey:ANON, Authorization:`Bearer ${TOKEN}`, 'Content-Type':'application/json' },
    body: JSON.stringify({ status:next, updated_at:new Date().toISOString(), ...(next==='lead_sent'?{lead_sent_at:new Date().toISOString()}:{}) })
  }).then(() => { notify(`✅ Estado → ${OP_STATUS_LABELS[next].label}`); mktAdminLoad() })
}

function adminExportRevenue() {
  const rev = _mktAdminData?.revenue || []
  const rows = rev.map(r => [r.revenue_type, `"${r.description||''}"`, r.gross_eur||0, r.net_eur||0, r.payment_status, r.created_at?.slice(0,10)].join(','))
  const csv = ['tipo,descripcion,bruto_eur,neto_eur,estado,fecha', ...rows].join('\n')
  const a = document.createElement('a'); a.href='data:text/csv;charset=utf-8,'+encodeURIComponent(csv); a.download=`ingresos-tasaia-${new Date().toISOString().slice(0,10)}.csv`; a.click()
  notify('✅ CSV exportado')
}

