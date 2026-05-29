// Newsletter subscribe — uses Supabase Edge Function
async function subscribeNewsletter() {
  const emailEl = document.getElementById('nl-email')
  const btn = document.getElementById('nl-btn')
  const result = document.getElementById('nl-result')
  const email = emailEl?.value?.trim()

  if (!email || !email.includes('@')) {
    if (result) {
      result.style.display = 'block'
      result.style.color = '#e05642'
      result.textContent = '⚠️ Introduce un email válido.'
    }
    return
  }

  btn.disabled = true
  btn.textContent = '⏳ Suscribiendo...'

  try {
    const BASE = 'https://hlwhwfctrilqbysgrqke.supabase.co'
    const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhsd2h3ZmN0cmlscWJ5c2dycWtlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM5MTEzMzAsImV4cCI6MjA4OTQ4NzMzMH0.Cd7fpJ8Wc0GNbhCSHqMgY0Gtz7LG9IbJiFXG6MAHiK4'
    
    const resp = await fetch(`${BASE}/functions/v1/newsletter-subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': ANON },
      body: JSON.stringify({ email, source: 'landing' })
    })
    const data = await resp.json()

    if (result) result.style.display = 'block'

    if (data.success || data.status === 'already_subscribed') {
      // Show success state
      const formArea = document.getElementById('nl-form-area')
      if (formArea) {
        formArea.innerHTML = `
          <div style="background:rgba(46,184,122,.1);border:1px solid rgba(46,184,122,.25);border-radius:10px;padding:16px 20px;display:inline-flex;align-items:center;gap:10px">
            <span style="font-size:22px">✅</span>
            <div style="text-align:left">
              <div style="font-size:14px;font-weight:600;color:#2eb87a">¡Suscrito! Te llegará cada martes</div>
              <div style="font-size:12px;color:#b8c0d8;margin-top:2px">Revisa tu bandeja de entrada</div>
            </div>
          </div>`
      }
    } else {
      if (result) {
        result.style.color = '#e05642'
        result.textContent = '❌ ' + (data.error || 'Error al suscribir. Inténtalo de nuevo.')
      }
      btn.disabled = false
      btn.textContent = 'Suscribirme →'
    }
  } catch(e) {
    if (result) {
      result.style.display = 'block'
      result.style.color = '#e05642'
      result.textContent = '❌ Error de conexión. Inténtalo más tarde.'
    }
    btn.disabled = false
    btn.textContent = 'Suscribirme →'
  }
}
