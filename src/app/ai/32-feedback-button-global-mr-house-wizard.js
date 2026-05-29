// ═══════════════════════════════════════════════════════
//  FEEDBACK BUTTON GLOBAL + MR. HOUSE WIZARD
// ═══════════════════════════════════════════════════════
function showFeedbackBtn() {
  if (document.getElementById('feedback-btn')) return
  const btn = document.createElement('button')
  btn.id = 'feedback-btn'
  btn.innerHTML = '💬 Feedback'
  btn.style.cssText = 'position:fixed;bottom:76px;left:16px;background:rgba(200,146,58,.12);border:1px solid rgba(200,146,58,.3);color:var(--gold);padding:6px 12px;border-radius:20px;font-size:11px;font-weight:600;cursor:pointer;z-index:150;font-family:"DM Sans",sans-serif'
  btn.onclick = () => showFeedbackModal()
  document.body.appendChild(btn)
}

function showFeedbackModal() {
  const modal = document.createElement('div')
  modal.id = 'feedback-modal'
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:500;display:flex;align-items:center;justify-content:center;padding:20px'
  modal.innerHTML = `
    <div style="background:var(--deep);border:1px solid var(--line2);border-radius:16px;padding:24px;width:100%;max-width:440px">
      <div style="font-family:Cormorant Garamond,serif;font-size:20px;color:var(--cream);margin-bottom:4px">Enviar feedback a Mr. House</div>
      <div style="font-size:12px;color:var(--text3);margin-bottom:16px">Tu opinión ayuda a mejorar TasaIA cada mes</div>
      <div class="field">
        <label>Tipo</label>
        <select id="fb-type" style="background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:9px 12px;border-radius:8px;font-size:13px;width:100%;outline:none">
          <option value="improvement">💡 Mejora / sugerencia</option>
          <option value="bug">🐛 Error / problema</option>
          <option value="confusion">😕 Confusión / algo no queda claro</option>
          <option value="missing_feature">✨ Funcionalidad que falta</option>
          <option value="praise">🌟 ¡Esto está genial!</option>
          <option value="data_error">📊 Error en datos</option>
        </select>
      </div>
      <div style="display:flex;gap:6px;margin-bottom:12px">
        ${[1,2,3,4,5].map(n=>`<button id="fb-star-${n}" onclick="setFbRating(${n})" style="flex:1;padding:8px;background:var(--raised);border:1px solid var(--line);border-radius:7px;font-size:16px;cursor:pointer">⭐</button>`).join('')}
      </div>
      <div class="field">
        <label>Tu mensaje *</label>
        <textarea id="fb-message" rows="3" placeholder="Describe con detalle lo que quieres transmitir a Mr. House..." style="background:var(--surface);border:1px solid var(--line2);color:var(--text);padding:10px 12px;border-radius:9px;font-size:13px;width:100%;font-family:DM Sans,sans-serif;resize:none;outline:none"></textarea>
      </div>
      <div id="fb-alex-resp" style="display:none;background:rgba(200,146,58,.08);border:1px solid rgba(200,146,58,.15);border-radius:9px;padding:12px;margin-bottom:12px;font-size:12.5px;color:var(--cream);line-height:1.5"></div>
      <div style="display:flex;gap:8px">
        <button class="btn btn-ghost btn-sm" onclick="closeFeedback()" style="flex:1">Cancelar</button>
        <button class="btn btn-primary btn-sm" id="fb-send" onclick="sendFeedback()" style="flex:2">Enviar a Mr. House →</button>
      </div>
    </div>`
  document.body.appendChild(modal)
}

let fbRating = 0
function setFbRating(n) {
  fbRating = n
  for(let i=1;i<=5;i++) {
    const btn = document.getElementById(`fb-star-${i}`)
    if (btn) btn.style.background = i <= n ? 'rgba(200,146,58,.2)' : 'var(--raised)'
  }
}

async function sendFeedback() {
  const msg = document.getElementById('fb-message')?.value?.trim()
  if (!msg) { notify('Escribe tu mensaje.'); return }
  const btn = document.getElementById('fb-send')
  btn.innerHTML = '<div class="spinner" style="width:14px;height:14px;border-width:2px;margin:0 auto"></div>'
  try {
    const r = await fn('alex-feedback', { method:'POST', body:JSON.stringify({
      feedback_type: document.getElementById('fb-type')?.value || 'improvement',
      rating: fbRating || null,
      message: msg,
      current_view: currentView,
      session_type: USER_TYPE,
      context: { view: currentView, user_type: USER_TYPE }
    })})
    if (r.alex_response) {
      const resp = document.getElementById('fb-alex-resp')
      if (resp) { resp.textContent = `Mr. House: ${r.alex_response}`; resp.style.display = 'block' }
      btn.textContent = '✅ Enviado'
      setTimeout(() => closeFeedback(), 2500)
    } else throw new Error(r.error || 'Error')
  } catch(e) {
    notify('Error: ' + e.message)
    btn.textContent = 'Enviar a Mr. House →'
  }
}

function closeFeedback() {
  document.getElementById('feedback-modal')?.remove()
  fbRating = 0
}

// MR. HOUSE WIZARD — popup de introducción de datos
const MR_HOUSE_TIPS = {
  // ── Datos básicos ──
  'p-title': {
    icon:'🏠', title:'Título descriptivo',
    tip:'Un buen título ayuda a identificar tu piso en informes y comparativas. Ej: "Piso luminoso 3h en Eixample Dret con terraza". No se muestra públicamente.',
    donde:'Lo pones tú — es solo para organizarte.'
  },
  'p-district': {
    icon:'📍', title:'Distrito',
    tip:'Es el dato MÁS importante para la valoración. Tenemos precios de referencia para 134 distritos en 10 ciudades. Escribe el nombre exacto del distrito o barrio principal.',
    donde:'Ejemplos: Eixample, Salamanca, Chamberí, Mitte, Trastevere, Montmartre...',
    fuente:'Si no sabes tu distrito exacto, búscalo en Google Maps o míralo en la escritura.'
  },
  'p-nb': {
    icon:'🗺', title:'Barrio',
    tip:'El barrio dentro del distrito puede ajustar el precio hasta un ±8%. El barrio más premium de un distrito vale más que el extremo del mismo distrito.',
    donde:'Opcional pero mejora la precisión. Ej: Eixample Dret, Goya, Almagro...'
  },
  'p-m2': {
    icon:'📐', title:'Superficie útil (m²)',
    tip:'La superficie útil es la que realmente puedes pisar: salón, habitaciones, cocina, baños. NO incluye muros, escaleras ni zonas comunes. Es el dato más crítico para el precio/m².',
    donde:'La encontrarás en: la escritura de compraventa · el recibo del IBI · la cédula del catastro (sede.catastro.gob.es) · la nota simple del Registro de la Propiedad.',
    fuente:'¡Importante! No uses la superficie construida — es siempre mayor que la útil.'
  },
  'p-rooms': {
    icon:'🛏', title:'Habitaciones',
    tip:'Número de dormitorios. NO incluye el salón, la cocina ni el baño. Un piso de 3 habitaciones tiene 3 dormitorios, aunque el total de estancias sean más.',
    donde:'Lo sabes de memoria o lo ves en el plano.'
  },
  'p-baths': {
    icon:'🚿', title:'Baños',
    tip:'Cuenta todos los baños y aseos. Un baño completo (bañera/ducha + lavabo + inodoro) vale más que un aseo (solo lavabo + inodoro). Suma todos.',
    donde:'Cuenta los que tiene el piso — baños completos y aseos.'
  },
  'p-floor': {
    icon:'🏢', title:'Planta',
    tip:'Las plantas altas suelen valer más (+3-7%) si hay vistas o luz. Las plantas bajas o semisótano suelen valer menos. El ático puede tener una prima del 10-20%.',
    donde:'Está en la escritura, en el portero o en la comunidad.'
  },
  'p-year': {
    icon:'📅', title:'Año de construcción',
    tip:'Influye mucho en el valor. Edificios anteriores a 1960 pueden tener penalización por instalaciones. Post-2000 suman valor. También determina el riesgo de la instalación eléctrica y de gas.',
    donde:'Está en la escritura de compraventa o en el catastro (sede.catastro.gob.es). También suele figurar en los estatutos de la comunidad.',
    fuente:'Si es un edificio renovado, pon el año de la rehabilitación integral si fue completa.'
  },
  'p-yreno': {
    icon:'🔨', title:'Año de reforma',
    tip:'Una reforma integral reciente puede añadir entre un 8-15% al valor. Debe ser reforma de cocina, baños, instalaciones y acabados — no basta con pintar.',
    donde:'Lo sabes tú. Si fue anterior a tu compra, puede estar en la memoria de calidades o en la escritura.'
  },
  'p-purchase': {
    icon:'💰', title:'Precio de compra',
    tip:'Con este dato calculo tu rentabilidad histórica: cuánto ha subido el piso desde que lo compraste, tu ROI anual, y si pagaste por encima o por debajo del mercado en su momento.',
    donde:'Lo tienes en la escritura de compraventa — es el precio de la transacción, no el valor catastral.',
    fuente:'Pon el precio de escritura. Si quieres añadir los gastos (ITP, notaría), súmalos al precio para ver el coste total real.'
  },
  // ── Módulo técnico ──
  't-orient': {
    icon:'☀️', title:'Orientación principal',
    tip:'Sur es la orientación más valorada: más luz natural, menos frío en invierno, más eficiencia energética. Norte penaliza. Este y Oeste son intermedios.',
    donde:'Míralo con la brújula del móvil desde la ventana principal, o en el plano de la escritura.',
    fuente:'La orientación se refiere a la fachada principal del piso, no a las habitaciones traseras.'
  },
  't-qual': {
    icon:'⭐', title:'Calidad constructiva',
    tip:'"Básica" = materiales estándar de bajo coste. "Media" = lo habitual en obra nueva o reforma estándar. "Alta" = materiales premium, cocina de diseño, domótica, suelos mármol o parquet de calidad. "Muy alta" = lujo.',
    donde:'Lo valoras tú visualmente. Si tienes dudas, elige "Media" — es lo más habitual.'
  },
  // ── Módulo edificio ──
  'b-fee': {
    icon:'🏢', title:'Cuota de comunidad',
    tip:'La cuota mensual que pagas a la comunidad de propietarios. Cuotas altas indican más servicios (portero, piscina, jardines) o derramas pendientes. Afecta al coste de posesión y a la valoración neta.',
    donde:'En el recibo bancario mensual de la comunidad, o pregunta al administrador de fincas.',
    fuente:'Pon la cuota mensual ordinaria, sin incluir derramas extraordinarias.'
  },
  'b-ibi': {
    icon:'🧾', title:'IBI anual',
    tip:'El Impuesto sobre Bienes Inmuebles que pagas al ayuntamiento cada año. Es proporcional al valor catastral y varía mucho por zona. En Barcelona puede ser 400-800€/año, en Madrid 600-2000€.',
    donde:'Lo tienes en el recibo del IBI (el ayuntamiento lo envía por correo o lo descarga en su web). También en la carpeta del banco si lo tienes domiciliado.',
    fuente:'Pon el importe ANUAL total (no el trimestral si lo pagas fraccionado).'
  },
  'b-age': {
    icon:'🏗', title:'Estado del edificio',
    tip:'El estado de la fachada, zonas comunes, ascensor y tejado afecta al valor. Un edificio bien mantenido puede valer un 5-10% más que uno en mal estado.',
    donde:'Lo ves en las zonas comunes cuando entras al edificio.'
  },
  // ── Módulo ubicación ──
  'l-metro': {
    icon:'🚇', title:'Distancia al metro/tren',
    tip:'< 300m: suma valor significativamente. 300-600m: neutral. > 600m: puede penalizar en ciudades con buena red de metro. En ciudades con mala red de transporte, el coche es más relevante.',
    donde:'Mídelo con Google Maps desde la puerta del edificio hasta la boca de metro más cercana.'
  },
  'l-school': {
    icon:'🏫', title:'Colegios cercanos',
    tip:'La proximidad a colegios valorados aumenta el precio en un 5-15% especialmente en zonas familiares. No aplica igual en zonas de oficinas o turísticas.',
    donde:'Busca en Google Maps colegios concertados o públicos a menos de 500m.'
  },
  // ── Módulo comunidad ──
  'c-pct': {
    icon:'📊', title:'Cuota de participación (%)',
    tip:'Es el porcentaje del edificio que te corresponde. Con él calculamos qué parte de las derramas futuras te tocaría pagar. Un piso grande en planta alta suele tener más % que uno pequeño en bajo.',
    donde:'Está en tu escritura de compraventa, en la página del Registro o en los estatutos de la comunidad.'
  },
  'c-floors': {
    icon:'🏢', title:'Número de plantas del edificio',
    tip:'Los edificios de más plantas tienen más copropietarios y las derramas se reparten más. Un edificio de 4 pisos tiene menos economía de escala que uno de 40.',
    donde:'Cuéntalas tú desde la calle.'
  },
}

function showMrHouseTip(fieldId) {
  // Popup eliminado — experiencia fluida sin interrupciones
  return
  const popup = document.createElement('div')
  popup.id = 'mrhouse-popup'
  popup.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:400;display:flex;align-items:center;justify-content:center;padding:20px'
  popup.innerHTML = `
    <div style="background:var(--deep);border:1px solid var(--line2);border-radius:16px;padding:0;max-width:380px;width:100%;animation:bubbleIn .2s ease;overflow:hidden">
      <!-- Header Mr. House -->
      <div style="background:linear-gradient(135deg,#1a1206,#2a1a08);padding:16px 20px;display:flex;align-items:center;gap:12px">
        <div style="width:44px;height:44px;border-radius:50%;background:linear-gradient(135deg,#1a1206,#3d2a10);border:2px solid var(--gold);display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0">🏡</div>
        <div>
          <div style="font-size:10px;color:var(--gold);font-weight:700;letter-spacing:1px;text-transform:uppercase;margin-bottom:2px">Mr. House · TasaIA</div>
          <div style="font-size:15px;font-weight:700;color:var(--cream)">${tip.icon} ${tip.title}</div>
        </div>
        <button id="mrhouse-close-btn" style="margin-left:auto;background:transparent;border:none;color:var(--text3);font-size:20px;cursor:pointer;padding:4px;line-height:1">×</button>
      </div>
      <!-- Contenido -->
      <div style="padding:16px 20px">
        <div style="font-size:13.5px;color:var(--text);line-height:1.7;margin-bottom:12px">${tip.tip}</div>
        ${tip.donde ? `<div style="background:rgba(61,142,240,.08);border:1px solid rgba(61,142,240,.2);border-radius:8px;padding:10px 12px;margin-bottom:12px">
          <div style="font-size:10px;color:var(--sky);text-transform:uppercase;letter-spacing:.8px;font-weight:700;margin-bottom:4px">📍 Dónde encontrarlo</div>
          <div style="font-size:12.5px;color:var(--cream);line-height:1.5">${tip.donde}</div>
        </div>` : ''}
        ${tip.fuente ? `<div style="font-size:11.5px;color:var(--text3);line-height:1.5;margin-bottom:12px;padding:8px 12px;background:var(--surface);border-radius:7px">💡 ${tip.fuente}</div>` : ''}
        <button id="mrhouse-ok-btn" style="width:100%;padding:12px;background:var(--gold);color:#000;border:none;border-radius:10px;font-size:13.5px;font-weight:700;cursor:pointer;font-family:DM Sans,sans-serif;letter-spacing:.3px">
          ✓ Entendido — introducir dato
        </button>
      </div>
    </div>`
  popup.onclick = (e) => { if(e.target===popup) popup.remove() }
  document.body.appendChild(popup)
  // Wire up the OK button after DOM insertion
  const okBtn = popup.querySelector('#mrhouse-ok-btn')
  if (okBtn) {
    okBtn.addEventListener('click', () => {
      popup.remove()
      const target = document.getElementById(fieldId)
      if (target) target.focus()
    })
  }
  // X button
  const xBtn = popup.querySelector('#mrhouse-close-btn')
  if (xBtn) xBtn.addEventListener('click', () => popup.remove())
}

function attachMrHouseTips() {
  // Focus listeners eliminados — experiencia fluida
  Object.keys(MR_HOUSE_TIPS).forEach(fieldId => {
    const el = document.getElementById(fieldId)
    if (!el) return
    // Sin popup automático al hacer focus
    // help icons eliminados
  })
}
