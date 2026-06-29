import { SignUp } from "@clerk/nextjs";
import Link from "next/link";
import { Button, Card, Input } from "@blocksmith/ui";

export default async function SignupPage({
  searchParams
}: {
  searchParams?: Promise<{ plan?: string; brief?: string }>;
}) {
  const params = await searchParams;
  const newProjectHref = `/app/new${
    new URLSearchParams(
      Object.entries({
        plan: params?.plan,
        brief: params?.brief
      }).filter((entry): entry is [string, string] => Boolean(entry[1]))
    ).toString()
      ? `?${new URLSearchParams(
          Object.entries({
            plan: params?.plan,
            brief: params?.brief
          }).filter((entry): entry is [string, string] => Boolean(entry[1]))
        ).toString()}`
      : ""
  }`;

  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-bs-bg p-6">
        <Card className="w-full max-w-sm">
          <h1 className="text-lg font-semibold text-bs-text-primary">
            Create account
          </h1>
          <p className="mt-2 text-sm">
            Start with email and password, continue with Google, and carry your
            plan or brief into project setup.
          </p>
          <div className="mt-5 grid gap-3">
            <Input placeholder="Email" type="email" />
            <Input placeholder="Password" type="password" />
            <Button asChild variant="primary">
              <Link href={newProjectHref}>Create account</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href={newProjectHref}>Continue with Google</Link>
            </Button>
          </div>
          <p className="mt-4 text-sm text-bs-text-secondary">
            By continuing you accept the{" "}
            <Link className="text-bs-accent" href="/terms">
              Terms
            </Link>{" "}
            and{" "}
            <Link className="text-bs-accent" href="/privacy">
              Privacy Policy
            </Link>
            .
          </p>
        </Card>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-bs-bg p-6">
      <SignUp routing="path" path="/signup" signInUrl="/login" />
    </main>
  );
}
