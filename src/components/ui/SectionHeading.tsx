import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";

export interface SectionHeadingProps {
  subtitle?: string;
  title: string;
  description?: string;
  align?: "left" | "center" | "right";
  linkText?: string;
  linkHref?: string;
  className?: string;
}

export function SectionHeading({
  subtitle,
  title,
  description,
  align = "center",
  linkText,
  linkHref,
  className,
}: SectionHeadingProps) {
  const alignClasses = {
    left: "text-left items-start",
    center: "text-center items-center mx-auto",
    right: "text-right items-end ml-auto",
  };

  return (
    <div className={cn("flex flex-col mb-8 lg:mb-12 max-w-3xl", alignClasses[align], className)}>
      {subtitle && (
        <span className="text-[11px] lg:text-xs font-sans tracking-luxury uppercase text-gold font-semibold mb-2">
          {subtitle}
        </span>
      )}
      <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif text-charcoal font-normal tracking-wide leading-tight">
        {title}
      </h2>
      <div className="w-12 h-[1.5px] bg-gold/50 mt-3 mb-3" />
      {description && (
        <p className="text-sm lg:text-base text-charcoal-500 font-sans font-light leading-relaxed max-w-xl">
          {description}
        </p>
      )}
      {linkText && linkHref && (
        <Link
          href={linkHref}
          className="inline-flex items-center gap-1 mt-4 text-xs tracking-widest uppercase font-sans font-medium text-wine hover:text-wine-800 transition-colors group"
        >
          <span>{linkText}</span>
          <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}
