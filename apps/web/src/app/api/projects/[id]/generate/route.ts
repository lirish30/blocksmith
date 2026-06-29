import { NextResponse } from "next/server";
import { db } from "@blocksmith/db";
import {
  sitemapPlanSchema,
  designDirectionSchema,
  type ProjectSpec
} from "@blocksmith/ai";
import { buildTheme, validateThemeManifest } from "@blocksmith/theme-engine";
import { usageSummary, gateFor } from "@/lib/billing-data";
import { logEvent } from "@/lib/observability";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const generationGate = gateFor(usageSummary, "generation");

  if (!generationGate.allowed) {
    return NextResponse.json(
      { error: generationGate.reason, upgradeHref: generationGate.upgradeHref },
      { status: 402 }
    );
  }

  const rateLimit = checkRateLimit(`generate:${id}`, {
    limit: 12,
    windowMs: 60_000
  });

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: "rate_limited",
        retryAfterSeconds: rateLimit.retryAfterSeconds
      },
      { status: 429 }
    );
  }

  const project = await db.project.findUnique({
    where: { id },
    include: {
      brief: true,
      directions: { where: { isSelected: true } },
      versions: { orderBy: { version: "desc" }, take: 1 }
    }
  });

  if (!project) {
    logEvent({
      name: "theme_generate_project_not_found",
      level: "warn",
      projectId: id
    });
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  if (!project.brief) {
    return NextResponse.json(
      { error: "Project has no brief" },
      { status: 422 }
    );
  }

  if (!project.brief.sitemapPlan) {
    return NextResponse.json(
      { error: "No sitemap plan — generate directions first" },
      { status: 422 }
    );
  }

  const selectedDirection = project.directions[0];
  if (!selectedDirection) {
    return NextResponse.json(
      { error: "No direction selected — select a direction first" },
      { status: 422 }
    );
  }

  const spec = project.brief.structuredSpec as ProjectSpec;
  const sitemap = sitemapPlanSchema.parse(project.brief.sitemapPlan);
  const direction = designDirectionSchema.parse({
    label: selectedDirection.label,
    description: selectedDirection.description,
    styleWords: ["professional", "clean", "modern"],
    tokens: selectedDirection.tokens,
    patternChoices: selectedDirection.patternChoices
  });

  const nextVersion = (project.versions[0]?.version ?? 0) + 1;

  // Build the theme (synchronous, in-process for now — Phase 3 moves to worker)
  const manifest = buildTheme(spec, sitemap, direction, nextVersion);
  validateThemeManifest(manifest);

  // Persist as a ThemeVersion (file contents stored inline in fileManifest for now)
  const version = await db.themeVersion.create({
    data: {
      projectId: id,
      version: nextVersion,
      label: `v${nextVersion} — ${direction.label}`,
      fileManifest: JSON.parse(JSON.stringify(manifest)) as object
    }
  });

  await db.project.update({
    where: { id },
    data: { status: "reviewing" }
  });

  logEvent({
    name: "theme_generated",
    projectId: id,
    details: {
      version: nextVersion,
      fileCount: manifest.files.length
    }
  });

  return NextResponse.json(
    {
      version: {
        id: version.id,
        version: version.version,
        label: version.label,
        fileCount: manifest.files.length,
        themeSlug: manifest.themeSlug
      }
    },
    { status: 201 }
  );
}
