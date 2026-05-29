#!/usr/bin/env python3
"""
TasaIA Pre-Deploy Safety Check
Ejecutar antes de cada deploy: python3 pre-deploy-check.py app.js
Detecta bugs silenciosos que causan errores en producción.
"""
import re, sys, os

def check(js_path):
    with open(js_path, 'rb') as f:
        js = f.read().decode('utf-8', 'replace')

    errors = []
    warnings = []

    # ── 1. ASI bugs: función() seguida de ( en la línea siguiente ────────────
    # JS interpreta: fn()(nextLineExpr) como llamar el return value de fn()
    asi_pattern = re.compile(r'(\w+\([^)]*\))\n(\s+)\(', re.MULTILINE)
    for m in asi_pattern.finditer(js):
        line_n = js[:m.start()].count('\n') + 1
        snippet = m.group(0)[:60].replace('\n','↵')
        errors.append(f"L{line_n} ASI BUG (falta ';'): {snippet!r}")

    # ── 2. double async ───────────────────────────────────────────────────────
    for m in re.finditer(r'async async function', js):
        line_n = js[:m.start()].count('\n') + 1
        errors.append(f"L{line_n} DOUBLE ASYNC: {js[m.start():m.start()+60]!r}")

    # ── 3. undefined variable patterns comunes ────────────────────────────────
    for var in ['result', 'data', 'response']:
        for m in re.finditer(rf'\b{var}\b\s*\.\s*(valuation|mid|min|max)\b', js):
            line_n = js[:m.start()].count('\n') + 1
            fn_start = js.rfind('\nfunction ', 0, m.start())
            fn_async = js.rfind('\nasync function ', 0, m.start())
            fn_idx = max(fn_start, fn_async)
            fn_name = js[fn_idx+1:fn_idx+50].split('(')[0].strip()
            # Only warn if 'result' not in function params/local scope visually
            if var == 'result' and f'const {var}' not in js[fn_idx:m.start()] and f'let {var}' not in js[fn_idx:m.start()] and f'var {var}' not in js[fn_idx:m.start()]:
                warnings.append(f"L{line_n} POSSIBLE UNDEFINED '{var}' in {fn_name}: {js[m.start():m.start()+50]!r}")

    # ── 4. supabase.storage (shim no lo implementa) ──────────────────────────
    # Solo fuera de Edge Functions (en app.js)
    for m in re.finditer(r'supabase\.storage\.from\(', js):
        line_n = js[:m.start()].count('\n') + 1
        errors.append(f"L{line_n} SUPABASE SHIM: supabase.storage no existe en app.js — usa Storage REST API directamente")

    # ── 5. .toFixed() sin null guard ─────────────────────────────────────────
    for m in re.finditer(r'(\w+)\.toFixed\(', js):
        var = m.group(1)
        if var in ('0', '1', '2', 'num', 'n', 'val', 'v'):
            continue  # números literales o vars obvias, ok
        line_n = js[:m.start()].count('\n') + 1
        warnings.append(f"L{line_n} POSSIBLE NULL.toFixed: {js[m.start():m.start()+50]!r} — añade ||0 guard")

    # ── 6. TypeScript syntax en JS ────────────────────────────────────────────
    for m in re.finditer(r'\(x:\s*any\)', js):
        line_n = js[:m.start()].count('\n') + 1
        errors.append(f"L{line_n} TS SYNTAX IN JS: {js[m.start():m.start()+40]!r}")

    # ── REPORT ────────────────────────────────────────────────────────────────
    print(f"\n{'='*60}")
    print(f"TasaIA Pre-Deploy Check: {os.path.basename(js_path)}")
    print(f"{'='*60}")
    print(f"Tamaño: {len(js)//1024}KB / {js.count(chr(10)):,} líneas")

    if errors:
        print(f"\n🔴 {len(errors)} ERRORES (bloquean deploy):")
        for e in errors[:20]:
            print(f"  ❌ {e}")
    else:
        print("\n✅ Sin errores críticos")

    if warnings:
        print(f"\n⚠️  {len(warnings)} advertencias:")
        for w in warnings[:10]:
            print(f"  ⚠️  {w}")

    print(f"\n{'='*60}")
    if errors:
        print("❌ DEPLOY BLOQUEADO — corrige los errores antes de desplegar")
        sys.exit(1)
    else:
        print("✅ OK para deploy")
        sys.exit(0)

if __name__ == '__main__':
    path = sys.argv[1] if len(sys.argv) > 1 else 'app.js'
    check(path)
