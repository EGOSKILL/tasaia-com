// ══════════════════════════════════════════════════════════════
//  TAB: CAMPAÑAS
// ══════════════════════════════════════════════════════════════
async function adminEmailCampaigns(body) {
  const camps = await _emailFetch('newsletter_campaigns?select=*&order=created_at.desc&limit=100')
  body.innerHTML = `
  <div class="card">
    <div class="card-header">
      <div class="card-title">📅 Historial de campañas (${camps.length})</div>
      <button class="btn btn-ghost btn-sm" onclick="adminEmailTab('newsletter')">+ Nueva campaña</button>
    </div>
    ${camps.length ? `<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse">
      <thead><tr style="border-bottom:2px solid var(--line)">
        ${['Título','Asunto','Estado','Enviados','Abiertos','Fecha'].map(h=>`<th style="text-align:left;padding:9px 14px;font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:.8px">${h}</th>`).join('')}
      </tr></thead>
      <tbody>
        ${camps.map(c=>`<tr style="border-bottom:1px solid var(--line)">
          <td style="padding:11px 14px;font-size:13px;font-weight:500;color:var(--text)">${c.title||'—'}</td>
          <td style="padding:11px 14px;font-size:12px;color:var(--text2)">${c.subject||'—'}</td>
          <td style="padding:11px 14px"><span class="tag ${c.status==='sent'?'ts':c.status==='draft'?'tz':'tg'}">${c.status}</span></td>
          <td style="padding:11px 14px;font-family:DM Mono,monospace;font-size:12.5px;color:var(--text2)">${c.recipients_sent||0}/${c.recipients_total||0}</td>
          <td style="padding:11px 14px;font-family:DM Mono,monospace;font-size:12.5px;color:var(--sage)">${c.recipients_opened||0}</td>
          <td style="padding:11px 14px;font-size:11.5px;color:var(--text3)">${c.sent_at?new Date(c.sent_at).toLocaleDateString('es-ES'):'—'}</td>
        </tr>`).join('')}
      </tbody>
    </table></div>` : `<div style="text-align:center;padding:50px">
      <div style="font-size:40px;margin-bottom:12px">📭</div>
      <div style="font-size:14px;color:var(--text2);margin-bottom:6px">Sin campañas enviadas todavía</div>
      <div style="font-size:12px;color:var(--text3);margin-bottom:16px">Las campañas aparecerán aquí después del primer envío de newsletter</div>
      <button class="btn btn-ghost btn-sm" onclick="adminEmailTab('newsletter')">📰 Ir a Newsletter →</button>
    </div>`}
  </div>`
}

