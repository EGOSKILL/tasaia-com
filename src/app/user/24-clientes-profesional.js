// ═══════════════════════════════════════════════════════
//  CLIENTES (PROFESIONAL)
// ═══════════════════════════════════════════════════════
function renderClientes() {
  const mc = document.getElementById('main-content')
  mc.innerHTML = `
  <div class="view">
    <div class="view-head"><div class="view-title">Gestión de clientes</div><div class="view-sub">Gestiona tu cartera de propietarios y compradores</div></div>
    <div class="empty"><div class="empty-icon">👥</div><div class="empty-text">La gestión de clientes estará disponible tras verificar tu agencia</div><button class="btn btn-primary btn-sm" onclick="navigate('verificacion')">Verificar mi agencia →</button></div>
  </div>`
}
