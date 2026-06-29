import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-bs text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bs-accent/40 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-bs-accent-gradient text-bs-text-primary shadow-[0_8px_24px_rgba(0,0,0,0.4)] hover:brightness-110",
        ghost:
          "border border-transparent text-bs-text-secondary hover:bg-bs-surface-3 hover:text-bs-text-primary",
        tab: "border border-transparent text-bs-text-subtle hover:bg-bs-surface-3 data-[active=true]:border-bs-accent-tint-border data-[active=true]:bg-bs-accent-tint-fill data-[active=true]:text-bs-accent-light"
      },
      size: {
        sm: "h-8 px-3",
        md: "h-9 px-4",
        icon: "size-7 p-0"
      }
    },
    defaultVariants: {
      variant: "ghost",
      size: "md"
    }
  }
);

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
