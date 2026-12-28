/**
 * Publishes a guestbook card that came by email.
 *   node scripts/add-card.mjs path/to/card.json
 * Look at drawing.png first. The next deploy shows the card.
 */
import { readFile, writeFile } from "node:fs/promises";

const book = new URL("../client/src/data/guestbook.json", import.meta.url);
const file = process.argv[2];
if (!file) throw new Error("Give the path of a card.json file.");

const { id, name, note = "", lines } = JSON.parse(await readFile(file, "utf8"));
if (typeof id !== "string" || typeof name !== "string" || !Array.isArray(lines))
  throw new Error("That file is not a guestbook card.");

const cards = JSON.parse(await readFile(book, "utf8"));
if (cards.some(card => card.id === id)) throw new Error("That card is already published.");
cards.unshift({ id, name, note, lines });
await writeFile(book, `${JSON.stringify(cards)}\n`);
console.log(`Added the card from ${name}. Run the tests, then commit and push.`);
