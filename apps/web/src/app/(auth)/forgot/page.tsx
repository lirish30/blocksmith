import Link from "next/link";
import { Button, Card, Input } from "@blocksmith/ui";

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-bs-bg p-6">
      <Card className="w-full max-w-sm">
        <h1 className="text-lg font-semibold text-bs-text-primary">
          Reset password
        </h1>
        <p className="mt-2 text-sm text-bs-text-secondary">
          Enter your email and Blocksmith will send a recovery link.
        </p>
        <div className="mt-5 grid gap-3">
          <Input placeholder="Email" type="email" />
          <Button asChild variant="primary">
            <Link href="/reset">Send recovery link</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/login">Back to login</Link>
          </Button>
        </div>
      </Card>
    </main>
  );
}
