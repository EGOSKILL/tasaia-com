// ═══════════════════════════════════════════════════════════════════════════
//  MARKETPLACE — Inmuebles en venta con TasaIA
// ═══════════════════════════════════════════════════════════════════════════

// ── Helper ────────────────────────────────────────────────────────────────
async function mktFetch(action, payload = {}) {
  const r = await fetch(`${BASE}/functions/v1/marketplace`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: ANON, Authorization: `Bearer ${TOKEN}` },
    body: JSON.stringify({ action, ...payload })
  })
  return r.json()
}

// ── Constantes visuales ───────────────────────────────────────────────────
const MKT_STATUS_LABELS = {
  draft:       { label:'Borrador',    color:'var(--text3)',  bg:'rgba(255,255,255,.05)' },
  active:      { label:'Publicado',   color:'var(--sage)',   bg:'rgba(46,184,122,.1)'  },
  under_offer: { label:'Con oferta',  color:'var(--amber)',  bg:'rgba(239,159,39,.1)'  },
  sold:        { label:'Vendido ✅',  color:'var(--gold)',   bg:'rgba(200,146,58,.1)'  },
  withdrawn:   { label:'Retirado',    color:'var(--coral)',  bg:'rgba(224,86,66,.1)'   },
  expired:     { label:'Expirado',    color:'var(--text3)',  bg:'rgba(255,255,255,.05)' },
}

const OP_STATUS_LABELS = {
  searching:       { label:'Buscando comprador', icon:'🔍', color:'var(--sky)'   },
  lead_sent:       { label:'Lead enviado',        icon:'📤', color:'var(--amber)' },
  visit_scheduled: { label:'Visita concertada',   icon:'🗓️', color:'var(--amber)' },
  offer_received:  { label:'Oferta recibida',     icon:'💬', color:'var(--gold)'  },
  arras_signed:    { label:'Arras firmadas',       icon:'📝', color:'var(--gold)'  },
  notary_booked:   { label:'Notaría reservada',   icon:'🏛️', color:'var(--sage)'  },
  completed:       { label:'Venta cerrada',        icon:'🎉', color:'var(--sage)'  },
  cancelled:       { label:'Cancelada',            icon:'❌', color:'var(--coral)' },
}

const REVENUE_TYPE_META = {
  valuation_pack:   { label:'Valoración/Pack',    icon:'📊', color:'var(--sky)'   },
  report_pro:       { label:'Informe Pro',         icon:'📄', color:'var(--gold)'  },
  lead_sale:        { label:'Venta de Lead',       icon:'🎯', color:'var(--sage)'  },
  notary_referral:  { label:'Referido Notaría',    icon:'🏛️', color:'var(--amber)' },
  success_fee:      { label:'Success Fee 0.5%',   icon:'🏆', color:'var(--gold)'  },
  featured_listing: { label:'Inmueble Destacado',  icon:'⭐', color:'var(--amber)' },
  appraisal_fee:    { label:'Tasación homologada', icon:'📋', color:'var(--sky)'   },
  subscription:     { label:'Suscripción Pro',     icon:'💎', color:'#a78bfa'      },
}

