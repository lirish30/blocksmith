"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@blocksmith/ui";

const statusOptions = [
  { value: "all", label: "Status: all" },
  { value: "draft", label: "Draft" },
  { value: "planning", label: "Planning" },
  { value: "ready", label: "Ready" },
  { value: "exported", label: "Exported" }
];

const sortOptions = [
  { value: "updated", label: "Sort: last edited" },
  { value: "client", label: "Client" }
];

export function DashboardFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  function update(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === "all" || value === "updated") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    const qs = params.toString();
    router.replace(qs ? `/app?${qs}` : "/app");
  }

  return (
    <div className="mt-6 grid gap-3 lg:grid-cols-[1fr_auto_auto]">
      <label className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-bs-text-muted"
          size={14}
        />
        <Input
          className="w-full pl-9"
          defaultValue={searchParams.get("q") ?? ""}
          name="q"
          onChange={(e) => update("q", e.target.value)}
          placeholder="Search projects or clients"
        />
      </label>
      <select
        className="h-9 rounded-bs border border-bs-border bg-bs-surface-1 px-3 text-sm text-bs-text-primary"
        defaultValue={searchParams.get("status") ?? "all"}
        onChange={(e) => update("status", e.target.value)}
      >
        {statusOptions.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <select
        className="h-9 rounded-bs border border-bs-border bg-bs-surface-1 px-3 text-sm text-bs-text-primary"
        defaultValue={searchParams.get("sort") ?? "updated"}
        onChange={(e) => update("sort", e.target.value)}
      >
        {sortOptions.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
