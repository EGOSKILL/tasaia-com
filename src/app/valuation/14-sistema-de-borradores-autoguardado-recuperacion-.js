// ═══════════════════════════════════════════════════════════════════════════
//  SISTEMA DE BORRADORES — Autoguardado + Recuperación + Docs → Valoración
// ═══════════════════════════════════════════════════════════════════════════

// ── Autoguardado con debounce ─────────────────────────────────────────────
let _draftSaveTimer = null
let _draftSaving = false

function scheduleDraftSave() {
  if (!currentPropId) return
  clearTimeout(_draftSaveTimer)
  _draftSaveTimer = setTimeout(saveDraftSilent, 1500)
}

async function saveDraftSilent() {
  if (!currentPropId || _draftSaving) return
  _draftSaving = true
  try {
    const data = collectAllFormData()
    data.status = 'draft'
    data.completion_step = valorStep || 1
    data.completion_pct = calcCompletionPct(data)
    data.last_saved_at = new Date().toISOString()

    await fn('property-api?id=' + currentPropId, {
      method: 'PATCH',
      body: JSON.stringify(data)
    })

    // Indicador visual discreto
    const ind = document.getElementById('draft-indicator')
    if (ind) {
      ind.textContent = '💾 Guardado'
      ind.style.opacity = '1'
      setTimeout(() => { if(ind) ind.style.opacity = '0.4' }, 2000)
    }
  } catch(e) {
    console.warn('Draft save failed:', e)
  } finally {
    _draftSaving = false
  }
}

function calcCompletionPct(data) {
  const fields = ['district','usable_area_m2','bedrooms','bathrooms','year_built',
                  'cadastral_reference','purchase_price','energy_rating','declared_condition']
  const filled = fields.filter(f => data[f] && data[f] !== '' && data[f] !== 0).length
  return Math.round((filled / fields.length) * 100)
}

function collectAllFormData() {
  const get = id => document.getElementById(id)?.value?.trim() || null
  const getN = id => { const v = Number(document.getElementById(id)?.value); return v || null }
  const getBool = id => document.getElementById(id)?.checked || false

  return {
    title:            get('p-title'),
    city:             get('p-city'),
    district:         get('p-district'),
    neighborhood:     get('p-nb'),
    address:          get('p-address') || get('p-catastro-addr'),
    cadastral_reference: get('p-catref') || get('cadastral_reference'),
    usable_area_m2:   getN('p-m2'),
    bedrooms:         getN('p-rooms'),
    bathrooms:        getN('p-baths'),
    floor:            getN('p-floor'),
    year_built:       getN('p-year'),
    year_renovated:   getN('p-yreno'),
    purchase_price:   getN('p-purchase'),
    declared_condition: get('p-cond'),
    energy_rating:    get('p-energy'),
    has_elevator:     getBool('p-elev'),
    has_parking:      getBool('p-park'),
    has_air_conditioning: getBool('p-ac'),
    has_storage:      getBool('p-store'),
    exterior_interior: get('p-ext'),
    ibi_annual_confirmed: getN('b-ibi'),
    community_fee_monthly: getN('b-fee'),
    province:         get('p-province'),
    municipality:     get('p-municipality'),
  }
}

// ── Crear propiedad con TODOS los datos del formulario ────────────────────
function setStep(n) {
  valorStep = n
  for(let i=0;i<4;i++){
    const dot = document.getElementById(`step-circle-${i}`)
    const par = document.getElementById(`step-dot-${i}`)
    if (!dot) continue
    if (i < n) { dot.className='step-dot done'; dot.textContent='✓'; par.className='step done' }
    else if (i === n) { dot.className='step-dot active'; dot.textContent=i+1; par.className='step active' }
    else { dot.className='step-dot pending'; dot.textContent=i+1; par.className='step pending' }
  }
}

