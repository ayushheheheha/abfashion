import React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "wine" | "gold" | "charcoal" | "beige" | "ivory" | "outline" | "success";
  size?: "sm" | "md";
}

export function Badge({
  className,
  variant = "wine",
  size = "sm",
  children,
  ...props
}: BadgeProps) {
  const variantStyles = {
    wine: "bg-wine text-white",
    gold: "bg-gold text-charcoal-900 font-semibold",
    charcoal: "bg-charcoal text-white",
    beige: "bg-beige-light text-charcoal-800 border border-beige-border",
    ivory: "bg-ivory text-charcoal-700 border border-ivory-border",
    outline: "bg-transparent border border-current text-charcoal-700",
    success: "bg-emerald-800 text-emerald-50",
  };

  const sizeStyles = {
    sm: "text-[10px] tracking-wider px-2 py-0.5 uppercase font-medium",
    md: "text-xs tracking-wider px-2.5 py-1 uppercase font-medium",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center select-none font-sans",
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
