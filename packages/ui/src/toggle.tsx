import * as React from "react";
import { cn } from "./utils";

export function Toggle({
  checked,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { checked?: boolean }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      data-checked={checked}
      className={cn(
        "group h-5 w-9 rounded-bs-full border border-bs-border p-0.5 transition",
        checked ? "bg-bs-accent" : "bg-bs-surface-4",
        className
      )}
      {...props}
    >
      <span
        className={cn(
          "block size-4 rounded-bs-full bg-bs-text-primary transition-transform",
          checked ? "translate-x-4" : "translate-x-0"
        )}
      />
    </button>
  );
}
