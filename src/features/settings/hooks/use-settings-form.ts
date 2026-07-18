"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { useToast } from "@/components/ui/toast";
import type { ActionResult } from "@/features/settings/actions/settings-actions";

/** Warns before leaving the page while there are unsaved changes. */
function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);
}

/**
 * Generic settings form controller: holds field state, tracks dirtiness for
 * the unsaved-changes warning, submits to a server action, surfaces field
 * errors, toasts the result, and re-baselines on success.
 */
export function useSettingsForm<T extends Record<string, unknown>>(
  initial: T,
  action: (input: unknown) => Promise<ActionResult>
) {
  const router = useRouter();
  const { toast } = useToast();
  const [values, setValues] = useState<T>(initial);
  const [baseline, setBaseline] = useState<T>(initial);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>({});
  const [pending, start] = useTransition();

  const dirty = JSON.stringify(values) !== JSON.stringify(baseline);
  useUnsavedWarning(dirty);

  const setField = useCallback(<K extends keyof T>(key: K, value: T[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  }, []);

  const submit = useCallback(
    (e?: React.FormEvent) => {
      e?.preventDefault();
      start(async () => {
        const result = await action(values);
        if (result.ok) {
          setBaseline(values);
          setFieldErrors({});
          toast({ title: result.message ?? "Settings saved", variant: "success" });
          router.refresh();
        } else {
          setFieldErrors(result.fieldErrors ?? {});
          toast({ title: result.error, variant: "error" });
        }
      });
    },
    [action, values, router, toast]
  );

  return { values, setField, setValues, dirty, pending, submit, fieldErrors };
}
