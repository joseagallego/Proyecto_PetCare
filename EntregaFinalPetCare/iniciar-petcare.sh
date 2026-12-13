#!/usr/bin/env bash
# ============================================================
#  PetCare - Ejecutable para macOS / Linux
#  Uso:  ./iniciar-petcare.sh   (abre http://localhost:4173)
# ============================================================
set -e
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo "[PetCare] No se encontró Node.js. Instala Node.js 22 LTS desde https://nodejs.org"
  exit 1
fi
if [ ! -d node_modules ]; then
  echo "[PetCare] Instalando dependencias por primera vez..."
  npm install
fi
npm start
