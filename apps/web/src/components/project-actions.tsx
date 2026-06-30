"use client";

import { useRouter } from "next/navigation";
import {
  Archive,
  Copy,
  Download,
  MoreHorizontal,
  Share2,
  Trash2
} from "lucide-react";
import { Button } from "@blocksmith/ui";

const actions = [
  { label: "Open", icon: MoreHorizontal, action: "open" },
  { label: "Duplicate", icon: Copy, action: "duplicate" },
  { label: "Share", icon: Share2, action: "share" },
  { label: "Export", icon: Download, action: "export" },
  { label: "Archive", icon: Archive, action: "archive" },
  { label: "Delete", icon: Trash2, action: "delete" }
] as const;

export function ProjectActions({ projectId }: { projectId: string }) {
  const router = useRouter();

  async function handleAction(
    action: string,
    e: React.MouseEvent
  ): Promise<void> {
    e.preventDefault();
    e.stopPropagation();

    if (action === "archive") {
      await fetch(`/api/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "archived" })
      });
      router.refresh();
      return;
    }

    if (action === "delete") {
      if (!confirm("Delete this project permanently? This cannot be undone.")) {
        return;
      }
      await fetch(`/api/projects/${projectId}`, { method: "DELETE" });
      router.refresh();
      return;
    }

    // open, duplicate, share, export navigate via Link hrefs handled by parent
  }

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-1">
      {actions.map(({ label, icon: Icon, action }) => {
        const hrefs: Record<string, string> = {
          open: `/app/projects/${projectId}/pages`,
          duplicate: `/app/new`,
          share: `/app/projects/${projectId}/export`,
          export: `/app/projects/${projectId}/export`
        };

        if (action === "archive" || action === "delete") {
          return (
            <Button
              key={label}
              onClick={(e) => void handleAction(action, e)}
              size="sm"
              variant="ghost"
              type="button"
            >
              <Icon size={13} /> {label}
            </Button>
          );
        }

        return (
          <Button key={label} asChild variant="ghost" size="sm">
            <a href={hrefs[action] ?? "/app"}>
              <Icon size={13} /> {label}
            </a>
          </Button>
        );
      })}
    </div>
  );
}
