"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface LogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "storefront" | "dark" | "light" | "admin";
  showTagline?: boolean;
  href?: string;
  className?: string;
}

export function Logo({
  size = "md",
  variant = "storefront",
  href = "/",
  className,
}: LogoProps) {
  const isDark = variant === "dark" || variant === "admin";
  const [imageError, setImageError] = useState(false);

  // Height configurations that ensure the logo is clear, prominent, and legible
  const sizeClasses = {
    sm: "h-10 sm:h-12 w-auto",
    md: "h-14 sm:h-16 lg:h-18 w-auto",
    lg: "h-20 sm:h-24 lg:h-28 w-auto",
    xl: "h-28 sm:h-36 w-auto",
  };

  const logoSrc = isDark
    ? "/images/abfashion-logo-dark.png"
    : "/images/abfashion-logo.png";

  const content = (
    <div className={cn("group inline-flex flex-col items-center justify-center select-none", className)}>
      {!imageError ? (
        <div className={cn("relative flex items-center justify-center transition-transform duration-300 group-hover:scale-[1.02]", sizeClasses[size])}>
          <Image
            src={logoSrc}
            alt="ABFASHION — Tradition, Made Yours"
            width={809}
            height={424}
            priority
            onError={() => setImageError(true)}
            className="h-full w-auto object-contain drop-shadow-xs"
          />
        </div>
      ) : (
        /* Vector Fallback */
        <div className="flex flex-col items-center text-center font-serif">
          <span className={cn("font-bold tracking-widest text-lg sm:text-2xl", isDark ? "text-gold" : "text-wine")}>
            AB FASHION
          </span>
          <span className={cn("text-[9px] uppercase tracking-[0.25em] font-sans font-medium", isDark ? "text-gold-light" : "text-gold-dark")}>
            Tradition, Made Yours
          </span>
        </div>
      )}
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="focus:outline-none focus-visible:ring-2 focus-visible:ring-wine rounded-xs inline-flex items-center"
        aria-label="ABFASHION — Tradition, Made Yours"
      >
        {content}
      </Link>
    );
  }

  return content;
}
