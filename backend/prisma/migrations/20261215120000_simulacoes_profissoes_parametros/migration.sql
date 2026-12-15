/*
  Substitui a tabela "calculos" pelas tabelas do back-end da sprint:
  profissoes, parametros_tributarios e simulacoes.

  Warnings:

  - You are about to drop the `calculos` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "calculos" DROP CONSTRAINT "calculos_userId_fkey";

-- DropTable
DROP TABLE "calculos";

-- CreateTable
CREATE TABLE "profissoes" (
    "id" SERIAL NOT NULL,
    "codigo" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "usaFatorR" BOOLEAN NOT NULL DEFAULT false,
    "aliquotaSimples" DOUBLE PRECISION NOT NULL,
    "aliquotaSimplesAbaixoFatorR" DOUBLE PRECISION,

    CONSTRAINT "profissoes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "parametros_tributarios" (
    "id" SERIAL NOT NULL,
    "ano" INTEGER NOT NULL,
    "grupo" TEXT NOT NULL,
    "chave" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "limiteSuperior" DOUBLE PRECISION,
    "aliquota" DOUBLE PRECISION,
    "parcelaDeduzir" DOUBLE PRECISION,
    "valor" DOUBLE PRECISION,

    CONSTRAINT "parametros_tributarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "simulacoes" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "profissaoId" INTEGER NOT NULL,
    "ano" INTEGER NOT NULL,
    "rendaMensal" DOUBLE PRECISION NOT NULL,
    "custosMensais" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "proLabore" DOUBLE PRECISION,
    "impostoPF" DOUBLE PRECISION NOT NULL,
    "impostoPJ" DOUBLE PRECISION NOT NULL,
    "melhorOpcao" TEXT NOT NULL,
    "economiaMensal" DOUBLE PRECISION NOT NULL,
    "resultado" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "simulacoes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "profissoes_codigo_key" ON "profissoes"("codigo");

-- CreateIndex
CREATE INDEX "parametros_tributarios_ano_grupo_idx" ON "parametros_tributarios"("ano", "grupo");

-- CreateIndex
CREATE UNIQUE INDEX "parametros_tributarios_ano_chave_key" ON "parametros_tributarios"("ano", "chave");

-- CreateIndex
CREATE INDEX "simulacoes_userId_createdAt_idx" ON "simulacoes"("userId", "createdAt");

-- AddForeignKey
ALTER TABLE "simulacoes" ADD CONSTRAINT "simulacoes_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "simulacoes" ADD CONSTRAINT "simulacoes_profissaoId_fkey" FOREIGN KEY ("profissaoId") REFERENCES "profissoes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
