// ═══════════════════════════════════════════════════════════════════════════
//  ADMIN — MARKETPLACE & OPERACIONES & INGRESOS
// ═══════════════════════════════════════════════════════════════════════════

async function renderAdminMarketplace() {
  const mc = document.getElementById('main-content')
  mc.innerHTML = `
  <div class="view">
    <div class="view-head" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px">
      <div>
        <div class="view-title">🏠 Marketplace & Operaciones</div>
        <div class="view-sub">Inmuebles publicados · Flujo de ventas · Ingresos TasaIA</div>
      </div>
      <button class="btn btn-ghost btn-sm" onclick="renderAdminMarketplace()">↺ Actualizar</button>
    </div>
    <div style="display:flex;gap:8px;margin-bottom:18px;flex-wrap:wrap">
      ${['listings','operations','revenue','contacts'].map((t,i)=>`
        <div class="tab" id="mktadm-tab-${t}" onclick="mktAdminTab('${t}')">${['🏠 Inmuebles','📊 Operaciones','💰 Ingresos','📞 Contactos'][i]}</div>`).join('')}
    </div>
    <div id="mktadm-body"><div class="loading-center"><div class="spinner"></div></div></div>
  </div>`

  document.getElementById('mktadm-tab-listings')?.classList.add('active')
  await mktAdminLoad()
}

var _mktAdminData = null
var _mktAdminTab  = 'listings'

async function mktAdminLoad() {
  try {
    const res = await mktFetch('admin_stats')
    if (!res?.ok) throw new Error(res?.error||'Error')
    _mktAdminData = res
    mktAdminTab(_mktAdminTab)
  } catch(e) {
    document.getElementById('mktadm-body').innerHTML = `<div class="empty"><div class="empty-icon">⚠️</div><div class="empty-text">${e.message}</div><button class="btn btn-ghost btn-sm" style="margin-top:12px" onclick="mktAdminLoad()">↺ Reintentar</button></div>`
  }
}

function mktAdminTab(tab) {
  _mktAdminTab = tab
  document.querySelectorAll('[id^="mktadm-tab-"]').forEach(el => {
    el.className = 'tab' + (el.id === 'mktadm-tab-'+tab ? ' active' : '')
  })
  if (!_mktAdminData) return
  const body = document.getElementById('mktadm-body')
  if (!body) return

  switch(tab) {
    case 'listings':    renderMktAdminListings(body);    break
    case 'operations':  renderMktAdminOperations(body);  break
    case 'revenue':     renderMktAdminRevenue(body);     break
    case 'contacts':    renderMktAdminContacts(body);    break
  }
}

