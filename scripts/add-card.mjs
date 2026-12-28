/**
 * Publishes a guestbook card: node scripts/add-card.mjs path/to/card.json
 * A stranger wrote the card, so it has to pass the server's own checks again,
 * only the known fields are kept, and nothing from it is printed.
 */
import { readFileSync, statSync, writeFileSync } from "node:fs";
import { cardSchema } from "../api/contact.ts";

const wall = new URL("../client/src/data/guestbook.json", import.meta.url);

function stop(reason) {
  console.error(reason);
  process.exit(1);
}

const file = process.argv[2];
if (!file) stop("Usage: node scripts/add-card.mjs path/to/card.json");
if (statSync(file).size > 24 * 1024) stop("Not added: the file is too big to be a card.");

let input;
try {
  input = JSON.parse(readFileSync(file, "utf8"));
} catch {
  stop("Not added: the file isn't a card.");
}
const parsed = cardSchema.safeParse(input);
if (!parsed.success) stop("Not added: the card doesn't pass the checks.");

const { id, name, note, lines } = parsed.data;
const cards = JSON.parse(readFileSync(wall, "utf8"));
if (cards.some(card => card.id === id)) stop("Not added: this card is already on the wall.");
writeFileSync(wall, `${JSON.stringify([{ id, name, note, lines }, ...cards])}\n`);
console.log(`Added card ${id}. The wall now has ${cards.length + 1}. Build and deploy to publish it.`);
