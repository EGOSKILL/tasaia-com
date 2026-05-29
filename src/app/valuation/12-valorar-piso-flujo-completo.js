// ═══════════════════════════════════════════════════════
//  VALORAR PISO — FLUJO COMPLETO
// ═══════════════════════════════════════════════════════
function renderValorar() {
  valorStep = 1
  uploadedImages = []
  currentPropId = ''
  renderValorarChoice()
}

function toggleS1Section(id) {
  const el = document.getElementById(id)
  const chev = document.getElementById(id + '-chevron')
  if (!el) return
  const open = el.style.display === 'none'
  el.style.display = open ? 'block' : 'none'
  if (chev) chev.textContent = open ? '▾' : '▸'
}

function toggleS1Exterior() {
  const el = document.getElementById('s1-exterior')
  const chev = document.getElementById('s1-ext-chevron')
  if (!el) return
  const open = el.style.display === 'none'
  el.style.display = open ? 'block' : 'none'
  if (chev) chev.textContent = open ? '▾' : '▸'
  if (open) setTimeout(initExteriorRows, 100)
}

