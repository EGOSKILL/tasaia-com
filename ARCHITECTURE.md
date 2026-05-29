# Arquitectura

## De monolito a módulos

El proyecto partía de:
- `app.js` — un único fichero de **22.487 líneas / 1,3 MB** con toda la lógica.
- `index.html` — con un `<style>` de ~1.200 líneas y **5 bloques `<script>` inline**.

Ahora el **código fuente** está separado por dominios en `src/`, pero el
**resultado servido** sigue siendo equivalente al original. Esto es deliberado:
el código original depende de dos cosas que impiden una modularización ES "pura"
de un solo paso:

1. **Ámbito global compartido.** Las funciones se llaman entre sí por nombre
   global (no mediante `import`/`export`). Partirlas en módulos ES exigiría
   resolver cada referencia cruzada en un `import`, lo que no es automatizable
   con garantías sobre 22k líneas.
2. **506 manejadores inline** (`onclick="fn()"`, `onchange=…`) en el HTML
   generado. Estos requieren que las funciones existan en el ámbito global y con
   su nombre original.

### Estrategia adoptada: "split físico + reensamblado en un único ámbito"

- El código se divide en ficheros por dominio (`src/app/<dominio>/NN-*.js`).
  El prefijo numérico `NN` preserva el **orden global original**.
- `build/build.mjs` concatena esos ficheros (en el orden de `build/manifest.json`)
  en un único `dist/app.js`. Al compartir ámbito, las llamadas por nombre global
  siguen funcionando exactamente igual.
- Los scripts inline de `index.html` se extrajeron a `src/boot/` y se cargan como
  `<script src>` **en su posición original**, preservando el orden de ejecución
  respecto a `app.js`.
- La integridad se verifica en el build: la concatenación de las secciones
  reproduce el `app.js` original (salvo líneas en blanco inertes entre secciones).

Beneficios inmediatos: navegación del código por dominios, diffs de git
acotados por área, base para tests, y un punto de minificado/caché controlado.

### Minificación segura

`build.mjs` usa esbuild con `minifyWhitespace` + `minifySyntax` pero
**`minifyIdentifiers: false`**. Renombrar identificadores rompería los handlers
inline (que referencian funciones por su nombre en strings de HTML). Por eso la
reducción de tamaño es moderada (~13%); el gran salto de tamaño llegará al
eliminar los handlers inline (ver abajo).

## Camino de migración recomendado (incremental)

Cada paso es independiente y no bloquea al anterior:

1. **`escapeHtml` en los sinks.** Aplicar el helper ya disponible a las `innerHTML`
   que interpolan datos de usuario / salida de IA / documentos. Empezar por el
   render del agente Mr. House (mayor exposición).
2. **Handlers → delegación de eventos.** Sustituir `onclick="fn()"` por
   `addEventListener` con delegación (`data-action`). Al terminar:
   - se puede activar `minifyIdentifiers: true` (bundle mucho menor),
   - y endurecer la CSP quitando `'unsafe-inline'` de `script-src`.
3. **Módulos ES reales.** Una vez acotadas las dependencias por dominio, convertir
   carpeta a carpeta a `import`/`export`, exponiendo en `window` solo lo que aún
   necesiten handlers/markup hasta completar el paso 2.
4. **Sesión fuera de `localStorage`** → cookie `HttpOnly`/`SameSite`.
5. **Tests** sobre la lógica pura (comisión, scoring, fiscalidad) antes de tocar
   esos módulos.

## Notas y deuda detectada

- `initExteriorRows` está **declarada dos veces** en el código original
  (declaración duplicada). En navegador como classic script la última gana; es
  código muerto, conviene eliminar la primera tras revisar.
- El frontend usa un *shim* propio de Supabase sobre REST en lugar del SDK oficial.
- Marca/modelo: el README original menciona Claude/Anthropic pero las Edge
  Functions usan Gemini. Conviene unificar a un único proveedor y endpoint.
