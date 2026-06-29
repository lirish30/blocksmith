-- Phase 2: Design Directions + Sitemap Plan

-- Add sitemapPlan to ProjectBrief
ALTER TABLE "ProjectBrief" ADD COLUMN "sitemapPlan" JSONB;

-- Create DesignDirection table
CREATE TABLE "DesignDirection" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "tokens" JSONB NOT NULL,
    "patternChoices" JSONB NOT NULL,
    "isSelected" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "projectId" TEXT NOT NULL,

    CONSTRAINT "DesignDirection_pkey" PRIMARY KEY ("id")
);

-- Add index
CREATE INDEX "DesignDirection_projectId_idx" ON "DesignDirection"("projectId");

-- Add foreign key
ALTER TABLE "DesignDirection" ADD CONSTRAINT "DesignDirection_projectId_fkey"
    FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
