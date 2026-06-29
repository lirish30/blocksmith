"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import {
  Blocks,
  CheckCircle2,
  FileText,
  Image,
  LayoutTemplate,
  Link2,
  Loader2,
  Palette,
  Upload
} from "lucide-react";
import { Badge, Button, Card, Input, Progress } from "@blocksmith/ui";
import { AccountShell } from "@/components/account-shell";

const methods = [
  { label: "Blank", icon: LayoutTemplate },
  { label: "Start from brief", icon: FileText },
  { label: "Import Figma", icon: Palette },
  { label: "Upload screenshots", icon: Image },
  { label: "Niche starter", icon: Blocks },
  { label: "Import URL", icon: Link2 },
  { label: "Brand kit", icon: Upload }
];

type Architecture = "block_theme" | "hybrid_acf";

function NewProjectForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedMethod, setSelectedMethod] = useState(1); // "Start from brief"
  const [name, setName] = useState("");
  const [clientName, setClientName] = useState("");
  const [rawBrief, setRawBrief] = useState(searchParams.get("brief") ?? "");
  const [architecture, setArchitecture] = useState<Architecture>("block_theme");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!rawBrief.trim() || rawBrief.trim().length < 10) {
      setError("Please enter a brief of at least 10 characters.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || "Untitled project",
          clientName: clientName.trim() || undefined,
          rawBrief: rawBrief.trim(),
          architecture
        })
      });

      if (!res.ok) {
        const body = (await res.json()) as { error?: string };
        throw new Error(
          typeof body.error === "string"
            ? body.error
            : "Failed to create project"
        );
      }

      const { project } = (await res.json()) as { project: { id: string } };
      router.push(`/app/projects/${project.id}/brief`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setSubmitting(false);
    }
  }

  const planConfidenceItems = rawBrief.trim()
    ? [
        rawBrief.length > 50
          ? "Brief provided"
          : "Brief is short — add more detail",
        name.trim()
          ? `Project: ${name.trim()}`
          : "Name will default to 'Untitled project'",
        architecture === "block_theme"
          ? "Block Theme / FSE architecture"
          : "Hybrid ACF architecture",
        clientName.trim() ? `Client: ${clientName.trim()}` : null
      ].filter(Boolean)
    : ["Add a brief to preview your build plan"];

  const planConfidence = Math.min(
    30 +
      (rawBrief.length > 50 ? 30 : 0) +
      (name.trim() ? 20 : 0) +
      (clientName.trim() ? 20 : 0),
    100
  );

  return (
    <AccountShell>
      <form
        onSubmit={(e) => {
          void handleSubmit(e);
        }}
      >
        <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
          <div>
            <p className="text-xs uppercase tracking-[0.08em] text-bs-text-muted">
              Guided intake
            </p>
            <h1 className="mt-2 text-xl font-semibold">New project</h1>
            <p className="mt-1 text-sm text-bs-text-secondary">
              Turn a messy client brief into a reviewed theme plan before Phase
              2 generates three directions.
            </p>

            <Card className="mt-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <Badge>Step 1</Badge>
                  <h2 className="mt-2 text-lg font-semibold text-bs-text-primary">
                    Start method
                  </h2>
                </div>
                {searchParams.get("plan") ? (
                  <Badge>{searchParams.get("plan")}</Badge>
                ) : null}
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                {methods.map(({ label, icon: Icon }, index) => (
                  <button
                    key={label}
                    type="button"
                    className="rounded-bs-lg border border-bs-border bg-bs-surface-1 p-4 text-left text-sm text-bs-text-secondary hover:bg-bs-surface-3 data-[active=true]:border-bs-accent-tint-border data-[active=true]:bg-bs-accent-tint-fill"
                    data-active={selectedMethod === index}
                    onClick={() => setSelectedMethod(index)}
                    disabled={index !== 1}
                    title={index !== 1 ? "Coming soon" : undefined}
                  >
                    <Icon className="mb-3 text-bs-accent" size={16} />
                    {label}
                  </button>
                ))}
              </div>
            </Card>

            <Card className="mt-4 space-y-4">
              <div>
                <Badge>Step 2</Badge>
                <h2 className="mt-2 text-lg font-semibold text-bs-text-primary">
                  Guided intake
                </h2>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="grid gap-2 text-sm">
                  Client or project name
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Meridian Interiors"
                  />
                </label>
                <label className="grid gap-2 text-sm">
                  Business type
                  <Input
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder={
                      searchParams.get("niche") ?? "Interior design studio"
                    }
                  />
                </label>
              </div>
              <label className="grid gap-2 text-sm">
                Raw client brief <span className="text-bs-accent">*</span>
                <textarea
                  className="min-h-28 rounded-bs border border-bs-border bg-bs-surface-1 p-3 text-sm text-bs-text-primary outline-none placeholder:text-bs-text-muted focus:border-bs-accent"
                  value={rawBrief}
                  onChange={(e) => setRawBrief(e.target.value)}
                  placeholder="Paste the client's brief here — goals, pages, plugins, brand notes, constraints…"
                  required
                  minLength={10}
                />
              </label>
              <label className="grid gap-2 text-sm">
                Brand assets (optional)
                <input
                  className="rounded-bs border border-dashed border-bs-border bg-bs-surface-1 p-4 text-sm text-bs-text-secondary file:mr-3 file:rounded-bs file:border-0 file:bg-bs-accent-tint-fill file:px-3 file:py-2 file:text-bs-accent-light"
                  type="file"
                  multiple
                  accept="image/*,.pdf"
                />
              </label>
            </Card>

            <Card className="mt-4 space-y-4">
              <div>
                <Badge>Step 3</Badge>
                <h2 className="mt-2 text-lg font-semibold text-bs-text-primary">
                  Architecture
                </h2>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {(["block_theme", "hybrid_acf"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    data-active={architecture === option}
                    className="rounded-bs-lg border border-bs-border bg-bs-surface-1 p-4 text-left text-sm data-[active=true]:border-bs-accent-tint-border data-[active=true]:bg-bs-accent-tint-fill"
                    onClick={() => setArchitecture(option)}
                  >
                    <span className="text-md font-semibold text-bs-text-primary">
                      {option === "block_theme"
                        ? "Block Theme / FSE"
                        : "Hybrid ACF"}
                    </span>
                    <span className="mt-2 block text-bs-text-secondary">
                      {option === "block_theme"
                        ? "MVP default: native blocks, theme.json, templates, and patterns."
                        : "ACF Pro fields + block theme shell — for data-heavy builds."}
                    </span>
                  </button>
                ))}
              </div>
            </Card>
          </div>

          <aside className="space-y-4">
            <Card>
              <p className="text-xs uppercase tracking-[0.08em] text-bs-text-muted">
                Build plan review
              </p>
              <div className="mt-4 space-y-3">
                {planConfidenceItems.map((item) => (
                  <div key={item} className="flex gap-2 text-sm">
                    <CheckCircle2 className="mt-0.5 text-bs-accent" size={14} />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
              <div className="mt-5">
                <div className="mb-2 flex justify-between text-sm">
                  <span>Plan confidence</span>
                  <span>{planConfidence}%</span>
                </div>
                <Progress value={planConfidence} />
              </div>
            </Card>

            {error ? (
              <Card className="border-red-500/30 bg-red-500/10">
                <p className="text-sm text-red-400">{error}</p>
              </Card>
            ) : null}

            <Card>
              <p className="text-md font-semibold text-bs-text-primary">
                Next: 3 directions
              </p>
              <p className="mt-2 text-sm text-bs-text-secondary">
                Phase 2 will generate three selectable design directions from
                this approved plan.
              </p>
              <Button
                variant="primary"
                className="mt-4 w-full"
                type="submit"
                disabled={submitting || rawBrief.trim().length < 10}
              >
                {submitting ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Creating project…
                  </>
                ) : (
                  "Create project"
                )}
              </Button>
            </Card>
          </aside>
        </div>
      </form>
    </AccountShell>
  );
}

export default function NewProjectPage() {
  return (
    <Suspense>
      <NewProjectForm />
    </Suspense>
  );
}
