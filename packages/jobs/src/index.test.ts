import { describe, expect, it } from "vitest";
import { createSampleJobEvents } from "./index";

describe("createSampleJobEvents", () => {
  it("returns ordered status events for the sample async job", () => {
    const events = createSampleJobEvents("job_foundation");

    expect(events.map((event) => event.status)).toEqual([
      "queued",
      "running",
      "completed"
    ]);
    expect(events.at(-1)?.progress).toBe(100);
  });
});
