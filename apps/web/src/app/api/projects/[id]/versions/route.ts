import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@blocksmith/db";
import { themeManifestSchema } from "@blocksmith/ai";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const versions = await db.themeVersion.findMany({
    where: { projectId: id },
    orderBy: { version: "desc" },
    select: {
      id: true,
      version: true,
      label: true,
      createdAt: true,
      fileManifest: true
    }
  });

  const result = versions.map((v) => {
    const manifest = themeManifestSchema.safeParse(v.fileManifest);
    return {
      id: v.id,
      version: v.version,
      label: v.label ?? `v${v.version}`,
      createdAt: v.createdAt,
      fileCount: manifest.success ? manifest.data.files.length : 0,
      themeSlug: manifest.success ? manifest.data.themeSlug : null,
      fileManifest: v.fileManifest
    };
  });

  return NextResponse.json({ versions: result });
}

const restoreInputSchema = z.object({
  action: z.literal("restore"),
  versionId: z.string().min(1)
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const input = restoreInputSchema.parse(await request.json());

  const sourceVersion = await db.themeVersion.findUnique({
    where: { id: input.versionId }
  });

  if (!sourceVersion || sourceVersion.projectId !== id) {
    return NextResponse.json({ error: "Version not found" }, { status: 404 });
  }

  const latest = await db.themeVersion.findFirst({
    where: { projectId: id },
    orderBy: { version: "desc" }
  });

  const newVersionNumber = (latest?.version ?? 0) + 1;
  const manifest = themeManifestSchema.parse(sourceVersion.fileManifest);

  const restored = await db.themeVersion.create({
    data: {
      projectId: id,
      version: newVersionNumber,
      label: `v${newVersionNumber} — Restored from v${sourceVersion.version}`,
      fileManifest: JSON.parse(
        JSON.stringify({
          ...manifest,
          themeVersion: `1.0.${newVersionNumber}`,
          generatedAt: new Date()
        })
      ) as object
    }
  });

  return NextResponse.json({
    versionId: restored.id,
    versionNumber: newVersionNumber
  });
}
