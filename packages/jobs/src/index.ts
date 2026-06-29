import type { AsyncJobEvent } from "@blocksmith/types";

export const sampleJobName = "sample.foundation";

export function createSampleJobEvents(jobId: string): AsyncJobEvent[] {
  const now = new Date();

  return [
    {
      jobId,
      status: "queued",
      progress: 0,
      message: "Queued foundation smoke job",
      updatedAt: now
    },
    {
      jobId,
      status: "running",
      phase: "plan",
      progress: 50,
      message: "Worker accepted the job",
      updatedAt: now
    },
    {
      jobId,
      status: "completed",
      progress: 100,
      message: "Foundation smoke job complete",
      updatedAt: now
    }
  ];
}
