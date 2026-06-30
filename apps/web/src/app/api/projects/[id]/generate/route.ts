import { NextResponse } from "next/server";
import { db } from "@blocksmith/db";
import {
  sitemapPlanSchema,
  designDirectionSchema,
  type ProjectSpec
} from "@blocksmith/ai";
import { usageSummary, gateFor } from "@/lib/billing-data";
import { logEvent } from "@/lib/observability";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const requestBody = (await request.json().catch(() => ({}))) as {
    kind?: string;
    cpt?: string;
  };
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
      directions: { where: { isSelected: true } }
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

  if (
    requestBody.kind === "companion-plugin" ||
    requestBody.kind === "sample-content"
  ) {
    const job = await db.generationJob.create({
      data: {
        projectId: id,
        kind: requestBody.kind,
        status: "queued",
        phase: requestBody.kind === "sample-content" ? "data" : "export",
        progress: 0,
        input: JSON.parse(
          JSON.stringify({
            projectId: id,
            cpt: requestBody.cpt ?? null,
            structuredSpec: project.brief.structuredSpec
          })
        ) as object
      }
    });

    return NextResponse.json(
      {
        jobId: job.id,
        status: job.status,
        statusUrl: `/api/jobs/${job.id}/events`
      },
      { status: 202 }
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

  const job = await db.generationJob.create({
    data: {
      projectId: id,
      kind: "theme-generate",
      status: "queued",
      phase: "plan",
      progress: 0,
      input: JSON.parse(
        JSON.stringify({
          projectId: id,
          spec,
          sitemap,
          direction
        })
      ) as object
    }
  });

  await db.project.update({
    where: { id },
    data: { status: "generating" }
  });

  logEvent({
    name: "theme_generation_enqueued",
    projectId: id,
    details: {
      jobId: job.id
    }
  });

  return NextResponse.json(
    {
      jobId: job.id,
      status: job.status,
      statusUrl: `/api/jobs/${job.id}/events`
    },
    { status: 202 }
  );
}
