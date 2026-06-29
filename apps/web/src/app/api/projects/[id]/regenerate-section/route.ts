import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@blocksmith/db";
import { themeManifestSchema } from "@blocksmith/ai";
import { regenerateSectionAlternatives } from "@blocksmith/theme-engine";

const regenerateSectionInputSchema = z.object({
  sectionSlug: z.string().min(1)
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const input = regenerateSectionInputSchema.parse(await request.json());

  const project = await db.project.findUnique({
    where: { id },
    include: {
      versions: { orderBy: { version: "desc" }, take: 1 }
    }
  });

  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const latestVersion = project.versions[0];
  if (!latestVersion) {
    return NextResponse.json(
      { error: "No theme version exists - generate a theme first" },
      { status: 422 }
    );
  }

  const latestManifest = themeManifestSchema.parse(latestVersion.fileManifest);
  const nextVersion = latestVersion.version + 1;
  const regenerated = regenerateSectionAlternatives(
    latestManifest,
    input.sectionSlug,
    nextVersion
  );

  const created = await db.themeVersion.create({
    data: {
      projectId: id,
      version: nextVersion,
      label: `v${nextVersion} - ${input.sectionSlug} regenerated`,
      fileManifest: JSON.parse(JSON.stringify(regenerated.manifest)) as object
    }
  });

  await db.chatMessage.create({
    data: {
      projectId: id,
      role: "assistant",
      mode: "edit",
      content: `Regenerated ${input.sectionSlug} and prepared 3 alternatives.`,
      metadata: {
        versionId: created.id,
        versionNumber: nextVersion,
        sectionSlug: input.sectionSlug,
        alternatives: regenerated.alternatives
          .map((a) => a.previewLabel)
          .join(",")
      }
    }
  });

  return NextResponse.json(
    {
      versionId: created.id,
      versionNumber: nextVersion,
      summary: `Regenerated ${input.sectionSlug} with 3 alternatives.`,
      alternatives: regenerated.alternatives.map(
        ({ content: _content, ...alt }) => alt
      )
    },
    { status: 201 }
  );
}
