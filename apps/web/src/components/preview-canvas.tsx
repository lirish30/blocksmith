"use client";

import { useEffect, useMemo, useRef, useState } from "react";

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
  themeSlug,
  themeFiles,
  viewport,
  mode,
  selectedSection
}: PreviewCanvasProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [bootStatus, setBootStatus] = useState("Booting WordPress Playground…");
  const [bootError, setBootError] = useState<string | null>(null);
  const iframeW = VIEWPORT_WIDTHS[viewport];
  const iframeH = VIEWPORT_HEIGHTS[viewport];
  const scale = useMemo(() => {
    if (viewport === "desktop") return 1;
    if (viewport === "tablet") return 0.82;
    return 0.62;
  }, [viewport]);
  const themeJson = useMemo(
    () => themeFiles.find((file) => file.path === "theme.json")?.content,
    [themeFiles]
  );
  const fileSignature = useMemo(
    () =>
      themeFiles
        .map((file) => `${file.path}:${file.content.length}:${file.encoding}`)
        .join("|"),
    [themeFiles]
  );

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe || themeFiles.length === 0) return;
    const playgroundIframe = iframe;

    let cancelled = false;

    async function bootPlayground() {
      setBootError(null);
      setBootStatus("Booting WordPress Playground…");

      try {
        const { startPlaygroundWeb } = await import("@wp-playground/client");
        const client = await startPlaygroundWeb({
          iframe: playgroundIframe,
          remoteUrl: "https://playground.wordpress.net/remote.html",
          scope: `blocksmith-${themeSlug}-${hashSignature(fileSignature)}`
        });

        if (cancelled) return;
        setBootStatus("Installing generated theme…");

        const root = `/wordpress/wp-content/themes/${themeSlug}`;
        await client.mkdirTree(root);

        for (const file of themeFiles) {
          const targetPath = `${root}/${file.path}`;
          await client.mkdirTree(parentPath(targetPath));
          await client.writeFile(targetPath, decodeThemeFile(file));
        }

        setBootStatus("Activating theme…");
        const activation = await client.run({
          code: `<?php
require_once "/wordpress/wp-load.php";
switch_theme("${escapePhpString(themeSlug)}");
update_option("blogname", "${escapePhpString(formatThemeName(themeSlug))}");
echo "activated";
`
        });

        if (!activation.text.includes("activated")) {
          throw new Error("WordPress did not confirm theme activation");
        }

        await client.goTo("/");
        if (!cancelled) setBootStatus("Preview ready");
      } catch (error) {
        if (!cancelled) {
          const message =
            error instanceof Error
              ? error.message
              : "WordPress Playground failed to boot";
          if (message.toLowerCase().includes("already booted")) {
            setBootStatus("Preview ready");
            return;
          }
          setBootError(message);
        }
      }
    }

    void bootPlayground();

    return () => {
      cancelled = true;
    };
  }, [fileSignature, themeFiles, themeSlug]);

  return (
    <div className="relative flex h-full w-full items-start justify-center overflow-auto bg-[#060e12] px-0 py-[21px]">
      {/* Structure mode: file tree overlay */}
      {mode === "structure" && (
        <div className="absolute inset-4 z-10 overflow-auto rounded-bs-lg border border-bs-border bg-bs-bg-header/90 p-4 backdrop-blur-sm">
          <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.08em] text-bs-text-muted">
            Theme File Structure
          </p>
          <div className="grid gap-1 font-mono text-[11px]">
            {[...themeFiles.map((file) => file.path)].map((path) => (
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
            {formatJsonForPreview(themeJson)}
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
        <iframe
          ref={iframeRef}
          title={`${formatThemeName(themeSlug)} WordPress preview`}
          className={`block origin-top-left border-0 bg-white transition-opacity ${
            mode !== "preview" && mode !== "comments"
              ? "opacity-30"
              : "opacity-100"
          }`}
          style={{
            width: iframeW,
            height: iframeH,
            transform: `scale(${scale})`,
            transformOrigin: "top left"
          }}
          src="https://playground.wordpress.net/remote.html"
        />
        {(bootStatus !== "Preview ready" || bootError) && (
          <div className="absolute inset-0 flex items-center justify-center bg-bs-bg-header/85 text-center backdrop-blur-sm">
            <div className="max-w-xs rounded-bs-lg border border-bs-border bg-bs-surface-2 p-4">
              <p className="text-sm font-medium text-bs-text-primary">
                {bootError ? "Preview failed" : bootStatus}
              </p>
              {bootError && (
                <p className="mt-2 text-xs leading-[17px] text-bs-text-muted">
                  {bootError}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function formatJsonForPreview(value: string | undefined) {
  if (!value) return '  "status": "theme.json missing"';
  try {
    return JSON.stringify(JSON.parse(value), null, 2)
      .split("\n")
      .map((line) => `  ${line}`)
      .join("\n");
  } catch {
    return value
      .split("\n")
      .map((line) => `  ${line}`)
      .join("\n");
  }
}

function parentPath(path: string) {
  return path.split("/").slice(0, -1).join("/") || "/";
}

function decodeThemeFile(file: ThemeFile): string | Uint8Array {
  if (file.encoding === "utf8") return file.content;
  const binary = atob(file.content);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function escapePhpString(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function formatThemeName(slug: string) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => `${part[0]?.toUpperCase() ?? ""}${part.slice(1)}`)
    .join(" ");
}

function hashSignature(value: string) {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash.toString(16);
}
