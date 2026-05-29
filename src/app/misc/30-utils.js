// ═══════════════════════════════════════════════════════
//  UTILS
// ═══════════════════════════════════════════════════════
function notify(msg) {
  const existing = document.querySelector('.notif')
  if (existing) existing.remove()
  const el = document.createElement('div')
  el.className = 'notif'; el.textContent = msg
  document.body.appendChild(el)
  setTimeout(() => el.remove(), 3000)
}
