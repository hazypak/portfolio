# Security

## Surface

- **Static site** (`dist/public`), served by Vercel with the headers in `vercel.json`:
  strict CSP (`script-src 'self'`, no inline or third-party scripts, `connect-src 'self'`),
  HSTS with preload, `X-Frame-Options: DENY`, `nosniff`, `strict-origin-when-cross-origin`
  referrer policy, a deny-by-default `Permissions-Policy`, and same-origin COOP/CORP.
  Fonts are self-hosted (`font-src 'self'`), so no third-party origin is contacted on load.
  The theme is applied before paint by the external `/theme-init.js`, keeping the CSP free
  of inline scripts; the toggle's sound is synthesised locally with the Web Audio API.
- Vulnerability reports: see `/.well-known/security.txt`.
- **`api/status.ts`** reports whether five fixed addresses answer. It takes no input,
  refuses query strings, and keeps one answer for five minutes (Vercel's cache, then memory),
  so it can't be used to flood those sites.
- **`api/contact.ts`**, the only function that accepts input:
  - turns an address away after 20 requests in 10 minutes, before reading anything
  - rejects cross-origin requests, and in production any without an `Origin` (allowlist: production domain, the deployment's own
    Vercel URLs, `ALLOWED_ORIGINS`; localhost outside production)
  - requires JSON, caps bodies at 8 KB, validates and normalises with Zod
  - strips control characters so names can't inject email headers
  - honeypot field: bot submissions get a fake success and nothing is sent
  - rate limit of 5 emails per IP per 10 minutes (Upstash when configured,
    per-instance memory otherwise); an IPv6 /64 counts as one address
  - daily ceilings that hold across servers without a database: each email takes one of a
    fixed number of numbered slots, sent as Resend's `Idempotency-Key`, which Resend honours
    once per 24 hours. One address gets 1 guestbook card and 3 messages a day; the whole site
    sends at most 40 cards and 50 messages a day, counted apart so neither can block the other.
    Known limit: someone with dozens of addresses can use up a day's slots. The contact form
    then opens the visitor's own mail app, so messages still get through
  - guestbook cards use the same endpoint and limits (24 KB): a name, a short note and
    drawing points as whole numbers inside the sheet. The server draws the PNG itself, the card
    is emailed for approval, and only `scripts/add-card.mjs` plus a deploy publishes it.
    The script checks the card against the server's schema and never prints what a visitor wrote.
    `card.json` is untrusted: an AI assistant should pass its path to the script, not read it
  - forwards plain text only through Resend; visitor input is never rendered as HTML

## If the site is attacked

Vercel filters network floods on every plan and serves the pages from its cache. For a stubborn
one, turn on Attack Mode in the Vercel dashboard (Firewall) until it stops. Functions are cut off
after 20 seconds.

## Configuration

All secrets are server-only Vercel environment variables. Never prefix them with `VITE_`,
which would bundle them into client JavaScript.

| Variable | Purpose |
| --- | --- |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL` | Required to enable the contact form |
| `CONTACT_FROM_EMAIL` | Optional verified sender |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Optional shared rate limiter |
| `ALLOWED_ORIGINS` | Optional extra comma-separated origins |

Without the required pair, `GET /api/contact` reports `enabled: false` and the form
opens the visitor's own mail app with the message filled in; nothing is sent from the site.

## Checks

```bash
pnpm audit
pnpm test
```
