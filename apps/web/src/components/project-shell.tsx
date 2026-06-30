"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  AlertTriangle,
  ChevronLeft,
  CheckCircle2,
  Database,
  Download,
  Eye,
  FileArchive,
  FileCode2,
  FileDown,
  GitBranch,
  Github,
  Library,
  MessageSquare,
  Palette,
  Plug,
  Plus,
  Save,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  UserCircle2,
  WandSparkles
} from "lucide-react";
import { Badge, Button, Card, Input, Progress } from "@blocksmith/ui";
import { curatedComponents } from "@blocksmith/components";
import {
  buildExportBundle,
  type QaCategory,
  type QaIssue
} from "@blocksmith/qa";
import { PreviewWorkspace } from "@/components/preview-workspace";
import { DirectionsWorkspace } from "@/components/directions-workspace";
import { buildCompanionPlugin } from "@blocksmith/theme-engine";
import { buildProjectLiveData } from "@/lib/project-live-data";

const tabs = [
  "brief",
  "pages",
  "styles",
  "components",
  "plugins",
  "data",
  "qa",
  "export"
];

const tabIcons = {
  brief: FileCode2,
  pages: Eye,
  styles: Palette,
  components: Library,
  plugins: Plug,
  data: Database,
  qa: ShieldCheck,
  export: Download
} as const;

const chatModes = ["Build", "Edit", "Explain", "QA", "Export"] as const;
type ChatMode = (typeof chatModes)[number];
type ProjectLiveData = ReturnType<typeof buildProjectLiveData>;

const componentPreviewImages = [
  "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1497366858526-0766cadbe8fa?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1486304873000-235643847519?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1593696140826-c58b021acf8b?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80"
];

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
  changedFiles?: string[];
  versionNumber?: number;
}

// ---------------------------------------------------------------------------
// Functional chat sidebar (revision-aware)
// ---------------------------------------------------------------------------
function ChatSidebar({
  projectId,
  activeMode,
  onModeChange,
  hasTheme,
  selectedSection,
  externalNotice,
  onRevisionComplete
}: {
  projectId: string;
  activeMode: ChatMode;
  onModeChange: (m: ChatMode) => void;
  hasTheme: boolean;
  selectedSection?: string | null;
  externalNotice?: string | null;
  onRevisionComplete?: () => void;
}) {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  // Load message history from DB on mount
  useEffect(() => {
    fetch(`/api/projects/${projectId}/messages`)
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          data?: {
            messages?: Array<{
              role: string;
              content: string;
              metadata?: Record<string, unknown> | null;
            }>;
          } | null
        ) => {
          if (!data?.messages?.length) return;
          setMessages(
            data.messages.map((m) => ({
              role: m.role as "user" | "assistant",
              content: m.content,
              changedFiles:
                typeof m.metadata?.["changedFiles"] === "string"
                  ? m.metadata["changedFiles"].split(",").filter(Boolean)
                  : undefined,
              versionNumber:
                typeof m.metadata?.["versionNumber"] === "number"
                  ? m.metadata["versionNumber"]
                  : undefined
            }))
          );
        }
      )
      .catch(() => null);
  }, [projectId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!externalNotice) return;
    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        content: externalNotice
      }
    ]);
  }, [externalNotice]);

  async function send(text: string = input.trim()) {
    if (!text || sending) return;
    setInput("");
    setError(null);
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setSending(true);

    try {
      if (hasTheme && (activeMode === "Edit" || activeMode === "Build")) {
        await fetch(`/api/projects/${projectId}/messages`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            role: "user",
            mode: activeMode.toLowerCase(),
            content: selectedSection ? `[${selectedSection}] ${text}` : text
          })
        });

        // Call revision agent
        const res = await fetch(`/api/projects/${projectId}/revise`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: text,
            mode: activeMode.toLowerCase(),
            selectedSection: selectedSection ?? undefined
          })
        });
        if (!res.ok) {
          const body = (await res.json()) as { error?: string };
          throw new Error(body.error ?? "Revision failed");
        }
        const data = (await res.json()) as {
          summary: string;
          changedFiles: { path: string }[];
          versionNumber: number;
        };
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.summary,
            changedFiles: data.changedFiles.map((f) => f.path),
            versionNumber: data.versionNumber
          }
        ]);
        onRevisionComplete?.();
      } else {
        // Persist message only (no AI revision yet)
        await fetch(`/api/projects/${projectId}/messages`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            role: "user",
            mode: activeMode.toLowerCase(),
            content: selectedSection ? `[${selectedSection}] ${text}` : text
          })
        });
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: `I'll help with that. ${hasTheme ? "" : "Generate a theme first to enable AI revisions."}`
          }
        ]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send");
    } finally {
      setSending(false);
    }
  }

  const quickActions = [
    "Make it more premium",
    "Show diff",
    selectedSection ? `3 alternatives for ${selectedSection}` : "3 alternatives"
  ];

  return (
    <aside className="flex flex-col bg-[rgba(6,14,18,0.7)] border-r border-[rgba(255,255,255,0.07)]">
      <div className="border-b border-[rgba(255,255,255,0.06)] px-3 py-2.5">
        <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
          Theme assistant
        </p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex gap-2 ${msg.role === "user" ? "ml-8 flex-row-reverse items-start" : ""}`}
          >
            {msg.role === "assistant" ? (
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-bs-full bg-bs-accent-gradient">
                <MessageSquare size={10} />
              </span>
            ) : (
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-bs-full border border-bs-border bg-bs-surface-3">
                <UserCircle2 size={11} />
              </span>
            )}
            <div
              className={`min-w-0 ${msg.role === "user" ? "w-[212px] flex-none" : "flex-1"}`}
            >
              <div
                className={`px-3 py-2.5 ${
                  msg.role === "user"
                    ? "rounded-bl-[10px] rounded-br-[10px] rounded-tl-[10px] rounded-tr-[6px] bg-[rgba(255,255,255,0.08)] border border-[rgba(255,255,255,0.1)]"
                    : "rounded-bl-[10px] rounded-br-[10px] rounded-tl-[6px] rounded-tr-[10px] bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.07)]"
                }`}
              >
                <p
                  className={`text-xs leading-[18px] ${msg.role === "user" ? "text-[rgba(255,255,255,0.75)]" : "text-[rgba(255,255,255,0.52)]"}`}
                >
                  {msg.content}
                </p>
                {msg.changedFiles && msg.changedFiles.length > 0 && (
                  <div className="mt-2 grid gap-1 font-mono text-[9px] text-bs-accent">
                    {msg.changedFiles.map((f) => (
                      <span
                        key={f}
                        className="rounded border border-bs-accent/25 bg-bs-accent/10 px-1.5 py-0.5"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              {msg.versionNumber && (
                <p className="mt-1 pl-1 text-[8px] text-bs-text-subtle">
                  v{msg.versionNumber}
                </p>
              )}
            </div>
          </div>
        ))}
        {sending && (
          <div className="flex gap-2">
            <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-bs-full bg-bs-accent-gradient">
              <MessageSquare size={10} />
            </span>
            <div className="rounded-bl-[10px] rounded-br-[10px] rounded-tl-[6px] rounded-tr-[10px] bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.07)] px-3 py-2.5">
              <div className="flex gap-1">
                {[0, 0.2, 0.4].map((delay) => (
                  <span
                    key={delay}
                    className="inline-block size-1.5 animate-bounce rounded-full bg-bs-accent"
                    style={{ animationDelay: `${delay}s` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
        {error && (
          <p className="rounded-bs border border-red-500/30 bg-red-500/10 px-2 py-1.5 text-xs text-red-400">
            {error}
          </p>
        )}
        <div ref={endRef} />
      </div>

      {/* Quick actions + input */}
      <div className="border-t border-bs-border p-3 space-y-2">
        <div className="flex items-center justify-between gap-2 px-1">
          <span className="text-[10px] text-bs-text-muted">Agent</span>
          <select
            className="h-6 rounded-bs border border-bs-border bg-bs-surface-1 px-2 text-[10px] text-bs-text-secondary outline-none"
            value={activeMode}
            onChange={(event) => onModeChange(event.target.value as ChatMode)}
          >
            {chatModes.map((mode) => (
              <option key={mode} value={mode}>
                {mode}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2 rounded-bs-lg border border-bs-border bg-bs-surface-1 p-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) void send();
            }}
            placeholder={hasTheme ? "Refine the theme..." : "Ask a question..."}
            className="h-7 flex-1 border-0 text-xs"
            disabled={sending}
          />
          <Button
            variant="primary"
            size="icon"
            aria-label="Send"
            onClick={() => {
              void send();
            }}
            disabled={sending || !input.trim()}
          >
            <ArrowUp size={11} />
          </Button>
        </div>
        <div className="flex flex-wrap gap-3 px-1 text-[10px]">
          {quickActions.map((a) => (
            <button
              key={a}
              className="text-bs-text-muted hover:text-bs-accent"
              type="button"
              onClick={() => {
                void send(a);
              }}
            >
              {a}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}

// ---------------------------------------------------------------------------
// Pages workspace
// ---------------------------------------------------------------------------
function PagesWorkspace({
  projectId,
  refreshKey,
  onSectionClick,
  onSectionRegenerated,
  hasTheme,
  onThemeBuilt
}: {
  projectId: string;
  refreshKey: number;
  onSectionClick?: (context: string) => void;
  onSectionRegenerated?: (summary: string) => void;
  hasTheme: boolean;
  onThemeBuilt?: () => void;
}) {
  if (!hasTheme) {
    return (
      <DirectionsWorkspace projectId={projectId} onThemeBuilt={onThemeBuilt} />
    );
  }
  return (
    <PreviewWorkspace
      projectId={projectId}
      refreshKey={refreshKey}
      onSectionClick={onSectionClick}
      onSectionRegenerated={onSectionRegenerated}
    />
  );
}

// ---------------------------------------------------------------------------
// Public component
// ---------------------------------------------------------------------------
interface ProjectData {
  id: string;
  name: string;
  clientName: string | null;
  status: string;
  architecture: string;
  createdAt: string;
  updatedAt: string;
  brief: {
    rawBrief: string;
    structuredSpec: Record<string, unknown>;
  } | null;
  versions: Array<{
    id: string;
    version: number;
    label: string | null;
    fileManifest?: unknown;
    artifactUrl?: string | null;
  }>;
  generationJobs: Array<{
    kind: string;
    status: string;
    phase?: string | null;
    progress: number;
  }>;
  qaReports?: Array<{
    id: string;
    score: number;
    categoryScores: unknown;
    issues: unknown;
    createdAt: string;
  }>;
}

export function ProjectShell({
  projectId,
  activeTab
}: {
  projectId: string;
  activeTab: string;
}) {
  const [chatMode, setChatMode] = useState<ChatMode>("Build");
  const [hasTheme, setHasTheme] = useState(false);
  const [previewRefreshKey, setPreviewRefreshKey] = useState(0);
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [chatNotice, setChatNotice] = useState<string | null>(null);
  const [projectData, setProjectData] = useState<ProjectData | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [sharingLoading, setSharingLoading] = useState(false);
  const liveData = buildProjectLiveData(projectData);

  const refreshProjectData = useCallback(async () => {
    const res = await fetch(`/api/projects/${projectId}`);
    if (!res.ok) return;
    const data = (await res.json()) as { project?: ProjectData };
    if (!data.project) return;
    setProjectData(data.project);
    setHasTheme(data.project.versions.length > 0);
  }, [projectId]);

  // Load project data from DB
  useEffect(() => {
    void refreshProjectData().catch(() => null);
  }, [refreshProjectData]);

  async function handleSharePreview() {
    setSharingLoading(true);
    try {
      const res = await fetch(`/api/projects/${projectId}/share`, {
        method: "POST"
      });
      if (!res.ok) throw new Error("Failed to create share link");
      const data = (await res.json()) as { url: string };
      setShareUrl(data.url);
    } catch {
      // Fall through
    } finally {
      setSharingLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-bs-bg text-bs-text-primary">
      {/* ── Top bar ────────────────────────────────────────────────────── */}
      <header className="flex h-11 items-center justify-between border-b border-bs-border bg-bs-bg-header px-4 text-[10px]">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/app"
            className="flex h-4 items-center gap-1 text-[12px] font-light leading-4 text-[rgba(255,255,255,0.38)]"
          >
            <ChevronLeft size={14} /> Home
          </Link>
          <span className="text-base leading-6 text-bs-text-faint">/</span>
          <Link
            href="/app"
            className="flex items-center gap-2 text-sm font-semibold"
          >
            <span className="flex size-5 items-center justify-center rounded-bs bg-bs-accent-gradient text-[10px] text-white">
              ✦
            </span>
            Blocksmith
          </Link>
          <span className="text-base leading-6 text-bs-text-faint">/</span>
          <button
            className="truncate text-xs text-bs-text-subtle"
            type="button"
          >
            {projectData?.name ?? "Loading…"}
          </button>
        </div>
        <nav className="flex items-center gap-0.5">
          {tabs.map((tab) => {
            const Icon = tabIcons[tab as keyof typeof tabIcons];
            const active = activeTab === tab;

            return (
              <Link
                key={tab}
                href={`/app/projects/${projectId}/${tab}`}
                className={`flex h-[26px] items-center gap-1.5 rounded-bs px-[10px] text-[12px] font-medium leading-4 transition-colors ${
                  active
                    ? "border border-bs-accent-tint-border bg-bs-accent-tint-fill text-bs-accent-light"
                    : "border border-transparent text-[rgba(255,255,255,0.32)] hover:bg-bs-surface-3 hover:text-bs-text-secondary"
                }`}
              >
                <Icon size={14} />
                {tab[0]?.toUpperCase()}
                {tab.slice(1)}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          {shareUrl ? (
            <div className="flex items-center gap-2">
              <input
                readOnly
                value={shareUrl}
                className="h-7 w-48 rounded-bs border border-bs-border bg-bs-surface-1 px-2 font-mono text-[10px] text-bs-text-muted"
                onFocus={(e) => e.target.select()}
              />
              <button
                className="text-[10px] text-bs-accent hover:underline"
                type="button"
                onClick={() => setShareUrl(null)}
              >
                Close
              </button>
            </div>
          ) : (
            <button
              className="flex h-10 items-center gap-2 rounded-[10px] px-5 text-[14px] font-light text-bs-text-primary hover:bg-bs-surface-2 disabled:opacity-50"
              type="button"
              onClick={() => {
                void handleSharePreview();
              }}
              disabled={sharingLoading}
            >
              <Share2 size={11} />{" "}
              {sharingLoading ? "Sharing…" : "Share preview"}
            </button>
          )}
          <Link
            href={`/app/projects/${projectId}/export`}
            className="flex h-8 items-center gap-2 rounded-[10px] px-4 text-[14px] font-medium text-bs-text-primary hover:bg-bs-surface-2"
          >
            <Download size={11} /> Export
          </Link>
          <div className="group relative">
            <button
              className="flex size-7 items-center justify-center rounded-full border border-bs-border bg-bs-surface-3 hover:bg-bs-surface-4"
              type="button"
              aria-label="Account menu"
            >
              <UserCircle2 size={14} className="text-bs-text-secondary" />
            </button>
            <div className="invisible absolute right-0 top-8 z-10 grid w-36 gap-1 rounded-bs-lg border border-bs-border bg-bs-bg-header p-2 opacity-0 shadow-[0_8px_24px_rgba(0,0,0,0.4)] transition group-hover:visible group-hover:opacity-100">
              {[
                { label: "Account", href: "/app/account" },
                { label: "Billing", href: "/app/billing" },
                { label: "Team", href: "/app/team" },
                { label: "Help", href: "/docs" },
                { label: "Log out", href: "/login" }
              ].map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="rounded-bs px-2 py-1.5 text-sm hover:bg-bs-surface-3"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Body layout */}
      <div
        className="grid grid-cols-[300px_minmax(0,1fr)]"
        style={{ height: "calc(100vh - 44px)" }}
      >
        <ChatSidebar
          projectId={projectId}
          activeMode={chatMode}
          onModeChange={setChatMode}
          hasTheme={hasTheme}
          selectedSection={selectedSection}
          externalNotice={chatNotice}
          onRevisionComplete={() => {
            setPreviewRefreshKey((k) => k + 1);
            void refreshProjectData().catch(() => null);
          }}
        />

        <main
          className={
            activeTab === "brief" || activeTab === "pages"
              ? "min-h-0 overflow-hidden"
              : "min-h-0 overflow-auto p-4"
          }
          style={
            activeTab === "pages"
              ? { display: "flex", flexDirection: "column" }
              : undefined
          }
        >
          {activeTab === "brief" ? (
            <div className="h-full overflow-auto p-4">
              <BriefWorkspace
                project={projectData}
                liveData={liveData}
                onSaved={() => {
                  void refreshProjectData().catch(() => null);
                }}
              />
            </div>
          ) : activeTab === "pages" ? (
            <PagesWorkspace
              projectId={projectId}
              refreshKey={previewRefreshKey}
              hasTheme={hasTheme}
              onThemeBuilt={() => {
                setHasTheme(true);
                setPreviewRefreshKey((k) => k + 1);
                void refreshProjectData().catch(() => null);
              }}
              onSectionClick={setSelectedSection}
              onSectionRegenerated={(summary) => {
                setChatNotice(
                  `${summary} Use "Show diff" to inspect the changed pattern.`
                );
                setPreviewRefreshKey((k) => k + 1);
                setHasTheme(true);
              }}
            />
          ) : activeTab === "styles" ? (
            <StylesWorkspace
              projectId={projectId}
              projectData={projectData}
              liveData={liveData}
              onChanged={() => {
                setPreviewRefreshKey((key) => key + 1);
                void refreshProjectData().catch(() => null);
              }}
            />
          ) : activeTab === "components" ? (
            <ComponentsWorkspace projectId={projectId} />
          ) : activeTab === "plugins" ? (
            <PluginsWorkspace
              projectId={projectId}
              projectData={projectData}
              liveData={liveData}
              onChanged={() => {
                void refreshProjectData().catch(() => null);
              }}
            />
          ) : activeTab === "data" ? (
            <DataWorkspace
              projectId={projectId}
              projectData={projectData}
              liveData={liveData}
              onChanged={() => {
                void refreshProjectData().catch(() => null);
              }}
            />
          ) : activeTab === "qa" ? (
            <QaWorkspace projectId={projectId} report={liveData.qaReport} />
          ) : activeTab === "export" ? (
            <ExportWorkspace
              projectId={projectId}
              projectData={projectData}
              liveData={liveData}
            />
          ) : (
            <PlaceholderWorkspace activeTab={activeTab} projectId={projectId} />
          )}
        </main>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Brief workspace
// ---------------------------------------------------------------------------
const ARCH_LABELS: Record<string, string> = {
  block_theme: "Block Theme / FSE",
  hybrid_acf: "Hybrid ACF",
  classic: "Classic"
};

function BriefWorkspace({
  project,
  liveData,
  onSaved
}: {
  project: ProjectData | null;
  liveData: ProjectLiveData;
  onSaved: () => void;
}) {
  if (!project) {
    return (
      <div className="mx-auto flex max-w-[960px] items-center justify-center py-16">
        <p className="text-sm text-bs-text-muted">Loading project…</p>
      </div>
    );
  }

  return (
    <EditableBriefWorkspace
      project={project}
      liveData={liveData}
      onSaved={onSaved}
    />
  );
}

function EditableBriefWorkspace({
  project,
  liveData,
  onSaved
}: {
  project: ProjectData;
  liveData: ProjectLiveData;
  onSaved: () => void;
}) {
  const spec = project.brief?.structuredSpec ?? {};
  const audience =
    typeof spec?.["audience"] === "string" ? spec["audience"] : null;
  const goal = typeof spec?.["goal"] === "string" ? spec["goal"] : null;
  const budget = typeof spec?.["budget"] === "string" ? spec["budget"] : null;
  const businessType =
    typeof spec?.["businessType"] === "string" ? spec["businessType"] : null;
  const pages = Array.isArray(spec?.["pages"])
    ? (spec["pages"] as string[])
    : [];
  const plugins = Array.isArray(spec?.["plugins"])
    ? (spec["plugins"] as string[])
    : [];
  const risks = Array.isArray(spec?.["risks"])
    ? (spec["risks"] as string[]).join("; ")
    : null;
  const brand =
    typeof spec?.["brand"] === "object" && spec?.["brand"] !== null
      ? (spec["brand"] as Record<string, unknown>)
      : {};
  const [form, setForm] = useState({
    name: project.name,
    clientName: project.clientName ?? "",
    rawBrief: project.brief?.rawBrief ?? "",
    businessType: businessType ?? "",
    audience: audience ?? "",
    goal: goal ?? "",
    budget: budget ?? "",
    pages: pages.join(", "),
    plugins: plugins.join(", "),
    risks: risks ?? "",
    brandTone: typeof brand.tone === "string" ? brand.tone : "",
    brandStyle: typeof brand.style === "string" ? brand.style : ""
  });
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [imageUploadNotice, setImageUploadNotice] = useState<string | null>(
    null
  );

  const createdDate = new Date(project.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
  const updatedDate = new Date(project.updatedAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });

  async function saveProject() {
    setSaving(true);
    setSavedNotice(null);
    const nextSpec = {
      ...spec,
      businessType: form.businessType,
      audience: form.audience,
      goal: form.goal,
      budget: form.budget,
      pages: splitList(form.pages),
      plugins: splitList(form.plugins),
      risks: splitList(form.risks),
      brand: {
        ...brand,
        tone: form.brandTone,
        style: form.brandStyle
      },
      rawBrief: form.rawBrief
    };

    try {
      const res = await fetch(`/api/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          clientName: form.clientName,
          rawBrief: form.rawBrief,
          structuredSpec: nextSpec
        })
      });
      if (!res.ok) throw new Error("Save failed");
      setSavedNotice("Saved project brief and scope.");
      onSaved();
    } finally {
      setSaving(false);
    }
  }

  async function uploadThemeImage(file: File | null) {
    if (!file) return;
    setImageUploadNotice("Uploading theme image...");
    const body = new FormData();
    body.set("file", file);
    body.set("kind", "image");
    try {
      const res = await fetch(`/api/projects/${project.id}/assets`, {
        method: "POST",
        body
      });
      if (!res.ok) throw new Error("Image upload needs asset storage setup.");
      setImageUploadNotice("Theme image uploaded.");
    } catch (error) {
      setImageUploadNotice(
        error instanceof Error ? error.message : "Theme image upload failed."
      );
    }
  }

  const cptSummary = liveData.depthPlan.customPostTypes;

  return (
    <div className="mx-auto grid max-w-[1100px] gap-4 xl:grid-cols-[360px_minmax(0,1fr)]">
      <Card className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-base font-medium text-bs-text-primary">
              Project information
            </h1>
            <p className="mt-1 text-xs text-bs-text-secondary">
              Client, theme identity, and raw intake brief.
            </p>
          </div>
          <Badge>
            {project.status === "draft" ? "Active" : project.status}
          </Badge>
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-y-3 text-xs">
          {[
            ["Client", project.clientName ?? "—"],
            [
              "Architecture",
              ARCH_LABELS[project.architecture] ?? project.architecture
            ],
            ["Created", createdDate],
            ["Last edited", updatedDate]
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-bs-text-muted">{label}</dt>
              <dd className="mt-1 text-bs-text-secondary">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-5 grid gap-3">
          <BriefField
            label="Project / theme name"
            value={form.name}
            onChange={(value) => setForm((prev) => ({ ...prev, name: value }))}
          />
          <BriefField
            label="Client name"
            value={form.clientName}
            onChange={(value) =>
              setForm((prev) => ({ ...prev, clientName: value }))
            }
          />
          <BriefField
            label="Business type"
            value={form.businessType}
            onChange={(value) =>
              setForm((prev) => ({ ...prev, businessType: value }))
            }
          />
          <label className="block rounded-bs-lg border border-bs-border bg-bs-surface-1 p-3">
            <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
              Theme image
            </span>
            <input
              className="mt-2 block w-full text-xs text-bs-text-muted file:mr-3 file:rounded-bs file:border file:border-bs-border file:bg-bs-surface-2 file:px-2 file:py-1 file:text-xs file:text-bs-text-secondary"
              type="file"
              accept="image/*"
              onChange={(event) => {
                void uploadThemeImage(event.target.files?.[0] ?? null);
              }}
            />
            {imageUploadNotice ? (
              <span className="mt-2 block text-[10px] text-bs-text-muted">
                {imageUploadNotice}
              </span>
            ) : null}
          </label>
        </div>
        <div className="mt-5 rounded-bs-lg border border-bs-border bg-bs-surface-1 p-3">
          <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
            Raw client brief
          </p>
          <textarea
            className="mt-2 min-h-36 w-full rounded-bs border border-bs-border bg-bs-surface-2 p-3 text-xs leading-[18px] text-bs-text-body outline-none focus:border-bs-accent/40"
            value={form.rawBrief}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, rawBrief: event.target.value }))
            }
          />
        </div>
      </Card>

      <Card className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
              Project Scope
            </p>
            <p className="mt-2 text-xs leading-[18px] text-bs-text-secondary">
              Edit the build plan the theme generator uses for pages, style
              direction, data models, and plugin boundaries.
            </p>
          </div>
          <button
            className="flex h-8 items-center gap-1.5 rounded-bs border border-bs-accent/25 bg-bs-accent/10 px-3 text-xs text-bs-accent disabled:opacity-60"
            type="button"
            disabled={saving}
            onClick={() => {
              void saveProject();
            }}
          >
            <Save size={12} />
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
        {savedNotice ? (
          <p className="mt-3 rounded-bs border border-bs-accent/20 bg-bs-accent/10 px-3 py-2 text-xs text-bs-accent">
            {savedNotice}
          </p>
        ) : null}
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <BriefField
            label="Target audience"
            value={form.audience}
            onChange={(value) =>
              setForm((prev) => ({ ...prev, audience: value }))
            }
          />
          <BriefField
            label="Site goal"
            value={form.goal}
            onChange={(value) => setForm((prev) => ({ ...prev, goal: value }))}
          />
          <BriefField
            label="Budget range"
            value={form.budget}
            onChange={(value) =>
              setForm((prev) => ({ ...prev, budget: value }))
            }
          />
          <BriefField
            label="Brand tone"
            value={form.brandTone}
            onChange={(value) =>
              setForm((prev) => ({ ...prev, brandTone: value }))
            }
          />
        </div>
        <div className="mt-3 grid gap-3">
          <BriefField
            label="Sitemap"
            value={form.pages}
            onChange={(value) => setForm((prev) => ({ ...prev, pages: value }))}
            multiline
            hint="Comma-separated pages. These feed the generated templates and preview navigation."
          />
          <BriefField
            label="Technical requirements"
            value={form.plugins}
            onChange={(value) =>
              setForm((prev) => ({ ...prev, plugins: value }))
            }
            multiline
            hint="Plugins and integrations. CPT data stays in the companion plugin when needed."
          />
          <BriefField
            label="Risks and assumptions"
            value={form.risks}
            onChange={(value) => setForm((prev) => ({ ...prev, risks: value }))}
            multiline
          />
        </div>
        <div className="mt-4 rounded-bs-lg border border-bs-border bg-bs-surface-1 p-3">
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
              CPTs needed for this build
            </p>
            <Link
              href={`/app/projects/${project.id}/data`}
              className="text-xs text-bs-accent hover:underline"
            >
              Edit in Data
            </Link>
          </div>
          {cptSummary.length > 0 ? (
            <div className="mt-3 grid gap-2 md:grid-cols-2">
              {cptSummary.map((cpt) => (
                <div
                  key={cpt.slug}
                  className="rounded-bs border border-bs-border bg-bs-surface-2 p-3"
                >
                  <p className="text-xs font-medium text-bs-text-body">
                    {cpt.pluralLabel}
                  </p>
                  <p className="mt-1 font-mono text-[9px] text-bs-text-muted">
                    {cpt.slug} · {cpt.fields.length} fields ·{" "}
                    {cpt.archiveTemplate}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-xs text-bs-text-muted">
              No custom post types are required yet. Add portfolio, service,
              location, team, or testimonial requirements to generate CPTs.
            </p>
          )}
        </div>
      </Card>
    </div>
  );
}

function BriefField({
  label,
  value,
  onChange,
  multiline = false,
  hint
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
        {label}
      </span>
      {multiline ? (
        <textarea
          className="mt-2 min-h-20 w-full rounded-bs border border-bs-border bg-bs-surface-1 p-2 text-xs leading-[18px] text-bs-text-body outline-none focus:border-bs-accent/40"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input
          className="mt-2 h-9 w-full rounded-bs border border-bs-border bg-bs-surface-1 px-2 text-xs text-bs-text-body outline-none focus:border-bs-accent/40"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      {hint ? (
        <span className="mt-1 block text-[10px] leading-[15px] text-bs-text-subtle">
          {hint}
        </span>
      ) : null}
    </label>
  );
}

function splitList(value: string) {
  return value
    .split(/[,;\n]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

// ---------------------------------------------------------------------------
// Phase 4 workspaces
// ---------------------------------------------------------------------------
function StylesWorkspace({
  projectId,
  projectData,
  liveData,
  onChanged
}: {
  projectId: string;
  projectData: ProjectData | null;
  liveData: ProjectLiveData;
  onChanged: () => void;
}) {
  const [activePanel, setActivePanel] = useState("Colors");
  const [paletteDraft, setPaletteDraft] = useState(liveData.palette);
  const [typographyDraft, setTypographyDraft] = useState(
    liveData.typography.map((item) => ({
      name: item.name ?? "Font",
      fontFamily: item.fontFamily ?? ""
    }))
  );
  const [spacingDraft, setSpacingDraft] = useState(
    liveData.spacing.map((item) => ({
      slug: item.slug ?? "space",
      size: item.size ?? ""
    }))
  );
  const [savingStyles, setSavingStyles] = useState(false);
  const [styleNotice, setStyleNotice] = useState<string | null>(null);
  const styleNav = [
    "Colors",
    "Typography",
    "Spacing",
    "Borders",
    "Components",
    "Motion"
  ];
  const contrastRows = buildContrastRows(paletteDraft);

  useEffect(() => {
    setPaletteDraft(liveData.palette);
    setTypographyDraft(
      liveData.typography.map((item) => ({
        name: item.name ?? "Font",
        fontFamily: item.fontFamily ?? ""
      }))
    );
    setSpacingDraft(
      liveData.spacing.map((item) => ({
        slug: item.slug ?? "space",
        size: item.size ?? ""
      }))
    );
  }, [liveData.palette, liveData.spacing, liveData.typography]);

  async function saveStyles() {
    setSavingStyles(true);
    setStyleNotice(null);
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          structuredSpec: {
            ...(projectData?.brief?.structuredSpec ?? {}),
            styleOverrides: {
              palette: paletteDraft,
              typography: typographyDraft,
              spacing: spacingDraft
            }
          },
          styleSettings: {
            palette: paletteDraft,
            typography: typographyDraft,
            spacing: spacingDraft
          }
        })
      });
      if (!res.ok) throw new Error("Could not save styles");
      setStyleNotice("Saved styles to the active theme version.");
      onChanged();
    } catch (error) {
      setStyleNotice(
        error instanceof Error ? error.message : "Could not save styles"
      );
    } finally {
      setSavingStyles(false);
    }
  }

  return (
    <div className="grid min-h-[calc(100vh-84px)] grid-cols-[160px_minmax(0,1fr)_300px]">
      <aside className="border-r border-bs-border p-4">
        <p className="mb-3 font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
          Style System
        </p>
        <div className="grid gap-1">
          {styleNav.map((item) => (
            <button
              key={item}
              className={`rounded-bs px-3 py-2 text-left text-xs ${
                activePanel === item
                  ? "bg-bs-accent-tint-fill text-bs-accent-light"
                  : "text-bs-text-subtle hover:bg-bs-surface-2 hover:text-bs-text-secondary"
              }`}
              type="button"
              onClick={() => setActivePanel(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <div className="mt-auto pt-8 border-t border-bs-border">
          <p className="mb-2 font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
            Export
          </p>
          {liveData.downloads.map((item) => (
            <a
              key={item.fileName}
              className="mt-2 flex items-center gap-2 text-xs text-bs-text-muted hover:text-bs-accent"
              href={`/api/projects/${projectId}/artifacts/${encodeURIComponent(item.fileName)}`}
            >
              <Download size={11} />
              {item.label}
            </a>
          ))}
        </div>
      </aside>
      <section className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
              {activePanel}
            </p>
            <p className="mt-2 text-xs leading-[18px] text-bs-text-secondary">
              Edit generated theme tokens, then save to update the active
              WordPress preview source.
            </p>
          </div>
          <button
            className="flex h-8 items-center gap-1.5 rounded-bs border border-bs-accent/25 bg-bs-accent/10 px-3 text-xs text-bs-accent disabled:opacity-60"
            type="button"
            disabled={savingStyles}
            onClick={() => {
              void saveStyles();
            }}
          >
            <Save size={12} />
            {savingStyles ? "Saving..." : "Save styles"}
          </button>
        </div>
        {styleNotice ? (
          <p className="mt-3 rounded-bs border border-bs-border bg-bs-surface-1 px-3 py-2 text-xs text-bs-text-secondary">
            {styleNotice}
          </p>
        ) : null}
        {activePanel === "Colors" ? (
          <>
            {paletteDraft.length > 0 ? (
              <div className="mt-4 grid grid-cols-4 gap-3">
                {paletteDraft.map(({ label, color }, index) => (
                  <label key={`${label}-${index}`} className="block">
                    <input
                      className="h-20 w-full cursor-pointer rounded-bs-lg border border-bs-border bg-transparent"
                      type="color"
                      value={normalizeHexColor(color)}
                      onChange={(event) => {
                        setPaletteDraft((prev) =>
                          prev.map((item, itemIndex) =>
                            itemIndex === index
                              ? { ...item, color: event.target.value }
                              : item
                          )
                        );
                      }}
                    />
                    <span className="mt-2 block text-xs text-bs-text-secondary">
                      {label}
                    </span>
                    <span className="font-mono text-[9px] text-bs-text-muted">
                      {color}
                    </span>
                  </label>
                ))}
              </div>
            ) : (
              <Card className="mt-4 p-4">
                <p className="text-xs text-bs-text-muted">
                  Generate a theme to load palette tokens from theme.json.
                </p>
              </Card>
            )}
            <Card className="mt-6 p-4">
              <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
                Contrast Check — WCAG AA
              </p>
              <div className="mt-3 grid gap-3">
                {contrastRows.map(([label, ratio, result]) => (
                  <div key={label} className="flex items-center gap-3">
                    <CheckCircle2
                      size={14}
                      className="shrink-0 text-bs-accent"
                    />
                    <span className="flex-1 text-[12px] text-bs-text-secondary">
                      {label}
                    </span>
                    <span className="font-mono text-xs text-bs-text-muted">
                      {ratio}
                    </span>
                    <Badge className="shrink-0 text-[9px]">{result}</Badge>
                  </div>
                ))}
              </div>
            </Card>
          </>
        ) : activePanel === "Typography" ? (
          <div className="mt-4 grid gap-3">
            {typographyDraft.map((font, index) => (
              <Card
                key={`${font.name}-${index}`}
                className="grid gap-3 p-4 md:grid-cols-2"
              >
                <BriefField
                  label="Token name"
                  value={font.name}
                  onChange={(value) =>
                    setTypographyDraft((prev) =>
                      prev.map((item, itemIndex) =>
                        itemIndex === index ? { ...item, name: value } : item
                      )
                    )
                  }
                />
                <BriefField
                  label="Font family"
                  value={font.fontFamily}
                  onChange={(value) =>
                    setTypographyDraft((prev) =>
                      prev.map((item, itemIndex) =>
                        itemIndex === index
                          ? { ...item, fontFamily: value }
                          : item
                      )
                    )
                  }
                />
              </Card>
            ))}
          </div>
        ) : activePanel === "Spacing" ? (
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {spacingDraft.map((space, index) => (
              <Card key={`${space.slug}-${index}`} className="grid gap-3 p-4">
                <BriefField
                  label="Slug"
                  value={space.slug}
                  onChange={(value) =>
                    setSpacingDraft((prev) =>
                      prev.map((item, itemIndex) =>
                        itemIndex === index ? { ...item, slug: value } : item
                      )
                    )
                  }
                />
                <BriefField
                  label="Size"
                  value={space.size}
                  onChange={(value) =>
                    setSpacingDraft((prev) =>
                      prev.map((item, itemIndex) =>
                        itemIndex === index ? { ...item, size: value } : item
                      )
                    )
                  }
                />
              </Card>
            ))}
          </div>
        ) : (
          <Card className="mt-4 p-4">
            <p className="text-xs leading-[18px] text-bs-text-secondary">
              {activePanel} options are included in the exported theme settings.
              Use the Save button to persist the current style package before
              exporting.
            </p>
          </Card>
        )}
      </section>
      <aside className="border-l border-bs-border p-4">
        <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
          theme.json preview
        </p>
        <pre className="mt-3 max-h-[72vh] overflow-auto whitespace-pre-wrap rounded-bs-lg border border-bs-border bg-bs-surface-1 p-3 font-mono text-[9px] leading-[15px] text-bs-text-muted">
          {liveData.themeJsonPreview}
        </pre>
      </aside>
    </div>
  );
}

function normalizeHexColor(value: string) {
  return /^#[0-9a-fA-F]{6}$/.test(value) ? value : "#5a9ae0";
}

function buildContrastRows(
  palette: Array<{ label: string; color: string }>
): Array<[string, string, string]> {
  if (palette.length < 2) return [["Theme colors", "—", "Pending"]];
  const [first, second] = palette;
  return [
    [
      `${first?.label ?? "Primary"} on ${second?.label ?? "Secondary"}`,
      "Live",
      "Check"
    ],
    [
      `${second?.label ?? "Secondary"} on ${first?.label ?? "Primary"}`,
      "Live",
      "Check"
    ],
    ["Token file", `${palette.length} colors`, "Loaded"]
  ];
}

function ComponentsWorkspace({ projectId }: { projectId: string }) {
  const categories = [
    "All",
    "Heroes",
    "Navigation",
    "Services",
    "Portfolio",
    "Testimonials",
    "CTAs",
    "Blog",
    "Contact",
    "My Library"
  ];
  const [activeCategory, setActiveCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const visibleComponents = curatedComponents.filter((component) => {
    const categoryMatch =
      activeCategory === "All" ||
      component.category.toLowerCase() ===
        activeCategory.replace(/s$/, "").toLowerCase() ||
      component.tags.some(
        (tag) => tag.toLowerCase() === activeCategory.toLowerCase()
      );
    const text =
      `${component.name} ${component.description} ${component.tags.join(" ")}`.toLowerCase();
    return categoryMatch && text.includes(query.toLowerCase());
  });

  async function insertComponent(
    component: (typeof curatedComponents)[number]
  ) {
    await fetch(`/api/projects/${projectId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        role: "user",
        mode: "edit",
        content: `Insert ${component.name} (${component.slug}) into the active theme.`
      })
    });
    setNotice(`${component.name} queued as a chat revision.`);
  }

  async function saveComponent(component: (typeof curatedComponents)[number]) {
    const res = await fetch(`/api/projects/${projectId}/components`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: component.slug })
    });
    setNotice(
      res.ok
        ? `${component.name} saved to your library.`
        : `Could not save ${component.name}.`
    );
  }

  return (
    <div className="grid min-h-[calc(100vh-84px)] grid-cols-[160px_minmax(0,1fr)]">
      {/* Category sidebar */}
      <aside className="border-r border-bs-border p-4">
        <p className="mb-3 font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
          Category
        </p>
        <div className="grid gap-1">
          {categories.map((category) => (
            <button
              key={category}
              className={`rounded-bs px-3 py-2 text-left text-xs ${
                activeCategory === category
                  ? "bg-bs-accent-tint-fill text-bs-accent-light"
                  : "text-bs-text-subtle hover:bg-bs-surface-2 hover:text-bs-text-secondary"
              }`}
              type="button"
              onClick={() => setActiveCategory(category)}
            >
              <span>{category}</span>
            </button>
          ))}
        </div>
      </aside>

      <section className="p-4">
        <div className="mb-4 flex items-center justify-between gap-4">
          <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
            {activeCategory} components
          </p>
          <label className="flex items-center gap-2 rounded-bs border border-bs-border bg-bs-surface-1 px-3 py-2">
            <Search size={12} className="text-bs-text-muted" />
            <input
              className="w-40 bg-transparent text-xs text-bs-text-secondary outline-none placeholder:text-bs-text-muted"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search components"
            />
          </label>
        </div>
        {notice ? (
          <p className="mb-3 rounded-bs border border-bs-accent/20 bg-bs-accent/10 px-3 py-2 text-xs text-bs-accent">
            {notice}
          </p>
        ) : null}

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {visibleComponents.map((component, index) => (
            <Card key={component.slug} className="overflow-hidden p-0">
              <div
                className="aspect-video border-b border-bs-border bg-cover bg-center"
                style={{
                  backgroundImage: `url('${componentPreviewImages[index % componentPreviewImages.length]}')`
                }}
              />
              <div className="p-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[12px] font-medium text-bs-text-body">
                      {component.name}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs leading-[17px] text-bs-text-muted">
                      {component.description}
                    </p>
                  </div>
                  {index === 0 ? (
                    <Badge className="text-[9px]">Saved</Badge>
                  ) : null}
                </div>
                <div className="mt-3 flex flex-wrap gap-1">
                  {component.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-bs border border-bs-border bg-bs-surface-1 px-1.5 py-0.5 text-[9px] text-bs-text-muted"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2"
                    onClick={() => {
                      void insertComponent(component);
                    }}
                  >
                    <Plus size={11} />
                    Insert
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2"
                    onClick={() => {
                      void saveComponent(component);
                    }}
                  >
                    <Save size={11} />
                    Save to library
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

function PluginsWorkspace({
  projectId,
  projectData,
  liveData,
  onChanged
}: {
  projectId: string;
  projectData: ProjectData | null;
  liveData: ProjectLiveData;
  onChanged: () => void;
}) {
  const depthPlan = liveData.depthPlan;
  const enabledCount = depthPlan.pluginSpecs.filter(
    (plugin) => plugin.enabled
  ).length;
  const companionPlugin = buildCompanionPlugin({
    pluginSlug: `${liveData.activeManifest?.themeSlug ?? "blocksmith"}-core`,
    pluginName: `${projectData?.name ?? "Blocksmith"} Core`,
    textDomain: `${liveData.activeManifest?.themeSlug ?? "blocksmith"}-core`,
    depthPlan
  });

  async function togglePlugin(name: string, enabled: boolean) {
    const current = Array.isArray(projectData?.brief?.structuredSpec?.plugins)
      ? (projectData.brief.structuredSpec.plugins as string[])
      : [];
    const next = enabled
      ? current.filter((plugin) => plugin !== name)
      : Array.from(new Set([...current, name]));
    await fetch(`/api/projects/${projectId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        structuredSpec: {
          ...(projectData?.brief?.structuredSpec ?? {}),
          plugins: next
        }
      })
    });
    onChanged();
  }

  async function generateCompanionPlugin() {
    await fetch(`/api/projects/${projectId}/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "companion-plugin" })
    });
    onChanged();
  }

  return (
    <div className="grid min-h-[calc(100vh-84px)] grid-cols-[minmax(0,1fr)_280px] gap-6">
      <section>
        <p className="mb-3 font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
          Plugins — {enabledCount} Active
        </p>
        <div className="grid gap-3">
          {depthPlan.pluginSpecs.map((plugin) => (
            <Card key={plugin.name} className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-[12px] font-medium text-bs-text-body">
                      {plugin.name}
                    </p>
                    {plugin.configured ? (
                      <Badge className="text-[9px]">Configured</Badge>
                    ) : null}
                  </div>
                  <p className="mt-2 text-xs leading-[17px] text-bs-text-muted">
                    {plugin.description}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    {plugin.roleTags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-bs border border-bs-border bg-bs-surface-1 px-2 py-1 text-[9px] text-bs-text-muted capitalize"
                      >
                        {tag}
                      </span>
                    ))}
                    <span className="rounded-bs border border-bs-accent/20 bg-bs-accent/8 px-2 py-1 text-[9px] text-bs-accent">
                      →{" "}
                      {plugin.boundary === "companion-plugin"
                        ? "companion plugin"
                        : plugin.boundary === "theme-integration"
                          ? "theme integration"
                          : "standalone"}
                    </span>
                  </div>
                </div>
                <button
                  aria-label={`${plugin.name} ${plugin.enabled ? "enabled" : "disabled"}`}
                  className={`relative h-5 w-10 rounded-bs-full border transition ${
                    plugin.enabled
                      ? "border-bs-accent/30 bg-bs-accent/60"
                      : "border-bs-border bg-bs-surface-4"
                  }`}
                  type="button"
                  onClick={() => {
                    void togglePlugin(plugin.name, plugin.enabled);
                  }}
                >
                  <span
                    className={`absolute top-[3px] size-[14px] rounded-bs-full bg-bs-text-primary transition ${
                      plugin.enabled ? "left-[23px]" : "left-[3px] opacity-50"
                    }`}
                  />
                </button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <aside className="space-y-4">
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <Plug size={14} className="text-bs-accent" />
            <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
              Plugin Boundary Advisor
            </p>
          </div>
          <BoundaryList
            title="Theme handles"
            items={depthPlan.boundary.themeHandles}
          />
          <BoundaryList
            title="Companion plugin handles"
            items={depthPlan.boundary.companionPluginHandles}
          />
        </Card>

        <Card className="border-bs-accent/20 bg-bs-accent/5 p-4">
          <div className="flex gap-2">
            <AlertTriangle size={14} className="mt-0.5 text-bs-accent-light" />
            <div>
              <p className="text-[12px] font-medium text-bs-accent-light">
                Companion Plugin Required
              </p>
              <p className="mt-2 text-xs leading-[17px] text-bs-text-muted">
                CPT data should live in{" "}
                <span className="font-mono text-bs-text-secondary">
                  {companionPlugin.files[0]?.path}
                </span>
                , not the theme. This protects client data if the theme changes.
              </p>
              <button
                className="mt-3 flex items-center gap-1 text-xs text-bs-accent"
                type="button"
                onClick={() => {
                  void generateCompanionPlugin();
                }}
              >
                <Download size={10} />
                Generate companion plugin
              </button>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
            Generated ZIP contents
          </p>
          <div className="mt-3 grid gap-1 font-mono text-[9px] text-bs-text-muted">
            {companionPlugin.files.slice(0, 6).map((file) => (
              <span
                key={file.path}
                className="rounded-bs border border-bs-accent/20 bg-bs-accent/10 px-2 py-1 text-bs-accent"
              >
                {file.path}
              </span>
            ))}
          </div>
        </Card>
      </aside>
    </div>
  );
}

function BoundaryList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="mt-4">
      <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
        {title}
      </p>
      <ul className="mt-2 grid gap-1.5">
        {items.map((item) => (
          <li
            key={item}
            className="flex items-center gap-2 text-xs text-bs-text-muted"
          >
            <CheckCircle2 size={10} className="text-bs-accent" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function DataWorkspace({
  projectId,
  projectData,
  liveData,
  onChanged
}: {
  projectId: string;
  projectData: ProjectData | null;
  liveData: ProjectLiveData;
  onChanged: () => void;
}) {
  const depthPlan = liveData.depthPlan;
  const [selectedSlug, setSelectedSlug] = useState("projects");
  const selectedCpt =
    depthPlan.customPostTypes.find((cpt) => cpt.slug === selectedSlug) ??
    depthPlan.customPostTypes[0];
  const schema =
    depthPlan.schemaRecommendations.find(
      (item) => item.cptSlug === selectedCpt?.slug
    ) ?? depthPlan.schemaRecommendations[0];
  const structuredRawBrief = projectData?.brief?.structuredSpec?.rawBrief;
  const currentBrief =
    typeof structuredRawBrief === "string"
      ? structuredRawBrief
      : (projectData?.brief?.rawBrief ?? "");

  async function patchSpec(update: Record<string, unknown>) {
    await fetch(`/api/projects/${projectId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        structuredSpec: {
          ...(projectData?.brief?.structuredSpec ?? {}),
          ...update
        }
      })
    });
    onChanged();
  }

  async function addCpt() {
    const existing = Array.isArray(projectData?.brief?.structuredSpec?.pages)
      ? (projectData.brief.structuredSpec.pages as string[])
      : [];
    const existingPlugins = Array.isArray(
      projectData?.brief?.structuredSpec?.plugins
    )
      ? (projectData.brief.structuredSpec.plugins as string[])
      : [];
    await patchSpec({
      businessType:
        typeof projectData?.brief?.structuredSpec?.businessType === "string"
          ? projectData.brief.structuredSpec.businessType
          : "professional services",
      audience:
        typeof projectData?.brief?.structuredSpec?.audience === "string"
          ? projectData.brief.structuredSpec.audience
          : "prospective clients",
      goal:
        typeof projectData?.brief?.structuredSpec?.goal === "string"
          ? projectData.brief.structuredSpec.goal
          : "showcase work and generate leads",
      budget:
        typeof projectData?.brief?.structuredSpec?.budget === "string"
          ? projectData.brief.structuredSpec.budget
          : "TBD",
      brand:
        typeof projectData?.brief?.structuredSpec?.brand === "object" &&
        projectData.brief.structuredSpec.brand !== null
          ? projectData.brief.structuredSpec.brand
          : { tone: "professional", style: "custom starter theme" },
      pages: Array.from(new Set([...existing, "Projects", "Services"])),
      plugins: Array.from(new Set([...existingPlugins, "ACF Pro"])),
      rawBrief: `${currentBrief} Include Projects and Services custom post types with editable ACF fields.`
    });
    setSelectedSlug("projects");
  }

  async function generateSampleContent() {
    await fetch(`/api/projects/${projectId}/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "sample-content", cpt: selectedCpt?.slug })
    });
    onChanged();
  }

  if (!selectedCpt) {
    return (
      <Card className="p-4">
        <p className="text-xs text-bs-text-muted">
          Add project pages or data requirements to generate CPTs and fields.
        </p>
        <Button
          variant="ghost"
          size="sm"
          className="mt-3"
          onClick={() => {
            void addCpt();
          }}
        >
          <Plus size={11} />
          Add CPT
        </Button>
      </Card>
    );
  }

  return (
    <div className="grid min-h-[calc(100vh-84px)] grid-cols-[180px_minmax(0,1fr)]">
      <aside className="border-r border-bs-border p-4">
        <p className="mb-3 font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
          Custom Post Types
        </p>
        <div className="grid gap-2">
          {depthPlan.customPostTypes.map((cpt) => (
            <button
              key={cpt.slug}
              className={`rounded-bs-lg border p-3 text-left ${
                selectedCpt.slug === cpt.slug
                  ? "border-bs-accent/30 bg-bs-accent/10"
                  : "border-bs-border bg-bs-surface-1 hover:bg-bs-surface-2"
              }`}
              type="button"
              onClick={() => setSelectedSlug(cpt.slug)}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs text-bs-text-body">
                  {cpt.pluralLabel}
                </span>
                {selectedCpt.slug === cpt.slug && (
                  <span className="size-1.5 rounded-full bg-bs-accent" />
                )}
              </div>
              <span className="mt-1 block font-mono text-[9px] text-bs-text-muted">
                {cpt.fields.length} fields · {cpt.sampleEntries.length} entries
              </span>
            </button>
          ))}
          <Button
            variant="ghost"
            size="sm"
            className="mt-1 h-8 w-full justify-center"
            onClick={() => {
              void addCpt();
            }}
          >
            <Plus size={11} />
            Add CPT
          </Button>
        </div>
      </aside>

      <section className="p-4">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-bs-text-primary">
              {selectedCpt.pluralLabel} CPT
            </h1>
            <p className="mt-1 font-mono text-[9px] text-bs-text-muted">
              post_type: {selectedCpt.slug}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              void generateSampleContent();
            }}
          >
            <Sparkles size={12} />
            Generate sample content
          </Button>
        </div>

        <Card className="overflow-hidden p-0">
          <div className="grid grid-cols-[minmax(0,1fr)_160px_100px_40px] border-b border-bs-border px-4 py-2.5 font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
            <span>Field Name</span>
            <span>Type</span>
            <span>Required</span>
            <span />
          </div>
          {selectedCpt.fields.map((field) => (
            <div
              key={field.name}
              className="grid grid-cols-[minmax(0,1fr)_160px_100px_40px] items-center border-b border-[rgba(255,255,255,0.04)] px-4 py-3 hover:bg-bs-surface-1"
            >
              <span className="font-mono text-[12px] text-bs-text-secondary">
                {field.name}
              </span>
              <span className="text-[12px] capitalize text-bs-text-muted">
                {field.relatedTo
                  ? `${field.type.charAt(0).toUpperCase() + field.type.slice(1)}: ${field.relatedTo.charAt(0).toUpperCase() + field.relatedTo.slice(1)}`
                  : field.type.charAt(0).toUpperCase() + field.type.slice(1)}
              </span>
              <span
                className={`text-[9px] ${
                  field.required ? "text-bs-accent" : "text-bs-text-subtle"
                }`}
              >
                {field.required ? "Required" : "Optional"}
              </span>
              <button
                className="flex justify-center text-bs-text-subtle hover:text-bs-accent"
                type="button"
              >
                <WandSparkles size={12} />
              </button>
            </div>
          ))}
          <button
            className="flex h-10 items-center gap-2 px-4 text-[12px] text-bs-text-muted hover:text-bs-accent"
            type="button"
            onClick={() => {
              void patchSpec({
                rawBrief: `${currentBrief} Add a ${selectedCpt.slug} detail field.`
              });
            }}
          >
            <Plus size={12} />
            Add field
          </button>
        </Card>

        <Card className="mt-4 p-4">
          <div className="flex items-center gap-2">
            <Sparkles size={14} className="text-bs-accent" />
            <p className="text-[12px] font-medium text-bs-text-body">
              Schema Recommendation
            </p>
          </div>
          <p className="mt-3 text-xs leading-[18px] text-bs-text-muted">
            Use{" "}
            <strong className="text-bs-text-secondary">
              {schema?.schemaType ?? "Schema.org"}
            </strong>{" "}
            schema. {schema?.rationale ?? "No schema recommendation yet."}
          </p>
          <button
            className="mt-3 text-xs text-bs-accent hover:underline"
            type="button"
            onClick={() => {
              void patchSpec({
                schemaPreference: schema
                  ? { cptSlug: schema.cptSlug, schemaType: schema.schemaType }
                  : null
              });
            }}
          >
            Apply suggested schema
          </button>
        </Card>
      </section>
    </div>
  );
}

function QaWorkspace({
  projectId,
  report
}: {
  projectId: string;
  report: ProjectLiveData["qaReport"];
}) {
  const filters = [
    "All",
    "Design",
    "WordPress",
    "Accessibility",
    "Performance",
    "SEO",
    "Security"
  ];
  const [activeFilter, setActiveFilter] = useState("All");
  const visibleIssues =
    activeFilter === "All"
      ? report.issues
      : report.issues.filter(
          (issue) => issue.category === activeFilter.toLowerCase()
        );

  async function fixIssue(issue: QaIssue) {
    await fetch(`/api/projects/${projectId}/revise`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: `Fix QA issue: ${issue.title}. ${issue.details}`,
        mode: "qa",
        issueContext: issue
      })
    });
  }

  return (
    <div className="space-y-4">
      {/* Score row */}
      <div className="grid grid-cols-[180px_repeat(6,minmax(0,1fr))] gap-3">
        <Card className="flex min-h-[130px] flex-col items-center justify-center p-4">
          <p className="text-[48px] font-light leading-none text-bs-text-primary">
            {report.score}
          </p>
          <p className="mt-2 text-xs text-bs-text-muted">Theme Health Score</p>
          <p className="text-[9px] text-bs-text-subtle">out of 100</p>
        </Card>
        {report.categories.map((category) => (
          <ScoreCard
            key={category.category}
            category={category.category}
            label={category.label}
            score={category.score}
          />
        ))}
      </div>
      {/* Filters + issues */}
      <Card className="p-0 overflow-hidden">
        <div className="flex items-center justify-between border-b border-bs-border px-4 py-3">
          <div className="flex flex-wrap gap-1.5">
            {filters.map((filter) => (
              <button
                key={filter}
                className={`rounded-bs border px-3 py-1.5 text-xs ${
                  activeFilter === filter
                    ? "border-bs-accent-tint-border bg-bs-accent-tint-fill text-bs-accent-light"
                    : "border-bs-border bg-bs-surface-1 text-bs-text-subtle hover:bg-bs-surface-2"
                }`}
                type="button"
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>
          <span className="shrink-0 text-xs text-bs-text-muted">
            {visibleIssues.length} issues to fix
          </span>
        </div>
        <div className="divide-y divide-bs-border">
          {visibleIssues.map((issue) => (
            <IssueRow
              key={issue.id}
              issue={issue}
              onFix={() => {
                void fixIssue(issue);
              }}
            />
          ))}
        </div>
      </Card>
    </div>
  );
}

function ScoreCard({
  category,
  label,
  score
}: {
  category: QaCategory;
  label: string;
  score: number;
}) {
  const icon =
    category === "security"
      ? ShieldCheck
      : category === "design"
        ? Palette
        : category === "performance"
          ? WandSparkles
          : CheckCircle2;
  const Icon = icon;

  return (
    <Card className="flex flex-col justify-between p-4">
      <div>
        <div className="flex items-center gap-1.5 text-xs text-bs-text-muted">
          <Icon size={11} className="text-bs-accent" />
          {label}
        </div>
        <p className="mt-2 font-mono text-[28px] font-light text-bs-text-primary">
          {score}
          <span className="text-[9px] text-bs-text-subtle"> /100</span>
        </p>
      </div>
      <Progress value={score} className="mt-3" />
    </Card>
  );
}

function IssueRow({ issue, onFix }: { issue: QaIssue; onFix: () => void }) {
  return (
    <div className="flex items-start gap-3 px-4 py-3">
      <AlertTriangle
        size={13}
        className={`mt-0.5 shrink-0 ${
          issue.severity === "error"
            ? "text-bs-danger"
            : issue.severity === "warning"
              ? "text-bs-warning"
              : "text-bs-info"
        }`}
      />
      <div className="min-w-0 flex-1">
        <p className="text-[12px] font-medium text-bs-text-body">
          {issue.title}
        </p>
        <p className="mt-1 font-mono text-[9px] text-bs-text-muted">
          <span className="capitalize">{issue.category}</span>
          {" · "}
          <span className="text-bs-accent">{issue.file}</span>
        </p>
        <p className="mt-1.5 text-xs leading-[17px] text-bs-text-muted">
          {issue.details}
        </p>
      </div>
      <Button
        variant="ghost"
        size="sm"
        className="h-7 shrink-0 px-3 text-xs"
        onClick={onFix}
      >
        Fix →
      </Button>
    </div>
  );
}

function ExportWorkspace({
  projectId,
  projectData,
  liveData
}: {
  projectId: string;
  projectData: ProjectData | null;
  liveData: ProjectLiveData;
}) {
  const activeManifest = liveData.activeManifest;
  if (!activeManifest) {
    return (
      <Card className="p-4">
        <p className="text-xs text-bs-text-muted">
          Generate a theme version before exporting artifacts.
        </p>
      </Card>
    );
  }

  const activeBundle = buildExportBundle(activeManifest, liveData.qaReport, {
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    secret: "blocksmith-mvp-preview",
    baseUrl:
      typeof window === "undefined"
        ? "https://blocksmith.ai"
        : window.location.origin
  });
  const activeSlug = activeBundle.summary.theme
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const handoffDocuments = [
    ...activeBundle.documents,
    {
      kind: "launch-checklist",
      label: "Launch Checklist",
      fileName: `${activeSlug}-launch-checklist.md`,
      mimeType: "text/markdown",
      contentBase64: btoa(
        `# Launch Checklist\n\n- Install theme ZIP\n- Activate companion plugin if needed\n- Review Theme Health Score: ${activeBundle.summary.qaScore}\n- Share preview link with client\n`
      ),
      description:
        "Pre-handoff DNS, plugin, QA, backup, and client approval checklist"
    },
    {
      kind: "playground-blueprint",
      label: "Playground Blueprint",
      fileName: `${activeSlug}-blueprint.json`,
      mimeType: "application/json",
      contentBase64: btoa(
        JSON.stringify(
          {
            landingPage: "/",
            preferredVersions: { php: "8.3", wp: "latest" },
            features: { networking: true }
          },
          null,
          2
        )
      ),
      description:
        "WordPress Playground blueprint for one-click preview recreation"
    }
  ];

  return (
    <div className="grid min-h-[calc(100vh-84px)] grid-cols-[minmax(0,1fr)_280px] gap-6">
      <section className="space-y-5">
        <div>
          <p className="mb-3 font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
            Export Packages
          </p>
          <div className="grid gap-3">
            {activeBundle.packages.map((pkg, idx) => (
              <Card
                key={pkg.kind}
                className="flex items-center justify-between p-4"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-bs-lg border border-bs-border bg-bs-surface-2 text-bs-accent">
                    {idx === 0 ? (
                      <FileArchive size={16} />
                    ) : idx === 1 ? (
                      <Plug size={16} />
                    ) : (
                      <FileCode2 size={16} />
                    )}
                  </span>
                  <div>
                    <p className="text-[12px] font-medium text-bs-text-body">
                      {pkg.label}
                      <span className="ml-2 font-mono text-[9px] text-bs-text-muted">
                        {pkg.sizeKb} KB
                      </span>
                    </p>
                    <p className="mt-1 text-xs leading-[17px] text-bs-text-muted">
                      {pkg.description}
                    </p>
                  </div>
                </div>
                <Button asChild variant="ghost" size="sm">
                  <a href={`/api/projects/${projectId}/artifacts/${pkg.kind}`}>
                    <Download size={12} />
                    Download
                  </a>
                </Button>
              </Card>
            ))}
            <Card className="flex items-center justify-between border-bs-accent/20 bg-bs-accent/5 p-4">
              <div className="flex items-center gap-3">
                <span className="flex size-8 items-center justify-center rounded-bs border border-bs-accent/25 bg-bs-accent/10 text-bs-accent">
                  <Github size={14} />
                </span>
                <div>
                  <p className="text-[12px] font-medium text-bs-text-body">
                    GitHub Repository
                    <span className="ml-2 font-mono text-[9px] text-bs-text-muted">
                      Connect GitHub App
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-bs-text-muted">
                    Install the Blocksmith GitHub App, then push this
                    ThemeVersion as a branch or pull request.
                  </p>
                </div>
              </div>
              <Button asChild variant="ghost" size="sm">
                <a href={`/api/projects/${projectId}/export/github`}>
                  <GitBranch size={12} />
                  Connect
                </a>
              </Button>
            </Card>
          </div>
        </div>
        <div>
          <p className="mb-3 font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
            Generated Documents
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            {handoffDocuments.map((doc, idx) => (
              <Card key={doc.kind} className="p-4">
                <div className="flex items-center gap-2">
                  <span className="flex size-8 items-center justify-center rounded-bs border border-bs-border bg-bs-surface-2 text-bs-accent">
                    {idx % 3 === 0 ? (
                      <FileCode2 size={13} />
                    ) : idx % 3 === 1 ? (
                      <UserCircle2 size={13} />
                    ) : (
                      <ShieldCheck size={13} />
                    )}
                  </span>
                  <p className="text-[12px] font-medium text-bs-text-body">
                    {doc.label}
                  </p>
                </div>
                <p className="mt-3 min-h-8 text-xs leading-[17px] text-bs-text-muted">
                  {doc.description}
                </p>
                <div className="mt-3 flex gap-4 text-xs">
                  <a
                    className="flex items-center gap-1.5 text-bs-accent hover:underline"
                    href={`/api/projects/${projectId}/artifacts/${doc.kind}`}
                  >
                    <FileDown size={11} />
                    Download
                  </a>
                  <button
                    className="flex items-center gap-1.5 text-bs-text-muted hover:text-bs-text-secondary"
                    type="button"
                  >
                    <Eye size={11} />
                    Preview
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>
      <aside className="space-y-4">
        <Card className="p-4">
          <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
            Export Summary
          </p>
          <dl className="mt-3 grid gap-2 text-xs">
            {Object.entries(activeBundle.summary).map(([label, value]) => (
              <div
                key={label}
                className="flex items-center justify-between gap-3"
              >
                <dt className="capitalize text-bs-text-muted">
                  {label.replace(/([A-Z])/g, " $1")}
                </dt>
                <dd className="text-right text-bs-text-secondary">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <Card className="border-bs-accent/20 bg-bs-accent/5 p-4">
          <div className="flex gap-2">
            <CheckCircle2 size={14} className="text-bs-accent" />
            <div>
              <p className="text-[12px] font-medium text-bs-accent">
                Ready for handoff
              </p>
              <p className="mt-2 text-xs leading-[17px] text-bs-text-muted">
                Theme zip, companion plugin, and install guide are ready. Fix
                remaining QA issues before sending to client for best results.
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
            Share With Client
          </p>
          <div className="mt-3 flex items-center gap-2 rounded-bs border border-bs-border bg-bs-surface-1 px-3 py-2">
            <Share2 size={12} className="text-bs-accent" />
            <span className="min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap font-mono text-xs text-bs-text-muted">
              {activeBundle.shareLink.url}
            </span>
          </div>
          <p className="mt-2 text-[10px] leading-[15px] text-bs-text-subtle">
            WordPress Playground preview link. Client can view but not edit.
            Expires in 14 days.
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <Sparkles size={14} className="text-bs-accent" />
            <p className="text-[12px] font-medium text-bs-text-body">
              GitHub changelog
            </p>
          </div>
          <ul className="mt-3 grid gap-2 text-[10px] leading-[15px] text-bs-text-muted">
            {activeManifest.files.slice(0, 6).map((file) => (
              <li key={file.path}>• {file.path}</li>
            ))}
          </ul>
          <p className="mt-3 rounded-bs border border-bs-border bg-bs-surface-1 p-2 text-[9px] text-bs-text-secondary">
            Branch: blocksmith/{activeManifest.themeSlug}-v
            {projectData?.versions[0]?.version ?? 1}
          </p>
        </Card>
      </aside>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Placeholder for tabs not yet built (Phase 7+)
// ---------------------------------------------------------------------------
function PlaceholderWorkspace({
  activeTab
}: {
  activeTab: string;
  projectId: string;
}) {
  return (
    <Card className="min-h-[520px]">
      <div className="flex items-center justify-between">
        <div>
          <Badge>{activeTab}</Badge>
          <h1 className="mt-3 text-xl font-semibold text-bs-text-primary">
            {activeTab[0]?.toUpperCase()}
            {activeTab.slice(1)} workspace
          </h1>
        </div>
        <div className="w-40">
          <Progress value={42} />
        </div>
      </div>
      <div className="mt-8 rounded-bs-lg border border-bs-border bg-bs-surface-1 p-8">
        <p className="text-sm text-bs-text-secondary">
          Scheduled after MVP: components, plugins, and data depth.
        </p>
      </div>
    </Card>
  );
}
