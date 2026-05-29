// ══════════════════════════════════════════════════════════════════════════
// INTENT SCORE SYSTEM — Frontend TasaIA
// Añadir estas funciones al app.js existente
// ══════════════════════════════════════════════════════════════════════════

// ── Helpers ──────────────────────────────────────────────────────────────

function intentColor(score) {
  if (score >= 70) return { bg: '#EAF3DE', text: '#27500A', dot: '#639922', label: 'Alto' }
  if (score >= 40) return { bg: '#FAEEDA', text: '#633806', dot: '#EF9F27', label: 'Medio' }
  return { bg: '#FCEBEB', text: '#791F1F', dot: '#E24B4A', label: 'Bajo' }
}

function intentBar(score, width = 80) {
  const c = intentColor(score)
  return `<span style="display:inline-block;width:${width}px;height:5px;background:var(--line);border-radius:3px;vertical-align:middle;margin-right:6px">
    <span style="display:block;width:${score}%;height:100%;background:${c.dot};border-radius:3px"></span>
  </span>`
}

function intentPill(score) {
  const c = intentColor(score)
  return `<span style="display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:20px;font-size:12px;font-weight:500;background:${c.bg};color:${c.text}">
    <span style="width:6px;height:6px;border-radius:50%;background:${c.dot};flex-shrink:0"></span>${score}
  </span>`
}

function fmtLevel(level) {
  const map = { high: 'Alto', medium: 'Medio', low: 'Bajo' }
  return map[level] || level
}
