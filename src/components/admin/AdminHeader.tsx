"use client";

import React from "react";
import Link from "next/link";
import { Bell, Search, ExternalLink, ShieldCheck } from "lucide-react";

interface AdminHeaderProps {
  title?: string;
  subtitle?: string;
}

export function AdminHeader({
  title = "Atelier Management Console",
  subtitle = "ABFASHION Operations",
}: AdminHeaderProps) {
  return (
    <header className="bg-white border-b border-beige-border px-6 py-3.5 flex items-center justify-between font-sans shrink-0">
      <div>
        <h1 className="text-base font-bold text-charcoal tracking-wide flex items-center gap-2">
          <span>{title}</span>
          <span className="text-[10px] bg-ivory border border-beige px-2 py-0.5 text-charcoal-500 font-normal uppercase tracking-wider">
            Mock Mode
          </span>
        </h1>
        <p className="text-[11px] text-charcoal-400 font-light">{subtitle}</p>
      </div>

      <div className="flex items-center gap-4">
        <Link
          href="/"
          target="_blank"
          className="hidden sm:inline-flex items-center gap-1.5 text-xs text-wine hover:text-wine-800 font-medium px-2.5 py-1 bg-wine/5 border border-wine/20 transition-colors"
        >
          <span>Storefront</span>
          <ExternalLink className="w-3 h-3" />
        </Link>

        {/* User Snapshot */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-beige">
          <div className="w-7 h-7 rounded-full bg-wine text-white flex items-center justify-center font-bold text-xs">
            AY
          </div>
          <div className="hidden md:block text-left">
            <span className="text-xs font-semibold text-charcoal block leading-none">
              Store Manager
            </span>
            <span className="text-[10px] text-charcoal-400">admin@abfashion.in</span>
          </div>
        </div>
      </div>
    </header>
  );
}
