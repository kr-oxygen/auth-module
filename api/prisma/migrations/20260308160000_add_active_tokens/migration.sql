-- CreateTable
CREATE TABLE "active_tokens" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "jti" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "active_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "active_tokens_jti_key" ON "active_tokens"("jti");

-- CreateIndex
CREATE INDEX "active_tokens_user_id_idx" ON "active_tokens"("user_id");

-- CreateIndex
CREATE INDEX "active_tokens_jti_idx" ON "active_tokens"("jti");

-- AddForeignKey
ALTER TABLE "active_tokens" ADD CONSTRAINT "active_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
