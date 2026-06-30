"use client";

import { useEffect, useState } from "react";
import {
  Code2,
  File,
  Folder,
  Monitor,
  RefreshCw,
  RotateCcw,
  Shuffle,
  Shield,
  Smartphone,
  Tablet
} from "lucide-react";
import {
  PreviewCanvas,
  type PreviewMode,
  type ViewportMode
} from "@/components/preview-canvas";

interface ThemeFile {
  path: string;
  content: string;
  encoding: "utf8" | "base64";
}

interface ThemeVersionRow {
  id: string;
  version: number;
  label: string;
  createdAt: string;
  fileCount: number;
  themeSlug: string | null;
  fileManifest: unknown;
}

// ---------------------------------------------------------------------------
// Version History Panel
// ---------------------------------------------------------------------------
function VersionHistoryPanel({
  versions,
  activeVersionId,
  onRestore,
  onSelect
}: {
  versions: ThemeVersionRow[];
  activeVersionId: string;
  onRestore: (versionId: string) => void;
  onSelect: (version: ThemeVersionRow) => void;
}) {
  return (
    <div className="grid gap-2 font-mono text-[9px]">
      {versions.map((version) => {
        const active = version.id === activeVersionId;
        return (
          <button
            key={version.id}
            className={`flex items-center gap-1.5 text-left ${
              active ? "text-bs-accent-light" : "text-bs-text-faint"
            }`}
            type="button"
            onClick={() => onSelect(version)}
            onDoubleClick={() => onRestore(version.id)}
          >
            <span
              className={`size-[6px] rounded-bs-full ${
                active ? "bg-bs-accent" : "bg-bs-surface-4"
              }`}
            />
            v{version.version} — {version.label}
          </button>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------
export interface PreviewWorkspaceProps {
  projectId: string;
  /** Increment to trigger a version refetch (e.g. after a chat revision). */
  refreshKey?: number;
  onSectionClick?: (context: string) => void;
  onSectionRegenerated?: (summary: string) => void;
}

export function PreviewWorkspace({
  projectId,
  refreshKey = 0,
  onSectionClick,
  onSectionRegenerated
}: PreviewWorkspaceProps) {
  const [versions, setVersions] = useState<ThemeVersionRow[]>([]);
  const [activeVersion, setActiveVersion] = useState<ThemeVersionRow | null>(
    null
  );
  const [themeFiles, setThemeFiles] = useState<ThemeFile[]>([]);
  const [loadingVersions, setLoadingVersions] = useState(false);
  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [previewMode, setPreviewMode] = useState<PreviewMode>("preview");
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [regeneratingSection, setRegeneratingSection] = useState(false);
  const [sectionError, setSectionError] = useState<string | null>(null);
  const [showDiff, setShowDiff] = useState(false);
  const [selectedFile, setSelectedFile] = useState<ThemeFile | null>(null);
  const [canvasRefreshKey, setCanvasRefreshKey] = useState(0);

  async function fetchVersions() {
    setLoadingVersions(true);
    try {
      const res = await fetch(`/api/projects/${projectId}/versions`);
      if (!res.ok) {
        setVersions([]);
        setActiveVersion(null);
        return;
      }
      const { versions: rows } = (await res.json()) as {
        versions: ThemeVersionRow[];
      };
      const nextRows = rows.length > 0 ? rows : [];
      setVersions(nextRows);
      // On first load or after refresh, auto-select latest
      setActiveVersion(nextRows[0] ?? null);
    } catch {
      setVersions([]);
      setActiveVersion(null);
    } finally {
      setLoadingVersions(false);
    }
  }

  useEffect(() => {
    if (projectId === "demo") return;
    void fetchVersions();
  }, [projectId, refreshKey]); // fetchVersions intentionally omitted — stable identity not guaranteed

  // Sync theme files when active version changes
  useEffect(() => {
    if (!activeVersion?.fileManifest) {
      setThemeFiles([]);
      return;
    }
    const manifest = activeVersion.fileManifest as { files: ThemeFile[] };
    setThemeFiles(manifest.files ?? []);
  }, [activeVersion]);

  async function handleRestore(versionId: string) {
    const res = await fetch(`/api/projects/${projectId}/versions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "restore", versionId })
    });
    if (res.ok) {
      void fetchVersions();
    }
  }

  function handleSectionClick(ctx: string) {
    setSelectedSection(ctx);
    setSectionError(null);
    onSectionClick?.(ctx);
  }

  async function handleRegenerateSection() {
    if (!selectedSection || regeneratingSection) return;

    setRegeneratingSection(true);
    setSectionError(null);
    try {
      const res = await fetch(`/api/projects/${projectId}/regenerate-section`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sectionSlug: selectedSection })
      });

      if (!res.ok) {
        const body = (await res.json()) as { error?: string };
        throw new Error(body.error ?? "Section regeneration failed");
      }

      const data = (await res.json()) as {
        summary: string;
        versionNumber: number;
        alternatives: Array<{ previewLabel: string }>;
      };

      onSectionRegenerated?.(
        `${data.summary} Loaded v${data.versionNumber}: ${data.alternatives
          .map((a) => a.previewLabel)
          .join(", ")}.`
      );
      setSelectedSection(null);
      await fetchVersions();
    } catch (err) {
      setSectionError(
        err instanceof Error ? err.message : "Section regeneration failed"
      );
    } finally {
      setRegeneratingSection(false);
    }
  }

  const themeSlug =
    (activeVersion?.fileManifest as { themeSlug?: string } | null)?.themeSlug ??
    activeVersion?.themeSlug ??
    "blocksmith-theme";
  const diffRows = buildDiffRows(activeVersion, versions[1] ?? null);

  const folders = Array.from(
    new Set(
      themeFiles
        .map((file) => file.path.split("/")[0])
        .filter((folder): folder is string => Boolean(folder))
    )
  );
  const looseFiles = themeFiles.filter((file) => !file.path.includes("/"));

  if (loadingVersions) {
    return (
      <div className="flex h-full items-center justify-center gap-3 text-bs-text-secondary">
        <RefreshCw size={16} className="animate-spin" />
        <span className="text-sm">Loading theme preview…</span>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0">
      <div className="flex min-w-0 flex-1 flex-col">
        {/* ── Sub-toolbar ─────────────────────────────────────────────── */}
        <div className="flex flex-none items-center justify-between border-b border-[rgba(255,255,255,0.06)] bg-[rgba(5,12,16,0.6)] px-4 py-[7px]">
          {/* Left: viewport icons + URL bar */}
          <div className="flex items-center gap-2">
            <div className="flex gap-0.5">
              {(
                [
                  { mode: "desktop" as const, Icon: Monitor },
                  { mode: "tablet" as const, Icon: Tablet },
                  { mode: "mobile" as const, Icon: Smartphone }
                ] as const
              ).map(({ mode: vm, Icon }) => (
                <button
                  key={vm}
                  onClick={() => setViewport(vm)}
                  aria-label={vm}
                  className={`rounded-bs p-1.5 transition-colors ${
                    viewport === vm
                      ? "bg-[rgba(184,204,232,0.1)] text-[#b8cce8]"
                      : "text-[rgba(255,255,255,0.32)] hover:text-[rgba(255,255,255,0.6)]"
                  }`}
                >
                  <Icon size={14} />
                </button>
              ))}
            </div>

            <div className="h-3.5 w-px bg-[rgba(255,255,255,0.07)]" />

            <div className="flex items-center gap-1.5 rounded-bs border border-[rgba(255,255,255,0.07)] bg-[rgba(255,255,255,0.04)] px-3 py-[5px]">
              <Shield size={11} className="text-[rgba(255,255,255,0.28)]" />
              <span className="font-mono text-[11px] text-[rgba(255,255,255,0.28)]">
                {themeSlug}.preview.local
              </span>
            </div>
          </div>

          {/* Right: Preview/Inspect/Structure + small canvas actions */}
          <div className="flex items-center gap-2">
            <div className="flex gap-0.5">
              {(["preview", "inspect", "structure"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setPreviewMode(m)}
                  className={`rounded-bs px-2.5 py-1 text-[12px] capitalize transition-colors ${
                    previewMode === m
                      ? "bg-[rgba(184,204,232,0.08)] text-[#b8cce8]"
                      : "text-[rgba(255,255,255,0.28)] hover:text-[rgba(255,255,255,0.55)]"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            <div className="h-3.5 w-px bg-[rgba(255,255,255,0.07)]" />

            <button
              className="rounded-bs p-1.5 text-[rgba(255,255,255,0.32)] hover:text-[rgba(255,255,255,0.55)]"
              aria-label="Undo preview action"
              type="button"
              onClick={() => setSelectedSection(null)}
            >
              <RotateCcw size={13} />
            </button>
            <button
              className="rounded-bs p-1.5 text-[rgba(255,255,255,0.32)] hover:text-[rgba(255,255,255,0.55)]"
              aria-label="Refresh preview"
              type="button"
              onClick={() => setCanvasRefreshKey((key) => key + 1)}
            >
              <RefreshCw size={13} />
            </button>
          </div>
        </div>

        {/* ── Canvas + version history ──────────────────────────────── */}
        <div className="flex min-h-0 flex-1">
          <div className="relative min-h-0 flex-1 overflow-hidden">
            <PreviewCanvas
              key={`${activeVersion?.id ?? "empty"}-${canvasRefreshKey}`}
              themeSlug={themeSlug}
              themeFiles={themeFiles}
              viewport={viewport}
              mode={previewMode}
              onSectionClick={handleSectionClick}
              selectedSection={selectedSection}
            />
            {!activeVersion && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-bs-bg/80">
                <p className="rounded-bs border border-bs-border bg-bs-surface-1 px-3 py-2 text-xs text-bs-text-muted">
                  Generate a theme to load the live WordPress preview.
                </p>
              </div>
            )}

            {selectedSection && (
              <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-bs-full border border-bs-accent/40 bg-bs-bg-header px-3 py-1.5 text-[11px] shadow-lg">
                <span className="text-bs-text-muted">Section:</span>
                <span className="max-w-[200px] truncate font-mono text-bs-accent">
                  {selectedSection}
                </span>
                <button
                  onClick={() => {
                    void handleRegenerateSection();
                  }}
                  className="flex items-center gap-1 rounded-bs-full border border-bs-accent/25 bg-bs-accent/10 px-2 py-1 text-bs-accent hover:bg-bs-accent/15 disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={regeneratingSection}
                  type="button"
                >
                  <Shuffle size={11} />
                  {regeneratingSection ? "Regenerating..." : "Regenerate + 3"}
                </button>
                <button
                  onClick={() => setSelectedSection(null)}
                  className="ml-1 text-bs-text-muted hover:text-bs-text-secondary"
                >
                  ×
                </button>
              </div>
            )}

            {sectionError && (
              <div className="absolute bottom-16 left-1/2 z-20 max-w-sm -translate-x-1/2 rounded-bs border border-red-500/30 bg-red-500/10 px-3 py-2 text-[10px] text-red-300">
                {sectionError}
              </div>
            )}

            {showDiff && (
              <div className="absolute inset-x-6 bottom-6 z-30 max-h-[52vh] overflow-hidden rounded-bs-lg border border-bs-border bg-bs-bg-header shadow-lg">
                <div className="flex items-center justify-between border-b border-bs-border px-3 py-2">
                  <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
                    Version diff
                  </p>
                  <button
                    className="text-xs text-bs-text-muted hover:text-bs-text-secondary"
                    type="button"
                    onClick={() => setShowDiff(false)}
                  >
                    Close
                  </button>
                </div>
                <div className="max-h-[44vh] overflow-auto p-3">
                  {diffRows.length > 0 ? (
                    <div className="grid gap-2 font-mono text-[10px]">
                      {diffRows.map((row) => (
                        <div
                          key={row.path}
                          className="rounded-bs border border-bs-border bg-bs-surface-1 p-2"
                        >
                          <p className="text-bs-accent">
                            {row.status} {row.path}
                          </p>
                          <pre className="mt-2 whitespace-pre-wrap text-bs-text-muted">
                            {row.preview}
                          </pre>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-bs-text-muted">
                      No previous version is available to compare.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <aside className="w-[200px] flex-none overflow-y-auto border-l border-bs-border bg-[rgba(5,10,14,0.7)] px-[13px] py-4">
        <p className="mb-2 font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
          Theme Files
        </p>
        <div className="grid gap-1 font-mono text-[9px]">
          {folders.map((folder) => (
            <div key={folder} className="grid gap-1">
              <div className="flex items-center gap-1.5 rounded-bs px-1 py-0.5 text-bs-accent-light">
                <Folder size={10} />
                {folder}/
              </div>
              {themeFiles
                .filter((file) => file.path.startsWith(`${folder}/`))
                .map((file) => (
                  <button
                    key={file.path}
                    className="flex min-w-0 items-center gap-1.5 rounded-bs py-0.5 pl-4 pr-1 text-left text-bs-accent hover:bg-bs-surface-2"
                    type="button"
                    onClick={() => setSelectedFile(file)}
                  >
                    <File size={8} className="shrink-0" />
                    <span className="truncate">
                      {file.path.replace(`${folder}/`, "")}
                    </span>
                  </button>
                ))}
            </div>
          ))}
          {looseFiles.map((file) => (
            <button
              key={file.path}
              className="flex min-w-0 items-center gap-1.5 rounded-bs px-1 py-0.5 text-left text-bs-accent hover:bg-bs-surface-2"
              type="button"
              onClick={() => setSelectedFile(file)}
            >
              <File size={8} className="shrink-0" />
              <span className="truncate">{file.path}</span>
            </button>
          ))}
        </div>

        <div className="mt-5 border-t border-bs-border pt-4">
          <p className="mb-2 font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
            Versions
          </p>
          <VersionHistoryPanel
            versions={versions.slice(0, 3)}
            activeVersionId={activeVersion?.id ?? ""}
            onRestore={(v) => {
              void handleRestore(v);
            }}
            onSelect={(v) => {
              setActiveVersion(v);
            }}
          />
          <button
            className="mt-3 flex h-7 w-full items-center justify-center gap-1 rounded-bs border border-bs-border text-[9px] text-bs-text-muted hover:text-bs-accent"
            type="button"
            onClick={() => setShowDiff(true)}
          >
            View diff
          </button>
        </div>
      </aside>
      {selectedFile ? (
        <aside className="w-[360px] flex-none overflow-hidden border-l border-bs-border bg-bs-bg-header">
          <div className="flex items-center justify-between gap-3 border-b border-bs-border px-3 py-2">
            <div className="flex min-w-0 items-center gap-2">
              <Code2 size={13} className="shrink-0 text-bs-accent" />
              <p className="truncate font-mono text-[10px] text-bs-accent">
                {selectedFile.path}
              </p>
            </div>
            <button
              className="text-xs text-bs-text-muted hover:text-bs-text-secondary"
              type="button"
              onClick={() => setSelectedFile(null)}
            >
              Close
            </button>
          </div>
          <pre className="h-full overflow-auto whitespace-pre-wrap p-3 font-mono text-[10px] leading-[16px] text-bs-text-secondary">
            {selectedFile.encoding === "base64"
              ? "[base64 asset]"
              : selectedFile.content}
          </pre>
        </aside>
      ) : null}
    </div>
  );
}

function buildDiffRows(
  current: ThemeVersionRow | null,
  previous: ThemeVersionRow | null
) {
  if (!current || !previous) return [];
  const currentFiles = manifestFiles(current);
  const previousFiles = manifestFiles(previous);
  const paths = Array.from(
    new Set([...currentFiles.keys(), ...previousFiles.keys()])
  ).sort();

  return paths
    .map((path) => {
      const currentFile = currentFiles.get(path);
      const previousFile = previousFiles.get(path);
      if (currentFile?.content === previousFile?.content) return null;

      const status = !previousFile ? "+" : !currentFile ? "-" : "~";
      const preview = currentFile
        ? currentFile.content.slice(0, 900)
        : (previousFile?.content.slice(0, 900) ?? "");
      return { path, status, preview };
    })
    .filter((row): row is { path: string; status: string; preview: string } =>
      Boolean(row)
    );
}

function manifestFiles(version: ThemeVersionRow) {
  const manifest = version.fileManifest as { files?: ThemeFile[] };
  return new Map((manifest.files ?? []).map((file) => [file.path, file]));
}
