"use client";

import { useState } from "react";
import { CheckCircle2, Monitor, Smartphone, Tablet } from "lucide-react";
import { Button } from "@blocksmith/ui";
import { PreviewCanvas, type ViewportMode } from "@/components/preview-canvas";

interface ThemeFile {
  path: string;
  content: string;
  encoding: "utf8" | "base64";
}

interface PublicThemePreviewProps {
  themeSlug: string;
  themeFiles: ThemeFile[];
}

const viewportControls = [
  { label: "Desktop", mode: "desktop", icon: Monitor },
  { label: "Tablet", mode: "tablet", icon: Tablet },
  { label: "Mobile", mode: "mobile", icon: Smartphone }
] as const;

export function PublicThemePreview({
  themeSlug,
  themeFiles
}: PublicThemePreviewProps) {
  const [viewport, setViewport] = useState<ViewportMode>("desktop");

  return (
    <>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex gap-2">
          {viewportControls.map(({ label, mode, icon: Icon }) => (
            <Button
              key={label}
              variant={viewport === mode ? "tab" : "ghost"}
              data-active={viewport === mode}
              size="sm"
              onClick={() => setViewport(mode)}
            >
              <Icon size={14} /> {label}
            </Button>
          ))}
        </div>
        <Button variant="primary" size="sm">
          <CheckCircle2 size={14} /> Approve theme
        </Button>
      </div>

      <div className="h-[calc(100vh-132px)] overflow-hidden rounded-bs-lg border border-bs-border">
        <PreviewCanvas
          themeSlug={themeSlug}
          themeFiles={themeFiles}
          viewport={viewport}
          mode="preview"
        />
      </div>
    </>
  );
}
