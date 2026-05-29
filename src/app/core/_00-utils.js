// ═══════════════════════════════════════════════════════
//  UTILS — seguridad (escape de HTML) y helpers de DOM
//  Añadido en la refactorización. Usar SIEMPRE escapeHtml()
//  con cualquier dato no confiable (entrada de usuario,
//  salida del agente IA, contenido de documentos) antes de
//  insertarlo vía innerHTML.
// ═══════════════════════════════════════════════════════
function escapeHtml(value){
  if (value == null) return ''
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}
// Atajo para asignar texto plano sin riesgo de inyección.
function setText(el, value){ if (el) el.textContent = value == null ? '' : String(value) }
