export type GenerationJobEvent = {
  jobId: string;
  status: "queued" | "running" | "completed" | "failed";
  progress: number;
  message: string;
};

export function waitForGenerationJob(
  jobId: string,
  onEvent: (event: GenerationJobEvent) => void,
  options: { reconnectTimeoutMs?: number } = {}
) {
  const reconnectTimeoutMs = options.reconnectTimeoutMs ?? 30_000;

  return new Promise<void>((resolve, reject) => {
    const source = new EventSource(`/api/jobs/${jobId}/events`);
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
    let settled = false;

    const clearReconnectTimer = () => {
      if (!reconnectTimer) return;
      clearTimeout(reconnectTimer);
      reconnectTimer = undefined;
    };

    const finish = (callback: () => void) => {
      if (settled) return;
      settled = true;
      clearReconnectTimer();
      source.close();
      callback();
    };

    source.onmessage = (message) => {
      clearReconnectTimer();

      if (typeof message.data !== "string") {
        finish(() => reject(new Error("Invalid generation worker event")));
        return;
      }

      let event: GenerationJobEvent;
      try {
        event = parseGenerationJobEvent(message.data);
      } catch {
        finish(() => reject(new Error("Invalid generation worker event")));
        return;
      }

      onEvent(event);

      if (event.status === "completed") {
        finish(resolve);
      }

      if (event.status === "failed") {
        finish(() => reject(new Error(event.message)));
      }
    };

    source.onerror = () => {
      if (settled || reconnectTimer) return;
      reconnectTimer = setTimeout(() => {
        finish(() => reject(new Error("Lost connection to generation worker")));
      }, reconnectTimeoutMs);
    };
  });
}

export function parseGenerationJobEvent(data: string): GenerationJobEvent {
  const parsed = JSON.parse(data) as Partial<GenerationJobEvent>;
  if (
    !parsed.jobId ||
    !parsed.status ||
    typeof parsed.progress !== "number" ||
    !parsed.message
  ) {
    throw new Error("Invalid generation job event");
  }
  return {
    jobId: parsed.jobId,
    status: parsed.status,
    progress: parsed.progress,
    message: parsed.message
  };
}
