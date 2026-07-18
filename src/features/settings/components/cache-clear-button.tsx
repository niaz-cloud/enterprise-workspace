"use client";

import { useTransition } from "react";
import { RefreshCw, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { clearSettingsCacheAction } from "@/features/settings/actions/settings-actions";

export function CacheClearButton() {
  const { toast } = useToast();
  const [pending, start] = useTransition();

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const result = await clearSettingsCacheAction();
          toast({ title: result.ok ? (result.message ?? "Cache cleared") : result.error, variant: result.ok ? "success" : "error" });
        })
      }
    >
      {pending ? <LoaderCircle className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
      Clear cache
    </Button>
  );
}
