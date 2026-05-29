// ══════════════════════════════════════════════════════════════════════
// LEAD MARKETPLACE — Panel Profesional + Panel Admin
// ══════════════════════════════════════════════════════════════════════

// ─── Helpers visuales ────────────────────────────────────────────────

function scoreCircle(score, size = 52) {
  const c = score >= 70 ? { bg:'#EAF3DE', text:'#27500A', dot:'#639922', lbl:'Alto' }
           : score >= 40 ? { bg:'#FAEEDA', text:'#633806', dot:'#EF9F27', lbl:'Medio' }
           : { bg:'#FCEBEB', text:'#791F1F', dot:'#E24B4A', lbl:'Bajo' }
  return `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${c.bg};display:flex;flex-direction:column;align-items:center;justify-content:center;flex-shrink:0">
    <div style="font-size:${size>44?18:14}px;font-weight:700;color:${c.text};line-height:1">${score}</div>
    <div style="font-size:9px;color:${c.dot};margin-top:1px">${c.lbl}</div>
  </div>`
}

function miniBar(val, max, color) {
  const pct = Math.min(100, Math.round((val / max) * 100))
  return `<div style="height:3px;background:var(--line);border-radius:2px;overflow:hidden">
    <div style="height:100%;width:${pct}%;background:${color};border-radius:2px;transition:width .4s"></div>
  </div>`
}

function tierBadge(tier) {
  const map = {
    basico:      { label:'Básico',      bg:'#F1EFE8', text:'#5F5E5A' },
    cualificado: { label:'Cualificado', bg:'#FAEEDA', text:'#633806' },
    premium:     { label:'Premium',     bg:'#EAF3DE', text:'#27500A' },
  }
  const t = map[tier] || map.basico
  return `<span style="font-size:10px;padding:2px 7px;border-radius:8px;background:${t.bg};color:${t.text};font-weight:500">${t.label}</span>`
}

function intentTagline(score) {
  if (score >= 80) return { text:'🔥 Listo para cerrar', color:'#639922' }
  if (score >= 70) return { text:'⚡ Alta intención de compra', color:'#639922' }
  if (score >= 55) return { text:'📈 Intención activa', color:'#EF9F27' }
  if (score >= 40) return { text:'🔍 Explorando activamente', color:'#EF9F27' }
  return { text:'💭 Inicio de búsqueda', color:'#888780' }
}

