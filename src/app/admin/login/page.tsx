"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, ArrowRight, ShieldCheck, Sparkles, Store } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/context/ToastContext";

export default function AdminLoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [email, setEmail] = useState("admin@abfashion.in");
  const [password, setPassword] = useState("admin123");
  const [rememberMe, setRememberMe] = useState(true);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      showToast("Missing Credentials", "Please provide email and password.", "error");
      return;
    }

    showToast("Admin Authenticated (Mock)", "Welcome to ABFASHION Atelier Console.", "success");
    router.push("/admin");
  };

  const handleFillDemo = () => {
    setEmail("admin@abfashion.in");
    setPassword("admin123");
    showToast("Demo Credentials Populated", "Click Sign In to access the admin console.", "info");
  };

  return (
    <div className="min-h-screen bg-ivory flex flex-col justify-center items-center p-4 sm:p-6 font-sans">
      <div className="w-full max-w-md bg-white border border-beige-border shadow-card p-6 sm:p-8 flex flex-col gap-6">
        {/* Brand Banner */}
        <div className="text-center flex flex-col items-center">
          <div className="w-12 h-12 bg-wine text-white flex items-center justify-center font-serif font-bold text-2xl shadow-sm mb-3">
            AB
          </div>
          <h2 className="font-serif text-2xl font-bold text-charcoal tracking-wide">
            ABFASHION
          </h2>
          <span className="text-xs uppercase tracking-luxury text-gold-dark font-semibold mt-0.5">
            Admin Management Console
          </span>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <Input
            label="Administrator Email *"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@abfashion.in"
            required
          />

          <Input
            label="Password *"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />

          <div className="flex items-center justify-between text-xs text-charcoal-500">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-3.5 h-3.5 accent-wine"
              />
              <span>Remember this console session</span>
            </label>

            <button
              type="button"
              onClick={handleFillDemo}
              className="text-wine hover:underline font-semibold"
            >
              Fill Demo Login
            </button>
          </div>

          <Button variant="primary" size="lg" type="submit" className="w-full mt-2 bg-wine hover:bg-wine-800 text-white shadow-md">
            <Lock className="w-4 h-4 mr-2" />
            <span>Sign In to Console</span>
          </Button>
        </form>

        {/* Disclaimer Callout */}
        <div className="p-3.5 bg-ivory border border-beige text-[11px] text-charcoal-500 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-gold shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Frontend Mock Mode:</strong> Real authentication, role-based access control, and session tokens will be connected during backend implementation.
          </p>
        </div>

        {/* Back to Store Link */}
        <div className="text-center pt-2 border-t border-beige">
          <Link
            href="/"
            className="text-xs text-charcoal-500 hover:text-wine font-medium inline-flex items-center gap-1.5 transition-colors"
          >
            <Store className="w-3.5 h-3.5" />
            <span>Return to Customer Storefront</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
