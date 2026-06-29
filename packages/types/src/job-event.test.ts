import { describe, expect, it } from "vitest";
import { asyncJobEventSchema } from "./index";

describe("asyncJobEventSchema", () => {
  it("accepts bounded job progress events", () => {
    const event = asyncJobEventSchema.parse({
      jobId: "job_123",
      status: "running",
      phase: "plan",
      progress: 50,
      message: "Parsing the project brief",
      updatedAt: "2026-06-27T19:00:00.000Z"
    });

    expect(event.progress).toBe(50);
    expect(event.updatedAt).toBeInstanceOf(Date);
  });

  it("rejects progress outside 0-100", () => {
    expect(() =>
      asyncJobEventSchema.parse({
        jobId: "job_123",
        status: "running",
        progress: 101,
        message: "Too far",
        updatedAt: new Date()
      })
    ).toThrow();
  });
});
