// ═══════════════════════════════════════════════════════
//  PORTAL VISITS — Tracking + redirección
// ═══════════════════════════════════════════════════════
async function visitPortal(domain, name, country, cities) {
  try {
    fn('portal-visits', {
      method: 'POST',
      body: JSON.stringify({
        portal_domain: domain,
        portal_name: name,
        portal_country: country,
        portal_cities: cities || [],
        user_type: USER_TYPE,
        session_id: TOKEN ? TOKEN.substring(0,16) : null
      })
    })
  } catch {}
  window.open('https://' + domain, '_blank', 'noopener,noreferrer')
}

function visitPortalBtn(btn) {
  const domain = btn.dataset.domain
  const name = btn.dataset.name || domain
  const country = btn.dataset.country || ''
  if (!domain) return
  // Track + open
  try {
    fn('portal-visits', {
      method: 'POST',
      body: JSON.stringify({
        portal_domain: domain,
        portal_name: name,
        portal_country: country,
        portal_cities: [],
        user_type: USER_TYPE,
        session_id: TOKEN ? TOKEN.substring(0,16) : null
      })
    })
  } catch {}
  window.open('https://' + domain, '_blank', 'noopener,noreferrer')
}
