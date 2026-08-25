"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  header?: React.ReactNode;
  children: React.ReactNode;
  position?: "left" | "right";
  width?: "sm" | "md" | "lg" | "xl";
  footer?: React.ReactNode;
  className?: string;
}

export function Drawer({
  isOpen,
  onClose,
  title,
  subtitle,
  header,
  children,
  position = "right",
  width = "md",
  footer,
  className,
}: DrawerProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const widthStyles = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-xl",
  };

  const positionStyles = {
    left: "left-0 top-0 bottom-0",
    right: "right-0 top-0 bottom-0",
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-charcoal/60 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div
        className={cn(
          "fixed w-full bg-white shadow-drawer flex flex-col z-10 transition-transform duration-300 ease-out",
          positionStyles[position],
          widthStyles[width],
          className
        )}
      >
        {/* Custom or Default Header */}
        {header ? (
          header
        ) : (
          <div className="flex items-center justify-between px-6 py-4 border-b border-beige-border bg-ivory">
            <div>
              {title && (
                <h3 className="font-serif text-xl text-charcoal tracking-wide font-medium">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="text-xs text-charcoal-400 font-sans tracking-wide mt-0.5">
                  {subtitle}
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              aria-label="Close drawer"
              className="text-charcoal-400 hover:text-wine p-1.5 rounded transition-colors focus:outline-none focus:ring-2 focus:ring-wine"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 p-6 overflow-y-auto">{children}</div>

        {/* Optional Footer */}
        {footer && <div className="p-6 border-t border-beige bg-ivory-light">{footer}</div>}
      </div>
    </div>
  );
}
