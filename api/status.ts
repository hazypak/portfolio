/**
 * GET /api/status -> whether each site in the Work section answers right now,
 * and how fast, as seen from Vercel. The list is fixed, so nobody can point
 * this at another address. One answer is kept for five minutes, by Vercel's
 * cache and again in memory, so no flood of requests can reach the sites
 * through this page. tests/guestbook.test.ts keeps the list
 * the same as client/src/data/portfolio.ts.
 */
export const SITES: Readonly<Record<string, string>> = {
  "shabab-al-khor": "https://shababalkhor.vercel.app/",
  "virgo-lubes": "https://www.virgolubes.com/",
  "micro-freelance-hub": "https://micro-freelance-hub.vercel.app/",
  "chassis-decoder": "https://chassis-decoder.vercel.app/",
  "pixel-planet-healers": "https://pixel-planet-healers.lovable.app/",
};

export interface SiteStatus {
  up: boolean;
  /** Milliseconds until the site answered. */
  ms: number;
}

async function check(url: string): Promise<SiteStatus> {
  const start = performance.now();
  let up = false;
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "portfolio-status-check" },
      signal: AbortSignal.timeout(8000),
    });
    up = res.ok;
    await res.body?.cancel();
  } catch {
    // No answer in time counts as down.
  }
  return { up, ms: Math.round(performance.now() - start) };
}

const KEEP_MS = 5 * 60_000;
let kept: { at: number; body: Promise<string> } | null = null;

async function checkAll(): Promise<string> {
  const results = await Promise.all(
    Object.entries(SITES).map(async ([id, url]) => [id, await check(url)] as const)
  );
  return JSON.stringify({
    checkedAt: new Date().toISOString(),
    sites: Object.fromEntries(results),
  });
}

export async function GET(request: Request): Promise<Response> {
  // Every different query would skip Vercel's cache, and there are none to ask.
  if (request.url.includes("?")) return new Response(null, { status: 400 });
  if (!kept || Date.now() - kept.at > KEEP_MS) kept = { at: Date.now(), body: checkAll() };
  return new Response(await kept.body, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Vercel-CDN-Cache-Control": "max-age=300, stale-while-revalidate=3600",
    },
  });
}
