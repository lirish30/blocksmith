import * as React from "react";
import { cn } from "./utils";

export function TabList({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("flex items-center gap-1", className)} {...props} />
  );
}

export function TabButton({
  active,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return (
    <button
      data-active={active}
      className={cn(
        "rounded-bs border border-transparent px-3 py-2 text-sm text-bs-text-subtle hover:bg-bs-surface-3 data-[active=true]:border-bs-accent-tint-border data-[active=true]:bg-bs-accent-tint-fill data-[active=true]:text-bs-accent-light",
        className
      )}
      {...props}
    />
  );
}
