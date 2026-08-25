"use client";

import React from "react";
import Link from "next/link";
import { ExternalLink, LogOut, ShieldCheck } from "lucide-react";
import { useAdminAuth } from "@/context/AdminAuthContext";

interface AdminHeaderProps {
  title?: string;
  subtitle?: string;
}

export function AdminHeader({
  title = "Atelier Management Console",
  subtitle = "ABFASHION Operations",
}: AdminHeaderProps) {
  const { user, logout, isAdmin } = useAdminAuth();

  const userEmail = user?.email || "admin@abfashion.in";
  const userInitial = userEmail.charAt(0).toUpperCase();

  return (
    <header className="bg-white border-b border-beige-border px-4 sm:px-6 py-3.5 flex items-center justify-between font-sans shrink-0">
      <div>
        <h1 className="text-sm sm:text-base font-bold text-charcoal tracking-wide flex items-center gap-2">
          <span>{title}</span>
          <span className="text-[10px] bg-wine/10 text-wine border border-wine/20 px-2 py-0.5 font-semibold uppercase tracking-wider rounded-xs flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" />
            <span>Admin Active</span>
          </span>
        </h1>
        <p className="text-[11px] text-charcoal-400 font-light">{subtitle}</p>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        <Link
          href="/"
          target="_blank"
          className="hidden sm:inline-flex items-center gap-1.5 text-xs text-wine hover:text-wine-800 font-medium px-2.5 py-1 bg-wine/5 border border-wine/20 transition-colors"
        >
          <span>Storefront</span>
          <ExternalLink className="w-3 h-3" />
        </Link>

        {/* User Snapshot & Logout */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-beige">
          <div className="w-7 h-7 rounded-full bg-wine text-white flex items-center justify-center font-bold text-xs">
            {userInitial}
          </div>
          <div className="hidden md:block text-left">
            <span className="text-xs font-semibold text-charcoal block leading-none">
              Administrator
            </span>
            <span className="text-[10px] text-charcoal-400 truncate max-w-[140px] block">
              {userEmail}
            </span>
          </div>

          <button
            onClick={logout}
            title="Sign out of Admin Console"
            className="p-1.5 text-charcoal-400 hover:text-red-600 hover:bg-red-50 rounded-xs transition-colors ml-1"
            aria-label="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
