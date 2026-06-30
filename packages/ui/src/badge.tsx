import * as React from "react";
import { cn } from "./utils";

export function Badge({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-flex h-[18px] max-w-full shrink-0 items-center whitespace-nowrap rounded-bs-full border border-bs-border bg-bs-surface-3 px-2 py-0 text-[9px] font-medium leading-[13.5px] uppercase tracking-[0.08em] text-bs-text-muted",
        className
      )}
      {...props}
    />
  );
}
