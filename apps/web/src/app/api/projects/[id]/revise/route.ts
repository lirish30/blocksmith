import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@blocksmith/db";
import {
  runClientTranslator,
  runRevisionAgent,
  themeManifestSchema
} from "@blocksmith/ai";
import { usageSummary, gateFor } from "@/lib/billing-data";
import { logEvent } from "@/lib/observability";
import { checkRateLimit } from "@/lib/rate-limit";

const reviseInputSchema = z.object({
  message: z.string().min(1),
  selectedSection: z.string().optional(),
  mode: z.enum(["build", "edit", "explain"]).default("edit")
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const input = reviseInputSchema.parse(await request.json());
  const generationGate = gateFor(usageSummary, "generation");

  if (!generationGate.allowed) {
    return NextResponse.json(
      { error: generationGate.reason, upgradeHref: generationGate.upgradeHref },
      { status: 402 }
    );
  }

  const rateLimit = checkRateLimit(`revise:${id}`, {
    limit: 20,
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
      versions: { orderBy: { version: "desc" }, take: 1 }
    }
  });

  if (!project) {
    logEvent({
      name: "revision_project_not_found",
      level: "warn",
      projectId: id
    });
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const latestVersion = project.versions[0];
  if (!latestVersion) {
    return NextResponse.json(
      { error: "No theme version exists — generate a theme first" },
      { status: 422 }
    );
  }

  const manifest = themeManifestSchema.parse(latestVersion.fileManifest);
  const currentFiles = manifest.files
    .filter((f) => f.encoding === "utf8")
    .map((f) => ({ path: f.path, content: f.content }));

  const apiKey = process.env.ANTHROPIC_API_KEY;

  // Step 1: Translate vague feedback into concrete changes
  const feedback = input.selectedSection
    ? `[Section: ${input.selectedSection}] ${input.message}`
    : input.message;

  const translation = await runClientTranslator(feedback, apiKey);

  // Step 2: Run revision agent to generate file edits
  const revision = await runRevisionAgent(translation, currentFiles, apiKey);

  // Step 3: Apply edits to build a new file manifest
  const updatedFiles = manifest.files.map((f) => {
    const edit = revision.edits.find((e) => e.path === f.path);
    return edit ? { ...f, content: edit.content } : f;
  });

  // Add any new files the revision agent created
  for (const edit of revision.edits) {
    if (!manifest.files.find((f) => f.path === edit.path)) {
      updatedFiles.push({
        path: edit.path,
        content: edit.content,
        encoding: "utf8"
      });
    }
  }

  const newVersion = latestVersion.version + 1;
  const newManifest = {
    ...manifest,
    themeVersion: `1.0.${newVersion}`,
    files: updatedFiles,
    generatedAt: new Date()
  };

  const created = await db.themeVersion.create({
    data: {
      projectId: id,
      version: newVersion,
      label: `v${newVersion} — ${revision.summary.slice(0, 60)}`,
      fileManifest: JSON.parse(JSON.stringify(newManifest)) as object
    }
  });

  // Persist the assistant message
  await db.chatMessage.create({
    data: {
      projectId: id,
      role: "assistant",
      mode: input.mode,
      content: revision.summary,
      metadata: {
        versionId: created.id,
        versionNumber: newVersion,
        changedFiles: revision.edits.map((e) => e.path).join(","),
        concreteChanges: revision.concreteChanges.join(" | ")
      }
    }
  });

  logEvent({
    name: "theme_revised",
    projectId: id,
    details: {
      version: newVersion,
      changedFiles: revision.edits.length
    }
  });

  return NextResponse.json({
    versionId: created.id,
    versionNumber: newVersion,
    summary: revision.summary,
    concreteChanges: revision.concreteChanges,
    changedFiles: revision.edits.map((e) => ({
      path: e.path,
      reasoning: e.reasoning
    })),
    diff: revision.edits.map((e) => ({ path: e.path, reasoning: e.reasoning }))
  });
}
