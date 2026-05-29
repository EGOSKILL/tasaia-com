#!/usr/bin/env bash
# Descarga TODAS las Edge Functions desde Supabase a supabase/functions/
# Requisitos: Supabase CLI + login (`supabase login`).
#   chmod +x scripts/pull-all-functions.sh && ./scripts/pull-all-functions.sh
set -euo pipefail
REF="hlwhwfctrilqbysgrqke"
FUNCS=(
  properties property-images analyze-images create-valuation create-report
  create-technical-data create-building-features analyze-images-v2 aggregate-visual-analysis
  create-location-data create-valuation-v2 props-v2 imgs-v2 analyze-v2 technical-v2 building-v2
  location-v2 valuation-v2 report-v2 valuation-v3 price-references property-documents valuation-v3b
  analyze-listing valuation-v3c property-roi listing-analyzer create-checkout stripe-webhook user-plan
  investment-report assess-installations analyze-exterior buyer-profile personalized-report community-risk
  analyze-facade valuation-v4 admin-promo redeem-promo admin-stats admin-panel verify-professional
  admin-verifications generate-pdf rental-yield app feedback improvement-proposals marketing-agent
  sector-news extract-document admin-impersonate admin-alerts alex-feedback alex-improvements news-feed
  data-summary marketing extract-doc impersonate create-user analyze-listing-v2 alex-chat
  investment-report-v2 portales generate-full-report tenant-analysis portal-visits create-user-admin
  reset-user-password mis-analisis-data test-portals mis-analisis property-api news-stats
  analyze-exterior-v2 upload-image valuation-test valuation-v5 calculate-intent-score
  valuation-engine-v2 homologated-valuation cadastre-autofill send-email email-unsubscribe
  newsletter-subscribe newsletter-send email-reengagement admin-email-broadcast analytics-track
  analytics-stats referral document-vault admin-dashboard-stats marketplace test-gemini extract-doc-v2
  ite-check valuation-v6 checkout-v2 stripe-webhook-v2 creatify-agent social-publisher admin-stats-v2
  admin-dashboard-v2 curated-listings alex-stream project-costs generate-valuation-report
  analyze-contract intel-listings check-secret check-key run-tests backend-test tasaia-test
  e2e-test e2e-v2 e2e-v3 e2e-v4 e2e-real e2e-final
)
for f in "${FUNCS[@]}"; do
  echo "↓ $f"
  supabase functions download "$f" --project-ref "$REF" || echo "  (omitida: $f)"
done
echo "✓ Listo. Revisa supabase/functions/ y commitea."
