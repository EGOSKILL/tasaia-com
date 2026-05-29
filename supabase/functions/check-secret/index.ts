// Función de diagnóstico retirada por seguridad. Neutralizada (410).
Deno.serve(() => new Response(
  JSON.stringify({ error: 'gone', message: 'Función de diagnóstico retirada por seguridad' }),
  { status: 410, headers: { 'Content-Type': 'application/json' } }
))
