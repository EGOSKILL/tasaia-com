// ═══════════════════════════════════════════════════════
// checkout wrapper — finds data-checkout on parent div
function _cw(el) {
  var p = el.parentElement
  while (p) { if (p.dataset && p.dataset.checkout) { checkout(p.dataset.checkout); return } p = p.parentElement }
}

function showPaywall(perm, type) {
  // Determine target element
  const target = type === 'valuation'
    ? document.getElementById('step-content')
    : type === 'contrato'
    ? document.getElementById('contrato-result') || document.getElementById('main-content')
    : document.getElementById('listing-result')
  if (!target) return

  // ── CONTRACT / NEGOTIATION PAYWALL (3-tier comparison) ──────────────────
  if (type === 'contrato' || type === 'negociacion') {

    // Decision helper: what does the user already have?
    var hasFreeDiag = perm && perm.free_analysis_shown
    var headline = '¿En qué punto estás de la negociación?'

    target.innerHTML =
      '<div style="padding:4px 0 28px;animation:vFade .3s ease">' +

      // Headline
      '<div style="text-align:center;margin-bottom:28px">' +
        '<div style="font-size:13px;font-weight:700;color:var(--text3);letter-spacing:.5px;text-transform:uppercase;margin-bottom:8px">Elige tu siguiente paso</div>' +
        '<div style="font-size:17px;font-weight:700;color:var(--cream);margin-bottom:8px">' + headline + '</div>' +
        '<div style="font-size:13px;color:var(--text3);max-width:400px;margin:0 auto;line-height:1.6">El análisis gratuito te mostró el diagnóstico. Ahora elige el nivel de asesoría que necesitas.</div>' +
      '</div>' +

      // 3-column tier cards
      '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-bottom:20px">' +

      // ── TIER 1: Análisis PRO ──
      '<div style="background:var(--raised);border:1px solid rgba(200,146,58,.3);border-radius:14px;padding:18px;display:flex;flex-direction:column;cursor:pointer;transition:all .18s" data-checkout="analisis_pro_contrato" onclick="checkout(this.dataset.checkout)">' +
        '<div style="font-size:10px;font-weight:700;color:var(--gold);letter-spacing:.8px;text-transform:uppercase;margin-bottom:10px">Análisis PRO</div>' +
        '<div style="font-family:DM Mono,monospace;font-size:30px;font-weight:700;color:var(--cream);line-height:1;margin-bottom:4px">12,90<span style="font-size:14px">€</span></div>' +
        '<div style="font-size:11px;color:var(--text4);margin-bottom:14px">pago único</div>' +
        '<div style="font-size:12.5px;color:var(--sage);font-weight:600;margin-bottom:12px;padding:8px;background:rgba(107,198,165,.08);border-radius:8px">📊 Quieres saber exactamente cuánto pierdes con este contrato</div>' +
        '<div style="display:flex;flex-direction:column;gap:7px;flex:1">' +
          '<div style="font-size:12px;color:var(--text2);display:flex;gap:6px"><span style="color:var(--sage)">✓</span>Tabla completa de netos por tramo</div>' +
          '<div style="font-size:12px;color:var(--text2);display:flex;gap:6px"><span style="color:var(--sage)">✓</span>Impuestos reales por escenario</div>' +
          '<div style="font-size:12px;color:var(--text2);display:flex;gap:6px"><span style="color:var(--sage)">✓</span>Score 0–100 del encargo</div>' +
          '<div style="font-size:12px;color:var(--text2);display:flex;gap:6px"><span style="color:var(--sage)">✓</span>Recomendación ACEPTAR/NEGOCIAR/RECHAZAR</div>' +
          '<div style="font-size:12px;color:var(--text2);display:flex;gap:6px"><span style="color:var(--sage)">✓</span>Cláusula parking incluida</div>' +
          '<div style="font-size:12px;color:rgba(255,255,255,.25);display:flex;gap:6px"><span>—</span>Contraoferta lista para enviar</div>' +
          '<div style="font-size:12px;color:rgba(255,255,255,.25);display:flex;gap:6px"><span>—</span>Emails en 4 versiones</div>' +
        '</div>' +
        '<button class="btn btn-ghost" style="margin-top:16px;width:100%;border-color:rgba(200,146,58,.4);color:var(--gold)" onclick="event.stopPropagation();_cw(this)">Activar por 12,90€</button>' +
      '</div>' +

      // ── TIER 2: Negociación PRO+ (destacado) ──
      '<div style="background:linear-gradient(160deg,rgba(46,184,122,.08),rgba(46,184,122,.03));border:2px solid var(--sage);border-radius:14px;padding:18px;display:flex;flex-direction:column;cursor:pointer;position:relative;transform:translateY(-4px);box-shadow:0 8px 32px rgba(46,184,122,.15);transition:all .18s" data-checkout="negociacion_pro_plus" onclick="checkout(this.dataset.checkout)">' +
        '<div style="position:absolute;top:-13px;left:50%;transform:translateX(-50%);background:var(--sage);color:#1a1814;font-size:10px;font-weight:800;padding:4px 14px;border-radius:20px;letter-spacing:.5px;white-space:nowrap">✦ MÁS ELEGIDO</div>' +
        '<div style="font-size:10px;font-weight:700;color:var(--sage);letter-spacing:.8px;text-transform:uppercase;margin-bottom:10px">Negociación PRO+</div>' +
        '<div style="font-family:DM Mono,monospace;font-size:30px;font-weight:700;color:var(--cream);line-height:1;margin-bottom:4px">24,90<span style="font-size:14px">€</span></div>' +
        '<div style="font-size:11px;color:var(--text4);margin-bottom:14px">pago único</div>' +
        '<div style="font-size:12.5px;color:var(--sage);font-weight:600;margin-bottom:12px;padding:8px;background:rgba(107,198,165,.1);border-radius:8px">⚔️ Quieres responder a la agencia con la contraoferta lista para enviar</div>' +
        '<div style="display:flex;flex-direction:column;gap:7px;flex:1">' +
          '<div style="font-size:12px;color:var(--text2);display:flex;gap:6px"><span style="color:var(--sage)">✓</span>Todo lo del Análisis PRO</div>' +
          '<div style="font-size:12px;color:var(--cream);font-weight:600;display:flex;gap:6px"><span style="color:var(--sage)">✓</span>Contraoferta completa (8 secciones)</div>' +
          '<div style="font-size:12px;color:var(--cream);font-weight:600;display:flex;gap:6px"><span style="color:var(--sage)">✓</span>Email Caso A / B / C / D listos para enviar</div>' +
          '<div style="font-size:12px;color:var(--cream);font-weight:600;display:flex;gap:6px"><span style="color:var(--sage)">✓</span>Versión WhatsApp</div>' +
          '<div style="font-size:12px;color:var(--text2);display:flex;gap:6px"><span style="color:var(--sage)">✓</span>Justificación estructural (6 argumentos)</div>' +
          '<div style="font-size:12px;color:var(--text2);display:flex;gap:6px"><span style="color:var(--sage)">✓</span>Ranking comparativo de agencias</div>' +
        '</div>' +
        '<button class="btn btn-primary" style="margin-top:16px;width:100%;background:var(--sage);border-color:var(--sage);font-size:13px;font-weight:700" data-checkout="negociacion_pro_plus" onclick="event.stopPropagation();checkout(this.dataset.checkout)">Activar por 24,90€ →</button>' +
      '</div>' +

      // ── TIER 3: Pack Completo ──
      '<div style="background:var(--raised);border:1px solid rgba(231,76,60,.3);border-radius:14px;padding:18px;display:flex;flex-direction:column;cursor:pointer;transition:all .18s" data-checkout="pack_completo_contrato" onclick="checkout(this.dataset.checkout)">' +
        '<div style="font-size:10px;font-weight:700;color:var(--coral);letter-spacing:.8px;text-transform:uppercase;margin-bottom:10px">Pack Completo</div>' +
        '<div style="font-family:DM Mono,monospace;font-size:30px;font-weight:700;color:var(--cream);line-height:1;margin-bottom:4px">29,90<span style="font-size:14px">€</span></div>' +
        '<div style="font-size:11px;color:var(--text4);margin-bottom:14px">pago único · mejor valor</div>' +
        '<div style="font-size:12.5px;color:var(--coral);font-weight:600;margin-bottom:12px;padding:8px;background:rgba(231,76,60,.08);border-radius:8px">🎯 Quieres negociar sin límites: análisis + contraoferta + seguimiento</div>' +
        '<div style="display:flex;flex-direction:column;gap:7px;flex:1">' +
          '<div style="font-size:12px;color:var(--text2);display:flex;gap:6px"><span style="color:var(--sage)">✓</span>Todo del Análisis PRO</div>' +
          '<div style="font-size:12px;color:var(--text2);display:flex;gap:6px"><span style="color:var(--sage)">✓</span>Todo de Negociación PRO+</div>' +
          '<div style="font-size:12px;color:var(--cream);font-weight:600;display:flex;gap:6px"><span style="color:var(--coral)">✓</span>Acceso 60 días sin límites</div>' +
          '<div style="font-size:12px;color:var(--cream);font-weight:600;display:flex;gap:6px"><span style="color:var(--coral)">✓</span>Ajuste si hay nueva propuesta de agencia</div>' +
          '<div style="font-size:12px;color:var(--text2);display:flex;gap:6px"><span style="color:var(--sage)">✓</span>Soporte prioritario Mr. House</div>' +
        '</div>' +
        '<button class="btn btn-ghost" style="margin-top:16px;width:100%;border-color:rgba(231,76,60,.4);color:var(--coral)" data-checkout="pack_completo_contrato" onclick="event.stopPropagation();checkout(this.dataset.checkout)">Activar por 29,90€</button>' +
      '</div>' +

      '</div>' + // end grid

      // Diferencia en €€ entre PRO y PRO+
      '<div style="text-align:center;margin:0 0 18px;padding:14px;background:rgba(107,198,165,.06);border:1px solid rgba(107,198,165,.15);border-radius:12px">' +
        '<div style="font-size:12px;color:var(--text3)">La diferencia entre PRO y PRO+ son <strong style="color:var(--sage)">12€</strong>.</div>' +
        '<div style="font-size:12px;color:var(--text3)">La diferencia entre aceptar el encargo o negociarlo puede ser <strong style="color:var(--gold)">+15.000–40.000€</strong> en tu neto final.</div>' +
      '</div>' +

      // Subscription banner
      (USER_TYPE !== 'profesional' ?
        '<div data-checkout="pro_mensual" onclick="checkout(this.dataset.checkout)" style="cursor:pointer;padding:14px 18px;background:rgba(200,146,58,.06);border:1.5px solid rgba(200,146,58,.25);border-radius:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px">' +
          '<div>' +
            '<div style="font-size:13px;font-weight:700;color:var(--gold)">⭐ Todo Incluido — 9,90€/mes</div>' +
            '<div style="font-size:11px;color:var(--text3)">Análisis + Negociación + Valoraciones + Mr. House sin límites · Sin permanencia</div>' +
          '</div>' +
          '<button class="btn btn-primary btn-sm" data-checkout="pro_mensual" onclick="event.stopPropagation();checkout(this.dataset.checkout)" style="white-space:nowrap;flex-shrink:0">Ver plan</button>' +
        '</div>'
      : '') +

      '<div style="text-align:center;font-size:11px;color:var(--text4)">¿Código promo? <span style="color:var(--gold);cursor:pointer" data-nav="perfil" onclick="navigate(this.dataset.nav)">Canjear aquí →</span></div>' +
      '</div>'

    alexSay('La diferencia entre PRO y PRO+ son 12€. La diferencia entre aceptar este encargo o negociarlo puede ser +15.000–40.000€ en tu neto. ¿Te ayudo a elegir?', [])
    return
  }


  // ── STANDARD PAYWALL (valoración / listing) ──────────────────────────────
  var isVal = type === 'valuation'
  var tierData = isVal
    ? [
        {id:'owner_basic', label:'Valoración', price:'4,90', color:'var(--gold)', feat:false,
         tagline:'Quieres el desglose completo con cifras reales',
         items:['Desglose por módulo (técnico, visual, zona, edificio)','Neto tras plusvalía y gastos','Rentabilidad de alquiler estimada','Mr. House te explica el resultado']},
        {id:'owner_pro', label:'Valoración + PDF', price:'5,99', color:'var(--sage)', feat:true,
         tagline:'Quieres el informe en PDF descargable para compartir',
         items:['Todo lo anterior','Informe PDF 5 páginas descargable','Evolución precio INE desde tu compra','Score de confianza 0–100']}
      ]
    : [
        {id:'buyer_single', label:'1 Análisis', price:'3,90', color:'var(--gold)', feat:false,
         tagline:'Analizas este anuncio',
         items:['Veredicto CARO/JUSTO/GANGA','Argumentos de negociación','Riesgos ocultos detectados','Precio objetivo sugerido']},
        {id:'buyer_pack5_pro', label:'Pack 5', price:'9,90', color:'var(--sage)', feat:true,
         tagline:'Mejor si estás buscando varios pisos',
         items:['5 análisis completos (1,98€/c.u.)','Informes Pro + PDF por análisis','Mr. House en cada anuncio','Comparativa entre los 5']},
        {id:'buyer_pack10_pro', label:'Pack 10', price:'18,67', color:'var(--text2)', feat:false,
         tagline:'El precio más bajo por análisis',
         items:['10 análisis completos (1,87€/c.u.)','Todos los informes Pro + PDF','Acceso durante 90 días']}
      ]

  var tiersHtml = tierData.map(function(t) {
    return '<div style="background:' + (t.feat ? 'linear-gradient(160deg,rgba(107,198,165,.07),rgba(107,198,165,.02))' : 'var(--raised)') + ';border:' + (t.feat ? '2px solid var(--sage)' : '1px solid var(--line2)') + ';border-radius:14px;padding:16px;display:flex;flex-direction:column;cursor:pointer;' + (t.feat ? 'transform:translateY(-3px);box-shadow:0 6px 24px rgba(107,198,165,.12)' : '') + ';transition:all .18s" data-tid="' + t.id + '" onclick="checkout(this.dataset.tid)">' +
      (t.feat ? '<div style="font-size:9px;font-weight:700;color:var(--sage);letter-spacing:.8px;text-transform:uppercase;margin-bottom:8px">⭐ RECOMENDADO</div>' : '<div style="height:19px;margin-bottom:8px"></div>') +
      '<div style="font-size:10px;font-weight:700;color:' + t.color + ';letter-spacing:.6px;text-transform:uppercase;margin-bottom:8px">' + t.label + '</div>' +
      '<div style="font-family:DM Mono,monospace;font-size:28px;font-weight:700;color:var(--cream);line-height:1;margin-bottom:12px">' + t.price + '<span style="font-size:13px">€</span></div>' +
      '<div style="font-size:12px;color:' + (t.feat ? 'var(--sage)' : 'var(--text3)') + ';font-weight:600;margin-bottom:12px;padding:8px;background:rgba(255,255,255,.03);border-radius:8px">' + t.tagline + '</div>' +
      '<div style="display:flex;flex-direction:column;gap:6px;flex:1">' +
        t.items.map(function(item) { return '<div style="font-size:12px;color:var(--text2);display:flex;gap:6px"><span style="color:var(--sage);flex-shrink:0">✓</span>' + item + '</div>' }).join('') +
      '</div>' +
      '<button class="btn ' + (t.feat ? 'btn-primary' : 'btn-ghost') + '" style="margin-top:14px;width:100%;' + (t.feat ? 'background:var(--sage);border-color:var(--sage);font-weight:700' : '') + '" data-tid2="' + t.id + '" onclick="event.stopPropagation();checkout(this.dataset.tid2)">Activar por ' + t.price + '€</button>' +
    '</div>'
  }).join('')

  target.innerHTML =
    '<div style="padding:8px 0 24px;animation:vFade .3s ease">' +
    '<div style="text-align:center;margin-bottom:22px">' +
      '<div style="font-size:17px;font-weight:700;color:var(--cream);margin-bottom:6px">' + (isVal ? 'Informe completo desbloqueado' : 'Análisis completo desbloqueado') + '</div>' +
      '<div style="font-size:13px;color:var(--text3)">' + (perm && perm.message ? perm.message : (isVal ? 'Elige el nivel de informe que necesitas' : 'Elige el pack que mejor se adapta')) + '</div>' +
    '</div>' +
    '<div style="display:grid;grid-template-columns:repeat(' + tierData.length + ',1fr);gap:12px;margin-bottom:18px">' +
      tiersHtml +
    '</div>' +
    (USER_TYPE !== 'profesional' ?
      '<div data-checkout="pro_mensual" onclick="checkout(this.dataset.checkout)" style="cursor:pointer;padding:13px 18px;background:rgba(200,146,58,.06);border:1.5px solid rgba(200,146,58,.25);border-radius:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px">' +
        '<div><div style="font-size:13px;font-weight:700;color:var(--gold)">⭐ Todo Incluido — 9,90€/mes</div>' +
        '<div style="font-size:11px;color:var(--text3)">Valoraciones + análisis + negociación + Mr. House sin límites · Sin permanencia</div></div>' +
        '<button class="btn btn-primary btn-sm" data-checkout="pro_mensual" onclick="event.stopPropagation();checkout(this.dataset.checkout)" style="flex-shrink:0">Ver plan</button>' +
      '</div>'
    : '') +
    '<div style="text-align:center;font-size:11px;color:var(--text4)">¿Código promo? <span style="color:var(--gold);cursor:pointer" data-nav="perfil" onclick="navigate(this.dataset.nav)">Canjear aquí →</span></div>' +
    '</div>'

  alexSay(isVal ? 'La Valoración + PDF (5,99€) incluye el informe descargable y la evolución del precio INE desde que compraste. Merece la pena si vas a compartirlo.' : 'El Pack 5 sale a 1,98€ por análisis con informe Pro incluido. Si estás mirando varios pisos, es el más eficiente.', [])
}

