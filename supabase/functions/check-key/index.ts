// Función de diagnóstico retirada por seguridad (filtraba parte de la API key). Neutralizada (410).
Deno.serve(() => new Response(
  JSON.stringify({ error: 'gone', message: 'Función de diagnóstico retirada por seguridad' }),
  { status: 410, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': 'https://tasaia.com' } }
))
