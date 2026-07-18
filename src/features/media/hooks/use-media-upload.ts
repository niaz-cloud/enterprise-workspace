"use client";

import { useCallback, useState } from "react";

import type { MediaModel } from "@/features/media/types";

type UploadOptions = {
  folderId?: string | null;
  tags?: string;
  targetId?: string; // when set, replaces an existing asset
};

type UploadState = {
  uploading: boolean;
  progress: number;
  error: string | null;
};

/**
 * Uploads files to the media API using XHR (so we get real progress events).
 * Returns the created/replaced MediaModel records on success.
 */
export function useMediaUpload() {
  const [state, setState] = useState<UploadState>({ uploading: false, progress: 0, error: null });

  const upload = useCallback(
    (files: File[], options: UploadOptions = {}): Promise<MediaModel[]> => {
      return new Promise((resolve, reject) => {
        if (files.length === 0) {
          resolve([]);
          return;
        }

        const form = new FormData();
        for (const file of files) form.append("files", file);
        if (options.folderId) form.append("folderId", options.folderId);
        if (options.tags) form.append("tags", options.tags);

        const url = options.targetId ? `/api/media/${options.targetId}/replace` : "/api/media/upload";
        const xhr = new XMLHttpRequest();
        xhr.open("POST", url);

        setState({ uploading: true, progress: 0, error: null });

        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) {
            setState((s) => ({ ...s, progress: Math.round((e.loaded / e.total) * 100) }));
          }
        };

        xhr.onload = () => {
          setState({ uploading: false, progress: 100, error: null });
          try {
            const body = JSON.parse(xhr.responseText);
            if (xhr.status >= 200 && xhr.status < 300 && body?.success) {
              const data = body.data;
              resolve(Array.isArray(data) ? data : [data]);
            } else {
              const message = body?.error?.message ?? "Upload failed.";
              setState({ uploading: false, progress: 0, error: message });
              reject(new Error(message));
            }
          } catch {
            setState({ uploading: false, progress: 0, error: "Upload failed." });
            reject(new Error("Upload failed."));
          }
        };

        xhr.onerror = () => {
          setState({ uploading: false, progress: 0, error: "Network error during upload." });
          reject(new Error("Network error during upload."));
        };

        xhr.send(form);
      });
    },
    []
  );

  const reset = useCallback(() => setState({ uploading: false, progress: 0, error: null }), []);

  return { ...state, upload, reset };
}
