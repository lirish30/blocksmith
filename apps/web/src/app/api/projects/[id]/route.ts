import { NextResponse } from "next/server";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { db } from "@blocksmith/db";
import { getProjectWithAuth, getAuthContext } from "@/lib/auth-helpers";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const project = await getProjectWithAuth(id);

  if (!project) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ project });
}

const patchProjectSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  clientName: z.string().optional(),
  status: z
    .enum([
      "draft",
      "planning",
      "generating",
      "reviewing",
      "ready",
      "exported",
      "archived"
    ])
    .optional(),
  rawBrief: z.string().min(1).optional(),
  structuredSpec: z.record(z.string(), z.unknown()).optional(),
  styleSettings: z
    .object({
      palette: z
        .array(
          z.object({
            label: z.string().min(1),
            color: z.string().regex(/^#[0-9a-fA-F]{3,8}$/)
          })
        )
        .optional(),
      typography: z
        .array(
          z.object({
            name: z.string().min(1),
            fontFamily: z.string().min(1)
          })
        )
        .optional(),
      spacing: z
        .array(
          z.object({
            slug: z.string().min(1),
            size: z.string().min(1)
          })
        )
        .optional()
    })
    .optional()
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const project = await getProjectWithAuth(id);
  if (!project) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = patchProjectSchema.safeParse(await request.json());
  if (!body.success) {
    return NextResponse.json({ error: body.error.flatten() }, { status: 422 });
  }

  const { name, clientName, status, rawBrief, structuredSpec, styleSettings } =
    body.data;

  const updated = await db.project.update({
    where: { id },
    data: {
      ...(name !== undefined && { name }),
      ...(clientName !== undefined && { clientName }),
      ...(status !== undefined && { status })
    },
    include: { brief: true }
  });

  if (rawBrief !== undefined || structuredSpec !== undefined) {
    await db.projectBrief.update({
      where: { projectId: id },
      data: {
        ...(rawBrief !== undefined && { rawBrief }),
        ...(structuredSpec !== undefined && {
          structuredSpec: structuredSpec as Prisma.InputJsonValue
        })
      }
    });
  }

  if (styleSettings !== undefined) {
    const latestVersion = project.versions[0];
    if (latestVersion) {
      await db.themeVersion.update({
        where: { id: latestVersion.id },
        data: {
          fileManifest: applyStyleSettingsToManifest(
            latestVersion.fileManifest,
            styleSettings
          ) as Prisma.InputJsonValue
        }
      });
    }
  }

  const refreshed = await db.project.findUnique({
    where: { id },
    include: { brief: true }
  });

  return NextResponse.json({ project: refreshed ?? updated });
}

function applyStyleSettingsToManifest(
  manifest: Prisma.JsonValue,
  styleSettings: z.infer<typeof patchProjectSchema>["styleSettings"]
) {
  if (
    !styleSettings ||
    typeof manifest !== "object" ||
    manifest === null ||
    Array.isArray(manifest)
  ) {
    return manifest;
  }

  const manifestRecord = manifest as Record<string, unknown>;
  const files = Array.isArray(manifestRecord.files)
    ? manifestRecord.files.map((file) =>
        updateThemeJsonFile(file, styleSettings)
      )
    : manifestRecord.files;

  return { ...manifestRecord, files };
}

function updateThemeJsonFile(
  file: unknown,
  styleSettings: NonNullable<
    z.infer<typeof patchProjectSchema>["styleSettings"]
  >
) {
  if (typeof file !== "object" || file === null || Array.isArray(file)) {
    return file;
  }

  const fileRecord = file as Record<string, unknown>;
  if (
    fileRecord.path !== "theme.json" ||
    typeof fileRecord.content !== "string"
  ) {
    return file;
  }

  try {
    const themeJson = JSON.parse(fileRecord.content) as Record<string, unknown>;
    const settings =
      typeof themeJson.settings === "object" &&
      themeJson.settings !== null &&
      !Array.isArray(themeJson.settings)
        ? (themeJson.settings as Record<string, unknown>)
        : {};

    if (styleSettings.palette) {
      settings.color = {
        ...(isRecord(settings.color) ? settings.color : {}),
        palette: styleSettings.palette.map((item) => ({
          slug: slugify(item.label),
          name: item.label,
          color: item.color
        }))
      };
    }

    if (styleSettings.typography) {
      settings.typography = {
        ...(isRecord(settings.typography) ? settings.typography : {}),
        fontFamilies: styleSettings.typography.map((item) => ({
          slug: slugify(item.name),
          name: item.name,
          fontFamily: item.fontFamily
        }))
      };
    }

    if (styleSettings.spacing) {
      settings.spacing = {
        ...(isRecord(settings.spacing) ? settings.spacing : {}),
        spacingSizes: styleSettings.spacing.map((item) => ({
          slug: item.slug,
          name: item.slug,
          size: item.size
        }))
      };
    }

    return {
      ...fileRecord,
      content: JSON.stringify({ ...themeJson, settings }, null, 2)
    };
  } catch {
    return file;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const project = await getProjectWithAuth(id);
  if (!project) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const ctx = await getAuthContext();
  if (!ctx)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await db.project.delete({ where: { id } });

  // Decrement projects usage counter
  await db.usageCounter.updateMany({
    where: { teamId: ctx.teamId, metric: "projects", used: { gt: 0 } },
    data: { used: { decrement: 1 } }
  });

  return NextResponse.json({ deleted: true });
}
