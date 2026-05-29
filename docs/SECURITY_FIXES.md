# Registro de correcciones de seguridad — Edge Functions

Fecha: mayo 2026. Auditoría sobre el proyecto Supabase `hlwhwfctrilqbysgrqke`.

## Contexto
RLS verificado **activo en las 110 tablas** (todas con políticas) → sin agujero de RLS.
El riesgo real estaba en Edge Functions **públicas** (`verify_jwt: false`) que usaban la
service-role key sin autenticación interna.

## 🔴 Corregido (desplegado)

| Función | Problema | Acción |
|---|---|---|
| `reset-user-password` | **CRÍTICO.** Pública, sin auth: cualquiera con un email podía cambiar la contraseña de cualquier cuenta (incluida admin) → toma de cuenta total. | Reescrita: exige usuario autenticado + `is_admin()`. Verificada por nombre vía `admin_users`. v8. |
| `create-user-admin` | Pública, sin auth: creación masiva de usuarios confirmados con service-role. | Blindada con verificación de admin. v9. |
| `create-user` | Pública, sin auth (duplicado de la anterior). | Blindada con verificación de admin. v9. |
| `test-gemini` | Pública: filtraba los primeros 12 car. de la API key de Gemini y permitía consumo no autorizado de Gemini/Claude (coste). | Neutralizada (410, sin uso de keys). v13. |
| `check-key` | Pública: filtraba inicio (10) + fin (6) de la API key de **Anthropic**. | Neutralizada (410). v11. |
| `check-secret` | Exponía la longitud de la API key (requería JWT). Debug. | Neutralizada (410). v11. |

## ✅ Verificada correcta (sin cambios)
- `impersonate`: pese a `verify_jwt: false`, **sí** valida admin internamente (consulta
  `admin_users`). Correcta.

## 🔴 ACCIÓN REQUERIDA POR TI (no automatizable desde aquí)

1. **Rota las API keys** de **Anthropic** y **Gemini**. Estuvieron parcialmente expuestas
   en endpoints públicos (`check-key`, `test-gemini`). Genera nuevas y actualiza los
   secrets en Supabase → Edge Functions → Secrets.
2. **Borra las funciones de test/legacy en producción.** El conector MCP no permite
   borrar funciones; hazlo desde el Dashboard o con la CLI:
   ```bash
   supabase functions delete test-gemini check-key check-secret \
     run-tests backend-test tasaia-test e2e-test e2e-v2 e2e-v3 e2e-v4 \
     e2e-real e2e-final valuation-test --project-ref hlwhwfctrilqbysgrqke
   ```
   *(Antes de borrar e2e-*/run-tests/backend-test conviene revisar que ninguna use
   service-role de forma abierta; si no puedes revisarlas ya, dímelo y las neutralizo.)*
3. **`buy-lead`**: el frontend la llama pero **no está desplegada** → la compra de lead
   falla (404). Hay que desplegarla o corregir la llamada.
4. **Funciones `SECURITY DEFINER` ejecutables por `anon`**: revoca `EXECUTE` a `anon`
   en `increment_free_valuation_used`, `increment_promo_used_count`, `validate_promo_code`,
   `is_admin`, `can_user_perform`, `auto_confirm_email` (abuso de valoraciones/promos).
5. **Buckets públicos con listado** (`creatify-assets`, `property-images`, `public-assets`):
   restringe la política SELECT amplia si no necesitas listar su contenido.

## Pendiente de auditar (mismo patrón)
`admin-panel`, `admin-stats`, `admin-impersonate` (versiones antiguas, no llamadas por el
frontend pero públicas). Revisar/neutralizar.

## Actualización — bloqueo de funciones SECURITY DEFINER (migración aplicada)

Aplicada migración `lockdown_security_definer_revoke_public`: en las 12 funciones
`SECURITY DEFINER` flagadas se hizo `REVOKE EXECUTE ... FROM PUBLIC, anon` y
`GRANT EXECUTE ... TO authenticated, service_role`.

Resultado verificado con los security advisors:
- ✅ Las 12 alertas `anon_security_definer_function_executable` → **eliminadas**.
- Quedan las `authenticated_*` (12), aceptables y de bajo riesgo: requieren sesión
  iniciada y son necesarias (is_admin para los checks de admin, triggers, edge functions).
- `REVOKE ... FROM anon` por sí solo NO bastaba: en Supabase el acceso venía del grant a
  PUBLIC; el patrón correcto es revocar PUBLIC y conceder a los roles concretos.

### Estado de seguridad tras esta sesión
- RLS: ✅ activo en las 110 tablas.
- Funciones públicas peligrosas: ✅ cerradas/neutralizadas (ver tabla arriba).
- Abuso anónimo vía RPC: ✅ cerrado.
- Pendiente: rotar API keys, borrar funciones test/legacy (CLI), desplegar `buy-lead`,
  restringir listado de 3 buckets públicos.
