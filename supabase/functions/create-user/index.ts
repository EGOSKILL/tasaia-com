import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'jsr:@supabase/supabase-js@2'
const ALLOWED = ['https://tasaia.com', 'https://www.tasaia.com', 'http://localhost:3000']
function corsFor(req: Request) {
  const o = req.headers.get('Origin') || ''
  return { 'Access-Control-Allow-Origin': ALLOWED.includes(o) ? o : 'https://tasaia.com', 'Vary': 'Origin',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST,OPTIONS' }
}
Deno.serve(async (req) => {
  const cors = corsFor(req)
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
  const url = Deno.env.get('SUPABASE_URL') ?? '', anon = Deno.env.get('SUPABASE_ANON_KEY') ?? '', service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  // ── solo administradores ──
  const authHeader = req.headers.get('Authorization') || ''
  if (!authHeader) return json({ error: 'No autenticado' }, 401)
  const userClient = createClient(url, anon, { global: { headers: { Authorization: authHeader } } })
  const { data: { user } } = await userClient.auth.getUser()
  if (!user) return json({ error: 'No autenticado' }, 401)
  const { data: isAdmin } = await userClient.rpc('is_admin')
  if (isAdmin !== true) return json({ error: 'Solo administradores' }, 403)
  const { email, password, user_type = 'particular', full_name = '' } = await req.json()
  if (!email || !password) return json({ error: 'email y password requeridos' }, 400)
  const sb = createClient(url, service)
  const { data, error } = await sb.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { user_type, full_name } })
  if (error) return json({ error: error.message }, 400)
  return json({ ok: true, email: data.user.email })
})
