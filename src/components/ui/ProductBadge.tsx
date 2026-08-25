import React from "react";
import { cn } from "@/lib/utils";

interface ProductBadgeProps {
  text: string;
  className?: string;
}

export function ProductBadge({ text, className }: ProductBadgeProps) {
  const getBadgeStyle = (label: string) => {
    const l = label.toLowerCase();
    if (l.includes("groom") || l.includes("heritage") || l.includes("royal")) {
      return "bg-gold text-charcoal-900 font-semibold border-none shadow-sm";
    }
    if (l.includes("bestseller") || l.includes("trending")) {
      return "bg-wine text-white";
    }
    if (l.includes("new")) {
      return "bg-charcoal text-white";
    }
    if (l.includes("special") || l.includes("edit")) {
      return "bg-ivory text-wine border border-wine/30 font-medium";
    }
    return "bg-charcoal/90 text-white";
  };

  return (
    <span
      className={cn(
        "inline-block px-2.5 py-1 text-[10px] uppercase font-sans tracking-widest leading-none select-none",
        getBadgeStyle(text),
        className
      )}
    >
      {text}
    </span>
  );
}
