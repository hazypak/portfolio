import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  certificates,
  claudeBadges,
  liveProjects,
} from "../client/src/data/portfolio";
import { siteHeaders } from "../client/src/data/siteHeaders";

const root = path.resolve(import.meta.dirname, "..");
const pub = path.join(root, "client/public");
const read = (file: string) => readFileSync(path.join(root, file), "utf8");

describe("site content", () => {
  it("shows the headers vercel.json really sends", () => {
    const config = JSON.parse(read("vercel.json")) as {
      headers: { source: string; headers: { key: string; value: string }[] }[];
    };
    const sent = config.headers.find(h => h.source === "/(.*)")!.headers;
    for (const [name, value] of siteHeaders) {
      const real = sent.find(h => h.key.toLowerCase() === name)?.value;
      // "…" marks where a long value is cut short.
      if (value.endsWith("…")) expect(real).toContain(value.slice(0, -1).trim());
      else expect(real).toBe(value);
    }
  });

  it("has every certificate and screenshot file it links to", () => {
    const files = [
      ...[...certificates, ...claudeBadges].flatMap(c => [c.pdf, c.image, c.imageSmall]),
      ...liveProjects.flatMap(p =>
        (p.tall ? ["-tall", "-tall-800"] : ["", "-800"]).map(
          s => `/projects/${p.shot}${s}.webp`
        )
      ),
    ];
    for (const file of files)
      expect(existsSync(path.join(pub, file)), file).toBe(true);
  });

  it("lists every certificate in llms.txt", () => {
    const text = read("client/public/llms.txt");
    for (const cert of [...certificates, ...claudeBadges])
      expect(text).toContain(cert.title);
    for (const project of liveProjects) expect(text).toContain(project.href);
  });
});

describe("contact form before the script runs", () => {
  it("cannot put a message in the address bar", async () => {
    const { renderHome } = await import("../client/src/entry-server");
    const html = renderHome();
    const forms = html.match(/<form[\s\S]*?<\/form>/g) ?? [];
    for (const form of forms) expect(form).toMatch(/^<form [^>]*method="post"/);
    const form = forms.find(f => f.includes("contact-message")) ?? "";
    expect(form).toMatch(/<button[^>]*disabled=""[^>]*type="submit"/);
  });
});
