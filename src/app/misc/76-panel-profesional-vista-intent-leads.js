// ══════════════════════════════════════════════════════════════════════════
// PANEL PROFESIONAL — vista 'intent-leads'
// ══════════════════════════════════════════════════════════════════════════

// renderIntentLeads → moved to lead_marketplace_views.js


// Marcar lead como contactado
async function markLeadContacted(purchaseId) {
  await supabase.from('lead_purchases')
    .update({ contacted_at: new Date().toISOString(), contact_attempts: 1 })
    .eq('id', purchaseId)
}

// Registrar resultado del contacto
async function markLeadOutcome(purchaseId, outcome) {
  await supabase.from('lead_purchases')
    .update({ outcome })
    .eq('id', purchaseId)
  notify(`✅ Estado del lead actualizado: ${outcome.replace(/_/g, ' ')}`)
  navigate('intent-leads')
}

// Registrar evento de intención
async function trackIntentEvent(eventType, resourceId, resourceType, metadata = {}) {
  if (!USER?.id) return
  try {
    await supabase.from('intent_events').insert({
      user_id: USER.id,
      event_type: eventType,
      resource_id: resourceId || null,
      resource_type: resourceType || null,
      metadata,
    })
  } catch(e) { /* silencioso */ }
}



// ── LEAD MARKETPLACE SYSTEM ──────────────────────────────────────────
