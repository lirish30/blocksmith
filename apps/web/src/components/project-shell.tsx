"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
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
import {
  buildWordPressDepthPlan,
  buildGitHubExportPlan,
  parseBriefToProjectSpec
} from "@blocksmith/ai";
import { curatedComponents } from "@blocksmith/components";
import {
  buildExportBundle,
  createThemeHealthReport,
  type QaCategory,
  type QaIssue
} from "@blocksmith/qa";
import { PreviewWorkspace } from "@/components/preview-workspace";
import { buildCompanionPlugin } from "@blocksmith/theme-engine";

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

const samplePhase4Manifest = {
  themeSlug: "meridian-studio",
  themeName: "Meridian Studio v3",
  themeVersion: "v3 — Jun 27, 2026",
  generatedAt: new Date("2026-06-27T22:00:00.000Z"),
  files: [
    {
      path: "theme.json",
      encoding: "utf8" as const,
      content: JSON.stringify(
        {
          version: 3,
          settings: {
            color: {
              palette: [
                { slug: "primary", color: "#1a1612", name: "Primary" },
                { slug: "secondary", color: "#f6f0ea", name: "Secondary" },
                { slug: "accent", color: "#c8b89a", name: "Accent" },
                { slug: "surface", color: "#2a2018", name: "Surface" },
                { slug: "text", color: "#1a1612", name: "Text Primary" },
                { slug: "text-muted", color: "#6a5a48", name: "Text Muted" },
                { slug: "border", color: "#e0d8cc", name: "Border" }
              ]
            },
            typography: {
              fontFamilies: [
                {
                  fontFamily: "Cormorant Garamond",
                  slug: "display",
                  name: "Display"
                },
                { fontFamily: "Inter", slug: "body", name: "Body" }
              ],
              fontSizes: [
                { slug: "sm", size: "0.875rem" },
                { slug: "base", size: "1rem" },
                { slug: "xl", size: "clamp(1.25rem, 2.5vw, 1.5rem)" }
              ]
            },
            spacing: {
              spacingSizes: [
                { slug: "sm", size: "0.75rem" },
                { slug: "md", size: "1.5rem" },
                { slug: "lg", size: "3rem" }
              ]
            }
          }
        },
        null,
        2
      )
    },
    {
      path: "style.css",
      encoding: "utf8" as const,
      content:
        "/* Theme Name: Meridian Studio v3\\nText Domain: meridian-studio */\\n.wp-block-button{color:#fff}"
    },
    {
      path: "templates/front-page.html",
      encoding: "utf8" as const,
      content:
        '<!-- wp:template-part {"slug":"header"} /--><h1>Meridian Studio</h1>'
    },
    {
      path: "templates/page-contact.html",
      encoding: "utf8" as const,
      content: "<h1>Contact</h1><h2>Book a consultation</h2>"
    },
    {
      path: "patterns/project-grid.php",
      encoding: "utf8" as const,
      content:
        "<?php echo '<section><img src=\"/project.jpg\"><h2>Featured Work</h2></section>'; ?>"
    },
    {
      path: "patterns/services-grid.php",
      encoding: "utf8" as const,
      content: "<?php echo '<h2>Services</h2><h4>Workplace Strategy</h4>'; ?>"
    },
    {
      path: "patterns/hero.php",
      encoding: "utf8" as const,
      content: '<section class="hero">Premium interiors</section>'
    },
    {
      path: "assets/css/theme.css",
      encoding: "utf8" as const,
      content:
        ".hero{background:#fff}.button{color:#fff}.card{position:absolute}"
    },
    {
      path: "functions.php",
      encoding: "utf8" as const,
      content: "<?php echo esc_html( $title ); ?>"
    }
  ]
};

const phase4Report = createThemeHealthReport(samplePhase4Manifest);
const phase4ExportBundle = buildExportBundle(
  samplePhase4Manifest,
  phase4Report,
  {
    expiresAt: new Date("2026-07-12T22:00:00.000Z"),
    secret: "blocksmith-mvp-preview",
    baseUrl: "https://blocksmith.ai"
  }
);

const themeJsonPreview =
  samplePhase4Manifest.files.find((file) => file.path === "theme.json")
    ?.content ?? "{}";

const phase6GitHubPlan = buildGitHubExportPlan({
  owner: "meridian-agency",
  repo: "meridian-studio-theme",
  themeSlug: samplePhase4Manifest.themeSlug,
  version: 4,
  filePaths: samplePhase4Manifest.files.map((file) => file.path),
  createPullRequest: true
});

const phase7ProjectSpec = parseBriefToProjectSpec(`
  Meridian Interiors is an interior design studio for high-end homeowners.
  Goal: book consultations. Budget is $12k. Needs Home, Services, Projects,
  Locations, Industries, About, Contact, ACF Pro, Gravity Forms, and Rank Math.
  Risk: no final photography yet.
`);

const phase7DepthPlan = buildWordPressDepthPlan(phase7ProjectSpec);
const phase7CompanionPlugin = buildCompanionPlugin({
  pluginSlug: "meridian-core",
  pluginName: "Meridian Core",
  textDomain: "meridian-core",
  depthPlan: phase7DepthPlan
});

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
      {/* Mode tabs */}
      <div className="border-b border-[rgba(255,255,255,0.06)] px-3 pt-2.5 pb-2">
        <div className="flex gap-1">
          {chatModes.map((mode) => (
            <button
              key={mode}
              className={`rounded-bs text-[12px] font-medium leading-4 transition-colors ${
                activeMode === mode
                  ? "border border-bs-accent-tint-border bg-bs-accent-tint-fill text-bs-accent-light px-[9px] py-[5px]"
                  : "border border-transparent text-[rgba(255,255,255,0.32)] hover:bg-bs-surface-3 hover:text-bs-text-secondary px-2 py-1"
              }`}
              onClick={() => onModeChange(mode)}
              type="button"
            >
              {mode}
            </button>
          ))}
        </div>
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
  onSectionRegenerated
}: {
  projectId: string;
  refreshKey: number;
  onSectionClick?: (context: string) => void;
  onSectionRegenerated?: (summary: string) => void;
}) {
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
  versions: Array<{ id: string; version: number; label: string | null }>;
  generationJobs: Array<{ kind: string; status: string; progress: number }>;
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

  // Load project data from DB
  useEffect(() => {
    fetch(`/api/projects/${projectId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data?: { project?: ProjectData } | null) => {
        if (!data?.project) return;
        setProjectData(data.project);
        setHasTheme(data.project.versions.length > 0);
      })
      .catch(() => null);
  }, [projectId]);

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
          <button
            className="flex size-7 items-center justify-center rounded-full border border-bs-border bg-bs-surface-3 hover:bg-bs-surface-4"
            type="button"
            aria-label="Account menu"
          >
            <UserCircle2 size={14} className="text-bs-text-secondary" />
          </button>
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
          onRevisionComplete={() => setPreviewRefreshKey((k) => k + 1)}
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
              <BriefWorkspace project={projectData} />
            </div>
          ) : activeTab === "pages" ? (
            <PagesWorkspace
              projectId={projectId}
              refreshKey={previewRefreshKey}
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
            <StylesWorkspace />
          ) : activeTab === "components" ? (
            <ComponentsWorkspace />
          ) : activeTab === "plugins" ? (
            <PluginsWorkspace />
          ) : activeTab === "data" ? (
            <DataWorkspace />
          ) : activeTab === "qa" ? (
            <QaWorkspace />
          ) : activeTab === "export" ? (
            <ExportWorkspace projectId={projectId} projectData={projectData} />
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

function BriefWorkspace({ project }: { project: ProjectData | null }) {
  const [editingBrief, setEditingBrief] = useState(false);
  const [briefDraft, setBriefDraft] = useState("");
  const [savingBrief, setSavingBrief] = useState(false);

  function startEdit() {
    setBriefDraft(project?.brief?.rawBrief ?? "");
    setEditingBrief(true);
  }

  async function saveBrief(id: string) {
    setSavingBrief(true);
    try {
      await fetch(`/api/projects/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawBrief: briefDraft })
      });
      setEditingBrief(false);
    } finally {
      setSavingBrief(false);
    }
  }

  if (!project) {
    return (
      <div className="mx-auto flex max-w-[960px] items-center justify-center py-16">
        <p className="text-sm text-bs-text-muted">Loading project…</p>
      </div>
    );
  }

  const spec = project.brief?.structuredSpec;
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

  const runningJobs = project.generationJobs.filter(
    (j) => j.status === "running" || j.status === "queued"
  );
  const briefProgress: Array<[string, number]> = [
    ["Brief", project.brief ? 100 : 0],
    [
      "Directions",
      runningJobs.some((j) => j.kind === "directions")
        ? (runningJobs[0]?.progress ?? 50)
        : 0
    ],
    ["Build", 0],
    ["Review", 0],
    ["Export", 0]
  ];

  return (
    <div className="mx-auto grid max-w-[960px] gap-4 grid-cols-[320px_minmax(0,1fr)]">
      <Card className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-base font-medium text-bs-text-primary">
              {project.name}
            </h1>
            <p className="mt-1 text-xs text-bs-text-secondary">
              {project.clientName ?? businessType ?? "—"}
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
        <div className="mt-5">
          <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
            Generation Progress
          </p>
          <div className="mt-3 grid gap-2">
            {briefProgress.map(([label, value]) => (
              <div
                key={label}
                className="grid grid-cols-[44px_1fr_28px] items-center gap-2"
              >
                <div className="text-[9px] text-bs-text-muted">
                  <span>{label}</span>
                </div>
                <Progress value={value} />
                <span className="font-mono text-[9px] text-bs-text-muted">
                  {value}%
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-5 rounded-bs-lg border border-bs-border bg-bs-surface-1 p-3">
          <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
            Raw client brief
          </p>
          {editingBrief ? (
            <>
              <textarea
                className="mt-2 min-h-24 w-full rounded-bs border border-bs-accent/40 bg-bs-surface-2 p-2 text-xs leading-[18px] text-bs-text-body outline-none"
                value={briefDraft}
                onChange={(e) => setBriefDraft(e.target.value)}
              />
              <div className="mt-2 flex gap-2">
                <button
                  className="text-xs text-bs-accent disabled:opacity-50"
                  type="button"
                  disabled={savingBrief}
                  onClick={() => {
                    void saveBrief(project.id);
                  }}
                >
                  {savingBrief ? "Saving…" : "Save"}
                </button>
                <button
                  className="text-xs text-bs-text-muted"
                  type="button"
                  onClick={() => setEditingBrief(false)}
                >
                  Cancel
                </button>
              </div>
            </>
          ) : (
            <>
              <blockquote className="mt-3 text-xs leading-[18px] text-bs-text-body">
                {project.brief?.rawBrief ?? "No brief yet."}
              </blockquote>
              <button
                className="mt-3 text-xs text-bs-accent"
                type="button"
                onClick={startEdit}
              >
                Edit brief
              </button>
            </>
          )}
        </div>
      </Card>

      <Card className="p-4">
        <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
          Project Scope
        </p>
        {spec ? (
          <>
            <p className="mt-3 text-xs leading-[18px] text-bs-text-secondary">
              {project.brief?.rawBrief?.slice(0, 200) ?? ""}
            </p>
            <div className="mt-4 grid gap-2">
              <div className="grid gap-2 md:grid-cols-2">
                {[
                  ["Business Type", businessType ?? "—"],
                  ["Target Audience", audience ?? "—"],
                  ["Site Goal", goal ?? "—"],
                  ["Budget Range", budget ?? "—"]
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-bs border border-bs-border bg-bs-surface-1 p-3"
                  >
                    <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
                      {label}
                    </p>
                    <p className="mt-2 text-xs leading-[17px] text-bs-text-secondary">
                      {value}
                    </p>
                  </div>
                ))}
              </div>
              {pages.length > 0 && (
                <details className="rounded-bs-lg border border-bs-border bg-bs-surface-1 p-3">
                  <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-medium text-bs-text-primary">
                    Sitemap
                    <ChevronRight size={12} />
                  </summary>
                  <p className="mt-3 text-xs leading-[17px] text-bs-text-secondary">
                    {pages.join(", ")}
                  </p>
                </details>
              )}
              {plugins.length > 0 && (
                <details className="rounded-bs-lg border border-bs-border bg-bs-surface-1 p-3">
                  <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-medium text-bs-text-primary">
                    Technical Requirements
                    <ChevronRight size={12} />
                  </summary>
                  <p className="mt-3 text-xs leading-[17px] text-bs-text-secondary">
                    {plugins.join(", ")}
                  </p>
                </details>
              )}
              {risks && (
                <details className="rounded-bs-lg border border-bs-border bg-bs-surface-1 p-3">
                  <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-medium text-bs-text-primary">
                    Risks &amp; Assumptions
                    <ChevronRight size={12} />
                  </summary>
                  <p className="mt-3 text-xs leading-[17px] text-bs-text-secondary">
                    {risks}
                  </p>
                </details>
              )}
            </div>
          </>
        ) : (
          <p className="mt-3 text-xs text-bs-text-muted">
            No structured spec yet. Add a brief to generate one.
          </p>
        )}
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Phase 4 workspaces
// ---------------------------------------------------------------------------
function StylesWorkspace() {
  const palette = [
    ["Primary", "#1a1612"],
    ["Secondary", "#f6f0ea"],
    ["Accent", "#c8b89a"],
    ["Muted", "#8b7862"],
    ["Surface", "#2a2018"],
    ["Text Primary", "#1a1612"],
    ["Text Muted", "#6a5a48"],
    ["Border", "#e0d8cc"]
  ] as const;
  const styleNav = [
    "Colors",
    "Typography",
    "Spacing",
    "Borders",
    "Components",
    "Motion"
  ];
  const contrastRows = [
    ["Body text on Surface", "4.8:1", "AA"],
    ["Accent on Surface", "3.2:1", "AA Large"],
    ["Muted text on White", "4.1:1", "AA"]
  ] as const;

  return (
    <div className="grid min-h-[calc(100vh-84px)] grid-cols-[160px_minmax(0,1fr)_300px]">
      <aside className="border-r border-bs-border p-4">
        <p className="mb-3 font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
          Style System
        </p>
        <div className="grid gap-1">
          {styleNav.map((item, index) => (
            <button
              key={item}
              className={`rounded-bs px-3 py-2 text-left text-xs ${
                index === 0
                  ? "bg-bs-accent-tint-fill text-bs-accent-light"
                  : "text-bs-text-subtle hover:bg-bs-surface-2 hover:text-bs-text-secondary"
              }`}
              type="button"
            >
              {item}
            </button>
          ))}
        </div>
        <div className="mt-auto pt-8 border-t border-bs-border">
          <p className="mb-2 font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
            Export
          </p>
          {["theme.json", "style.css", "tokens.json"].map((item) => (
            <button
              key={item}
              className="mt-2 flex items-center gap-2 text-xs text-bs-text-muted hover:text-bs-accent"
              type="button"
            >
              <Download size={11} />
              {item}
            </button>
          ))}
        </div>
      </aside>
      <section className="p-6">
        <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
          Color Palette — Extracted From Brand Assets
        </p>
        <div className="mt-4 grid grid-cols-4 gap-3">
          {palette.map(([label, color]) => (
            <div key={label}>
              <div
                className="h-20 rounded-bs-lg border border-bs-border"
                style={{ backgroundColor: color }}
              />
              <p className="mt-2 text-xs text-bs-text-secondary">{label}</p>
              <p className="font-mono text-[9px] text-bs-text-muted">{color}</p>
            </div>
          ))}
        </div>
        <Card className="mt-6 p-4">
          <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
            Contrast Check — WCAG AA
          </p>
          <div className="mt-3 grid gap-3">
            {contrastRows.map(([label, ratio, result]) => (
              <div key={label} className="flex items-center gap-3">
                <CheckCircle2 size={14} className="shrink-0 text-bs-accent" />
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
      </section>
      <aside className="border-l border-bs-border p-4">
        <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
          theme.json preview
        </p>
        <pre className="mt-3 max-h-[72vh] overflow-auto whitespace-pre-wrap rounded-bs-lg border border-bs-border bg-bs-surface-1 p-3 font-mono text-[9px] leading-[15px] text-bs-text-muted">
          {themeJsonPreview}
        </pre>
      </aside>
    </div>
  );
}

function ComponentsWorkspace() {
  const categories = [
    "All",
    "Hero",
    "Nav",
    "Services",
    "Portfolio",
    "Team",
    "CTA",
    "Footer",
    "Saved"
  ];
  const visibleComponents = curatedComponents.slice(0, 9);

  return (
    <div className="grid min-h-[calc(100vh-84px)] grid-cols-[160px_minmax(0,1fr)]">
      {/* Category sidebar */}
      <aside className="border-r border-bs-border p-4">
        <p className="mb-3 font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
          Category
        </p>
        <div className="grid gap-1">
          {categories.map((category, index) => (
            <button
              key={category}
              className={`rounded-bs px-3 py-2 text-left text-xs ${
                index === 0
                  ? "bg-bs-accent-tint-fill text-bs-accent-light"
                  : "text-bs-text-subtle hover:bg-bs-surface-2 hover:text-bs-text-secondary"
              }`}
              type="button"
            >
              {category}
            </button>
          ))}
        </div>
      </aside>

      <section className="p-4">
        <div className="mb-4 flex items-center justify-between gap-4">
          <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
            All components
          </p>
          <div className="flex items-center gap-2 rounded-bs border border-bs-border bg-bs-surface-1 px-3 py-2">
            <Search size={12} className="text-bs-text-muted" />
            <span className="text-xs text-bs-text-muted">
              Search components
            </span>
          </div>
        </div>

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
                  <Button variant="ghost" size="sm" className="h-7 px-2">
                    <Plus size={11} />
                    Insert
                  </Button>
                  <Button variant="ghost" size="sm" className="h-7 px-2">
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

function PluginsWorkspace() {
  const enabledCount = phase7DepthPlan.pluginSpecs.filter(
    (plugin) => plugin.enabled
  ).length;

  return (
    <div className="grid min-h-[calc(100vh-84px)] grid-cols-[minmax(0,1fr)_280px] gap-6">
      <section>
        <p className="mb-3 font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
          Plugins — {enabledCount} Active
        </p>
        <div className="grid gap-3">
          {phase7DepthPlan.pluginSpecs.map((plugin) => (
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
            items={phase7DepthPlan.boundary.themeHandles}
          />
          <BoundaryList
            title="Companion plugin handles"
            items={phase7DepthPlan.boundary.companionPluginHandles}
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
                  {phase7CompanionPlugin.files[0]?.path}
                </span>
                , not the theme. This protects client data if the theme changes.
              </p>
              <button
                className="mt-3 flex items-center gap-1 text-xs text-bs-accent"
                type="button"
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
            {phase7CompanionPlugin.files.slice(0, 6).map((file) => (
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

function DataWorkspace() {
  const [selectedSlug, setSelectedSlug] = useState("projects");
  const selectedCpt =
    phase7DepthPlan.customPostTypes.find((cpt) => cpt.slug === selectedSlug) ??
    phase7DepthPlan.customPostTypes[0]!;
  const schema =
    phase7DepthPlan.schemaRecommendations.find(
      (item) => item.cptSlug === selectedCpt.slug
    ) ?? phase7DepthPlan.schemaRecommendations[0]!;

  return (
    <div className="grid min-h-[calc(100vh-84px)] grid-cols-[180px_minmax(0,1fr)]">
      <aside className="border-r border-bs-border p-4">
        <p className="mb-3 font-mono text-[9px] uppercase tracking-[0.08em] text-bs-text-muted">
          Custom Post Types
        </p>
        <div className="grid gap-2">
          {phase7DepthPlan.customPostTypes.map((cpt) => (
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
          <Button variant="ghost" size="sm">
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
              {schema.schemaType}
            </strong>{" "}
            schema. {schema.rationale}
          </p>
          <button
            className="mt-3 text-xs text-bs-accent hover:underline"
            type="button"
          >
            Apply suggested schema
          </button>
        </Card>
      </section>
    </div>
  );
}

function QaWorkspace() {
  const filters = [
    "All",
    "Design",
    "WordPress",
    "Accessibility",
    "Performance",
    "SEO",
    "Security"
  ];

  return (
    <div className="space-y-4">
      {/* Score row */}
      <div className="grid grid-cols-[180px_repeat(6,minmax(0,1fr))] gap-3">
        <Card className="flex min-h-[130px] flex-col items-center justify-center p-4">
          <p className="text-[48px] font-light leading-none text-bs-text-primary">
            {phase4Report.score}
          </p>
          <p className="mt-2 text-xs text-bs-text-muted">Theme Health Score</p>
          <p className="text-[9px] text-bs-text-subtle">out of 100</p>
        </Card>
        {phase4Report.categories.map((category) => (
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
            {filters.map((filter, index) => (
              <button
                key={filter}
                className={`rounded-bs border px-3 py-1.5 text-xs ${
                  index === 0
                    ? "border-bs-accent-tint-border bg-bs-accent-tint-fill text-bs-accent-light"
                    : "border-bs-border bg-bs-surface-1 text-bs-text-subtle hover:bg-bs-surface-2"
                }`}
                type="button"
              >
                {filter}
              </button>
            ))}
          </div>
          <span className="shrink-0 text-xs text-bs-text-muted">
            {phase4Report.openIssueCount} issues to fix
          </span>
        </div>
        <div className="divide-y divide-bs-border">
          {phase4Report.issues.map((issue) => (
            <IssueRow key={issue.id} issue={issue} />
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

function IssueRow({ issue }: { issue: QaIssue }) {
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
      <Button variant="ghost" size="sm" className="h-7 shrink-0 px-3 text-xs">
        Fix →
      </Button>
    </div>
  );
}

function ExportWorkspace({
  projectId,
  projectData
}: {
  projectId: string;
  projectData: any;
}) {
  const handoffDocuments = [
    ...phase4ExportBundle.documents,
    {
      kind: "launch-checklist",
      label: "Launch Checklist",
      fileName: `${samplePhase4Manifest.themeSlug}-launch-checklist.md`,
      description:
        "Pre-handoff DNS, plugin, QA, backup, and client approval checklist"
    },
    {
      kind: "playground-blueprint",
      label: "Playground Blueprint",
      fileName: `${samplePhase4Manifest.themeSlug}-blueprint.json`,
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
            {phase4ExportBundle.packages.map((pkg, idx) => (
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
                <Button variant="ghost" size="sm">
                  <Download size={12} />
                  Download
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
                      {phase6GitHubPlan.repository.fullName}
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-bs-text-muted">
                    Branch {phase6GitHubPlan.branchName} · optional PR with
                    generated changelog.
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={async () => {
                  if (!projectData) return;

                  // Get the latest theme version to export
                  const latestVersion = projectData.versions[0]; // Assuming sorted by desc
                  if (!latestVersion) {
                    alert("No theme version available to export");
                    return;
                  }

                  try {
                    // Fetch the theme manifest from the artifact URL or regenerate if needed
                    let manifest: any;
                    if (latestVersion.artifactUrl) {
                      const response = await fetch(latestVersion.artifactUrl);
                      manifest = await response.json();
                    } else {
                      // Fallback: get manifest from the fileManifest in the version
                      manifest = latestVersion.fileManifest;
                    }

                    // Prepare files for GitHub export
                    const files = Object.entries(manifest.files || {}).map(
                      ([path, content]) => ({
                        path,
                        content:
                          typeof content === "string"
                            ? content
                            : JSON.stringify(content, null, 2)
                      })
                    );

                    // Call the GitHub export API
                    const response = await fetch(
                      `/api/projects/${projectId}/export/github`,
                      {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          owner: "meridian-agency", // This should come from user input or settings
                          repo: "meridian-studio-theme",
                          branchName: `blocksmith/${manifest.themeSlug}-v${latestVersion.version}`,
                          commitMessage: `Export ${manifest.themeSlug} v${latestVersion.version} from Blocksmith`,
                          files,
                          createPullRequest: true
                        })
                      }
                    );

                    if (response.ok) {
                      const result = await response.json();
                      alert(
                        `GitHub export successful! Commit SHA: ${result.commitSha}`
                      );
                    } else {
                      const error = await response.json();
                      alert(`GitHub export failed: ${error.error}`);
                    }
                  } catch (error) {
                    console.error("GitHub export error:", error);
                    alert("GitHub export failed");
                  }
                }}
              >
                <GitBranch size={12} />
                Push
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
                  <button
                    className="flex items-center gap-1.5 text-bs-accent hover:underline"
                    type="button"
                  >
                    <FileDown size={11} />
                    Download
                  </button>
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
            {Object.entries(phase4ExportBundle.summary).map(
              ([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-3"
                >
                  <dt className="capitalize text-bs-text-muted">
                    {label.replace(/([A-Z])/g, " $1")}
                  </dt>
                  <dd className="text-right text-bs-text-secondary">{value}</dd>
                </div>
              )
            )}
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
              {phase4ExportBundle.shareLink.url}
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
            {phase6GitHubPlan.changelog.map((item) => (
              <li key={item}>• {item}</li>
            ))}
          </ul>
          {phase6GitHubPlan.pullRequest ? (
            <p className="mt-3 rounded-bs border border-bs-border bg-bs-surface-1 p-2 text-[9px] text-bs-text-secondary">
              PR: {phase6GitHubPlan.pullRequest.title}
            </p>
          ) : null}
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
