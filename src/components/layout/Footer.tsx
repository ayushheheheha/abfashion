"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Scissors,
  Truck,
  ShieldCheck,
  ArrowRight,
  MapPin,
  Phone,
  Mail,
  MessageSquare,
  Instagram,
} from "lucide-react";
import { BRAND, FOOTER_SECTIONS } from "@/lib/constants";
import { useToast } from "@/context/ToastContext";

export function Footer() {
  const [email, setEmail] = useState("");
  const { showToast } = useToast();

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      showToast("Please enter a valid email address", undefined, "error");
      return;
    }
    showToast(
      "Subscribed to ABFASHION Journal",
      "Thank you for joining our private collector circle.",
      "success"
    );
    setEmail("");
  };

  return (
    <footer className="bg-charcoal text-white font-sans border-t border-charcoal-700">
      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8">
          {/* Brand Col (2 cols on lg) */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <Link href="/" className="inline-block">
              <span className="font-serif text-3xl font-bold tracking-[0.2em] text-ivory uppercase">
                {BRAND.name}
              </span>
              <span className="block text-[10px] uppercase tracking-[0.3em] text-gold font-sans font-medium mt-0.5">
                {BRAND.tagline}
              </span>
            </Link>

            <p className="text-xs text-charcoal-300 font-light leading-relaxed max-w-sm mt-1">
              {BRAND.description}
            </p>

            {/* Direct Contact Links */}
            <div className="flex flex-col gap-2.5 text-xs text-charcoal-300 mt-2">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                <span>{BRAND.address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-gold shrink-0" />
                <a href={`tel:${BRAND.supportPhone.replace(/[^0-9+]/g, "")}`} className="hover:text-gold transition-colors">
                  {BRAND.supportPhone}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <MessageSquare className="w-4 h-4 text-gold shrink-0" />
                <a
                  href={BRAND.whatsAppLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-gold transition-colors"
                >
                  WhatsApp: {BRAND.whatsAppNumber}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-gold shrink-0" />
                <a href={`mailto:${BRAND.supportEmail}`} className="hover:text-gold transition-colors">
                  {BRAND.supportEmail}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Instagram className="w-4 h-4 text-gold shrink-0" />
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-gold transition-colors"
                >
                  Instagram: {BRAND.instagramHandle}
                </a>
              </div>
            </div>
          </div>

          {/* Column 1: Shop Collections */}
          <div className="flex flex-col gap-3">
            <h4 className="text-xs uppercase tracking-luxury text-gold font-semibold mb-1">
              Collections
            </h4>
            <ul className="flex flex-col gap-2.5 text-xs text-charcoal-300">
              {FOOTER_SECTIONS.shop.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="hover:text-gold transition-colors font-light"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: Customer Care */}
          <div className="flex flex-col gap-3">
            <h4 className="text-xs uppercase tracking-luxury text-gold font-semibold mb-1">
              Concierge & Care
            </h4>
            <ul className="flex flex-col gap-2.5 text-xs text-charcoal-300">
              {FOOTER_SECTIONS.service.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="hover:text-gold transition-colors font-light"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Newsletter & Quick Connect */}
          <div className="flex flex-col gap-3">
            <h4 className="text-xs uppercase tracking-luxury text-gold font-semibold mb-1">
              The ABFASHION Edit
            </h4>
            <p className="text-xs text-charcoal-300 font-light leading-relaxed">
              Receive private invitations to new festive collections, wedding trends, and exclusive bespoke appointments.
            </p>

            <form onSubmit={handleSubscribe} className="mt-2 flex flex-col gap-2">
              <div className="relative flex items-center">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  className="w-full bg-charcoal-800 border border-charcoal-600 text-xs px-3.5 py-2.5 pr-10 text-white placeholder:text-charcoal-400 focus:outline-none focus:border-gold"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="absolute right-2 text-gold hover:text-white p-1 transition-colors"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              <span className="text-[10px] text-charcoal-400">
                By subscribing, you accept our privacy terms.
              </span>
            </form>
          </div>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="border-t border-charcoal-700 py-6 text-center text-xs text-charcoal-400 font-light">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} {BRAND.name}. All Rights Reserved. &ldquo;{BRAND.tagline}&rdquo;</p>
          <div className="flex items-center gap-6 text-[11px] text-charcoal-400 uppercase tracking-wider">
            <Link href="/contact" className="hover:text-gold transition-colors">
              Privacy Policy
            </Link>
            <Link href="/contact" className="hover:text-gold transition-colors">
              Terms of Service
            </Link>
            <Link href="/contact" className="hover:text-gold transition-colors">
              Atelier Locator
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
