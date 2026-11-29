"use client";

import { useEffect, useState } from "react";
import type { AiStatus } from "./ai/shared";
import { useSettings } from "./store";

let cached: Promise<AiStatus> | null = null;

function fetchStatus(): Promise<AiStatus> {
  cached ??= fetch("/api/ai/status")
    .then((response) => (response.ok ? (response.json() as Promise<AiStatus>) : Promise.reject(new Error())))
    .catch(() => {
      cached = null;
      return { serverKey: false, needsAccessCode: false };
    });
  return cached;
}

/** Whether Claude can be called, either with the visitor's key or the site's. */
export function useAi() {
  const [status, setStatus] = useState<AiStatus>({ serverKey: false, needsAccessCode: false });
  const apiKey = useSettings((s) => s.apiKey);
  const accessCode = useSettings((s) => s.accessCode);
  const model = useSettings((s) => s.model);

  useEffect(() => {
    let live = true;
    void fetchStatus().then((value) => live && setStatus(value));
    return () => {
      live = false;
    };
  }, []);

  const ready = Boolean(apiKey) || (status.serverKey && (!status.needsAccessCode || Boolean(accessCode)));
  return { ready, status, model, credentials: { apiKey, accessCode } };
}
