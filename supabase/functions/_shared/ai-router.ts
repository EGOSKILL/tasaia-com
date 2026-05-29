// ─────────────────────────────────────────────────────────────────────────────
//  ai-router.ts — enrutado de IA entre Claude, Gemini y Perplexity
//  Elige el modelo más barato que cumple cada tarea. Ver docs/AI_ROUTING.md.
//  Uso desde una Edge Function:
//    import { callAI } from '../_shared/ai-router.ts'
//    const { text, citations, model } = await callAI({ task: 'contract_analysis',
//        system: '...', messages: [{ role:'user', content:'...' }] })
// ─────────────────────────────────────────────────────────────────────────────

type Provider = 'claude' | 'gemini' | 'perplexity'
type Msg = { role: 'user' | 'assistant'; content: string }
type Image = { mime: string; dataB64: string }

export type Task =
  | 'chat_simple' | 'chat_complex' | 'web_search' | 'news' | 'market_intel'
  | 'doc_extract' | 'image_analysis' | 'contract_analysis' | 'full_report'
  | 'listing_analysis' | 'roi_analysis' | 'classify' | 'marketing'

interface Route { provider: Provider; model: string; fallback?: { provider: Provider; model: string } }

// Modelos vigentes (mayo 2026). Cambia aquí y se aplica en todas las funciones.
const M = {
  gFlashLite: 'gemini-2.5-flash-lite',
  gFlash:     'gemini-2.5-flash',
  gPro:       'gemini-3.1-pro',
  cHaiku:     'claude-haiku-4-5-20251001',
  cSonnet:    'claude-sonnet-4-6',
  cOpus:      'claude-opus-4-7',
  pSonar:     'sonar',
  pSonarPro:  'sonar-pro',
}

export const ROUTING: Record<Task, Route> = {
  chat_simple:       { provider: 'gemini',     model: M.gFlash,    fallback: { provider: 'claude', model: M.cHaiku } },
  chat_complex:      { provider: 'claude',     model: M.cSonnet,   fallback: { provider: 'gemini', model: M.gPro } },
  web_search:        { provider: 'perplexity', model: M.pSonar },
  news:              { provider: 'perplexity', model: M.pSonar },
  market_intel:      { provider: 'perplexity', model: M.pSonarPro, fallback: { provider: 'perplexity', model: M.pSonar } },
  doc_extract:       { provider: 'gemini',     model: M.gFlash,    fallback: { provider: 'claude', model: M.cSonnet } },
  image_analysis:    { provider: 'gemini',     model: M.gFlash,    fallback: { provider: 'claude', model: M.cHaiku } },
  contract_analysis: { provider: 'claude',     model: M.cSonnet,   fallback: { provider: 'gemini', model: M.gPro } },
  full_report:       { provider: 'claude',     model: M.cOpus,     fallback: { provider: 'claude', model: M.cSonnet } },
  listing_analysis:  { provider: 'gemini',     model: M.gFlash,    fallback: { provider: 'claude', model: M.cHaiku } },
  roi_analysis:      { provider: 'claude',     model: M.cSonnet,   fallback: { provider: 'gemini', model: M.gFlash } },
  classify:          { provider: 'gemini',     model: M.gFlashLite,fallback: { provider: 'claude', model: M.cHaiku } },
  marketing:         { provider: 'gemini',     model: M.gFlash,    fallback: { provider: 'claude', model: M.cSonnet } },
}

// Agnóstico al entorno: Supabase Edge Functions (Deno) o Vercel/Node (process.env).
const env = (k: string): string => {
  // @ts-ignore - Deno solo existe en Supabase Edge Functions
  if (typeof Deno !== 'undefined' && Deno?.env?.get) return Deno.env.get(k) ?? ''
  // @ts-ignore - process solo existe en Node/Vercel
  if (typeof process !== 'undefined' && process?.env) return process.env[k] ?? ''
  return ''
}

// ── Proveedores ──────────────────────────────────────────────────────────────
async function callClaude(model: string, system: string, messages: Msg[], images: Image[], maxTokens: number) {
  const last = messages[messages.length - 1]
  const content: unknown[] = images.length && last?.role === 'user'
    ? [...images.map(i => ({ type: 'image', source: { type: 'base64', media_type: i.mime, data: i.dataB64 } })), { type: 'text', text: last.content }]
    : (last?.content ?? '')
  const msgs = images.length
    ? [...messages.slice(0, -1).map(m => ({ role: m.role, content: m.content })), { role: 'user', content }]
    : messages.map(m => ({ role: m.role, content: m.content }))
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': env('ANTHROPIC_API_KEY'), 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model, max_tokens: maxTokens, system, messages: msgs }),
    signal: AbortSignal.timeout(40000),
  })
  if (!r.ok) throw new Error('Claude ' + r.status + ' ' + (await r.text()).slice(0, 200))
  const d = await r.json()
  return { text: (d.content ?? []).filter((b: { type: string }) => b.type === 'text').map((b: { text: string }) => b.text).join(''), citations: [] as string[] }
}

async function callGemini(model: string, system: string, messages: Msg[], images: Image[], maxTokens: number) {
  const contents = messages.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] as unknown[] }))
  if (images.length && contents.length) {
    for (const i of images) contents[contents.length - 1].parts.push({ inline_data: { mime_type: i.mime, data: i.dataB64 } })
  }
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${env('GEMINI_API_KEY')}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ system_instruction: { parts: [{ text: system }] }, contents, generationConfig: { maxOutputTokens: maxTokens, temperature: 0.6 } }),
    signal: AbortSignal.timeout(40000),
  })
  if (!r.ok) throw new Error('Gemini ' + r.status + ' ' + (await r.text()).slice(0, 200))
  const d = await r.json()
  const parts = d.candidates?.[0]?.content?.parts ?? []
  return { text: parts.map((p: { text?: string }) => p.text ?? '').join(''), citations: [] as string[] }
}

async function callPerplexity(model: string, system: string, messages: Msg[], maxTokens: number) {
  const r = await fetch('https://api.perplexity.ai/chat/completions', {
    method: 'POST', headers: { Authorization: 'Bearer ' + env('PERPLEXITY_API_KEY'), 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, max_tokens: maxTokens, messages: [{ role: 'system', content: system }, ...messages] }),
    signal: AbortSignal.timeout(40000),
  })
  if (!r.ok) throw new Error('Perplexity ' + r.status + ' ' + (await r.text()).slice(0, 200))
  const d = await r.json()
  return { text: d.choices?.[0]?.message?.content ?? '', citations: (d.citations ?? []) as string[] }
}

function run(p: Provider, model: string, system: string, messages: Msg[], images: Image[], maxTokens: number) {
  if (p === 'claude') return callClaude(model, system, messages, images, maxTokens)
  if (p === 'gemini') return callGemini(model, system, messages, images, maxTokens)
  return callPerplexity(model, system, messages, maxTokens)
}

// ── API pública ──────────────────────────────────────────────────────────────
export interface CallOpts {
  task: Task
  messages: Msg[]
  system?: string
  images?: Image[]
  maxTokens?: number
  /** fuerza Perplexity Sonar Pro para investigación profunda */
  deep?: boolean
}

export async function callAI(opts: CallOpts): Promise<{ text: string; citations: string[]; model: string; provider: Provider }> {
  const route = ROUTING[opts.task]
  const system = opts.system ?? ''
  const images = opts.images ?? []
  const maxTokens = opts.maxTokens ?? 2000
  let { provider, model } = route
  if (opts.deep && provider === 'perplexity') model = M.pSonarPro
  try {
    const { text, citations } = await run(provider, model, system, messages_of(opts), images, maxTokens)
    return { text, citations, model, provider }
  } catch (e) {
    if (!route.fallback) throw e
    console.warn(`[ai-router] ${provider}/${model} falló (${String(e).slice(0, 80)}); fallback → ${route.fallback.provider}/${route.fallback.model}`)
    const { provider: fp, model: fm } = route.fallback
    const { text, citations } = await run(fp, fm, system, messages_of(opts), images, maxTokens)
    return { text, citations, model: fm, provider: fp }
  }
}

function messages_of(o: CallOpts): Msg[] { return o.messages }
