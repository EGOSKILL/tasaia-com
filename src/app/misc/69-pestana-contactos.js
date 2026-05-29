// ══════════════════════════════════════════════════════════════
//  PESTAÑA: CONTACTOS
// ══════════════════════════════════════════════════════════════
function renderMktAdminContacts(body) {
  const { contacts } = _mktAdminData

  body.innerHTML = `
  <div class="card">
    <div class="card-header">
      <div class="card-title">📞 Solicitudes de contacto (${contacts.length})</div>
    </div>
    ${contacts.length ? `<div style="overflow-x:auto">
    <table style="width:100%;border-collapse:collapse;min-width:600px">
      <thead><tr style="border-bottom:2px solid var(--line)">
        ${['Nombre','Email','Teléfono','Tipo','Estado','Mensaje','Fecha'].map(h=>`
          <th style="text-align:left;padding:9px 12px;font-size:10.5px;color:var(--text3);text-transform:uppercase;letter-spacing:.7px">${h}</th>`).join('')}
      </tr></thead>
      <tbody>
        ${contacts.map(c => {
          const typeLabels = { interest:'🔍 Interés', visit_request:'🗓️ Visita', offer:'💬 Oferta', info:'ℹ️ Info' }
          const stColors = { new:'var(--sky)', contacted:'var(--amber)', visit_done:'var(--gold)', offer_made:'var(--sage)', rejected:'var(--coral)' }
          return `<tr style="border-bottom:1px solid var(--line)">
            <td style="padding:9px 12px;font-size:12.5px;font-weight:500;color:var(--text)">${c.contact_name||'—'}</td>
            <td style="padding:9px 12px;font-family:DM Mono,monospace;font-size:11.5px;color:var(--text2)">${c.contact_email||'—'}</td>
            <td style="padding:9px 12px;font-size:12px;color:var(--text2)">${c.contact_phone||'—'}</td>
            <td style="padding:9px 12px;font-size:11.5px;color:var(--text2)">${typeLabels[c.contact_type]||c.contact_type}</td>
            <td style="padding:9px 12px"><span style="font-size:11px;font-weight:600;color:${stColors[c.status]||'var(--text3)'}">${c.status}</span></td>
            <td style="padding:9px 12px;font-size:11.5px;color:var(--text2);max-width:180px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${c.message||''}">${c.message||'—'}</td>
            <td style="padding:9px 12px;font-size:11.5px;color:var(--text3)">${new Date(c.created_at).toLocaleDateString('es-ES')}</td>
          </tr>`
        }).join('')}
      </tbody>
    </table></div>` : `<div style="text-align:center;padding:50px;color:var(--text3)"><div style="font-size:40px;margin-bottom:12px">📞</div>Sin contactos todavía</div>`}
  </div>`
}

