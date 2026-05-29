#!/usr/bin/env node
/**
 * TasaIA build — reensambla el código modular en dist/ listo para Vercel.
 *
 * - Concatena las secciones de src/app/ (en el orden de build/manifest.json)
 *   en dist/app.js  (un único bundle de ámbito global, idéntico en
 *   comportamiento al app.js original + los helpers de utils).
 * - Copia/minifica los scripts de arranque src/boot/ -> dist/boot/
 * - Copia public/ -> dist/  y src/styles/main.css -> dist/styles.css
 * - Copia src/index.html -> dist/index.html
 *
 * Minificación: SOLO whitespace + sintaxis. NUNCA se renombran
 * identificadores de nivel superior, porque los 506 manejadores
 * inline (onclick="fn()") referencian funciones globales por nombre.
 */
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, statSync, copyFileSync } from 'node:fs'
import { dirname, join, basename } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as esbuild from 'esbuild'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(ROOT, 'dist')
const MINIFY = process.env.MINIFY !== 'false'

const minifyOpts = { minifyWhitespace: true, minifySyntax: true, minifyIdentifiers: false, loader: 'js', legalComments: 'none' }

async function squeeze(code) {
  if (!MINIFY) return code
  const out = await esbuild.transform(code, minifyOpts)
  return out.code
}

function copyDir(src, dst) {
  mkdirSync(dst, { recursive: true })
  for (const e of readdirSync(src)) {
    const s = join(src, e), d = join(dst, e)
    if (statSync(s).isDirectory()) copyDir(s, d)
    else copyFileSync(s, d)
  }
}

async function main() {
  rmSync(DIST, { recursive: true, force: true })
  mkdirSync(DIST, { recursive: true })

  const manifest = JSON.parse(readFileSync(join(ROOT, 'build/manifest.json'), 'utf8'))
  const appFiles = manifest.filter(p => p.startsWith('src/app/'))
  const bootFiles = manifest.filter(p => p.startsWith('src/boot/'))

  // 1) main app bundle
  const appCode = appFiles.map(p => readFileSync(join(ROOT, p), 'utf8')).join('\n')
  const appOut = await squeeze(appCode)
  writeFileSync(join(DIST, 'app.js'), appOut)

  // 2) boot scripts, individually, preserving original execution position
  mkdirSync(join(DIST, 'boot'), { recursive: true })
  for (const p of bootFiles) {
    const code = await squeeze(readFileSync(join(ROOT, p), 'utf8'))
    writeFileSync(join(DIST, 'boot', basename(p)), code)
  }

  // 3) static assets
  copyDir(join(ROOT, 'public'), DIST)

  // 4) styles + html shell
  copyFileSync(join(ROOT, 'src/styles/main.css'), join(DIST, 'styles.css'))
  copyFileSync(join(ROOT, 'src/index.html'), join(DIST, 'index.html'))

  const kb = n => (n / 1024).toFixed(0) + ' KB'
  console.log(`✓ dist/app.js        ${kb(Buffer.byteLength(appOut))}  (${appFiles.length} módulos)`) 
  console.log(`✓ dist/boot/*.js     ${bootFiles.length} scripts de arranque`)
  console.log(`✓ dist/styles.css    ${kb(statSync(join(DIST,'styles.css')).size)}`)
  console.log(`✓ dist/index.html    + estáticos (icons, splash, sw, manifest, legales)`) 
  console.log(`  minify=${MINIFY}`)
}
main().catch(e => { console.error(e); process.exit(1) })
