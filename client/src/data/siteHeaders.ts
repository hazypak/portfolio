/**
 * Some of the response headers this site is served with, as shown in the
 * terminal. tests/site.test.ts checks them against vercel.json.
 */
export const siteHeaders = [
  ["strict-transport-security", "max-age=63072000; includeSubDomains; preload"],
  ["content-security-policy", "default-src 'self'; script-src 'self'; …"],
  ["x-frame-options", "DENY"],
  ["x-content-type-options", "nosniff"],
  ["referrer-policy", "strict-origin-when-cross-origin"],
  ["cross-origin-opener-policy", "same-origin"],
] as const;
