import Link from "next/link";

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-bs-bg px-5 py-10 text-bs-text-primary">
      <article className="mx-auto max-w-3xl">
        <Link href="/" className="text-md font-semibold">
          Blocksmith
        </Link>
        <h1 className="mt-14 text-4xl font-light">Terms of Service</h1>
        <p className="mt-5 text-sm text-bs-text-secondary">
          These starter terms define the product route and launch requirement.
          Before paid launch, replace them with counsel-reviewed terms covering
          generated code ownership, acceptable use, billing, refunds, and
          customer responsibilities.
        </p>
        <h2 className="mt-8 text-lg font-semibold">Generated themes</h2>
        <p className="mt-2 text-sm text-bs-text-secondary">
          Customers export and own their generated WordPress theme files,
          subject to any third-party assets or fonts they provide.
        </p>
      </article>
    </main>
  );
}
