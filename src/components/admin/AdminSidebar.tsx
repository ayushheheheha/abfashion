"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  MessageSquareText,
  ExternalLink,
  Store,
  LogOut,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";
import { useAdminAuth } from "@/context/AdminAuthContext";

const NAV_ITEMS = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    label: "All Products",
    href: "/admin/products",
    icon: Package,
    exact: true,
  },
  {
    label: "Add New Product",
    href: "/admin/products/new",
    icon: PlusCircle,
    exact: true,
  },
  {
    label: "Enquiries & Leads",
    href: "/admin/enquiries",
    icon: MessageSquareText,
    exact: true,
    badge: "6",
  },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAdminAuth();

  const userEmail = user?.email || "admin@abfashion.in";
  const userInitial = userEmail.charAt(0).toUpperCase();

  return (
    <aside className="w-64 bg-charcoal text-charcoal-200 min-h-screen flex flex-col justify-between border-r border-charcoal-800 shrink-0 font-sans">
      {/* Brand Header */}
      <div>
        <div className="p-5 border-b border-charcoal-800 flex items-center justify-between">
          <Logo variant="admin" size="sm" href="/admin" />
        </div>

        {/* Navigation Section */}
        <div className="p-3">
          <span className="text-[10px] uppercase tracking-widest text-charcoal-500 font-semibold px-3 py-2 block">
            Management
          </span>
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center justify-between px-3 py-2.5 text-xs font-medium rounded-none transition-colors",
                    isActive
                      ? "bg-wine text-white font-semibold"
                      : "text-charcoal-300 hover:text-white hover:bg-charcoal-800"
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={cn("w-4 h-4", isActive ? "text-gold" : "text-charcoal-400")} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={cn(
                        "text-[10px] font-bold px-1.5 py-0.5 rounded-full",
                        isActive
                          ? "bg-white text-wine"
                          : "bg-charcoal-700 text-charcoal-200"
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Footer / Storefront Link */}
      <div className="p-4 border-t border-charcoal-800 flex flex-col gap-3">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between p-2.5 bg-charcoal-800/80 hover:bg-charcoal-700 text-xs text-charcoal-200 hover:text-white transition-colors border border-charcoal-700"
        >
          <div className="flex items-center gap-2">
            <Store className="w-3.5 h-3.5 text-gold" />
            <span>View Live Store</span>
          </div>
          <ExternalLink className="w-3.5 h-3.5 text-charcoal-400" />
        </Link>

        <div className="flex items-center justify-between pt-2 border-t border-charcoal-800 text-[11px] text-charcoal-400">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-full bg-wine flex items-center justify-center font-bold text-xs text-white shrink-0">
              {userInitial}
            </div>
            <div className="min-w-0 truncate">
              <span className="text-ivory font-medium block leading-none truncate">Admin</span>
              <span className="text-[9px] text-charcoal-400 truncate block">{userEmail}</span>
            </div>
          </div>
          <button
            onClick={logout}
            title="Log out of Admin Console"
            className="text-charcoal-400 hover:text-rose-400 p-1.5 transition-colors shrink-0"
            aria-label="Log out"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
