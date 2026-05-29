# TasaIA

Asesor inmobiliario IA del vendedor — PWA mobile-first.
**Stack:** Frontend estático (Vanilla JS, sin framework) · Supabase (Auth + DB + Edge Functions) · Stripe · IA generativa.

> Este repositorio es el resultado de refactorizar el monolito original
> (un único `app.js` de ~22.500 líneas + JS/CSS incrustado en `index.html`)
> en una estructura modular por carpetas con un paso de build, **sin cambiar
> el comportamiento de la aplicación**. Ver [`ARCHITECTURE.md`](./ARCHITECTURE.md).

---

## Estructura

```
tasaia/
├── src/
│   ├── index.html          # Shell HTML (sin <style> ni <script> inline)
│   ├── styles/main.css      # CSS extraído del <style> original
│   ├── boot/                # Scripts de arranque (antes inline en index.html)
│   └── app/                 # Lógica de la app, partida por dominios:
│       ├── core/            #   config, auth, navegación, UI, utils (escapeHtml)
│       ├── ai/              #   agente Mr. House, extracción de documentos
│       ├── valuation/       #   valoración, calculadora, ITE/IEE, exteriores
│       ├── marketplace/     #   listings, marketplace
│       ├── analysis/        #   análisis de anuncios, informes, historial
│       ├── user/            #   perfil, precios, referidos, vault, portales
│       ├── admin/           #   panel admin, newsletter, analytics
│       ├── growth/          #   Creatify, redes sociales
│       └── misc/            #   secciones varias
├── public/                  # Estáticos servidos tal cual (icons, splash, sw.js,
│                            # manifest.json, páginas legales)
├── supabase/functions/      # Edge Functions (Deno)
│   ├── mr-house/            #   chat IA (antes index.ts)
│   └── mr-house-stream/     #   chat IA con streaming (antes alex-stream-index.ts)
├── scripts/                 # deploy.sh, comprobaciones, scripts de datos (Python)
├── tools/                   # plantillas auxiliares (gen_doc)
├── build/                   # build.mjs + manifest.json (orden de ensamblado)
├── vercel.json              # rutas + cabeceras de seguridad + caché
└── package.json
```

---

## Desarrollo

```bash
npm install          # instala esbuild
npm run build:dev    # build sin minificar (legible) -> dist/
npm run dev          # build dev + servidor local en http://localhost:3000
```

## Build de producción

```bash
npm run build        # minifica (whitespace+sintaxis) -> dist/
```

El build concatena los módulos de `src/app/` en `dist/app.js` (en el orden de
`build/manifest.json`), copia los scripts de `src/boot/` a `dist/boot/`, mueve los
estáticos de `public/` y genera `dist/index.html`. **La salida `dist/` no se
versiona** (está en `.gitignore`); se regenera con `npm run build`.

> **Importante:** la minificación NO renombra identificadores de nivel superior,
> porque la app usa 506 manejadores inline (`onclick="fn()"`) que referencian
> funciones globales por nombre. Ver `ARCHITECTURE.md` para el plan de migración.

## Despliegue (Vercel)

Vercel ejecuta `npm run build` y sirve `dist/` automáticamente (configurado en
`vercel.json`). Para el script manual:

```bash
export VERCEL_TOKEN="tu_token"   # NUNCA hardcodear el token
./scripts/deploy.sh
```

## Backend (Supabase Edge Functions)

```bash
supabase functions deploy mr-house
supabase functions deploy mr-house-stream
```
Variables necesarias: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`.

---

## Seguridad — cambios aplicados en esta refactorización

- ❌ **Token de Vercel hardcodeado** retirado de `deploy.sh` (ahora vía `$VERCEL_TOKEN`).
  **→ Rota ese token en Vercel; el anterior estuvo expuesto.**
- ❌ `.env.local` ya no se incluye y `.gitignore` cubre `.env*`, `*.local`, `.vercel/`.
- ✅ Cabeceras de seguridad en `vercel.json` (HSTS, X-Content-Type-Options,
  X-Frame-Options, Referrer-Policy, Permissions-Policy).
- ✅ **CSP en modo Report-Only** (no bloquea; registra violaciones). Una vez
  verificado en producción, cambiar `Content-Security-Policy-Report-Only` por
  `Content-Security-Policy` para activarla.
- ✅ CORS de las Edge Functions restringido a una allowlist de orígenes.
- ✅ Helper `escapeHtml()` disponible globalmente (`src/app/core/_00-utils.js`).

### Pendiente (no incluido aquí — requiere revisión cuidadosa)
- Aplicar `escapeHtml()` a las ~391 inserciones `innerHTML` con datos no confiables.
- Mover el token de sesión de `localStorage` a cookie `HttpOnly`.
- Migrar los 506 handlers inline a `addEventListener` → permite CSP sin `unsafe-inline`.
- Verificar RLS en Supabase y el flujo de pago (checkout server-side + webhook firmado).

Ver `AUDITORIA_TASAIA.md` para el detalle y el roadmap completo.
