-- CreateTable
CREATE TABLE "nif_records" (
    "id" TEXT NOT NULL,
    "nif" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "estado" TEXT NOT NULL,
    "inadimplente" TEXT NOT NULL,
    "regime_iva" TEXT NOT NULL,
    "residencia" TEXT NOT NULL,
    "raw_html" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "nif_records_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "nif_records_nif_key" ON "nif_records"("nif");

-- CreateIndex
CREATE INDEX "nif_records_updated_at_idx" ON "nif_records"("updated_at");
