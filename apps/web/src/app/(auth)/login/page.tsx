import { SignIn } from "@clerk/nextjs";
import Link from "next/link";
import { Button, Card, Input } from "@blocksmith/ui";

export default function LoginPage() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-bs-bg p-6">
        <Card className="w-full max-w-sm">
          <h1 className="text-lg font-semibold text-bs-text-primary">Log in</h1>
          <p className="mt-2 text-sm">
            Continue locally or add Clerk keys to enable production email,
            password, and Google sign-in.
          </p>
          <div className="mt-5 grid gap-3">
            <Input placeholder="Email" type="email" />
            <Input placeholder="Password" type="password" />
            <Button asChild variant="primary">
              <Link href="/app">Log in</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href="/app">Continue with Google</Link>
            </Button>
          </div>
          <div className="mt-4 flex justify-between text-sm text-bs-text-secondary">
            <Link href="/forgot">Forgot password?</Link>
            <Link href="/signup">Create account</Link>
          </div>
        </Card>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-bs-bg p-6">
      <SignIn routing="path" path="/login" signUpUrl="/signup" />
    </main>
  );
}
