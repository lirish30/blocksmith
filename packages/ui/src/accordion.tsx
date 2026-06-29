import * as React from "react";
import { cn } from "./utils";

export function AccordionItem({
  title,
  children,
  className
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <details
      className={cn(
        "rounded-bs-lg border border-bs-border bg-bs-surface-2",
        className
      )}
    >
      <summary className="cursor-pointer px-4 py-3 text-md font-medium text-bs-text-primary">
        {title}
      </summary>
      <div className="border-t border-bs-border px-4 py-3 text-sm text-bs-text-body">
        {children}
      </div>
    </details>
  );
}
