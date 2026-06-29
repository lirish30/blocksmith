import { createSampleJobEvents, sampleJobName } from "@blocksmith/jobs";
import {
  buildExportBundle,
  createThemeHealthReport,
  type ExportBundle,
  type ThemeHealthReport
} from "@blocksmith/qa";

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

const events = createSampleJobEvents("worker-smoke");

console.log(
  JSON.stringify(
    {
      worker: "blocksmith",
      job: sampleJobName,
      status: events.at(-1)?.status
    },
    null,
    2
  )
);
