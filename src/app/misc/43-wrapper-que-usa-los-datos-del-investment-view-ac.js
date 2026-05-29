// ═══════════════════════════════════════════════════════
// Wrapper que usa los datos del investment view actual
async function downloadFullReportFromInvestment() {
  const lid = currentListingId || (currentListingData && currentListingData.id)
  const price = Number(currentListingData?.extracted_price) || 0
  const city = currentListingData?.extracted_city || currentListingData?.extracted_district || ''
  const district = currentListingData?.extracted_district || ''
  if (!lid) { 
    notify('❌ No hay análisis activo. Analiza un anuncio primero.')
    return 
  }
  await downloadFullReport(lid, price, city, district)
}

async function downloadFullReport(listingId, price, city, district) {
  const pdfBtn = event?.target
  if (pdfBtn) { pdfBtn.disabled = true; pdfBtn.textContent = '⏳ Generando informe...' }
  notify('⏳ Generando informe completo con análisis IA... puede tardar hasta 60 segundos')

  // Detectar región según ciudad
  const cityLower = (city||district||'').toLowerCase()
  let buyerRegion = 'Cataluña'
  if (cityLower.includes('madrid') || cityLower.includes('malasaña') || cityLower.includes('salamanca') || cityLower.includes('chamberi') || cityLower.includes('chamberí')) buyerRegion = 'Madrid'
  else if (cityLower.includes('valencia')) buyerRegion = 'Valencia'
  else if (cityLower.includes('sevilla') || cityLower.includes('málaga') || cityLower.includes('granada')) buyerRegion = 'Andalucía'
  else if (cityLower.includes('zaragoza')) buyerRegion = 'Aragón'
  else if (cityLower.includes('bilbao') || cityLower.includes('san sebastián') || cityLower.includes('donostia')) buyerRegion = 'País Vasco'
  else if (cityLower.includes('paris') || cityLower.includes('parís')) buyerRegion = 'Île-de-France'
  else if (cityLower.includes('berlin') || cityLower.includes('berlín')) buyerRegion = 'Berlín'
  else if (cityLower.includes('milan') || cityLower.includes('milán') || cityLower.includes('roma') || cityLower.includes('venecia')) buyerRegion = 'Italia'

  try {
    const data = await fn('generate-full-report', {
      method: 'POST',
      body: JSON.stringify({
        listing_id: listingId,
        purchase_price: Number(price),
        buyer_region: buyerRegion,
        financing_pct: 80,
        city, district
      })
    })

    if (!data.html) throw new Error('No se generó el informe')

    // Abrir en nueva ventana para imprimir/guardar como PDF
    const w = window.open('', '_blank')
    w.document.write(data.html)
    w.document.close()

    // Trigger print después de cargar las fuentes
    setTimeout(() => {
      w.focus()
      w.print()
    }, 1200)

    if (pdfBtn) { pdfBtn.disabled = false; pdfBtn.textContent = '📄 Descargar informe PDF completo' }
    notify('✅ Informe abierto — usa Ctrl+P para guardar como PDF')

    // Mostrar CTA de tasación homologada post-informe
    showHomologatedCTA({ listingId, city, price })

  } catch(e) {
    notify('❌ Error: ' + (e.message||e))
    console.error('PDF error:', e)
  }
}

