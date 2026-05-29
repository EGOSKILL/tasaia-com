#!/bin/bash
# ═══════════════════════════════════════════════════════
#  TasaIA — Deploy automático a Vercel
#  Ejecuta este script desde la carpeta tasaia-deploy/
# ═══════════════════════════════════════════════════════

set -e

TEAM_ID="team_nb8n83hxyOM1xAG2W26SaUBw"
PROJECT_NAME="tasaia"
TOKEN="${VERCEL_TOKEN:?Define VERCEL_TOKEN en el entorno antes de desplegar}"

echo ""
echo "🏠 TasaIA — Deploy a Vercel"
echo "═══════════════════════════════"
echo ""

# 1. Instalar Vercel CLI si no está instalada
if ! command -v vercel &> /dev/null; then
  echo "📦 Instalando Vercel CLI..."
  npm install -g vercel
fi

echo "✅ Vercel CLI: $(vercel --version)"
echo ""

# 2. Deploy
echo "🚀 Desplegando TasaIA..."
echo ""

vercel deploy \
  --token "$TOKEN" \
  --scope "$TEAM_ID" \
  --name "$PROJECT_NAME" \
  --yes \
  --prod

echo ""
echo "═══════════════════════════════"
echo "✅ Deploy completado!"
echo ""
echo "PRÓXIMO PASO — Conectar tasaia.com:"
echo ""
echo "1. Ve a: https://vercel.com/sergios-projects-9ca11094/tasaia/settings/domains"
echo "2. Escribe: tasaia.com → Add"
echo "3. Escribe: www.tasaia.com → Add"
echo ""
echo "Vercel te dará estos registros DNS para Namecheap:"
echo "  A     @    76.76.21.21"
echo "  CNAME www  cname.vercel-dns.com"
echo ""
echo "4. Ve a Namecheap → tasaia.com → Advanced DNS → añade esos registros"
echo "5. Espera 15-30 min y listo ✅"
echo ""
