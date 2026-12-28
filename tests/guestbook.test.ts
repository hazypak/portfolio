import { inflateSync } from "node:zlib";
import { describe, expect, it, vi } from "vitest";
import { CARD, DAILY, cardPng, cardSchema, clientKey, handleContact } from "../api/contact";
import { GET as status, SITES } from "../api/status";
import published from "../client/src/data/guestbook.json";
import { liveProjects } from "../client/src/data/portfolio";
import { SHEET, bitCard } from "../client/src/lib/card";

const env = {
  RESEND_API_KEY: "test-key",
  CONTACT_TO_EMAIL: "inbox@example.test",
  VERCEL_ENV: "production",
};
const card = {
  kind: "card",
  id: "0b0e7c5e-6d0b-4c53-9b5e-0d6f3c1a2b3c",
  name: "Aisha",
  note: "Nice arches",
  lines: [[1, 10, 10, 60, 80, 120, 40]],
};
const send = (body: unknown, hit = true) =>
  handleContact(
    new Request("https://hazqeel.vercel.app/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json", origin: "https://hazqeel.vercel.app" },
      body: JSON.stringify(body),
    }),
    env,
    { hit: async () => hit },
  );

describe("guestbook cards", () => {
  it("emails the drawing and the card, and nothing as HTML", async () => {
    const spy = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}"));
    expect((await send(card)).status).toBe(200);
    const mail = JSON.parse(String(spy.mock.calls[0]?.[1]?.body));
    spy.mockRestore();
    expect(mail.html).toBeUndefined();
    expect(mail.attachments.map((a: { filename: string }) => a.filename)).toEqual([
      "drawing.png",
      "card.json",
    ]);
    const saved = JSON.parse(Buffer.from(mail.attachments[1].content, "base64").toString());
    expect(saved).toEqual({ id: card.id, name: card.name, note: card.note, lines: card.lines });
  });

  it("refuses empty cards, points off the sheet, unknown inks and huge drawings", async () => {
    const spy = vi.spyOn(globalThis, "fetch");
    for (const change of [
      { lines: [], note: "" },
      { lines: [[0, 10, CARD.height + 1, 20, 20]] },
      { lines: [[7, 10, 10, 20, 20]] },
      { lines: [[0, 10, 10, 20]] },
      { id: "../../etc" },
      { name: "" },
    ])
      expect((await send({ ...card, ...change })).status, JSON.stringify(change)).toBe(422);
    const long = [0, ...Array.from({ length: 3000 }, () => 100)];
    expect((await send({ ...card, lines: [long, long] })).status).toBe(422);
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });

  it("shares the honeypot and the rate limit with the contact form", async () => {
    const spy = vi.spyOn(globalThis, "fetch");
    expect((await send({ ...card, company: "Bot" })).status).toBe(200);
    expect((await send(card, false)).status).toBe(429);
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });

  it("draws a PNG with the right size and ink", () => {
    const png = cardPng(card.lines);
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([720, 480]);
    const start = png.indexOf("IDAT");
    const pixels = inflateSync(png.subarray(start + 4, start + 4 + png.readUInt32BE(start - 4)));
    expect(pixels[20 * 721 + 1 + 20]).toBe(2);
    expect(pixels[0]).toBe(0);
  });

  it("only publishes cards the server would accept", () => {
    expect(SHEET).toEqual({ width: CARD.width, height: CARD.height });
    for (const c of [...published, { ...bitCard, id: card.id }])
      expect(cardSchema.safeParse(c).success).toBe(true);
  });
});

describe("site status", () => {
  it("checks exactly the sites shown in the Work section", () => {
    expect(SITES).toEqual(Object.fromEntries(liveProjects.map(p => [p.id, p.href])));
  });
});

describe("abuse limits", () => {
  /** Acts like Resend: a second, different email under a used key gets a 409. */
  function resend() {
    const seen = new Map<string, string>();
    let sent = 0;
    const spy = vi.spyOn(globalThis, "fetch").mockImplementation(async (_url, init) => {
      const key = new Headers(init?.headers).get("idempotency-key")!;
      const body = String(init?.body);
      if (seen.has(key)) return new Response("{}", { status: seen.get(key) === body ? 200 : 409 });
      seen.set(key, body);
      sent += 1;
      return new Response("{}");
    });
    return { sent: () => sent, keys: () => [...seen.keys()], done: () => spy.mockRestore() };
  }
  const from = (ip: string, body: unknown, origin: string | null = "https://hazqeel.vercel.app") =>
    handleContact(
      new Request("https://hazqeel.vercel.app/api/contact", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-vercel-forwarded-for": ip,
          ...(origin ? { origin } : {}),
        },
        body: JSON.stringify(body),
      }),
      env,
      { hit: async () => true },
    );
  const message = (n: number) => ({
    name: "Aisha",
    email: "aisha@example.com",
    message: `We need a booking portal, number ${n}.`,
  });

  it("takes one card a day from an address, even on a fresh server", async () => {
    const mail = resend();
    expect((await from("198.51.100.1", card)).status).toBe(200);
    const again = await from("198.51.100.1", { ...card, note: "Another" });
    expect(again.status).toBe(429);
    expect(mail.sent()).toBe(1);
    expect(mail.keys().join()).not.toContain("198.51");
    mail.done();
  });

  it("never sends more than the daily ceiling, however many addresses attack", async () => {
    const mail = resend();
    for (let i = 0; i < 600; i++) await from(`10.1.${i >> 8}.${i & 255}`, { ...card, note: `n${i}` });
    expect(mail.sent()).toBeLessThanOrEqual(DAILY.card.slots);
    // The contact form has its own slots, so it still works.
    expect((await from("198.51.100.2", message(0))).status).toBe(200);
    for (let i = 0; i < 600; i++) await from(`10.2.${i >> 8}.${i & 255}`, message(i));
    const late = await from("198.51.100.9", message(999));
    if (late.status !== 200) expect((await late.json()).full).toBe(true);
    expect(mail.sent()).toBeLessThanOrEqual(DAILY.card.slots + DAILY.message.slots);
    mail.done();
  });

  it("turns an address away after twenty requests, and scripts with no origin", async () => {
    const mail = resend();
    const statuses = [];
    for (let i = 0; i < 25; i++) statuses.push((await from("198.51.100.3", { junk: i })).status);
    expect(statuses.filter(s => s === 429)).toHaveLength(5);
    expect((await from("198.51.100.4", card, null)).status).toBe(403);
    expect(mail.sent()).toBe(0);
    mail.done();
  });

  it("counts a whole IPv6 home as one address", () => {
    const key = (ip: string) => clientKey(new Headers({ "x-forwarded-for": ip }));
    expect(key("2001:db8:1:2:aaaa::1")).toBe(key("2001:0db8:1:2:ffff:1:2:3"));
    expect(key("2001:db8::1")).toBe("2001:db8:0:0");
    expect(key("2001:db8:1:3::1")).not.toBe(key("2001:db8:1:2::1"));
  });

  it("checks the sites once however often it is asked, and refuses queries", async () => {
    const spy = vi.spyOn(globalThis, "fetch").mockImplementation(async () => new Response("ok"));
    const ask = (q = "") => status(new Request(`https://hazqeel.vercel.app/api/status${q}`));
    await Promise.all(Array.from({ length: 50 }, () => ask()));
    expect(spy).toHaveBeenCalledTimes(Object.keys(SITES).length);
    expect((await ask("?x=1")).status).toBe(400);
    spy.mockRestore();
  });
});
