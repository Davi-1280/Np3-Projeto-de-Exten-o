#!/bin/sh
echo "Executando migrações do Prisma..."
npx prisma migrate deploy

echo "Carregando dados iniciais (seed)..."
npx prisma db seed

echo "Iniciando o servidor Express..."
npm run dev
