"use client";

import { useMemo } from "react";

export type ViewportMode = "desktop" | "tablet" | "mobile";
export type PreviewMode =
  | "preview"
  | "inspect"
  | "structure"
  | "compare"
  | "comments";

export const VIEWPORT_WIDTHS: Record<ViewportMode, number> = {
  desktop: 860,
  tablet: 768,
  mobile: 390
};

export const VIEWPORT_HEIGHTS: Record<ViewportMode, number> = {
  desktop: 880,
  tablet: 1024,
  mobile: 844
};

interface ThemeFile {
  path: string;
  content: string;
  encoding: "utf8" | "base64";
}

interface PreviewCanvasProps {
  themeSlug: string;
  themeFiles: ThemeFile[];
  viewport: ViewportMode;
  mode: PreviewMode;
  onSectionClick?: (sectionContext: string) => void;
  selectedSection?: string | null;
}

export function PreviewCanvas({
  viewport,
  mode,
  onSectionClick,
  selectedSection
}: PreviewCanvasProps) {
  const iframeW = VIEWPORT_WIDTHS[viewport];
  const iframeH = VIEWPORT_HEIGHTS[viewport];
  const scale = useMemo(() => {
    if (viewport === "desktop") return 1;
    if (viewport === "tablet") return 0.82;
    return 0.62;
  }, [viewport]);

  return (
    <div className="relative flex h-full w-full items-start justify-center overflow-auto bg-[#060e12] px-0 py-[21px]">
      {/* Structure mode: file tree overlay */}
      {mode === "structure" && (
        <div className="absolute inset-4 z-10 overflow-auto rounded-bs-lg border border-bs-border bg-bs-bg-header/90 p-4 backdrop-blur-sm">
          <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.08em] text-bs-text-muted">
            Theme File Structure
          </p>
          <div className="grid gap-1 font-mono text-[11px]">
            {[
              "templates/front-page.html",
              "templates/page.html",
              "patterns/hero.php",
              "patterns/project-grid.php",
              "parts/header.html",
              "parts/footer.html",
              "assets/theme.css",
              "theme.json",
              "functions.php"
            ].map((path) => (
              <div
                key={path}
                className="flex items-center gap-2 rounded-bs border border-bs-border/50 bg-bs-surface-1 px-2 py-1"
              >
                <span className="text-bs-accent">
                  {path.endsWith(".json")
                    ? "{ }"
                    : path.endsWith(".php")
                      ? "<?>"
                      : "—"}
                </span>
                <span className="text-bs-text-secondary">{path}</span>
                <span className="ml-auto text-[9px] text-bs-text-muted">
                  {(1.2 + path.length / 20).toFixed(1)}kb
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Inspect mode: theme.json token viewer */}
      {mode === "inspect" && (
        <div className="absolute inset-4 z-10 overflow-auto rounded-bs-lg border border-bs-border bg-bs-bg-header/90 p-4 backdrop-blur-sm">
          <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.08em] text-bs-text-muted">
            theme.json tokens
          </p>
          <pre className="text-[10px] leading-[16px] text-bs-text-secondary">
            {`{
  "version": 3,
  "settings": {
    "color": {
      "palette": [
        { "slug": "primary", "color": "#1a1612" },
        { "slug": "secondary", "color": "#f4f0ea" },
        { "slug": "accent", "color": "#c8b89a" }
      ]
    }
  }
}`}
          </pre>
        </div>
      )}

      {mode === "compare" && (
        <div className="absolute inset-4 z-10 overflow-auto rounded-bs-lg border border-bs-border bg-bs-bg-header/90 p-4 backdrop-blur-sm">
          <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.08em] text-bs-text-muted">
            Version Compare
          </p>
          <div className="grid gap-2 md:grid-cols-2">
            {[
              "patterns/project-grid.php",
              "assets/css/theme.css",
              "theme.json"
            ].map((path, index) => (
              <div
                key={path}
                className="rounded-bs border border-bs-border bg-bs-surface-1 p-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-mono text-[10px] text-bs-accent">{path}</p>
                  <span className="rounded-bs-full border border-bs-border px-2 py-0.5 font-mono text-[9px] text-bs-text-muted">
                    {index % 2 === 0 ? "+12 -4" : "+5 -1"}
                  </span>
                </div>
                <p className="mt-2 text-[10px] leading-[15px] text-bs-text-secondary">
                  Scoped revision available for review before restore or export.
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {mode === "comments" && (
        <div className="pointer-events-none absolute inset-0 z-10">
          {[
            ["Project grid", "Can this feel more editorial?", "24%", "34%"],
            ["Hero", "Make the headline less generic.", "58%", "22%"],
            ["CTA", "Use a softer consultation ask.", "66%", "68%"]
          ].map(([label, body, left, top], index) => (
            <div
              key={label}
              className="absolute w-52 rounded-bs-lg border border-bs-accent/30 bg-bs-bg-header/95 p-3 shadow-lg backdrop-blur-sm"
              style={{ left, top }}
            >
              <div className="flex items-center gap-2">
                <span className="flex size-5 items-center justify-center rounded-bs-full bg-bs-accent text-[10px] text-white">
                  {index + 1}
                </span>
                <p className="text-[10px] font-medium text-bs-text-primary">
                  {label}
                </p>
              </div>
              <p className="mt-2 text-[10px] leading-[15px] text-bs-text-secondary">
                {body}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Generated WordPress theme preview */}
      <div
        className="relative flex-none overflow-hidden rounded-[7px] bg-[#f4f0ea] shadow-[0px_0px_60px_0px_rgba(0,0,0,0.7)] transition-all duration-300"
        style={{ width: iframeW, minHeight: iframeH * scale }}
      >
        {selectedSection && (
          <div className="absolute left-0 right-0 top-0 z-10 flex items-center gap-2 bg-bs-accent/90 px-3 py-1.5 text-[10px] text-white">
            <span className="font-medium">Selected:</span>
            <span className="font-mono opacity-80 truncate">
              {selectedSection}
            </span>
          </div>
        )}
        <MeridianThemePreview
          compact={viewport !== "desktop"}
          dimmed={mode !== "preview" && mode !== "comments"}
          onSectionClick={onSectionClick}
        />
      </div>
    </div>
  );
}

function MeridianThemePreview({
  compact,
  dimmed,
  onSectionClick
}: {
  compact: boolean;
  dimmed: boolean;
  onSectionClick?: (sectionContext: string) => void;
}) {
  const projects = [
    [
      "Corporate",
      "Nexum Financial HQ",
      "https://www.figma.com/api/mcp/asset/46477436-e9bc-4cf7-b517-942e8b52b414"
    ],
    [
      "Hospitality",
      "The Aldrich Hotel",
      "https://www.figma.com/api/mcp/asset/1f1f7705-04e6-4b7f-bb65-ce08aae6acce"
    ],
    [
      "Professional",
      "Vantage Law Group",
      "https://www.figma.com/api/mcp/asset/a082417d-cbce-4cc5-b7cf-08a28c22630d"
    ]
  ] as const;

  return (
    <div
      className={`min-h-[880px] bg-[#f4f0ea] font-inter text-[#1a1612] transition-opacity ${
        dimmed ? "opacity-30" : "opacity-100"
      }`}
    >
      <header
        className="flex h-12 items-center justify-between bg-[#1a1612] px-6"
        onClick={() => onSectionClick?.("parts/header.html")}
      >
        <p className="text-[12px] font-light tracking-[0.32em] text-[#c8b89a]">
          MERIDIAN STUDIO
        </p>
        <nav className="flex items-center gap-7 text-[12px] font-light text-[#8b7a62]">
          {!compact && (
            <>
              <button type="button">Work</button>
              <button type="button">Services</button>
              <button type="button">About</button>
              <button type="button">Industries</button>
            </>
          )}
          <button
            className="rounded-[3px] bg-[#e2d4ba] px-4 py-2 text-[12px] font-semibold text-[#1a1612]"
            type="button"
          >
            Inquire
          </button>
        </nav>
      </header>

      <section
        className="relative h-[280px] overflow-hidden"
        onClick={() => onSectionClick?.("patterns/hero.php")}
      >
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://www.figma.com/api/mcp/asset/393eb4ad-220a-40fd-9891-0f88e8a56891')"
          }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(26,22,18,0.92)_0%,rgba(26,22,18,0.64)_42%,rgba(26,22,18,0.26)_100%)]" />
        <div className="relative flex h-full flex-col justify-end px-7 pb-8 text-white">
          <p className="text-[9px] font-light uppercase tracking-[0.24em] text-[#c8b89a]">
            Premium commercial interiors
          </p>
          <h1 className="mt-3 max-w-[260px] text-[28px] font-light leading-[1.07] tracking-[0]">
            Spaces that define
            <br />
            how business feels.
          </h1>
          <button
            className="mt-5 flex h-8 w-[134px] items-center justify-center gap-3 bg-[#d6c6a8] text-[12px] font-semibold text-[#1a1612]"
            type="button"
          >
            View our work <span aria-hidden>→</span>
          </button>
        </div>
      </section>

      <section
        className="px-7 py-10"
        onClick={() => onSectionClick?.("patterns/project-grid.php")}
      >
        <div className="flex items-start justify-between">
          <h2 className="text-[20px] font-light leading-7">
            Selected Projects
          </h2>
          <button
            className="mt-2 text-[9px] font-light uppercase tracking-[0.03em] text-[#8b7a62]"
            type="button"
          >
            All →
          </button>
        </div>
        <div
          className={`mt-6 grid gap-4 ${compact ? "grid-cols-1" : "grid-cols-3"}`}
        >
          {projects.map(([category, title, image]) => (
            <article key={title}>
              <div
                className="h-32 bg-cover bg-center"
                style={{ backgroundImage: `url('${image}')` }}
              />
              <p className="mt-2 text-[8px] font-light uppercase tracking-[0.1em] text-[#8b7a62]">
                {category}
              </p>
              <h3 className="mt-0.5 text-[14px] font-medium leading-5">
                {title}
              </h3>
            </article>
          ))}
        </div>
      </section>

      <section className="px-7 py-10 text-center">
        <h2 className="text-[20px] font-light leading-7">
          Ready to transform your space?
        </h2>
        <p className="mt-2 text-[12px] font-light text-[#5a4e3a]">
          Contact us for a consultation.
        </p>
        <button
          className="mt-5 h-9 border border-[#c8b89a] px-7 text-[12px] font-medium text-[#c8b89a]"
          type="button"
        >
          Start a project
        </button>
      </section>

      <footer className="flex h-[62px] items-center justify-between border-t border-[#e0d8cc] px-7 text-[10px] text-[#6a5a48]">
        <p className="tracking-[0.16em]">MERIDIAN STUDIO</p>
        <p>© 2024 Meridian Studio.</p>
      </footer>
    </div>
  );
}
