import Link from "next/link";
import { Button, Card, Input } from "@blocksmith/ui";

export default function ResetPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-bs-bg p-6">
      <Card className="w-full max-w-sm">
        <h1 className="text-lg font-semibold text-bs-text-primary">
          Choose a new password
        </h1>
        <p className="mt-2 text-sm text-bs-text-secondary">
          Recovery tokens are validated by Clerk when production keys are
          present.
        </p>
        <div className="mt-5 grid gap-3">
          <Input placeholder="New password" type="password" />
          <Input placeholder="Confirm password" type="password" />
          <Button asChild variant="primary">
            <Link href="/login">Update password</Link>
          </Button>
        </div>
      </Card>
    </main>
  );
}
