"use client";

import { useEffect, useRef, useState } from "react";

export type SaveState = "idle" | "saving" | "saved" | "error";

/**
 * Debounced auto-save. Watches a serialized snapshot of the form; when it
 * changes (and differs from the last saved snapshot) it fires `save` after a
 * delay. Returns the current save state for a status indicator.
 */
export function useAutosave(snapshot: string, save: () => Promise<boolean>, delay = 2500) {
  const [state, setState] = useState<SaveState>("idle");
  const lastSaved = useRef(snapshot);
  const saving = useRef(false);

  useEffect(() => {
    if (snapshot === lastSaved.current) return;
    const timer = setTimeout(async () => {
      if (saving.current) return;
      saving.current = true;
      setState("saving");
      const ok = await save();
      saving.current = false;
      if (ok) {
        lastSaved.current = snapshot;
        setState("saved");
      } else {
        setState("error");
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [snapshot, save, delay]);

  return state;
}
