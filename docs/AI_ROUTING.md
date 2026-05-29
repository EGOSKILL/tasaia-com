# Enrutado de IA — Claude · Gemini · Perplexity

Estrategia para usar los **tres proveedores** de forma óptima en coste y calidad,
eligiendo el modelo más barato que cumple el listón de cada tarea. Precios de mayo 2026
(por millón de tokens). Las APIs del código antiguo estaban desfasadas; aquí van las vigentes.

## Principio
Tres ejes deciden el proveedor:
1. **¿Necesita datos web actuales (precios, noticias, anuncios)?** → **Perplexity** (trae
   búsqueda + citas en el precio del token; sustituye al scraping frágil de Jina/DuckDuckGo).
2. **¿Es multimodal (PDF/imagen) o de alto volumen y bajo riesgo?** → **Gemini** (el
   multimodal más barato; Flash-Lite para lo trivial, Flash para lo estándar).
3. **¿Es razonamiento de alto valor (legal, negociación, informes, dinero)?** → **Claude**
   (Sonnet por defecto; Opus solo para lo más difícil; Haiku para clasificación barata).

## Mapa tarea → modelo (TasaIA)

| Tarea (Edge Function) | Proveedor · modelo | Fallback | Por qué |
|---|---|---|---|
| Chat Mr. House — turnos simples (`alex-stream`) | Gemini 2.5 Flash | Claude Haiku | barato, rápido, streaming, buen español |
| Chat Mr. House — turnos complejos (negociación, multi-paso) | Claude Sonnet 4.6 | Gemini 3.1 Pro | razonamiento e instrucciones |
| Herramienta `search_web` dentro del chat | **Perplexity Sonar** | Gemini grounding | web + citas incluidas, fiable |
| Noticias del sector (`news-feed`, `sector-news`) | **Perplexity Sonar** | Gemini grounding | frescura + fuentes |
| Inteligencia de mercado / precios actuales de zona (`intel-listings`, `curated-listings`) | **Perplexity Sonar Pro** | Sonar | datos web profundos |
| Extracción de documentos PDF/imagen → JSON (`extract-doc-v2`, `cadastre-autofill`) | Gemini 2.5 Flash | Claude Sonnet (vision) | multimodal barato, salida estructurada |
| Análisis de imágenes / fachada / exteriores (`analyze-exterior-v2`, `analyze-images`) | Gemini 2.5 Flash | Claude Haiku (vision) | visión barata a volumen |
| Análisis de contrato + scoring + negociación (`analyze-contract`) | **Claude Sonnet 4.6** | Gemini 3.1 Pro | matiz legal, seguir reglas de scoring |
| Contratos muy complejos / informe homologado (`homologated-valuation`, `generate-full-report`) | **Claude Opus 4.7** | Sonnet 4.6 | máxima profundidad |
| Análisis de anuncio (`analyze-listing-v2`) | Gemini 2.5 Flash | Claude Haiku | volumen; +Perplexity si requiere mercado actual |
| Rentabilidad / comprar-vs-alquilar / ROI (`tenant-analysis`, `property-roi`) | Claude Sonnet 4.6 | Gemini Flash | cálculo + explicación fiable |
| Clasificación, intent-score, moderación, routing (`calculate-intent-score`) | Gemini 2.5 Flash-Lite | Claude Haiku | lo más barato que sirve |
| Contenido marketing / vídeo (`marketing`, `creatify-agent`) | Gemini 2.5 Flash | Claude Sonnet | creativo de volumen |

## Lógica de decisión (resumen para el router)
```
if (needsFreshWeb)        → Perplexity (deep ? sonar-pro : sonar)
else if (hasImageOrPDF)   → Gemini Flash      (trivial ? Flash-Lite)
else if (highStakes)      → Claude (hardest ? Opus : Sonnet)   (cheapTriage ? Haiku)
else                      → Gemini Flash      (default barato)
```

## Ahorro de coste (aplicar siempre)
- **Modelo más barato que cumple**: no usar Opus/Sonar-Pro para lo que resuelve Flash.
- **Prompt caching** (system prompts, texto de contrato, definiciones de tool): −90% en
  input cacheado (Claude y Gemini).
- **Batch API** (−50%) para lo no urgente: noticias nocturnas, re-análisis masivos.
- **Cachear resultados de `search_web`** por consulta+TTL para no repetir llamadas a Perplexity.
- **Enrutar por plan de usuario**: gratis → modelos baratos; PRO/pago → mejores modelos
  (alinea coste con ingresos).
- **Free tier de Gemini** (1.500 req/día en Flash) para desarrollo y picos.

## Modelos vigentes (sustituir los del código)
- Gemini: `gemini-2.5-flash-lite` · `gemini-2.5-flash` · `gemini-3.1-pro` (visión + grounding incluidos).
- Claude: `claude-haiku-4-5-20251001` · `claude-sonnet-4-6` · `claude-opus-4-7`
  (el código usaba `claude-opus-4-5`, ya antiguo).
- Perplexity: `sonar` · `sonar-pro` (API compatible con OpenAI en `api.perplexity.ai`).

## Dónde van las claves
Las llamadas de IA corren en **Supabase Edge Functions** (Deno), así que las claves van como
**secrets de Supabase**, no en Vercel (el frontend nunca debe tenerlas — verificado):
```
supabase secrets set ANTHROPIC_API_KEY=... GEMINI_API_KEY=... PERPLEXITY_API_KEY=...
```
Si en algún momento mueves lógica de IA a funciones de Vercel, ahí irían en las env vars de
Vercel. La regla: la clave vive donde se ejecuta el código que llama a la API, nunca en el cliente.

> Implementación lista para usar en `supabase/functions/_shared/ai-router.ts`.

## Implementación en Vercel (elegida): `/api/ai`

La IA corre en **Vercel** usando las API keys de las **env vars de Vercel**. Archivo:
`api/ai.ts` — función serverless que:
- Exige **sesión de Supabase válida** (Bearer token) → no es un proxy abierto.
- Llama al router compartido (`callAI`) → elige Claude/Gemini/Perplexity por tarea.
- Devuelve `{ text, citations, model, provider }`.

### Variables a configurar en Vercel
`ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, `PERPLEXITY_API_KEY` (ya puestas) y además
`SUPABASE_URL`, `SUPABASE_ANON_KEY` (para validar el login). El frontend llama a
`/api/ai` (mismo origen) con el access token de Supabase; las claves nunca salen del servidor.

### Migración del frontend
Reapuntar las llamadas de IA actuales (que van a `supabase.co/functions/v1/...`) a `/api/ai`
con el `task` correspondiente. Se puede hacer feature por feature (empezando por el chat).
