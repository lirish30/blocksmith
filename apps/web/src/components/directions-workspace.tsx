"use client";

import { useState } from "react";
import { Check, ChevronRight, Loader2, Sparkles, Wand2 } from "lucide-react";
import { Badge, Button, Card, Progress } from "@blocksmith/ui";
import { waitForGenerationJob } from "@/lib/generation-job-events";

interface DesignDirectionRow {
  id: string;
  label: string;
  description: string;
  tokens: Record<string, unknown>;
  patternChoices: Record<string, string>;
  isSelected: boolean;
  sortOrder: number;
}

interface DirectionsWorkspaceProps {
  projectId: string;
  initialDirections?: DesignDirectionRow[];
  onThemeBuilt?: () => void;
}

type Step = "idle" | "generating" | "pick" | "building" | "done";
async function readApiResponse<T>(response: Response): Promise<T> {
  const text = await response.text();

  if (!text) {
    throw new Error(
      `Request failed with ${response.status} ${response.statusText || "response"} and no response body`
    );
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(
      `Request failed with ${response.status} ${response.statusText || "response"} and a non-JSON response`
    );
  }
}

function SwatchRow({ tokens }: { tokens: Record<string, unknown> }) {
  const palette = tokens["palette"] as Record<string, string> | undefined;
  if (!palette) return null;

  const swatches = [
    palette["primary"],
    palette["secondary"],
    palette["accent"],
    palette["background"],
    palette["surface"]
  ].filter(Boolean);

  return (
    <div className="flex gap-1">
      {swatches.map((hex, i) => (
        <span
          key={i}
          className="block size-4 rounded-full border border-bs-border/50"
          style={{ backgroundColor: hex }}
          title={hex}
        />
      ))}
    </div>
  );
}

function TokenPreview({ tokens }: { tokens: Record<string, unknown> }) {
  const palette = tokens["palette"] as Record<string, string> | undefined;
  const typography = tokens["typography"] as Record<string, string> | undefined;

  return (
    <div
      className="mt-3 overflow-hidden rounded-bs border border-bs-border"
      style={{
        backgroundColor: palette?.["background"] ?? "#fff",
        color: palette?.["text"] ?? "#000"
      }}
    >
      <div
        className="px-3 py-2"
        style={{ backgroundColor: palette?.["primary"] ?? "#000" }}
      >
        <div className="flex items-center justify-between">
          <span
            className="text-[9px] font-semibold"
            style={{ color: palette?.["background"] ?? "#fff" }}
          >
            LOGO
          </span>
          <div className="flex gap-2">
            {["About", "Services", "Contact"].map((item) => (
              <span
                key={item}
                className="text-[8px]"
                style={{
                  color: palette?.["background"] ?? "#fff",
                  opacity: 0.75
                }}
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="space-y-1 px-3 py-3">
        <p
          className="text-[11px] font-bold leading-tight"
          style={{ fontFamily: `"${typography?.["headingFont"] ?? "serif"}"` }}
        >
          Expert Services
        </p>
        <p className="text-[8px]" style={{ color: palette?.["textMuted"] }}>
          We help businesses achieve their goals.
        </p>
        <div className="flex gap-1.5 pt-1">
          <span
            className="rounded px-2 py-0.5 text-[8px] font-semibold"
            style={{
              backgroundColor: palette?.["accent"] ?? "#000",
              color: palette?.["background"] ?? "#fff"
            }}
          >
            Get Started
          </span>
          <span
            className="rounded border px-2 py-0.5 text-[8px]"
            style={{
              borderColor: palette?.["border"],
              color: palette?.["text"]
            }}
          >
            Learn More
          </span>
        </div>
      </div>
    </div>
  );
}

function DirectionCard({
  direction,
  isSelected,
  onSelect
}: {
  direction: DesignDirectionRow;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const pc = direction.patternChoices;

  return (
    <div
      className={`relative flex flex-col rounded-bs-lg border p-3 transition-all ${
        isSelected
          ? "border-bs-accent bg-bs-accent/5 shadow-[0_0_0_1px_var(--bs-accent)]"
          : "border-bs-border bg-bs-surface-1 hover:border-bs-accent/50"
      }`}
    >
      {isSelected && (
        <span className="absolute right-2 top-2 flex size-5 items-center justify-center rounded-full bg-bs-accent text-white">
          <Check size={10} />
        </span>
      )}
      <div className="mb-2 flex items-start justify-between gap-2">
        <div>
          <Badge>{direction.label}</Badge>
        </div>
      </div>
      <p className="text-[10px] leading-[15px] text-bs-text-secondary">
        {direction.description}
      </p>

      <SwatchRow tokens={direction.tokens} />
      <TokenPreview tokens={direction.tokens} />

      <div className="mt-3 grid gap-1 font-mono text-[8px] text-bs-text-muted">
        {Object.entries(pc).map(([key, val]) => (
          <div key={key} className="flex items-center gap-1">
            <span className="text-bs-text-subtle capitalize">
              {key.replace(/([A-Z])/g, " $1").trim()}:
            </span>
            <span className="text-bs-accent">{val}</span>
          </div>
        ))}
      </div>

      <Button
        variant={isSelected ? "primary" : "ghost"}
        size="sm"
        className="mt-3 w-full"
        onClick={onSelect}
        disabled={isSelected}
      >
        {isSelected ? (
          <>
            <Check size={11} /> Selected
          </>
        ) : (
          "Choose this direction"
        )}
      </Button>
    </div>
  );
}

export function DirectionsWorkspace({
  projectId,
  initialDirections,
  onThemeBuilt
}: DirectionsWorkspaceProps) {
  const [step, setStep] = useState<Step>(
    initialDirections && initialDirections.length > 0 ? "pick" : "idle"
  );
  const [directions, setDirections] = useState<DesignDirectionRow[]>(
    initialDirections ?? []
  );
  const [selectedId, setSelectedId] = useState<string | null>(
    initialDirections?.find((d) => d.isSelected)?.id ?? null
  );
  const [error, setError] = useState<string | null>(null);
  const [buildProgress, setBuildProgress] = useState(0);

  async function handleGenerateDirections() {
    setStep("generating");
    setError(null);

    try {
      const res = await fetch(`/api/projects/${projectId}/directions`, {
        method: "POST"
      });
      if (!res.ok) {
        const body = await readApiResponse<{ error?: string }>(res);
        throw new Error(body.error ?? "Failed to generate directions");
      }
      const body = await readApiResponse<{ directions: DesignDirectionRow[] }>(
        res
      );
      setDirections(body.directions);
      setStep("pick");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      setStep("idle");
    }
  }

  async function handleSelectDirection(dirId: string) {
    setSelectedId(dirId);
    try {
      const res = await fetch(
        `/api/projects/${projectId}/directions/${dirId}/select`,
        { method: "POST" }
      );
      if (!res.ok) {
        const body = await readApiResponse<{ error?: string }>(res);
        throw new Error(body.error ?? "Failed to select direction");
      }
      setDirections((prev) =>
        prev.map((d) => ({ ...d, isSelected: d.id === dirId }))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    }
  }

  async function handleBuildTheme() {
    if (!selectedId) return;
    setStep("building");
    setError(null);
    setBuildProgress(0);

    try {
      const res = await fetch(`/api/projects/${projectId}/generate`, {
        method: "POST"
      });

      if (!res.ok) {
        const body = await readApiResponse<{ error?: string }>(res);
        throw new Error(body.error ?? "Build failed");
      }

      const body = await readApiResponse<{ jobId: string }>(res);
      await waitForGenerationJob(body.jobId, (event) => {
        setBuildProgress(event.progress);
      });
      setBuildProgress(100);
      setStep("done");
      onThemeBuilt?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      setStep("pick");
    }
  }

  // ---- Render states -------------------------------------------------------

  if (step === "idle") {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center gap-5 rounded-bs-lg border border-dashed border-bs-border bg-bs-surface-1 p-10">
        <div className="flex size-12 items-center justify-center rounded-bs-full bg-bs-accent/10">
          <Sparkles size={22} className="text-bs-accent" />
        </div>
        <div className="text-center">
          <h2 className="text-lg font-semibold text-bs-text-primary">
            Build 3 Design Directions
          </h2>
          <p className="mt-2 max-w-sm text-sm text-bs-text-secondary">
            Blocksmith will plan your sitemap and generate 3 distinct visual
            directions. Pick one to build from.
          </p>
        </div>
        {error && (
          <p className="rounded-bs border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
            {error}
          </p>
        )}
        <Button
          variant="primary"
          onClick={() => {
            void handleGenerateDirections();
          }}
        >
          <Wand2 size={13} /> Generate 3 Directions
        </Button>
      </div>
    );
  }

  if (step === "generating") {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center gap-5 p-10">
        <Loader2 size={28} className="animate-spin text-bs-accent" />
        <div className="text-center">
          <p className="font-medium text-bs-text-primary">
            Planning your sitemap...
          </p>
          <p className="mt-1 text-sm text-bs-text-secondary">
            Then generating 3 design directions
          </p>
        </div>
        <div className="w-64">
          <Progress value={0} className="animate-pulse" />
        </div>
      </div>
    );
  }

  if (step === "pick" || step === "building") {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-bs-text-primary">
              Choose a Direction
            </h2>
            <p className="mt-0.5 text-xs text-bs-text-secondary">
              Select the visual direction that best fits your client&apos;s
              brand.
            </p>
          </div>
          {selectedId && step === "pick" && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                void handleBuildTheme();
              }}
            >
              Build Theme <ChevronRight size={13} />
            </Button>
          )}
          {step === "building" && (
            <div className="flex items-center gap-2 text-xs text-bs-text-secondary">
              <Loader2 size={12} className="animate-spin text-bs-accent" />
              Building...{" "}
              <span className="font-mono text-bs-accent">{buildProgress}%</span>
            </div>
          )}
        </div>

        {error && (
          <p className="rounded-bs border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
            {error}
          </p>
        )}

        <div className="grid gap-4 md:grid-cols-3">
          {directions.map((dir) => (
            <DirectionCard
              key={dir.id}
              direction={dir}
              isSelected={dir.id === selectedId}
              onSelect={() => {
                void handleSelectDirection(dir.id);
              }}
            />
          ))}
        </div>

        {step === "building" && (
          <Card className="p-3">
            <p className="mb-2 text-[10px] font-medium text-bs-text-primary">
              Generating theme files...
            </p>
            <Progress value={buildProgress} />
            <div className="mt-2 grid gap-1 font-mono text-[9px] text-bs-text-muted">
              {buildProgress >= 10 && (
                <span className="text-bs-accent">
                  ✓ Sitemap → templates mapping
                </span>
              )}
              {buildProgress >= 30 && (
                <span className="text-bs-accent">✓ theme.json compiled</span>
              )}
              {buildProgress >= 50 && (
                <span className="text-bs-accent">
                  ✓ Block patterns generated
                </span>
              )}
              {buildProgress >= 70 && (
                <span className="text-bs-accent">✓ functions.php written</span>
              )}
              {buildProgress >= 88 && (
                <span className="text-bs-accent">✓ Manifest validated</span>
              )}
            </div>
          </Card>
        )}
      </div>
    );
  }

  // step === "done"
  return (
    <div className="flex min-h-[420px] flex-col items-center justify-center gap-5 p-10">
      <div className="flex size-12 items-center justify-center rounded-bs-full bg-green-500/10">
        <Check size={22} className="text-green-500" />
      </div>
      <div className="text-center">
        <h2 className="text-lg font-semibold text-bs-text-primary">
          Theme Generated!
        </h2>
        <p className="mt-2 text-sm text-bs-text-secondary">
          Your block theme files are ready. Head to the Preview tab to see it
          live.
        </p>
      </div>
      <div className="flex gap-2">
        <Button variant="ghost" size="sm" onClick={() => setStep("pick")}>
          Change Direction
        </Button>
        <Button variant="primary" size="sm" onClick={() => onThemeBuilt?.()}>
          View Preview <ChevronRight size={13} />
        </Button>
      </div>
    </div>
  );
}
