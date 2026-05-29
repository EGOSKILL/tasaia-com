# Inventario de Edge Functions

**123 desplegadas · 53 llamadas por el frontend · ~70 sin uso.**
Generado a partir de `list_edge_functions` + análisis del frontend.

## Cómo poner el backend en git
`scripts/pull-all-functions.sh` descarga todas con la CLI. Las versiones **seguras** de
las funciones modificadas en la auditoría ya están en `supabase/functions/` (no las
sobrescribas al bajar las demás).

## Categorías

### 🟢 En uso (llamadas por el frontend) — conservar
alex-stream · analyze-contract · analyze-v2 · analyze-listing-v2 · analyze-exterior-v2 ·
extract-doc-v2 · cadastre-autofill · valuation-v6 · valuation-engine-v2 · homologated-valuation ·
technical-v2 · building-v2 · location-v2 · community-risk · ite-check · generate-pdf ·
generate-full-report · buyer-profile · calculate-intent-score · tenant-analysis · project-costs ·
props-v2 · marketplace · curated-listings · intel-listings · portales · portal-visits · test-portals ·
news-feed · news-stats · data-summary · mis-analisis · mis-analisis-data · create-checkout ·
checkout-v2 · user-plan · redeem-promo · admin-promo · verify-professional · impersonate ·
admin-dashboard-stats · analytics-stats · referral · document-vault · send-email · newsletter-send ·
email-reengagement · admin-email-broadcast · creatify-agent · marketing · alex-feedback ·
alex-improvements · upload-image

### 🔌 Invocadas externamente (Stripe / email / cron) — conservar
stripe-webhook-v2 (firma verificada ✅) · email-unsubscribe · newsletter-subscribe ·
analytics-track · sector-news

### 🧪 Test/debug en producción — BORRAR
run-tests · backend-test · tasaia-test · e2e-test · e2e-v2 · e2e-v3 · e2e-v4 · e2e-real ·
e2e-final · valuation-test · test-gemini (neutralizada) · check-key (neutralizada) ·
check-secret (neutralizada)

### 🗑️ Versiones antiguas / duplicadas — BORRAR (tras confirmar)
create-valuation · create-valuation-v2 · valuation-v2 · valuation-v3 · valuation-v3b ·
valuation-v3c · valuation-v4 · valuation-v5 · analyze-images · analyze-images-v2 · analyze-listing ·
analyze-exterior · analyze-facade · listing-analyzer · imgs-v2 · create-report · report-v2 ·
investment-report · investment-report-v2 · personalized-report · generate-valuation-report ·
alex-chat · admin-stats · admin-stats-v2 · admin-panel · admin-dashboard-v2 · admin-impersonate ·
admin-verifications · admin-alerts · stripe-webhook (duplicado de v2) · create-checkout (vs checkout-v2) ·
extract-doc · extract-document · property-api · property-documents · property-roi · price-references ·
properties · property-images · analyze-images · create-technical-data · create-building-features ·
create-location-data · aggregate-visual-analysis · assess-installations · rental-yield · feedback ·
improvement-proposals · marketing-agent · app · social-publisher

### ⚠️ Bug
`buy-lead` la llama el frontend pero NO está desplegada → la compra de lead da 404.

> Antes de borrar cualquier función, ejecuta `supabase functions list` y confirma que no
> la invoca otra función/servicio. Empieza por las de test (sin riesgo).
