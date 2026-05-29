// ─────────────────────────────────────────────────────────────────────────────
//  /api/ai  — Endpoint de IA en VERCEL (usa las API keys de las env vars de Vercel)
//  Enruta entre Claude / Gemini / Perplexity con el router compartido.
//  Seguridad: exige una sesion de Supabase valida (Bearer token) para no ser un
//  proxy abierto que cualquiera pueda usar para quemar tus API keys.
//
//  Env vars necesarias en Vercel (Project Settings -> Environment Variables):
//    ANTHROPIC_API_KEY, GEMINI_API_KEY, PERPLEXITY_API_KEY   (las que ya pusiste)
//    SUPABASE_URL, SUPABASE_ANON_KEY                          (para validar el login)
//
//  Llamada desde el frontend (mismo origen, sin exponer claves):
//    const r = await fetch('/api/ai', {
//      method: 'POST',
//      headers: { 'Content-Type':'application/json',
//                 Authorization: 'Bearer ' + supabaseAccessToken },
//      body: JSON.stringify({ task:'chat_simple', messages:[{role:'user',content:'Hola'}] })
//    })
//    const { text, citations, model, provider } = await r.json()
// ─────────────────────────────────────────────────────────────────────────────
import { callAI, ROUTING, type Task } from '../supabase/functions/_shared/ai-router'

const VALID_TASKS = new Set(Object.keys(ROUTING))

async function getUser(token: string): Promise<boolean> {
  const url = process.env.SUPABASE_URL
  const anon = process.env.SUPABASE_ANON_KEY
  if (!url || !anon) return false
  try {
    const r = await fetch(url + '/auth/v1/user', {
      headers: { Authorization: 'Bearer ' + token, apikey: anon },
    })
    return r.ok
  } catch { return false }
}

// Handler serverless de Vercel (Node). req/res estilo Node.
export default async function handler(req: any, res: any) {
  // CORS basico para mismo origen / dominios propios
  res.setHeader('Access-Control-Allow-Origin', req.headers.origin || 'https://tasaia.com')
  res.setHeader('Vary', 'Origin')
  res.setHeader('Access-Control-Allow-Headers', 'authorization, content-type')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  if (req.method === 'OPTIONS') return res.status(204).end()
  if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' })

  // ── Autenticacion: sesion Supabase valida ──
  const authHeader = String(req.headers.authorization || '')
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : ''
  if (!token) return res.status(401).json({ error: 'no_auth' })
  if (!(await getUser(token))) return res.status(401).json({ error: 'invalid_token' })

  // ── Body ──
  let body = req.body
  if (typeof body === 'string') { try { body = JSON.parse(body) } catch { body = {} } }
  const { task, messages, system, images, deep, maxTokens } = body || {}
  if (!VALID_TASKS.has(task)) return res.status(400).json({ error: 'task_invalida', valid: [...VALID_TASKS] })
  if (!Array.isArray(messages) || messages.length === 0) return res.status(400).json({ error: 'messages_requerido' })

  try {
    const out = await callAI({ task: task as Task, messages, system, images, deep, maxTokens })
    return res.status(200).json(out)
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    console.error('[api/ai]', msg)
    return res.status(500).json({ error: 'ai_error', detail: msg })
  }
}
