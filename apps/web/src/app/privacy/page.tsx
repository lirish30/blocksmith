import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-bs-bg px-5 py-10 text-bs-text-primary">
      <article className="mx-auto max-w-3xl">
        <Link href="/" className="text-md font-semibold">
          Blocksmith
        </Link>
        <h1 className="mt-14 text-4xl font-light">Privacy Policy</h1>
        <p className="mt-5 text-sm text-bs-text-secondary">
          Blocksmith stores account, team, project, billing, generated theme,
          and usage data needed to provide the product. Production launch
          requires replacing this starter policy with counsel-reviewed language.
        </p>
        <h2 className="mt-8 text-lg font-semibold">Data use</h2>
        <p className="mt-2 text-sm text-bs-text-secondary">
          We use customer data to authenticate users, process payments, run AI
          generation jobs, create exports, and operate secure client previews.
        </p>
      </article>
    </main>
  );
}
