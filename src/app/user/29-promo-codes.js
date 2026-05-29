// ═══════════════════════════════════════════════════════
//  PROMO CODES
// ═══════════════════════════════════════════════════════
async function validatePromo() {
  const code = document.getElementById('promo-code')?.value?.trim()
  if (!code) return
  if (!TOKEN) { pendingPromo = code; document.getElementById('auth-alex-text').innerHTML = `<strong style="color:var(--gold)">Mr. House:</strong> Código guardado. Regístrate o inicia sesión y lo activaré automáticamente.`; return }
  await redeemPromo(code)
}

async function redeemFromProfile() {
  const code = document.getElementById('perfil-promo')?.value?.trim()
  if (!code) return
  const result = await redeemPromo(code)
  const el = document.getElementById('perfil-promo-result')
  if (el && result) {
    el.innerHTML = result.success
      ? `<div class="promo-ok"><div style="font-size:13.5px;font-weight:600;color:var(--sage);margin-bottom:4px">✅ Código canjeado</div><div style="font-size:12.5px;color:var(--cream)">${result.message}</div></div>`
      : `<div class="promo-fail"><div style="font-size:13px;color:var(--coral)">${result.message||'Error al canjear'}</div></div>`
  }
}

async function redeemPromo(code) {
  try {
    const val = await fn(`redeem-promo?code=${code.toUpperCase()}`)
    if (!val?.valid) { notify(val?.reason||'Código inválido'); return null }
    const r = await fn('redeem-promo', { method:'POST', body:JSON.stringify({code:code.toUpperCase()}) })
    if (r.success) {
      notify(`✅ ${r.message}`)
      alexSay(`¡Código canjeado! ${r.activated?.join(' y ')||'Créditos activados'}. ${r.next_step||''}`, [])
    }
    return r
  } catch(e) { notify('Error: ' + e.message); return null }
}
