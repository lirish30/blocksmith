export type ObservabilityEvent = {
  name: string;
  level?: "info" | "warn" | "error";
  projectId?: string;
  details?: Record<string, string | number | boolean | null>;
};

export function logEvent(event: ObservabilityEvent) {
  const payload = {
    level: event.level ?? "info",
    timestamp: new Date().toISOString(),
    ...event
  };

  if (payload.level === "error") {
    console.error("[blocksmith]", payload);
    return;
  }

  if (payload.level === "warn") {
    console.warn("[blocksmith]", payload);
    return;
  }

  console.info("[blocksmith]", payload);
}
