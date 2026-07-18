import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 py-12 text-center">
      <p className="font-heading text-6xl font-semibold tracking-tight text-primary">
        404
      </p>
      <h1 className="mt-4 font-heading text-2xl font-semibold text-foreground">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        The page you&apos;re looking for doesn&apos;t exist or has moved.
      </p>
      <Button
        render={<Link href="/" />}
        nativeButton={false}
        size="lg"
        className="mt-6"
      >
        Back to home
      </Button>
    </div>
  );
}
