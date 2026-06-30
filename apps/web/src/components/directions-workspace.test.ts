import { describe, expect, it, vi } from "vitest";
import { waitForGenerationJob } from "../lib/generation-job-events";

class FakeEventSource {
  static instances: FakeEventSource[] = [];

  onmessage: ((message: MessageEvent<string>) => void) | null = null;
  onerror: (() => void) | null = null;
  close = vi.fn();

  constructor(public url: string) {
    FakeEventSource.instances.push(this);
  }

  emitMessage(data: string) {
    this.onmessage?.({ data } as MessageEvent<string>);
  }

  emitError() {
    this.onerror?.();
  }
}

describe("waitForGenerationJob", () => {
  it("keeps waiting through a transient EventSource error until completion", async () => {
    vi.stubGlobal("EventSource", FakeEventSource);

    const onEvent = vi.fn();
    const wait = waitForGenerationJob("job_123", onEvent);
    const source = FakeEventSource.instances[0];
    expect(source).toBeDefined();
    if (!source) throw new Error("Expected EventSource to be created");

    source.emitError();

    await Promise.resolve();
    expect(source.close).not.toHaveBeenCalled();

    source.emitMessage(
      JSON.stringify({
        jobId: "job_123",
        status: "completed",
        progress: 100,
        message: "Generation complete"
      })
    );

    await expect(wait).resolves.toBeUndefined();
    expect(onEvent).toHaveBeenCalledWith({
      jobId: "job_123",
      status: "completed",
      progress: 100,
      message: "Generation complete"
    });
    expect(source.close).toHaveBeenCalledOnce();
  });
});
