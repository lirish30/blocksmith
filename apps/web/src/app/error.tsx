"use client";

import { ErrorState } from "@/components/system-state";

export default function ErrorPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-bs-bg p-6 text-bs-text-primary">
      <ErrorState
        title="Something failed"
        description="The request did not complete. Retry the action, then open help if the issue repeats."
      />
    </main>
  );
}
