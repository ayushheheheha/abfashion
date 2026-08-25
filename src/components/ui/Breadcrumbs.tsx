import React from "react";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "@/lib/utils";
import { BreadcrumbItem } from "@/types/common";

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={cn("py-3 font-sans text-xs tracking-wider", className)}
    >
      <ol className="flex items-center flex-wrap gap-1.5 text-charcoal-400">
        <li>
          <Link
            href="/"
            className="flex items-center gap-1 hover:text-wine transition-colors text-charcoal-500"
          >
            <Home className="w-3.5 h-3.5" />
            <span className="sr-only sm:not-sr-only uppercase">Home</span>
          </Link>
        </li>

        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={index} className="flex items-center gap-1.5">
              <ChevronRight className="w-3 h-3 text-charcoal-300 shrink-0" />
              {isLast || !item.href ? (
                <span
                  className={cn(
                    "uppercase truncate max-w-[200px] sm:max-w-xs",
                    isLast ? "text-wine font-medium" : "text-charcoal-500"
                  )}
                  aria-current={isLast ? "page" : undefined}
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="uppercase hover:text-wine transition-colors text-charcoal-500"
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
