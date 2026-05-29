// ══════════════════════════════════════════════════════════════════════════════
// CATASTRO AUTOFILL — Módulo de autocompletado catastral
// Impacto frontend: MÍNIMO — solo rellena campos ya existentes
function hookFormAutoSave() {
  document.querySelectorAll('#step-content input, #step-content select, #step-content textarea').forEach(el => {
    el.addEventListener('input',  scheduleDraftSave)
    el.addEventListener('change', scheduleDraftSave)
  })
}

function addDraftIndicatorToForm() {
  const header = document.querySelector('.view-head')
  if (!header || document.getElementById('draft-indicator')) return
  const ind = document.createElement('div')
  ind.id = 'draft-indicator'
  ind.style.cssText = 'font-size:11px;color:var(--text3);opacity:0.4;transition:opacity .3s;margin-left:auto'
  ind.textContent = '💾 Autoguardado activo'
  header.style.display = 'flex'
  header.style.alignItems = 'center'
  header.appendChild(ind)
}
