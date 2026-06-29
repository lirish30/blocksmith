import * as React from "react";
import { cn } from "./utils";

export function Badge({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-bs-full border border-bs-border bg-bs-surface-3 px-2 py-0.5 text-2xs font-medium uppercase tracking-[0.08em] text-bs-text-muted",
        className
      )}
      {...props}
    />
  );
}
