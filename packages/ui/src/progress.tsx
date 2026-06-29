import * as React from "react";
import { cn } from "./utils";

export function Progress({
  value,
  className
}: {
  value: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "h-2 overflow-hidden rounded-bs-full bg-bs-surface-4",
        className
      )}
    >
      <div
        className="h-full rounded-bs-full bg-bs-accent transition-all"
        style={{ width: `${Math.min(Math.max(value, 0), 100)}%` }}
      />
    </div>
  );
}
