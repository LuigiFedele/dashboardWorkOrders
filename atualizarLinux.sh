#!/bin/bash
# Pare o backend e o frontend antes de executar
set -e
cd "$(dirname "$0")/sync-work-order-service"
[ -f prisma/dev.db ] && cp prisma/dev.db prisma/dev.db.bak
npm ci
npx prisma migrate deploy
npx prisma generate
npm run build

cd ../dashboard-work-order
npm ci
npm run build
echo "Atualização concluída. Execute ./startLinux.sh"
