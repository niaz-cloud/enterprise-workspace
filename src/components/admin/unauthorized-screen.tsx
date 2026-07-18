import { ShieldAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { logoutAction } from "@/lib/actions/auth-actions";
import { roleLabel } from "@/lib/permissions";

export function UnauthorizedScreen({
  email,
  role,
}: {
  email?: string | null;
  role: string;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-section px-6 py-12">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 text-center shadow-sm">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <ShieldAlert className="size-6" strokeWidth={1.75} />
        </div>
        <h1 className="mt-5 font-heading text-xl font-semibold text-foreground">
          Access restricted
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Your account{email ? ` (${email})` : ""} has the{" "}
          <span className="font-medium text-foreground">{roleLabel(role)}</span>{" "}
          role, which doesn&apos;t have access to the admin dashboard. Contact a
          Super Admin if you believe this is a mistake.
        </p>
        <form action={logoutAction} className="mt-6">
          <Button type="submit" variant="outline" className="w-full">
            Sign out
          </Button>
        </form>
      </div>
    </div>
  );
}
