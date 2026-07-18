"use client";

import { useEffect } from "react";
import Link from "next/link";
import { TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatusScreen } from "@/components/admin/status-screen";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Client-side surface for unexpected admin failures. Server errors are
    // already logged server-side via the logger / handleApiError utilities.
    console.error(error);
  }, [error]);

  return (
    <StatusScreen
      code="500"
      icon={TriangleAlert}
      title="Something went wrong"
      description="An unexpected error occurred while loading this page. You can try again, or return to the dashboard."
    >
      <Button onClick={reset}>Try again</Button>
      <Button variant="outline" render={<Link href="/admin" />} nativeButton={false}>
        Back to dashboard
      </Button>
    </StatusScreen>
  );
}
