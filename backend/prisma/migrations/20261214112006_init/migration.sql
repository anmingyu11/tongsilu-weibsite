-- CreateTable
CREATE TABLE "categories" (
    "id" TEXT NOT NULL,
    "site" VARCHAR(8) NOT NULL,
    "slug" VARCHAR(80) NOT NULL,
    "name_zh" TEXT NOT NULL,
    "name_en" TEXT NOT NULL,
    "audience" TEXT NOT NULL,
    "business_model" TEXT NOT NULL,
    "highlights" TEXT NOT NULL,
    "geo_content" TEXT NOT NULL,
    "compliance" TEXT NOT NULL,
    "ai_capabilities" TEXT NOT NULL,
    "priority" VARCHAR(16) NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "applications" (
    "id" TEXT NOT NULL,
    "reference" VARCHAR(32) NOT NULL,
    "site" VARCHAR(8) NOT NULL,
    "intent" VARCHAR(16) NOT NULL DEFAULT 'partner',
    "company" VARCHAR(120) NOT NULL,
    "contact_name" VARCHAR(80) NOT NULL,
    "email" VARCHAR(160) NOT NULL,
    "phone" VARCHAR(40) NOT NULL,
    "location" VARCHAR(120) NOT NULL,
    "business_type" VARCHAR(32) NOT NULL,
    "categories" TEXT[],
    "volume" VARCHAR(120) NOT NULL DEFAULT '',
    "message" TEXT NOT NULL,
    "consent" BOOLEAN NOT NULL DEFAULT true,
    "status" VARCHAR(16) NOT NULL DEFAULT 'new',
    "admin_note" TEXT NOT NULL DEFAULT '',
    "locale" VARCHAR(8) NOT NULL,
    "source_path" VARCHAR(200) NOT NULL DEFAULT '',
    "ip" VARCHAR(64) NOT NULL DEFAULT '',
    "user_agent" VARCHAR(512) NOT NULL DEFAULT '',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "applications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "categories_site_sort_order_idx" ON "categories"("site", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "categories_site_slug_key" ON "categories"("site", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "applications_reference_key" ON "applications"("reference");

-- CreateIndex
CREATE INDEX "applications_created_at_idx" ON "applications"("created_at");

-- CreateIndex
CREATE INDEX "applications_site_created_at_idx" ON "applications"("site", "created_at");

-- CreateIndex
CREATE INDEX "applications_intent_idx" ON "applications"("intent");

-- CreateIndex
CREATE INDEX "applications_status_idx" ON "applications"("status");

-- CreateIndex
CREATE INDEX "applications_email_idx" ON "applications"("email");
