import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'jsr:@supabase/supabase-js@2'

const ALLOWED = ['https://tasaia.com', 'https://www.tasaia.com', 'http://localhost:3000']
function corsFor(req: Request) {
  const o = req.headers.get('Origin') || ''
  return {
    'Access-Control-Allow-Origin': ALLOWED.includes(o) ? o : 'https://tasaia.com',
    'Vary': 'Origin',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST,OPTIONS'
  }
}

Deno.serve(async (req) => {
  const cors = corsFor(req)
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  const json = (b: unknown, status = 200) =>
    new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

  const url = Deno.env.get('SUPABASE_URL') ?? ''
  const anon = Deno.env.get('SUPABASE_ANON_KEY') ?? ''
  const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''

  // ── AUTORIZACIÓN: solo administradores autenticados ──
  const authHeader = req.headers.get('Authorization') || ''
  if (!authHeader) return json({ error: 'No autenticado' }, 401)
  const userClient = createClient(url, anon, { global: { headers: { Authorization: authHeader } } })
  const { data: { user } } = await userClient.auth.getUser()
  if (!user) return json({ error: 'No autenticado' }, 401)
  const { data: isAdmin } = await userClient.rpc('is_admin')
  if (isAdmin !== true) return json({ error: 'Solo administradores' }, 403)

  // ── lógica original (ahora protegida) ──
  const { email, new_password } = await req.json()
  if (!email || !new_password) return json({ error: 'email y new_password requeridos' }, 400)
  const sb = createClient(url, service)
  const { data: { users }, error: listErr } = await sb.auth.admin.listUsers()
  if (listErr) return json({ error: listErr.message }, 500)
  const target = users.find((u: { email?: string }) => u.email === email)
  if (!target) return json({ error: 'Usuario no encontrado' }, 404)
  const { error } = await sb.auth.admin.updateUserById(target.id, { password: new_password, email_confirm: true })
  if (error) return json({ error: error.message }, 400)
  return json({ ok: true, email: target.email, updated: true })
})
