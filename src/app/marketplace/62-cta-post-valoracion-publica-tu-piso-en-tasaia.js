// ═══════════════════════════════════════════════════════════════════════════
//  CTA POST-VALORACIÓN — "Publica tu piso en TasaIA"
//  Se llama desde renderListingResult() después de mostrar el resultado
// ═══════════════════════════════════════════════════════════════════════════
function renderMarketplaceCTA(container, valuationData) {
  if (!container || !USER?.id) return
  const { valuationMid, valuationMin, valuationMax, district, propertyId, valuationId } = valuationData || {}

  container.innerHTML = `
  <div style="background:linear-gradient(135deg,rgba(200,146,58,.08),rgba(46,184,122,.06));border:1.5px solid rgba(200,146,58,.25);border-radius:16px;padding:24px;margin-top:20px;position:relative;overflow:hidden">

    <!-- Fondo decorativo -->
    <div style="position:absolute;top:-20px;right:-20px;font-size:120px;opacity:.04;pointer-events:none">🏠</div>

    <!-- Header -->
    <div style="display:flex;align-items:flex-start;gap:14px;margin-bottom:18px">
      <div style="width:46px;height:46px;border-radius:12px;background:linear-gradient(135deg,var(--gold),var(--gold2));display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0">🏠</div>
      <div>
        <div style="font-size:16px;font-weight:700;color:var(--cream);margin-bottom:3px">Publica tu piso con TasaIA</div>
        <div style="font-size:12.5px;color:var(--text2);line-height:1.5">Ya tienes la valoración IA. El siguiente paso es poner tu piso en manos de los mejores profesionales de la zona.</div>
      </div>
    </div>

    <!-- Precio referencia -->
    ${valuationMid ? `
    <div style="background:rgba(0,0,0,.2);border:1px solid rgba(200,146,58,.2);border-radius:10px;padding:12px 16px;margin-bottom:16px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">
      <div>
        <div style="font-size:10px;color:var(--text3);text-transform:uppercase;letter-spacing:.8px">Valoración TasaIA</div>
        <div style="font-family:'Cormorant Garamond',Georgia,serif;font-size:26px;font-weight:700;color:var(--gold)">${formatPrice(valuationMid)}</div>
        <div style="font-size:11px;color:var(--text3)">${formatPrice(valuationMin)} – ${formatPrice(valuationMax)}</div>
      </div>
      <div style="text-align:right">
        <div style="font-size:10px;color:var(--text3)">Zona</div>
        <div style="font-size:13px;font-weight:600;color:var(--text)">${district||'—'}</div>
      </div>
    </div>` : ''}

    <!-- Beneficios -->
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:18px">
      ${[
        ['🎯','Sin comisión de publicación','Listar tu piso es gratuito'],
        ['👤','Agente asignado por TasaIA','Especialista en tu zona'],
        ['🏛️','Notario y gestoría incluidos','Red de profesionales verificados'],
        ['📊','Con tu valoración IA','Precio respaldado por datos'],
      ].map(([ic,ti,su])=>`
        <div style="background:rgba(0,0,0,.15);border:1px solid rgba(255,255,255,.06);border-radius:9px;padding:10px 12px">
          <div style="font-size:15px;margin-bottom:3px">${ic}</div>
          <div style="font-size:12px;font-weight:600;color:var(--cream)">${ti}</div>
          <div style="font-size:10.5px;color:var(--text3);margin-top:1px">${su}</div>
        </div>`).join('')}
    </div>

    <!-- Flujo económico -->
    <div style="background:rgba(0,0,0,.2);border-radius:10px;padding:12px 14px;margin-bottom:16px">
      <div style="font-size:10.5px;color:var(--text3);text-transform:uppercase;letter-spacing:.8px;margin-bottom:10px">Flujo del proceso</div>
      <div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap">
        ${[
          ['📊','Valoración IA','Gratuita'],
          ['→',null,null],
          ['📄','Informe Pro','9,99€'],
          ['→',null,null],
          ['🏠','Publicas','0€'],
          ['→',null,null],
          ['🎯','Lead agente','Pagado por él'],
          ['→',null,null],
          ['🎉','Venta','¡Tú cobras!'],
        ].map(([ic,lb,pr])=> lb ? `
          <div style="text-align:center;flex:1;min-width:55px">
            <div style="font-size:16px">${ic}</div>
            <div style="font-size:9.5px;font-weight:600;color:var(--cream);white-space:nowrap">${lb}</div>
            <div style="font-size:9px;color:var(--sage);white-space:nowrap">${pr}</div>
          </div>` : `<div style="color:var(--text3);font-size:14px;flex-shrink:0">${ic}</div>`
        ).join('')}
      </div>
    </div>

    <!-- CTA Buttons -->
    <div style="display:flex;gap:10px">
      <button onclick="showListingModal(${JSON.stringify({valuationMid,valuationMin,valuationMax,district,propertyId,valuationId}).replace(/"/g,'&quot;')})"
        style="flex:2;padding:13px;background:linear-gradient(135deg,var(--gold),var(--gold2));border:none;border-radius:10px;font-size:14px;font-weight:700;color:#000;cursor:pointer;font-family:DM Sans,sans-serif">
        🏠 Publicar mi piso — con valoración TasaIA
      </button>
      <button onclick="navigate('marketplace')"
        style="flex:1;padding:13px;background:transparent;border:1.5px solid rgba(200,146,58,.4);border-radius:10px;font-size:13px;color:var(--gold);cursor:pointer;font-family:DM Sans,sans-serif">
        Ver marketplace →
      </button>
    </div>
  </div>`
}

