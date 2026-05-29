// ═══════════════════════════════════════════════════════════════════════════
//  MÓDULO ITE/IEE — Riesgo de Inspección Técnica de Edificios
//  Integrado en la Supercalculadora (Tab dentro de valoración/perfil piso)
// ═══════════════════════════════════════════════════════════════════════════

// ── Helper fetch ──────────────────────────────────────────────────────────
async function iteFetch(payload) {
  const r = await fetch(`${BASE}/functions/v1/ite-check`, {
    method: 'POST',
    headers: { 'Content-Type':'application/json', apikey: ANON, Authorization: `Bearer ${TOKEN}` },
    body: JSON.stringify(payload)
  })
  return r.json()
}

// ── Labels y colores ──────────────────────────────────────────────────────
const ITE_STATUS_META = {
  favorable:            { label:'✅ Favorable',           color:'var(--sage)',   bg:'rgba(46,184,122,.1)',  icon:'✅' },
  favorable_leve:       { label:'⚠️ Favorable con leves', color:'var(--amber)',  bg:'rgba(239,159,39,.1)', icon:'⚠️' },
  desfavorable:         { label:'🔴 Desfavorable',         color:'var(--coral)',  bg:'rgba(224,86,66,.15)', icon:'🔴' },
  pendiente:            { label:'⏳ Pendiente',             color:'var(--amber)',  bg:'rgba(239,159,39,.12)',icon:'⏳' },
  vencimiento_proximo:  { label:'📅 Vence pronto',          color:'var(--amber)',  bg:'rgba(239,159,39,.12)',icon:'📅' },
  sin_dato:             { label:'❓ Sin dato oficial',      color:'var(--text3)', bg:'rgba(255,255,255,.05)',icon:'❓' },
  no_aplica:            { label:'ℹ️ No aplica',             color:'var(--sky)',   bg:'rgba(26,195,226,.08)',icon:'ℹ️' },
}

const RISK_COLORS = (score) =>
  score <= 25  ? { bar:'var(--sage)',  label:'Bajo',        text:'var(--sage)'  } :
  score <= 50  ? { bar:'var(--sky)',   label:'Moderado',    text:'var(--sky)'   } :
  score <= 70  ? { bar:'var(--amber)', label:'Elevado',     text:'var(--amber)' } :
                 { bar:'var(--coral)', label:'Muy alto',    text:'var(--coral)' }
