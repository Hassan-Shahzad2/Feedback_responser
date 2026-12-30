import { useCallback, useEffect, useState } from "react";

export type Engine = "checking" | "on" | "off";

/** Small status service on Probe's server: it asks n8n whether this workflow is switched on, without running it. */
const STATUS_URL = import.meta.env.VITE_STATUS_URL ?? "https://probe-app-pi.vercel.app/api/status?for=feedback";

async function ask(): Promise<Engine | null> {
  try {
    const res = await fetch(STATUS_URL, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    const { live } = await res.json();
    return typeof live === "boolean" ? (live ? "on" : "off") : null;
  } catch {
    return null;
  }
}

/** If the status can't be read, the form stays available. A failed submission then settles it. */
export function useEngine() {
  const [engine, setEngine] = useState<Engine>("checking");
  useEffect(() => {
    let active = true;
    ask().then((s) => active && setEngine(s ?? "on"));
    return () => {
      active = false;
    };
  }, []);
  const submissionFailed = useCallback(async () => setEngine((await ask()) ?? "off"), []);
  return { engine, submissionFailed };
}
