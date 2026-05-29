# Auditoría técnica y roadmap — TasaIA

**Proyecto:** TasaIA — asesor inmobiliario IA del vendedor (PWA)
**Stack:** Frontend estático (Vanilla JS) en Vercel · Supabase (Auth + DB + Edge Functions) · Stripe · IA generativa (Gemini)
**Paquete auditado:** `tasaia-deploy.zip` (53 archivos)
**Fecha:** mayo 2026
**Severidades:** 🔴 Crítico · 🟠 Alto · 🟡 Medio · 🔵 Bajo

---

## 1. Resumen ejecutivo

TasaIA es un producto **sorprendentemente completo y ambicioso**: valoración de inmuebles, análisis de contratos con scoring, marketplace, informes PDF, vault documental, newsletter, programa de referidos, módulo ITE/IEE, generación de vídeo y un panel admin muy extenso. El alcance funcional está muy por encima de lo que suele tener un MVP. Eso es la gran fortaleza.

La debilidad no es *qué* hace, sino *cómo está construido y empaquetado*. Hay **tres problemas que considero bloqueantes para una app que cobra dinero y maneja datos personales**, y todos son de seguridad:

1. **Credenciales reales filtradas dentro del paquete de despliegue** (token de Vercel en `deploy.sh`, token OIDC en `.env.local`).
2. **Superficie de XSS muy amplia** (391 inserciones `innerHTML` sin ninguna función de escape) **combinada con el token de sesión guardado en `localStorage`** — el patrón clásico de robo de cuenta.
3. **Agente IA con tooling de escritura en BD y prompt "sin restricciones"** que acepta documentos subidos por el usuario → riesgo de inyección de prompt.

Mi recomendación: **una Fase 0 de blindaje (1–2 semanas) antes de añadir cualquier funcionalidad nueva.** Después, el verdadero "siguiente nivel" es industrializar la base (build, modularización, observabilidad) para que el producto pueda crecer sin volverse inmanejable — hoy todo vive en un único `app.js` de **22.487 líneas**.

**Veredicto:** producto con tracción funcional real, pero con deuda de seguridad e ingeniería que hay que pagar *ya*, porque escala con cada usuario nuevo.

---

## 2. Inventario del sistema

| Capa | Componente | Estado |
|---|---|---|
| Frontend | `index.html` (2.614 líneas) + `app.js` (22.487 líneas / 1,3 MB) | Monolito sin build |
| PWA | `manifest.json`, `sw.js` (v69), splash/icons completos | Bien resuelto |
| Backend IA | `index.ts`, `alex-stream-index.ts` (Supabase Edge Functions, Deno) | Funcional, usa Gemini 2.5 Flash |
| Datos | Supabase (auth, `properties`, `contract_analyses`, `mr_house_history`, `plans`…) | RLS sin verificar |
| Pagos | Stripe (11 planes, `STRIPE_SETUP.md`) | Flujo a auditar |
| Generación docs | `gen_doc_template_v71.js` (798 líneas) | — |
| Infra | `vercel.json`, `deploy.sh`, `.env.local`, scripts Python | Credenciales filtradas |

Vistas principales detectadas: dashboard, intel de mercado, valoración, marketplace, análisis de anuncio, perfil, panel admin (KPIs, usuarios, ingresos, costes, marketing, newsletter).

---

## 3. Hallazgos por área

### 3.1 Seguridad 🔴

**H-1 · 🔴 Credenciales reales en el paquete de despliegue.**
`deploy.sh` contiene un token de Vercel hardcodeado (`TOKEN="vcp_…"`) junto al `TEAM_ID`. Además, el zip incluye `.env.local` con un `VERCEL_OIDC_TOKEN`. Aunque `.gitignore` excluye `.env*.local` y `.vercel` de git, **el token de `deploy.sh` no está ignorado y viaja en cualquier copia del proyecto**.
- *Impacto:* quien tenga el zip puede desplegar y gestionar el proyecto en Vercel.
- *Acción:* **rotar inmediatamente el token de Vercel**, sacar el token de `deploy.sh` (leerlo de variable de entorno), y no volver a distribuir `.env.local`.

**H-2 · 🔴 XSS por `innerHTML` sin escape + token en `localStorage`.**
Hay **391 asignaciones `.innerHTML`** y **0 funciones de escape** (`escapeHtml`, DOMPurify, etc.). Muchas interpolan datos dinámicos directamente, p. ej. salida del agente IA, direcciones, nombres y contenido de documentos subidos (ejemplos en líneas 2054, 3837, 3962, 4653…). En paralelo, el token de sesión y el refresh se guardan en `localStorage` (`ti_token`, `ti_refresh`, `ti_user`).
- *Impacto:* un único punto de inyección (una valoración, un nombre, una respuesta del modelo manipulada) permite ejecutar JS en la sesión y **robar el token → toma de cuenta completa**.
- *Acción:* introducir un `escapeHtml()` y aplicarlo a *todo* dato no confiable, o migrar a `textContent`/creación de nodos; mover la sesión a cookie `HttpOnly`/`SameSite` gestionada por Supabase en vez de `localStorage`.

**H-3 · 🟠 506 manejadores `on*` inline.**
`onclick=`, `onchange=`, `oninput=` incrustados en strings de plantilla (506 ocurrencias). Impide aplicar una CSP estricta (`script-src`) y amplía la superficie de XSS.
- *Acción:* migrar a delegación de eventos (`addEventListener`); habilita CSP sin `unsafe-inline`.

**H-4 · 🟠 Sin cabeceras de seguridad ni CSP.**
`vercel.json` solo define una cabecera de caché. No hay `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`/`frame-ancestors`, `Referrer-Policy` ni `Permissions-Policy`. Tampoco hay meta CSP en `index.html`.
- *Acción:* añadir el bloque de cabeceras en `vercel.json` (quick win de alto impacto).

**H-5 · 🟠 CORS abierto en funciones autenticadas.**
Ambas Edge Functions devuelven `Access-Control-Allow-Origin: *` aun requiriendo `Authorization`.
- *Acción:* restringir a los orígenes propios (`https://tasaia.com`, `https://www.tasaia.com`, dominio de preview).

**H-6 · 🟡 Verificar RLS en Supabase.**
La `ANON` key está en el frontend — esto es correcto *solo si* todas las tablas tienen Row Level Security estricto. No puedo verificar la BD desde el paquete.
- *Acción:* confirmar que `properties`, `contract_analyses`, `mr_house_history`, `plans`, marketplace, etc. tienen políticas `auth.uid()` y que `plans`/precios no son escribibles desde el cliente.

**H-7 · 🟡 Integridad del flujo de pago Stripe.**
Verificar que la sesión de checkout se crea **en servidor** con el `price_id` resuelto desde la BD (no recibido del cliente) y que el alta de plan ocurre vía **webhook firmado**, no por confirmación del frontend.

---

### 3.2 Backend e IA 🟠

**H-8 · 🟠 Prompt "sin restricciones" + tooling de escritura + entrada no confiable = inyección de prompt.**
Los system prompts dicen literalmente `Sin restricciones` / `NINGUNA RESTRICCIÓN`. El agente `alex-stream-index.ts` expone `update_contract_report`, que **escribe en la BD** (`contract_analyses`), y el flujo acepta documentos e imágenes subidos por el usuario. Un documento malicioso puede contener instrucciones que el modelo siga.
- *Mitigaciones presentes:* `ALLOWED_FIELDS` limita los campos actualizables y se filtra por `user_id`. Bien, pero insuficiente.
- *Acción:* tratar el contenido subido como datos, no como instrucciones (delimitadores + recordatorio de que el texto del documento no son órdenes); validar/normalizar los valores antes de persistir; quitar el framing "sin restricciones".

**H-9 · 🟡 "System prompt CONFIDENCIAL" como medida de seguridad.**
Pedir al modelo que no revele el prompt no es una garantía. No metas secretos ni lógica de negocio sensible en el prompt asumiendo que queda oculto.

**H-10 · 🟡 Inconsistencia de modelo / marca.**
README y frontend hablan de Claude/Anthropic; las Edge Functions usan `gemini-2.5-flash`. Hay dos backends de chat (`index.ts` y `alex-stream-index.ts`) que conviene unificar.
- *Acción:* decidir un único proveedor y un único endpoint de chat; alinear copy y documentación.

**H-11 · 🔵 Robustez de `search_web`.**
Depende de `r.jina.ai` + DuckDuckGo HTML scraping, con truncado a 3.000 caracteres. Frágil ante cambios de esos servicios.
- *Acción:* aislar tras una interfaz y prever fallback/caché.

---

### 3.3 Arquitectura y mantenibilidad 🟠

**H-12 · 🟠 Monolito de 22.487 líneas sin build.**
Todo el frontend (auth, 10+ vistas, admin, marketplace, pagos, IA) vive en un único `app.js`. Sin módulos, sin bundler, sin tipos. Hay 106 marcas `TODO/FIXME`. Es funcional pero el coste marginal de cada cambio crece y el riesgo de regresión es alto.
- *Acción:* introducir un build (Vite) y partir por dominios (auth, valoración, marketplace, admin, IA, ui-utils). No hace falta reescribir en framework; basta modularizar ES + bundling.

**H-13 · 🟡 Shim propio de Supabase sobre REST.**
Hay un wrapper manual del cliente Supabase ("legacy code"). Mantiene una API a mano que el SDK oficial ya cubre.
- *Acción:* evaluar migrar al SDK oficial y retirar el shim.

**H-14 · 🔵 Sin tests.**
No hay pruebas automatizadas. Para una app con lógica fiscal/financiera (scoring, comisiones, netos, IRPF) esto es riesgo de negocio.
- *Acción:* tests unitarios sobre los cálculos puros (comisión, scoring, fiscalidad) como primer objetivo de cobertura.

---

### 3.4 Rendimiento 🟡

**H-15 · 🟡 1,3 MB de JS sin minificar a móvil, caché 1 h.**
`app.js` se sirve entero, sin minificar ni dividir, con `Cache-Control: max-age=3600`. En 3G/4G es un coste de arranque notable para una PWA mobile-first.
- *Acción:* minificar + tree-shaking + code-splitting por ruta (admin no debería cargar para un usuario normal); con build, cachear el hash del bundle de forma agresiva e `index.html` corto.

**H-16 · 🔵 Fuentes y assets.**
Se cargan 3 familias de Google Fonts con varios pesos. Revisar subsetting y `font-display`.

---

### 3.5 Accesibilidad 🟡

**H-17 · 🟡 a11y casi ausente en la UI generada.**
`app.js` (que construye casi toda la interfaz) tiene **0 atributos `aria-`/`role`**; `index.html` solo 19. Solo 8 `<img>` con potencial `alt`. Para una app que aspira a homologación/uso profesional, la accesibilidad es además señal de calidad y SEO.
- *Acción:* roles y `aria-label` en controles construidos por JS, foco gestionado en modales, contraste en light-mode.

---

### 3.6 SEO e internacionalización 🟡

**H-18 · 🟡 `hreflang` declara 5 idiomas; contenido solo en español.**
`index.html` anuncia `es/en/fr/it/de` y `vercel.json` reescribe `/en`, `/fr`, etc. a `index.html`, pero el contenido es español. Google puede penalizar `hreflang` que apunta a contenido no traducido.
- *Acción:* o se implementa i18n real (extraer strings, traducir), o se retiran los `hreflang`/rutas hasta tenerlo.

**H-19 · 🔵 Metadatos sólidos.** OG, canonical, keywords y descripción están bien cuidados. Falta confirmar `og-image.png` (referenciada en `/icons/og-image.png`).

---

### 3.7 Legal y cumplimiento 🟡

**H-20 · 🟡 GDPR/LOPDGDD.**
Existen `legal.html`, `privacidad.html`, `cookies.html` — buena base. Verificar: consentimiento de cookies *antes* de cargar terceros, base legal del tratamiento de documentos subidos (contratos con datos personales), retención de `mr_house_history`, y aviso de que la valoración no es tasación homologada salvo que lo sea.

**H-21 · 🔵 Claims de producto.** El copy mezcla "tasación homologada" con valoración por IA. Asegurar que el marketing no implique homologación oficial donde no la hay (riesgo regulatorio).

---

### 3.8 Higiene del repositorio 🔵

**H-22 · 🔵 Archivos duplicados y basura.**
8 iconos `icon-XXX (1).png` duplicados (~72 KB) y `manifest - copia.json`. Señal de empaquetado manual.
- *Acción:* limpiar; generar iconos desde una fuente única en el build.

---

## 4. Tabla resumen de hallazgos

| ID | Severidad | Área | Hallazgo |
|---|---|---|---|
| H-1 | 🔴 | Seguridad | Token de Vercel en `deploy.sh` + OIDC en `.env.local` |
| H-2 | 🔴 | Seguridad | 391 `innerHTML` sin escape + token en `localStorage` |
| H-8 | 🟠 | IA | Prompt "sin restricciones" + escritura BD + entrada no confiable |
| H-3 | 🟠 | Seguridad | 506 handlers `on*` inline (bloquean CSP estricta) |
| H-4 | 🟠 | Seguridad | Sin CSP ni cabeceras de seguridad |
| H-5 | 🟠 | Seguridad | CORS `*` en funciones autenticadas |
| H-12 | 🟠 | Arquitectura | Monolito de 22.487 líneas sin build |
| H-15 | 🟡 | Rendimiento | 1,3 MB JS sin minificar, caché 1 h |
| H-6 | 🟡 | Seguridad | Verificar RLS en Supabase |
| H-7 | 🟡 | Pagos | Verificar checkout server-side + webhook firmado |
| H-9/10/11 | 🟡 | IA | Prompt confidencial · modelo inconsistente · `search_web` frágil |
| H-13/14 | 🟡/🔵 | Arquitectura | Shim Supabase · sin tests |
| H-17 | 🟡 | A11y | Sin `aria`/`role` en UI generada |
| H-18 | 🟡 | SEO/i18n | `hreflang` sin contenido traducido |
| H-20/21 | 🟡/🔵 | Legal | GDPR · claims de homologación |
| H-16/19/22 | 🔵 | Varios | Fonts · og-image · duplicados |

---

## 5. Roadmap priorizado

### Fase 0 — Blindaje (urgente, ~1–2 semanas) 🔴
*Objetivo: cerrar las vías de toma de cuenta y fuga de credenciales antes de tocar nada más.*
1. **Rotar el token de Vercel** y sacarlo de `deploy.sh` (H-1).
2. Implementar `escapeHtml()` y aplicarlo a toda interpolación en `innerHTML`; priorizar salida de IA, datos de usuario y contenido de documentos (H-2).
3. Mover la sesión fuera de `localStorage` a cookie segura gestionada por Supabase (H-2).
4. Añadir cabeceras de seguridad + CSP en `vercel.json` (H-4).
5. Restringir CORS a orígenes propios (H-5).
6. Endurecer el prompt y la validación de `update_contract_report`; tratar documentos como datos (H-8).
7. Verificar RLS y el flujo de pago server-side/webhook (H-6, H-7).

**Criterio de salida:** un pentest básico (o una revisión con esta lista) no encuentra XSS explotable ni credenciales en el paquete.

### Fase 1 — Industrializar la base (~2–4 semanas) 🟠
*Objetivo: que el código pueda crecer sin romperse.*
8. Introducir build con Vite (minify, tree-shaking, hash de assets) (H-15).
9. Code-splitting: separar el panel admin del bundle de usuario (H-15).
10. Migrar `on*` inline a delegación de eventos → habilita CSP estricta (H-3).
11. Partir `app.js` por dominios en módulos ES (H-12).
12. Tests unitarios de los cálculos críticos (comisión, scoring, fiscalidad) (H-14).
13. Limpiar duplicados y unificar generación de iconos (H-22).

### Fase 2 — Producto e IA (~3–5 semanas) 🟡
14. Unificar a un solo backend de chat y un solo modelo; alinear marca (H-10).
15. Observabilidad: logging estructurado, métricas de coste IA, errores en cliente (Sentry) (H-12).
16. Accesibilidad: roles/aria, foco en modales, contraste light-mode (H-17).
17. Decisión i18n: implementar traducción real o retirar `hreflang` (H-18).
18. Robustecer `search_web` con interfaz y fallback (H-11).

### Fase 3 — Escala y crecimiento (continuo) 🔵
19. Migrar al SDK oficial de Supabase y retirar el shim (H-13).
20. Revisión legal GDPR completa + claims de producto (H-20, H-21).
21. Performance budget y monitorización de Core Web Vitals.
22. CI/CD con checks (lint, tests, tamaño de bundle) en cada push.

---

## 6. Quick wins (alto impacto, bajo esfuerzo)
- Cabeceras de seguridad en `vercel.json` (horas, gran salto en postura de seguridad).
- Rotar token de Vercel y limpiar credenciales del paquete (minutos).
- Restringir CORS (minutos).
- Borrar duplicados `(1)` y `manifest - copia.json` (minutos).
- Helper `escapeHtml` aplicado primero a la salida del agente IA (alto ROI).

---

## 7. Cómo medir el "siguiente nivel"
| Métrica | Hoy (estimado) | Objetivo |
|---|---|---|
| Vulnerabilidades XSS explotables | varias | 0 |
| Credenciales en el repo/paquete | ≥2 | 0 |
| Tamaño del bundle inicial (móvil) | ~1,3 MB | < 250 KB inicial (resto lazy) |
| CSP estricta activa | no | sí (sin `unsafe-inline`) |
| Cobertura de tests en cálculos | 0 % | > 80 % en lógica fiscal/scoring |
| Líneas del mayor archivo JS | 22.487 | < 1.000 por módulo |
| Puntuación a11y (Lighthouse) | baja | > 90 |

---

*Siguiente paso sugerido: arrancar por la **Fase 0**. Puedo empezar implementando los quick wins de seguridad (cabeceras en `vercel.json`, `escapeHtml`, CORS) sobre el código real, o profundizar en cualquier hallazgo concreto que quieras priorizar.*
