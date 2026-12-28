/** Whether the live sites answer right now (see api/status.ts). Asked once per page. */
import { useEffect, useState } from "react";

export interface Status {
  checkedAt: string;
  sites: Record<string, { up: boolean; ms: number }>;
}

let asked: Promise<Status | null> | null = null;

export function getSiteStatus() {
  asked ??= fetch("/api/status", { headers: { Accept: "application/json" } })
    .then(res => (res.ok ? (res.json() as Promise<Status>) : null))
    .catch(() => null);
  return asked;
}

/** `undefined` while checking, `null` when the check itself failed. */
export function useSiteStatus() {
  const [status, setStatus] = useState<Status | null | undefined>(undefined);
  useEffect(() => {
    let gone = false;
    // After the page has settled, so the first screen loads alone.
    const timer = window.setTimeout(
      () => void getSiteStatus().then(s => gone || setStatus(s)),
      1500,
    );
    return () => {
      gone = true;
      window.clearTimeout(timer);
    };
  }, []);
  return status;
}

export function describeSite(status: Status | null | undefined, id: string) {
  if (status === undefined) return "Checking now";
  const site = status?.sites[id];
  if (!site) return "Couldn't be checked just now";
  return site.up ? `Online, ${site.ms.toLocaleString("en-GB")} ms` : "Not answering right now";
}

export function describeAll(status: Status) {
  const sites = Object.values(status.sites);
  const up = sites.filter(s => s.up).length;
  const minutes = Math.max(0, Math.round((Date.now() - Date.parse(status.checkedAt)) / 60_000));
  const when = minutes < 1 ? "just now" : minutes === 1 ? "a minute ago" : `${minutes} minutes ago`;
  return `${up === sites.length ? `All ${up}` : `${up} of ${sites.length}`} answered when last checked, ${when}.`;
}
