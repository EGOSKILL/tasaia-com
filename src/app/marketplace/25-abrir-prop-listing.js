// ═══════════════════════════════════════════════════════
//  ABRIR PROP / LISTING
// ═══════════════════════════════════════════════════════
function openProperty(id) {
  currentPropId = id
  navigate('prop-detail')
}
async function openListing(id) {
  currentListingId = id
  navigate('analizar')
  try {
    const r = await fn('mis-analisis?id=' + id)
    if (r && r.id) {
      currentListingData = r
      setTimeout(() => renderListingResult(r), 100)
    }
  } catch {}
}
