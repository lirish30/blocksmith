import Link from "next/link";
import { Button } from "@blocksmith/ui";
import { ErrorState } from "@/components/system-state";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-bs-bg p-6 text-bs-text-primary">
      <div>
        <ErrorState
          title="Page not found"
          description="This route is not part of the current Blocksmith workspace, or the link is no longer valid."
        />
        <div className="mt-4 text-center">
          <Button asChild variant="ghost">
            <Link href="/">Return to landing</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
