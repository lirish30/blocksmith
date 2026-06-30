import { fileURLToPath } from "node:url";
import { db as defaultDb } from "@blocksmith/db";
import {
  designDirectionSchema,
  projectSpecSchema,
  sitemapPlanSchema
} from "@blocksmith/ai";
import { buildTheme, validateThemeManifest } from "@blocksmith/theme-engine";
import {
  buildExportBundle,
  createThemeHealthReport,
  type ExportBundle,
  type ThemeHealthReport
} from "@blocksmith/qa";
import { z } from "zod";

export function runQaWorker(manifest: unknown): ThemeHealthReport {
  return createThemeHealthReport(manifest);
}

export function runExportBuilderWorker(
  manifest: unknown,
  report: ThemeHealthReport,
  options: { expiresAt: Date; secret?: string; baseUrl?: string }
): ExportBundle {
  return buildExportBundle(manifest, report, options);
}

const themeGenerationJobInputSchema = z.object({
  projectId: z.string().min(1),
  spec: projectSpecSchema,
  sitemap: sitemapPlanSchema,
  direction: designDirectionSchema
});

type WorkerDb = {
  generationJob: {
    findFirst: (args: unknown) => Promise<{
      id: string;
      projectId: string | null;
      input: unknown;
    } | null>;
    updateMany: (args: unknown) => Promise<{ count: number }>;
    update: (args: unknown) => Promise<unknown>;
  };
  themeVersion: {
    findFirst: (args: unknown) => Promise<{ version: number } | null>;
    create: (args: unknown) => Promise<{
      id: string;
      version: number;
      label: string | null;
    }>;
  };
  project: {
    update: (args: unknown) => Promise<unknown>;
  };
};

const workerDb = defaultDb as unknown as WorkerDb;

export async function processNextGenerationJob(db: WorkerDb = workerDb) {
  const job = await db.generationJob.findFirst({
    where: { kind: "theme-generate", status: "queued" },
    orderBy: { createdAt: "asc" }
  });

  if (!job) return null;

  const claim = await db.generationJob.updateMany({
    where: { id: job.id, status: "queued" },
    data: { status: "running", phase: "plan", progress: 10 }
  });

  if (claim.count !== 1) return null;

  try {
    const input = themeGenerationJobInputSchema.parse(job.input);

    await db.generationJob.update({
      where: { id: job.id },
      data: { phase: "build", progress: 45 }
    });

    const latest = await db.themeVersion.findFirst({
      where: { projectId: input.projectId },
      orderBy: { version: "desc" },
      select: { version: true }
    });
    const nextVersion = (latest?.version ?? 0) + 1;
    const manifest = buildTheme(
      input.spec,
      input.sitemap,
      input.direction,
      nextVersion
    );
    validateThemeManifest(manifest);

    await db.generationJob.update({
      where: { id: job.id },
      data: { phase: "review", progress: 75 }
    });

    const version = await db.themeVersion.create({
      data: {
        projectId: input.projectId,
        version: nextVersion,
        label: `v${nextVersion} — ${input.direction.label}`,
        fileManifest: JSON.parse(JSON.stringify(manifest)) as object
      }
    });

    await db.project.update({
      where: { id: input.projectId },
      data: { status: "reviewing" }
    });

    const output = {
      versionId: version.id,
      version: version.version,
      label: version.label,
      fileCount: manifest.files.length,
      themeSlug: manifest.themeSlug
    };

    await db.generationJob.update({
      where: { id: job.id },
      data: {
        status: "completed",
        phase: "export",
        progress: 100,
        output
      }
    });

    return { jobId: job.id, status: "completed" as const, output };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Generation job failed";
    await db.generationJob.update({
      where: { id: job.id },
      data: {
        status: "failed",
        progress: 100,
        error: message
      }
    });
    return { jobId: job.id, status: "failed" as const, error: message };
  }
}

export async function runWorkerLoop({
  db = workerDb,
  intervalMs = 1_500
}: {
  db?: WorkerDb;
  intervalMs?: number;
} = {}) {
  console.log("Blocksmith worker started");
  for (;;) {
    const result = await processNextGenerationJob(db);
    if (result) {
      console.log(JSON.stringify(result));
      continue;
    }
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  void runWorkerLoop();
}
