import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button, Card } from "@blocksmith/ui";

export default function VerifyEmailPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-bs-bg p-6">
      <Card className="w-full max-w-sm text-center">
        <CheckCircle2 className="mx-auto text-bs-accent" size={28} />
        <h1 className="mt-4 text-lg font-semibold text-bs-text-primary">
          Verify your email
        </h1>
        <p className="mt-2 text-sm text-bs-text-secondary">
          Check your inbox for the verification link, then continue to your
          project library.
        </p>
        <Button asChild variant="primary" className="mt-5 w-full">
          <Link href="/app">Continue</Link>
        </Button>
      </Card>
    </main>
  );
}
