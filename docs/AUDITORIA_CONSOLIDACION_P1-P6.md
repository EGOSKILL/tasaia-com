# TasaIA — Auditoría de consolidación (P1 / P2 / P3)

> **Orden recibida:** detener nuevas funcionalidades y auditar código, arquitectura,
> base de datos, Edge Functions, Stripe, Supabase, seguridad y rendimiento, con un
> plan priorizado. **Objetivo: plataforma estable, mantenible y escalable antes de
> seguir construyendo.**

**Método:** análisis estático del frontend (`app.js` 22.487 líneas + `index.html`)
y del backend disponible. Todo dato lleva su evidencia.
**Límite:** no tengo acceso a la base de datos en vivo ni al código de la mayoría de
Edge Functions; para esa parte entrego el script `scripts/supabase_audit.sql` y marco
qué falta confirmar.

---

## Resumen ejecutivo — los 4 hallazgos que mandan

1. 🔴 **El backend no está en control de versiones.** El frontend invoca **~55 Edge
   Functions**, pero el repositorio solo contenía el código de **2** (y una de ellas,
   `index.ts`, ni se usa). El backend real vive únicamente en Supabase, sin git, sin
   revisión, sin historial. Esto es el mayor riesgo de mantenibilidad del proyecto.
2. 🟠 **Sprawl de versiones.** Hay funciones `-v2`, `-v6`, y **dos** funciones de pago
   (`create-checkout` y `checkout-v2`). El patrón sugiere muchas versiones antiguas
   desplegadas y muertas. Hay que inventariar lo desplegado vs lo llamado y borrar.
3. 🟡 **Duplicación dentro del frontend.** 14 funciones definidas varias veces
   (`fmtEur` ×4, `fmtE` ×5…), ~21 funciones sin uso, un bloque de landing duplicado y
   81 variables globales (2 sin uso alguno). Complejidad eliminable sin perder nada.
4. 🟢 **La seguridad base es BUENA.** No hay ninguna API key privada en el frontend y
   **todas** las operaciones sensibles (IA, pagos, email, subida de archivos) pasan por
   Edge Functions. Quedan dos cosas por confirmar contra la BD: RLS y el webhook de Stripe.

La buena noticia: el producto está mejor arquitecturado de lo que parecía en seguridad.
El trabajo de consolidación es sobre todo **eliminar duplicación/versiones muertas y
poner el backend bajo control de versiones**, no reescribir.

---

## P1 — Reducción de complejidad (sin perder funcionalidad)

### 1.1 Funciones duplicadas — 🟠
14 nombres definidos más de una vez en `app.js`:

| Función | Veces | Líneas (muestra) | Riesgo |
|---|---|---|---|
| `fmtE` | 5 | 6445, 6866, 7783, 13676, 21438 | formateadores copiados |
| `fmtEur` | 4 | 94, 1398, 9996, 22177 | idem |
| `fmt` / `fmtP` | 3 | 9995… / 6446… | idem |
| `fmtPct` | 2 | 88, 11537 | idem |
| `calcExteriorWeighted` | 2 | 4073, 5298 | ⚠ **cálculo** duplicado: pueden divergir |
| `initExteriorRows` | 2 | 4075, 4259 | lógica duplicada |
| `switchAuthTab`, `smoothScroll`, `switchLdTab`, `ldScrollToForm`, `switchLdProfile` | 2 | ~574/1518/1529… y **~21157–21203** | bloque de landing duplicado |
| `set`, `get` | 2 | — | nombres genéricos, riesgo de colisión |

**Acción:** consolidar todos los formateadores en un único `format.js` (un solo
`fmtEur`, `fmtPct`, etc.). Unificar `calcExteriorWeighted`/`initExteriorRows` en una sola
implementación del motor de exteriores. El cúmulo de redefiniciones alrededor de la
**línea 21.157–21.203** apunta a un bloque de landing pegado dos veces: revisar y borrar.

### 1.2 Código muerto — 🟡
**21 funciones** sin ninguna referencia fuera de su definición (candidatas; confirmar que
no se invocan por `window[...]` dinámico). Primeras: `buildLangMenu`, `selectType`,
`notifyValuationDone`, `notifyAnalysisDone`, `cleanupMrHousePopup`, `actionBtn`,
`actionCardPro`, `toggleS1Exterior`, `toggleDocGuide`, `addExteriorRow`, `openNews`,
`showMrHouseTip`, `renderDocUploader`, `showInquilinoTip`, `renderCostsKPIs`…

**Backend muerto:** `index.ts` (chat no-stream con Gemini) **no lo llama el frontend**
(usa `alex-stream`, 5 referencias; `mr-house`/`chat`/`gemini`, 0). Es un backend
predecesor → eliminar.

### 1.3 Variables globales innecesarias — 🟡
**81 globales** a nivel raíz. **2 con 0 usos** (`EXT_NOTES` L4096, `_vaultUploading`
L15594) → borrar ya. **29 con ≤2 usos** → encapsular dentro de su módulo en vez de vivir
en el ámbito global (reduce acoplamiento y colisiones).

### 1.4 Pantallas huérfanas — 🟡 (matización)
El análisis marcó 9 `case` de vista no alcanzados por `navigate()` (`campaigns`,
`compose`, `contacts`, `listings`, `operations`, `revenue`, `subscribers`, `templates`,
`newsletter`). **No son huérfanas reales:** son sub-pestañas del panel admin que se
activan por otro mecanismo (tabs internos), no por `navigate()`. Lo dejo como *falso
positivo verificado*, pero conviene unificar el sistema de navegación (hoy conviven
`navigate()` + tabs ad-hoc).

### 1.5 Cuellos de botella — 🟡
| Señal | Valor | Comentario |
|---|---|---|
| `innerHTML =` | 391 | construye casi toda la UI por strings (coste de parseo + riesgo XSS) |
| handlers inline `on*` | 507 | impiden CSP estricta y minificado por identificadores |
| `addEventListener` | 9 | casi no se usa delegación de eventos |
| `fetch()` / `await` | 67 / 305 | sin `await` dentro de bucles detectado (✓ no hay N+1 obvio) |
| bundle `app.js` | 1,3 MB | sin code-splitting; admin se carga para todos |

**Acción:** el gran cuello no es CPU sino **arquitectura de render**. Migrar de
`innerHTML`+inline a plantillas + delegación de eventos habilita: CSP estricta,
minificado real y code-splitting (separar admin del bundle de usuario).

### Plan P1
1. `format.js` único + borrar formateadores duplicados.
2. Unificar `calcExteriorWeighted`/`initExteriorRows`.
3. Eliminar el bloque de landing duplicado (~L21157–21203) y `index.ts`.
4. Borrar las 21 funciones muertas (tras confirmar) y las 2 globales sin uso.
5. Encapsular globales de bajo uso.

---

## P2 — Modularización (6 módulos aislados)

La división física por carpetas ya está hecha (refactor anterior). El siguiente paso es
agrupar por **dominio de negocio** con fronteras claras. Mapa propuesto:

| Módulo | Contenido | Edge Functions asociadas |
|---|---|---|
| **Core** | auth, usuarios, permisos, navegación, UI, utils | `user-plan`, `impersonate`, `verify-professional` |
| **IA (Alex)** | agente, prompts, historiales, extracción docs | `alex-stream`, `alex-feedback`, `alex-improvements`, `extract-doc-v2`, `cadastre-autofill` |
| **Valoraciones** | motor de tasación, exteriores, ITE, informes PDF | `valuation-engine-v2`, `valuation-v6`, `homologated-valuation`, `analyze-exterior-v2`, `technical-v2`, `building-v2`, `location-v2`, `community-risk`, `ite-check`, `generate-pdf`, `generate-full-report` |
| **CRM** | leads, alertas, email/newsletter | `buy-lead`, `buyer-profile`, `calculate-intent-score`, `send-email`, `newsletter-send`, `admin-email-broadcast`, `email-reengagement` |
| **Facturación** | Stripe, suscripciones, planes, créditos | `create-checkout` / `checkout-v2` ⚠, `redeem-promo`, `admin-promo` |
| **Marketing** | campañas, portales, anuncios, marketplace | `marketplace`, `marketing`, `portales`, `portal-visits`, `curated-listings`, `intel-listings`, `analyze-listing-v2`, `news-feed`, `creatify-agent` |

**Aislamiento real** = (1) cada módulo expone una API interna y no toca el estado de
otro; (2) el estado global compartido (81 vars) se reparte por módulo; (3) los handlers
inline se sustituyen por delegación para poder cargar módulos de forma diferida.

---

## P3 — Base de datos y Edge Functions

### 3.1 Mapa inferido del código (lo que el frontend toca)
- **~35 tablas** referenciadas, entre ellas: `properties`, `valuations`, `valuation_v2`,
  `valuation_adjustments`, `valuation_scores`, `contract_analyses`, `mr_house_history`,
  `appraiser_requests`, `lead_purchases`, `lead_invoices`, `lead_packs`, `lead_credits`,
  `buyer_profiles`, `user_intent_scores`, `intent_events`, `intent_score_history`,
  `doc_credits`, `doc_upload_packs`, `document_extractions`, `property_exterior_spaces`,
  `ite_iee_records`, `ite_sources`, `rental_price_index`, `rental_regulations`,
  `microzone_prices`, `email_subscribers`, `email_preferences`, `plans`,
  `professional_verifications`, `marketplace_leads`, `property_listings`,
  `listing_analyses`, `sale_operations`, `project_costs`, `analytics_sessions`,
  `portal_sources`.
- **~55 Edge Functions** (lista completa en el anexo del análisis).
- **2 buckets de Storage:** `legal-documents`, `creatify-assets`.

### 3.2 Redundancias detectadas
- 🟠 **`valuations` vs `valuation_v2`** ambas referenciadas → migración v1→v2 a medio
  hacer. Decidir cuál es la buena y migrar/eliminar la otra.
- 🟠 **Sprawl de versiones en Edge Functions** (`-v2`, `-v6`, `create-checkout` +
  `checkout-v2`). Casi seguro hay versiones antiguas desplegadas y muertas.
- 🔴 **Backend sin git.** Solo 2 de ~55 funciones tenían código en el repo.

### 3.3 Lo que falta (necesita la BD)
No puedo ver desde el código: triggers, políticas RLS, columnas sin uso, tablas vacías,
ni qué funciones están realmente desplegadas. **Ejecuta `scripts/supabase_audit.sql`**
(devuelve tablas+RLS, políticas, columnas, triggers, RPC, buckets y tablas legacy) y
`supabase functions list`, y con eso cierro el mapa y la verificación de RLS.

### Plan P3
1. Volcar TODO el código de Edge Functions a `supabase/functions/` y commitearlo.
2. `supabase functions list` vs lista de funciones llamadas → borrar las muertas.
3. Resolver `valuations`/`valuation_v2` y consolidar `create-checkout`/`checkout-v2`.
4. Con el SQL: eliminar tablas vacías/legacy y columnas sin uso; normalizar lo que proceda.

---

## P4 — Seguridad (verificación)

### ✅ Verificado correcto en el frontend
- **Sin API keys privadas:** 0 coincidencias de `sk-ant-`, `sk_live/test_`,
  `service_role`, `AIza…`, `GEMINI_API_KEY` en `app.js`+`index.html`.
- **Sin llamadas directas a terceros:** 0 referencias a `api.anthropic.com`,
  `generativelanguage.googleapis.com`, `api.openai.com`, `api.stripe.com` desde el
  frontend. Todo va por Edge Functions. **Arquitectura correcta.**
- **Pagos server-side:** `checkout()` llama a una Edge Function que devuelve
  `checkout_url` (sesión de Stripe creada en servidor); el secreto de Stripe no toca el
  cliente. ✅
- **Subida de archivos** vía `upload-image` / `extract-doc-v2` / `document-vault`. ✅
- URL de Supabase y **anon key** públicas: normal y esperado.

### ⏳ Pendiente de confirmar contra la BD
- 🔴 **RLS en TODAS las tablas** (consulta 1 del SQL: cualquier tabla con
  `rls_activado = false` es un agujero, porque la anon key es pública).
- 🟠 **Webhook de Stripe firmado** que active el plan tras el pago (no por confirmación
  del frontend), y consolidar las **dos** funciones de checkout.
- 🟠 **Buckets de Storage**: que `legal-documents` no sea público (consulta 6).
- 🟡 **`impersonate`**: función sensible (suplantar usuarios) — revisar que valide rol admin.

---

## P5 — Sistema de IA (propuesta, NO construir aún)

De acuerdo en que aquí está el valor. Pero según la orden, primero estabilizar. Dejo la
**arquitectura objetivo** para cuando P1–P4 estén cerrados:

- **Capas de memoria** (tablas dedicadas + recuperación por contexto):
  usuario (preferencias, historial), propiedades, zonas/barrios, valoraciones previas.
- **Capacidades del agente** como herramientas (function-calling) con esquema validado:
  analizar vivienda, comparar barrios, calcular rentabilidad, detectar oportunidades,
  generar informe. Hoy el agente ya tiene `search_web` y `update_contract_report`; el
  patrón se extiende.
- **Unificar proveedor/modelo** (hoy Gemini en backend pese a la marca Claude) y un único
  endpoint de chat (`alex-stream`).
- Tratar documentos subidos como **datos, no instrucciones** (anti prompt-injection) y
  retirar el framing "sin restricciones".

## P6 — SEO programático (después)
Páginas generadas por ciudad/barrio/calle, comparativas comprar-vs-alquilar e histórico
de precios. Alto potencial de tráfico, pero **depende de tener BD y datos consolidados**
(P3) para no generar páginas vacías o duplicadas que penalicen. Va al final.

### Lo que NO se prioriza (confirmado)
Iconos, splash, animaciones, más planes, más idiomas, más pantallas.

---

## Prioridades consolidadas

### 🔴 P1 — Estabilidad y seguridad (ya)
- Verificar **RLS en todas las tablas** (SQL consulta 1) — bloqueante.
- **Backend a git**: volcar las ~55 Edge Functions a `supabase/functions/`.
- Consolidar las **dos funciones de checkout** y confirmar **webhook de Stripe firmado**.
- Aplicar `escapeHtml()` a las `innerHTML` con datos de IA/usuario (helper ya disponible).
- Activar la CSP (hoy en Report-Only) una vez validada.
- Rotar credenciales expuestas (token de Vercel ya retirado del repo).

### 🟠 P2 — Mantenibilidad
- Eliminar duplicados (formateadores, motor de exteriores, bloque de landing) y `index.ts`.
- Borrar funciones muertas (21) y globales sin uso; encapsular globales de bajo uso.
- Inventariar y **borrar Edge Functions muertas** (versiones viejas).
- Modularización por los 6 dominios; migrar handlers inline → delegación de eventos.

### 🟡 P3 — Escalabilidad
- Normalizar BD (resolver `valuations`/`valuation_v2`, tablas vacías, columnas sin uso).
- Code-splitting (admin fuera del bundle de usuario) + minificado por identificadores.
- Tests sobre la lógica crítica (comisión, scoring, fiscalidad, rentabilidad).
- **Solo entonces:** evolución del agente IA (P5) y SEO programático (P6).

---

*Para cerrar P3/P4 necesito la salida de `scripts/supabase_audit.sql` y de
`supabase functions list`. Con eso te doy el mapa de BD definitivo y la verificación
de RLS tabla por tabla.*
