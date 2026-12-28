/**
 * Runs after both Vite builds. Puts the rendered page into index.html, so
 * text shows before any script, and writes a static 404.html (Vercel serves
 * it with a 404 status for unknown addresses).
 *
 * The stylesheet link moves from <head> to just after the grey skeleton:
 * the skeleton paints with the first bytes and the stylesheet fades it out.
 */
import { readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const dist = path.resolve(import.meta.dirname, "../dist");
const pub = path.join(dist, "public");
const { renderHome, renderNotFound } = await import(
  pathToFileURL(path.join(dist, "server/entry-server.js")).href
);

const template = await readFile(path.join(pub, "index.html"), "utf8");
const css = template.match(/<link rel="stylesheet"[^>]*>/)?.[0];
const script = template.match(/<script type="module"[^>]*><\/script>/)?.[0];
const font = (await readdir(path.join(pub, "assets"))).find(f =>
  /^mona-sans.*\.woff2$/.test(f)
);
if (!css || !script || !font) throw new Error("Unexpected build output.");

const mustReplace = (html, from, to) => {
  if (!html.includes(from)) throw new Error(`Missing in template: ${from}`);
  return html.replace(from, () => to);
};

const preload = `<link rel="preload" as="font" type="font/woff2" href="/assets/${font}" crossorigin />`;
let base = mustReplace(template, css, "");
base = mustReplace(base, "<!--preload-->", preload);
base = mustReplace(base, "<!--styles-->", css);

await writeFile(
  path.join(pub, "index.html"),
  mustReplace(base, '<div id="root"></div>', `<div id="root">${renderHome()}</div>`)
);

const notFound = base
  .replace(script, "")
  .replace(/<title>[\s\S]*?<\/title>/, "<title>Page not found, Muhammad Hazqeel</title>")
  .replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex" />')
  .replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, "")
  .replace(/<div id="boot"[\s\S]*?<!--\/boot-->/, "");
await writeFile(
  path.join(pub, "404.html"),
  mustReplace(notFound, '<div id="root"></div>', `<div id="root">${renderNotFound()}</div>`)
);

await rm(path.join(dist, "server"), { recursive: true });
console.log("Pre-rendered index.html and 404.html");
