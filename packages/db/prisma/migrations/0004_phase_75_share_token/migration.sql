-- Phase 7.5: Share tokens for public preview links

CREATE TABLE "ShareToken" (
    "id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "isRevoked" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "projectId" TEXT NOT NULL,

    CONSTRAINT "ShareToken_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ShareToken_token_key" ON "ShareToken"("token");
CREATE INDEX "ShareToken_projectId_idx" ON "ShareToken"("projectId");
CREATE INDEX "ShareToken_token_idx" ON "ShareToken"("token");

ALTER TABLE "ShareToken" ADD CONSTRAINT "ShareToken_projectId_fkey"
    FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
