import { LoadingState } from "@/components/system-state";

export default function Loading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-bs-bg p-6 text-bs-text-primary">
      <LoadingState
        title="Loading Blocksmith"
        description="Preparing the workspace, account state, and latest project data."
      />
    </main>
  );
}
