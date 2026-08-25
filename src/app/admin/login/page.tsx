"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Store, AlertCircle, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Logo } from "@/components/ui/Logo";
import { useToast } from "@/context/ToastContext";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const [email, setEmail] = useState("admin@abfashion.in");
  const [password, setPassword] = useState("AdminPassword123!");
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const redirectTarget = searchParams.get("redirect") || "/admin";
  const urlError = searchParams.get("error");

  useEffect(() => {
    if (urlError === "unauthorized") {
      setErrorMessage("Unauthorized: This account does not have administrator access.");
    }
  }, [urlError]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email || !password) {
      setErrorMessage("Please provide both email and password.");
      return;
    }

    setIsLoading(true);

    try {
      if (!isSupabaseConfigured()) {
        showToast("Demo Admin Mode", "Connected in local fallback mode.", "info");
        router.push(redirectTarget);
        return;
      }

      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password,
      });

      if (error) {
        if (error.message.includes("Invalid login credentials")) {
          setErrorMessage("Invalid email or password. Please verify your credentials.");
        } else if (error.message.includes("Email not confirmed")) {
          setErrorMessage("Email address has not been confirmed yet.");
        } else {
          setErrorMessage(error.message || "Authentication failed. Please try again.");
        }
        setIsLoading(false);
        return;
      }

      if (!data.user) {
        setErrorMessage("Unable to establish user session.");
        setIsLoading(false);
        return;
      }

      // Check Administrator Authorization
      const isUserAdmin =
        data.user.app_metadata?.role === "admin" ||
        data.user.user_metadata?.role === "admin";

      if (!isUserAdmin) {
        // Sign out unauthorized non-admin account
        await supabase.auth.signOut();
        setErrorMessage("Access Denied: This account is not authorized as an ABFASHION administrator.");
        setIsLoading(false);
        return;
      }

      showToast("Access Granted", "Welcome to ABFASHION Atelier Console.", "success");
      router.push(redirectTarget);
      router.refresh();
    } catch (err: any) {
      setErrorMessage(err.message || "A network error occurred. Please check your connection.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white border border-beige-border shadow-card p-6 sm:p-8 flex flex-col gap-6">
      {/* Brand Banner */}
      <div className="text-center flex flex-col items-center">
        <Logo size="lg" showTagline={false} />
        <span className="text-[10px] uppercase tracking-luxury text-gold-dark font-bold mt-2">
          Admin Management Console
        </span>
      </div>

      {/* Error Alert Box */}
      {errorMessage && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2.5 rounded-xs animate-in fade-in duration-200">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed font-medium">{errorMessage}</p>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleLogin} className="flex flex-col gap-4">
        <Input
          label="Administrator Email *"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@abfashion.in"
          autoComplete="email"
          disabled={isLoading}
          required
        />

        <Input
          label="Password *"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••••••"
          autoComplete="current-password"
          disabled={isLoading}
          required
        />

        <div className="flex items-center justify-between text-xs text-charcoal-500">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-3.5 h-3.5 accent-wine"
              disabled={isLoading}
            />
            <span>Remember this console session</span>
          </label>
        </div>

        <Button
          variant="primary"
          size="lg"
          type="submit"
          disabled={isLoading}
          className="w-full mt-2 bg-wine hover:bg-wine-800 text-white shadow-md flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Verifying Credentials...</span>
            </>
          ) : (
            <>
              <Lock className="w-4 h-4" />
              <span>Sign In to Console</span>
            </>
          )}
        </Button>
      </form>

      {/* Security Notice */}
      <div className="p-3.5 bg-ivory border border-beige text-[11px] text-charcoal-500 flex items-start gap-2.5">
        <CheckCircle2 className="w-4 h-4 text-gold shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Restricted Access:</strong> Authenticated sessions are secured via Supabase cryptographic JWTs and server-side role validation.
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
  );
}

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-ivory flex flex-col justify-center items-center p-4 sm:p-6 font-sans">
      <Suspense
        fallback={
          <div className="w-full max-w-md bg-white border border-beige-border shadow-card p-8 flex items-center justify-center min-h-[400px]">
            <Loader2 className="w-6 h-6 animate-spin text-wine" />
          </div>
        }
      >
        <AdminLoginForm />
      </Suspense>
    </div>
  );
}
