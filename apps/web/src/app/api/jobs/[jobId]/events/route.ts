import { db } from "@blocksmith/db";

export const dynamic = "force-dynamic";

type JobStatus = "queued" | "running" | "completed" | "failed";
type GenerationPhase = "plan" | "design" | "build" | "review" | "export";
type AsyncJobEvent = {
  jobId: string;
  status: JobStatus;
  phase?: GenerationPhase;
  progress: number;
  message: string;
  updatedAt: Date;
};

export async function GET(
  request: Request,
  { params }: { params: Promise<{ jobId: string }> }
) {
  const { jobId } = await params;
  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      let closed = false;
      const abort = () => {
        closed = true;
      };
      request.signal.addEventListener("abort", abort, { once: true });

      const send = (event: AsyncJobEvent) => {
        if (closed) return;
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify(event)}\n\n`)
        );
      };

      try {
        while (!closed) {
          const job = await db.generationJob.findUnique({
            where: { id: jobId },
            select: {
              id: true,
              status: true,
              phase: true,
              progress: true,
              error: true,
              updatedAt: true
            }
          });

          send({
            jobId: job?.id ?? jobId,
            status: job?.status ?? "failed",
            phase: (job?.phase ?? undefined) as GenerationPhase | undefined,
            progress: job?.progress ?? 100,
            message: job
              ? (job.error ??
                (job.status === "queued"
                  ? "Queued for worker"
                  : job.status === "running"
                    ? `Worker running ${job.phase ?? "generation"}`
                    : job.status === "completed"
                      ? "Generation complete"
                      : "Generation failed"))
              : "Generation job not found",
            updatedAt: job?.updatedAt ?? new Date()
          });

          if (!job || job.status === "completed" || job.status === "failed") {
            closed = true;
            break;
          }

          await new Promise((resolve) => setTimeout(resolve, 1_000));
        }
      } finally {
        request.signal.removeEventListener("abort", abort);
        if (!request.signal.aborted) {
          controller.close();
        }
      }
    },
    cancel() {
      // The browser may reconnect EventSource requests. The polling loop sees
      // the request abort signal and exits without writing to a closed stream.
    }
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive"
    }
  });
}
