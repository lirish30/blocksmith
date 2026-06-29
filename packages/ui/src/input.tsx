import * as React from "react";
import { cn } from "./utils";

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-9 rounded-bs border border-bs-border bg-bs-surface-1 px-3 text-sm text-bs-text-primary outline-none placeholder:text-bs-text-muted focus:border-bs-accent-tint-border focus:ring-2 focus:ring-bs-accent/15",
        className
      )}
      {...props}
    />
  );
}
