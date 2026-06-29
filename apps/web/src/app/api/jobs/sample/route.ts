import { NextResponse } from "next/server";
import { createSampleJobEvents } from "@blocksmith/jobs";

export function POST() {
  const jobId = crypto.randomUUID();

  return NextResponse.json({
    jobId,
    statusUrl: `/api/jobs/${jobId}/events`,
    events: createSampleJobEvents(jobId)
  });
}
