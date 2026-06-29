import { NextResponse } from "next/server";
import { db } from "@blocksmith/db";
import {
  runSitemapPlanner,
  runDesignDirector,
  sitemapPlanSchema,
  type ProjectSpec
} from "@blocksmith/ai";
import { logEvent } from "@/lib/observability";

function routeError(error: unknown, projectId: string) {
  const message = error instanceof Error ? error.message : "Unknown error";
  const isMissingDatabaseUrl = message.includes("DATABASE_URL");

  logEvent({
    name: "directions_route_failed",
    level: "error",
    projectId,
    details: {
      message: isMissingDatabaseUrl
        ? "DATABASE_URL is not configured for the web app process"
        : message
    }
  });

  return NextResponse.json(
    {
      error: isMissingDatabaseUrl
        ? "DATABASE_URL is not configured. Copy apps/web/.env.local.example to apps/web/.env.local or set DATABASE_URL before starting the web app."
        : "Failed to generate design directions. Check the server log for details."
    },
    { status: 500 }
  );
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const directions = await db.designDirection.findMany({
      where: { projectId: id },
      orderBy: { sortOrder: "asc" }
    });

    return NextResponse.json({ directions });
  } catch (error) {
    return routeError(error, id);
  }
}

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const project = await db.project.findUnique({
      where: { id },
      include: { brief: true, directions: true }
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    if (!project.brief) {
      return NextResponse.json(
        { error: "Project has no brief — complete the brief tab first" },
        { status: 422 }
      );
    }

    // Don't regenerate if directions already exist
    if (project.directions.length > 0) {
      return NextResponse.json({ directions: project.directions });
    }

    const spec = project.brief.structuredSpec as ProjectSpec;
    const apiKey = process.env["ANTHROPIC_API_KEY"];

    // Step 1: generate or fetch sitemap plan
    let sitemapPlan = project.brief.sitemapPlan
      ? sitemapPlanSchema.parse(project.brief.sitemapPlan)
      : null;

    if (!sitemapPlan) {
      sitemapPlan = await runSitemapPlanner(spec, apiKey);
      await db.projectBrief.update({
        where: { projectId: id },
        data: { sitemapPlan: JSON.parse(JSON.stringify(sitemapPlan)) as object }
      });
    }

    // Step 2: generate 3 design directions
    const { directions } = await runDesignDirector(spec, sitemapPlan, apiKey);

    // Step 3: persist to DB
    const created = await db.$transaction(
      directions.map((dir, i) =>
        db.designDirection.create({
          data: {
            projectId: id,
            label: dir.label,
            description: dir.description,
            tokens: JSON.parse(JSON.stringify(dir.tokens)) as object,
            patternChoices: JSON.parse(
              JSON.stringify(dir.patternChoices)
            ) as object,
            isSelected: false,
            sortOrder: i
          }
        })
      )
    );

    // Step 4: mark project as planning
    await db.project.update({
      where: { id },
      data: { status: "planning" }
    });

    return NextResponse.json({ directions: created }, { status: 201 });
  } catch (error) {
    return routeError(error, id);
  }
}
