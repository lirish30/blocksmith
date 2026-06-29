import { z } from "zod";

export const jobStatusSchema = z.enum([
  "queued",
  "running",
  "completed",
  "failed"
]);

export type JobStatus = z.infer<typeof jobStatusSchema>;

export const generationPhaseSchema = z.enum([
  "plan",
  "design",
  "build",
  "review",
  "export"
]);

export type GenerationPhase = z.infer<typeof generationPhaseSchema>;

export const asyncJobEventSchema = z.object({
  jobId: z.string().min(1),
  status: jobStatusSchema,
  phase: generationPhaseSchema.optional(),
  progress: z.number().int().min(0).max(100),
  message: z.string().min(1),
  updatedAt: z.coerce.date()
});

export type AsyncJobEvent = z.infer<typeof asyncJobEventSchema>;

export const teamRoleSchema = z.enum(["owner", "admin", "member", "viewer"]);

export type TeamRole = z.infer<typeof teamRoleSchema>;
