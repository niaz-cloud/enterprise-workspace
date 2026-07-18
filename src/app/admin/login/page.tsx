import type { Metadata } from "next";
import { Info } from "lucide-react";

import { Logo } from "@/components/layout/logo";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}) {
  const params = await searchParams;
  const redirectedFromProtected = !!params.callbackUrl || !!params.error;

  return (
    <div className="flex min-h-screen items-center justify-center bg-section px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="flex justify-center">
          <Logo />
        </div>
        <div className="mt-8 rounded-xl border border-border bg-card p-8 shadow-sm">
          <h1 className="font-heading text-lg font-semibold text-foreground">
            Admin Sign In
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Internal access only. Contact a Super Admin if you need an account.
          </p>

          {redirectedFromProtected && (
            <div className="mt-5 flex items-center gap-2 rounded-lg border border-border bg-muted/60 px-3 py-2.5 text-sm text-muted-foreground">
              <Info className="size-4 shrink-0 text-primary" />
              Please sign in to continue.
            </div>
          )}

          <div className="mt-6">
            <LoginForm />
          </div>
        </div>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          Nexora Tech · Admin Console
        </p>
      </div>
    </div>
  );
}
