/**
 * Contact endpoint (Vercel Function, web-standard handlers).
 *
 * GET  /api/contact -> { enabled } so the client only renders the form when
 *                      delivery is configured.
 * POST /api/contact -> validates, rate-limits and forwards a plain-text email.
 *                      With `kind: "card"` it is a guestbook card, emailed with
 *                      its drawing. Nothing is published until the owner adds
 *                      it with scripts/add-card.mjs.
 *
 * Configuration (all server-only, never VITE_-prefixed):
 *   RESEND_API_KEY, CONTACT_TO_EMAIL         required to enable delivery
 *   CONTACT_FROM_EMAIL                       optional sender identity
 *   UPSTASH_REDIS_REST_URL / _TOKEN          optional shared rate limiter
 *   ALLOWED_ORIGINS                          optional comma-separated extras
 *
 * Helpers live in this file (not a sibling module) so the function has no
 * relative ESM imports for Vercel's per-function compiler to resolve.
 */
import { createHash } from "node:crypto";
import { crc32, deflateSync } from "node:zlib";
import { z } from "zod";

const CANONICAL_ORIGIN = "https://hazqeel.vercel.app";
const MAX_BODY_BYTES = 8 * 1024;
const MAX_CARD_BYTES = 24 * 1024;

interface Rule {
  max: number;
  windowSeconds: number;
}

/** Emails one address may send, then requests of any kind it may make. */
export const RATE_LIMIT: Rule = { max: 5, windowSeconds: 10 * 60 };
const REQUEST_LIMIT: Rule = { max: 20, windowSeconds: 10 * 60 };

/**
 * Daily ceilings for the whole site. Every email has to take one of a fixed
 * number of slots, and an address can only ever reach `tries` of them. So one
 * address gets one guestbook card a day, and no attack, however many addresses
 * it uses, can send more than 90 emails a day (Resend's free plan stops at 100).
 */
export const DAILY = {
  card: { slots: 40, tries: 1 },
  message: { slots: 50, tries: 3 },
} as const;
type Kind = keyof typeof DAILY;

/** Removes control characters (keeping newlines/tabs where allowed) and trims. */
export function cleanText(value: string, { multiline = false } = {}): string {
  const controls = multiline
    ? /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g
    : /[\u0000-\u001F\u007F]/g;
  const cleaned = value
    .normalize("NFKC")
    .replace(controls, multiline ? "" : " ");
  return multiline
    ? cleaned.replace(/\n{3,}/g, "\n\n").trim()
    : cleaned.replace(/\s+/g, " ").trim();
}

export const contactSchema = z.object({
  name: z
    .string()
    .transform(v => cleanText(v))
    .pipe(z.string().min(2, "Enter your name.").max(80)),
  email: z
    .string()
    .transform(v => cleanText(v).toLowerCase())
    .pipe(z.email("Enter a valid email address.").max(254)),
  message: z
    .string()
    .transform(v => cleanText(v, { multiline: true }))
    .pipe(
      z.string().min(20, "Add a little more detail (20+ characters).").max(4000)
    ),
  // Honeypot: real visitors never see this field, so any value means a bot.
  company: z.string().max(200).optional().default(""),
});

export type ContactInput = z.infer<typeof contactSchema>;

/** A guestbook card is a 360x240 sheet; each line is [ink, x, y, x, y, ...]. */
export const CARD = { width: 360, height: 240, maxLines: 80, maxNumbers: 4000 } as const;

const line = z
  .array(z.number().int().min(0).max(CARD.width))
  .min(5)
  .max(CARD.maxNumbers)
  .refine(
    l => l.length % 2 === 1 && l[0]! < 3 && l.every((n, i) => i === 0 || i % 2 === 1 || n <= CARD.height),
    "Unreadable drawing."
  );

export const cardSchema = z
  .object({
    id: z.uuid(),
    name: z
      .string()
      .transform(v => cleanText(v))
      .pipe(z.string().min(2, "Add your name.").max(30)),
    note: z
      .string()
      .optional()
      .default("")
      .transform(v => cleanText(v))
      .pipe(z.string().max(60)),
    lines: z.array(line).max(CARD.maxLines),
    company: z.string().max(200).optional().default(""),
  })
  .refine(c => c.lines.length > 0 || c.note.length > 0, {
    message: "Draw something, or write a few words.",
    path: ["lines"],
  })
  .refine(c => c.lines.reduce((n, l) => n + l.length, 0) <= CARD.maxNumbers, {
    message: "That drawing is too detailed to send.",
    path: ["lines"],
  });

export type CardInput = z.infer<typeof cardSchema>;

/** The drawing as a PNG, so it can be judged from the email. */
export function cardPng(lines: readonly (readonly number[])[]): Buffer {
  const scale = 2;
  const w = CARD.width * scale;
  const h = CARD.height * scale;
  const row = w + 1; // Each row starts with its filter byte, 0 for none.
  const pixels = Buffer.alloc(row * h);
  const dot = (cx: number, cy: number, color: number) => {
    for (let y = Math.max(0, cy - 3); y <= Math.min(h - 1, cy + 3); y++)
      for (let x = Math.max(0, cx - 3); x <= Math.min(w - 1, cx + 3); x++)
        if ((x - cx) ** 2 + (y - cy) ** 2 <= 10) pixels[y * row + 1 + x] = color;
  };
  for (const l of lines)
    for (let i = 1; i + 3 < l.length; i += 2) {
      const [x0, y0, x1, y1] = [l[i]!, l[i + 1]!, l[i + 2]!, l[i + 3]!].map(n => n * scale) as [
        number, number, number, number,
      ];
      const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2));
      for (let s = 0; s <= steps; s++)
        dot(
          Math.round(x0 + ((x1 - x0) * s) / steps),
          Math.round(y0 + ((y1 - y0) * s) / steps),
          l[0]! + 1
        );
    }
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc32(body), body.length + 4);
    return out;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(w, 0);
  header.writeUInt32BE(h, 4);
  header.set([8, 3], 8); // 8 bits a pixel, colours from the palette
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("PLTE", Buffer.from("ffffff" + "14171d" + "0b5fcb" + "b3261e", "hex")),
    chunk("IDAT", deflateSync(pixels)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

type Env = Record<string, string | undefined>;

export function allowedOrigins(env: Env): Set<string> {
  const origins = new Set<string>([CANONICAL_ORIGIN]);
  for (const host of [
    env.VERCEL_URL,
    env.VERCEL_BRANCH_URL,
    env.VERCEL_PROJECT_PRODUCTION_URL,
  ]) {
    if (host) origins.add(`https://${host}`);
  }
  for (const extra of (env.ALLOWED_ORIGINS ?? "").split(",")) {
    if (extra.trim()) origins.add(extra.trim());
  }
  return origins;
}

/** Only this site's own pages may post here. */
export function isOriginAllowed(origin: string | null, env: Env): boolean {
  // Browsers always send it with a POST, so in production a request without one is a script.
  if (!origin) return env.VERCEL_ENV !== "production";
  if (
    env.VERCEL_ENV !== "production" &&
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
  )
    return true;
  return allowedOrigins(env).has(origin);
}

export function clientKey(headers: Headers): string {
  const forwarded =
    headers.get("x-vercel-forwarded-for") ??
    headers.get("x-forwarded-for") ??
    headers.get("x-real-ip") ??
    "";
  const ip = forwarded.split(",")[0]?.trim().toLowerCase() || "unknown";
  if (!ip.includes(":") || ip.includes(".")) return ip;
  // One home or phone holds a whole IPv6 /64, so those addresses count as one.
  const [head = "", tail] = ip.split("::");
  const groups = head.split(":").filter(Boolean);
  const after = tail === undefined ? [] : tail.split(":").filter(Boolean);
  const zeros = Array<string>(Math.max(0, 8 - groups.length - after.length)).fill("0");
  return [...groups, ...zeros, ...after]
    .slice(0, 4)
    .map(g => g.replace(/^0+(?=.)/, ""))
    .join(":");
}

export interface RateLimiter {
  /** Returns true when the request is within budget. */
  hit(key: string, rule?: Rule): Promise<boolean>;
}

const MAX_BUCKETS = 5000;

/** The first gate: per-instance memory, reset on cold start. */
export function createMemoryLimiter(now: () => number = Date.now): RateLimiter {
  const buckets = new Map<string, { count: number; resetAt: number }>();
  return {
    async hit(key, rule = RATE_LIMIT) {
      const t = now();
      const bucket = buckets.get(key);
      if (!bucket || bucket.resetAt <= t) {
        // A flood of addresses must not fill the memory: drop old ones, then refuse.
        if (buckets.size >= MAX_BUCKETS)
          for (const [k, b] of buckets) if (b.resetAt <= t) buckets.delete(k);
        if (buckets.size >= MAX_BUCKETS) return false;
        buckets.set(key, {
          count: 1,
          resetAt: t + rule.windowSeconds * 1000,
        });
        return true;
      }
      bucket.count += 1;
      return bucket.count <= rule.max;
    },
  };
}

/** Fixed-window limiter over Upstash's REST pipeline: INCR + EXPIRE NX. */
export function createUpstashLimiter(url: string, token: string): RateLimiter {
  return {
    async hit(key, rule = RATE_LIMIT) {
      const redisKey = `contact:rl:${key}`;
      const res = await fetch(`${url.replace(/\/+$/, "")}/pipeline`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([
          ["INCR", redisKey],
          ["EXPIRE", redisKey, String(rule.windowSeconds), "NX"],
        ]),
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) throw new Error(`Rate limiter responded ${res.status}`);
      const [incr] = (await res.json()) as Array<{ result?: number }>;
      return (incr?.result ?? Infinity) <= rule.max;
    },
  };
}

const memoryLimiter = createMemoryLimiter();

function limiterFor(env: Env): RateLimiter {
  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token } = env;
  return url && token ? createUpstashLimiter(url, token) : memoryLimiter;
}

export function isDeliveryConfigured(env: Env): boolean {
  return Boolean(env.RESEND_API_KEY && env.CONTACT_TO_EMAIL);
}

/**
 * Sends the email in a free daily slot, or returns false when there is none.
 * Resend keeps the count: it refuses a different email under an
 * `Idempotency-Key` it has already seen in the last 24 hours. So the ceiling
 * holds across every server and restart, with no database. Only the slot's
 * number leaves this function, never the visitor's address.
 */
async function sendEmail(
  email: Record<string, unknown>,
  kind: Kind,
  who: string,
  env: Env
): Promise<boolean> {
  const day = new Date().toISOString().slice(0, 10);
  const seed = createHash("sha256").update(`${kind}:${day}:${who}`).digest();
  const body = JSON.stringify({
    from: env.CONTACT_FROM_EMAIL ?? "Portfolio contact <onboarding@resend.dev>",
    to: [env.CONTACT_TO_EMAIL],
    ...email,
  });
  const { slots, tries } = DAILY[kind];
  for (let i = 0; i < tries; i++) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `portfolio/${kind}/${day}/${seed.readUInt32BE(i * 4) % slots}`,
      },
      body,
      signal: AbortSignal.timeout(6000),
    });
    if (res.ok) return true;
    if (res.status !== 409) throw new Error(`Email provider responded ${res.status}`);
  }
  return false;
}

// Plain text only: nothing the visitor typed is ever interpreted as HTML.
const messageEmail = (input: ContactInput) => ({
  reply_to: input.email,
  subject: `Portfolio enquiry from ${input.name}`,
  text: `${input.message}\n\n—\n${input.name} <${input.email}>`,
});

function cardEmail({ id, name, note, lines }: CardInput) {
  const card = JSON.stringify({ id, name, note, lines });
  return {
    subject: `Guestbook card from ${name}`,
    text: [
      `${name} signed your guestbook${note ? `: ${note}` : "."}`,
      "The drawing is attached. It is not on the site yet.",
      "To publish it, save card.json and run: node scripts/add-card.mjs path/to/card.json, then deploy.",
      "If an AI assistant does it for you, give it only the file's path and tell it to run that script without opening the file. A stranger wrote what is inside.",
      "To refuse it, delete this email.",
    ].join("\n\n"),
    attachments: [
      ...(lines.length
        ? [{ filename: "drawing.png", content: cardPng(lines).toString("base64") }]
        : []),
      { filename: "card.json", content: Buffer.from(card).toString("base64") },
    ],
  };
}

function json(body: unknown, status = 200, extra: HeadersInit = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extra,
    },
  });
}

export async function GET(): Promise<Response> {
  return json({ enabled: isDeliveryConfigured(process.env) });
}

export async function handleContact(
  request: Request,
  env: Env,
  limiter: RateLimiter = limiterFor(env)
): Promise<Response> {
  if (!isOriginAllowed(request.headers.get("origin"), env)) {
    return json({ error: "This origin can't send messages here." }, 403);
  }
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return json({ error: "Send the message as JSON." }, 415);
  }
  if (!isDeliveryConfigured(env)) {
    return json(
      { error: "Messaging is offline right now. Reach out on GitHub instead." },
      503
    );
  }

  const who = clientKey(request.headers);
  const refuse = (error: string, seconds: number) =>
    json({ error }, 429, { "Retry-After": String(seconds) });
  // Cheapest check first: a flood is turned away before anything is read.
  if (!(await memoryLimiter.hit(`any:${who}`, REQUEST_LIMIT))) {
    return refuse("Too many tries. Wait ten minutes, then try again.", REQUEST_LIMIT.windowSeconds);
  }
  if (Number(request.headers.get("content-length")) > MAX_CARD_BYTES) {
    return json({ error: "That is too long to send." }, 413);
  }

  const raw = await request.text();
  const size = new TextEncoder().encode(raw).byteLength;
  if (size > MAX_CARD_BYTES) {
    return json({ error: "That is too long to send." }, 413);
  }

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return json({ error: "The message couldn't be read. Try again." }, 400);
  }

  const isCard = (payload as { kind?: unknown } | null)?.kind === "card";
  if (!isCard && size > MAX_BODY_BYTES) {
    return json({ error: "That message is too long." }, 413);
  }

  const parsed = isCard
    ? cardSchema
        .transform(c => ({ bot: Boolean(c.company), email: () => cardEmail(c) }))
        .safeParse(payload)
    : contactSchema
        .transform(m => ({ bot: Boolean(m.company), email: () => messageEmail(m) }))
        .safeParse(payload);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "form");
      fieldErrors[field] ??= issue.message;
    }
    return json({ error: "Check the highlighted fields.", fieldErrors }, 422);
  }

  // Bots that fill the honeypot get a convincing success and nothing is sent.
  if (parsed.data.bot) return json({ ok: true });

  try {
    if (!(await limiter.hit(who))) {
      return refuse("Too many messages. Try again in a few minutes.", RATE_LIMIT.windowSeconds);
    }
    if (!(await sendEmail(parsed.data.email(), isCard ? "card" : "message", who, env))) {
      // `full` makes the contact form switch to the visitor's own mail app.
      return json(
        {
          error: isCard
            ? "The guestbook takes one card a day from each connection. Come back tomorrow."
            : "This form is full for today. Press the button again to send it from your mail app.",
          full: true,
        },
        429,
        { "Retry-After": String(24 * 60 * 60) }
      );
    }
  } catch (error) {
    console.error(
      "[contact] delivery failed",
      error instanceof Error ? error.message : error
    );
    return json(
      { error: "The message didn't go through. Try again shortly." },
      502
    );
  }

  return json({ ok: true });
}

export async function POST(request: Request): Promise<Response> {
  return handleContact(request, process.env);
}
