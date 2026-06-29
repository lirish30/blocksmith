import * as React from "react";
import { cn } from "./utils";

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-bs-lg border border-bs-border bg-bs-surface-2 p-4 text-bs-text-body",
        className
      )}
      {...props}
    />
  );
}
