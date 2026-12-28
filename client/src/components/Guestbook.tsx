/**
 * Visitors draw a card and sign it. Cards are emailed to Hazqeel and appear
 * for everyone once he has approved them (scripts/add-card.mjs); until then
 * only the visitor sees their own, marked as waiting.
 */
import { type FormEvent, useEffect, useState } from "react";
import { CardLines, CardPad } from "@/components/CardPad";
import { MacWindow } from "@/components/MacWindow";
import published from "@/data/guestbook.json";
import { type Card, type Line, SHEET, bitCard } from "@/lib/card";

const cards = published as readonly Card[];
const MINE = "guestbook-mine";

function savedCards(): Card[] {
  try {
    const saved = JSON.parse(localStorage.getItem(MINE) ?? "[]") as Card[];
    return saved.filter(card => !cards.some(c => c.id === card.id));
  } catch {
    return [];
  }
}

function PinnedCard({ card, waiting = false }: { card: Card; waiting?: boolean }) {
  return (
    <li className="note">
      {card.lines.length ? (
        <svg
          aria-label={`A drawing by ${card.name}`}
          className="ink"
          role="img"
          viewBox={`0 0 ${SHEET.width} ${SHEET.height}`}
        >
          <CardLines lines={card.lines} />
        </svg>
      ) : null}
      {card.note ? <p className="note__text">{card.note}</p> : null}
      <p className="note__name">{card.name}</p>
      {waiting ? <p className="note__wait">Waiting for Hazqeel&apos;s OK</p> : null}
    </li>
  );
}

export function Guestbook() {
  const [ready, setReady] = useState(false);
  const [mine, setMine] = useState<readonly Card[]>([]);
  const [lines, setLines] = useState<readonly Line[]>([]);
  const [phase, setPhase] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [status, setStatus] = useState("");

  useEffect(() => {
    setReady(true);
    setMine(savedCards());
  }, []);

  function fail(message: string) {
    setPhase("error");
    setStatus(message);
  }

  async function sign(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (phase === "sending") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = (name: string) => String(data.get(name) ?? "").trim();
    const card: Card = {
      id: crypto.randomUUID(),
      name: text("signer"),
      note: text("note"),
      lines,
    };
    if (!lines.length && !card.note) return fail("Draw something first, or write a few words.");

    setPhase("sending");
    setStatus("Sending your card.");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ kind: "card", ...card, company: text("company") }),
      });
      if (!res.ok) {
        const result = (await res.json().catch(() => ({}))) as {
          error?: string;
          fieldErrors?: Record<string, string>;
        };
        const first = Object.values(result.fieldErrors ?? {})[0];
        return fail(first ?? result.error ?? "The card didn't go through. Try again shortly.");
      }
    } catch {
      return fail("No connection. Your card is still here, so try again in a moment.");
    }
    const next = [card, ...mine].slice(0, 3);
    setMine(next);
    try {
      localStorage.setItem(MINE, JSON.stringify(next));
    } catch {
      // Blocked storage: the card shows until the page closes.
    }
    setPhase("sent");
    setStatus("Signed, thank you. Everyone sees it once Hazqeel has approved it.");
    setLines([]);
    form.reset();
  }

  return (
    <section aria-labelledby="guestbook-heading" className="section" id="guestbook">
      <div className="wrap guestbook">
        <div className="guestbook__wall">
          <h2 id="guestbook-heading">Leave a drawing</h2>
          <p>
            Draw a card and sign it. Every card goes to me first, and the good ones
            stay on this wall. One card a day each.
          </p>
          <ul className="notes">
            {mine.map(card => (
              <PinnedCard card={card} key={card.id} waiting />
            ))}
            {[...cards, bitCard].map(card => (
              <PinnedCard card={card} key={card.id} />
            ))}
          </ul>
        </div>

        <MacWindow className="signer" title="New card">
          <form
            method="post"
            onInput={() => phase !== "sending" && setStatus("")}
            onSubmit={sign}
          >
            <CardPad
              lines={lines}
              onChange={next => {
                setLines(next);
                if (phase !== "sending") {
                  setPhase("idle");
                  setStatus("");
                }
              }}
            />
            <div className="signer__fields">
              <div>
                <label htmlFor="card-name">Your name</label>
                <input
                  autoComplete="given-name"
                  id="card-name"
                  maxLength={30}
                  minLength={2}
                  name="signer"
                  required
                  type="text"
                />
              </div>
              <div>
                <label htmlFor="card-note">A few words, if you like</label>
                <input autoComplete="off" id="card-note" maxLength={60} name="note" type="text" />
              </div>
            </div>
            <div aria-hidden="true" className="trap">
              <label htmlFor="card-company">Company</label>
              <input autoComplete="off" id="card-company" name="company" tabIndex={-1} type="text" />
            </div>
            <div className="compose__foot">
              <button
                aria-disabled={phase === "sending"}
                className="btn btn--primary"
                disabled={!ready}
                type="submit"
              >
                {phase === "sending" ? "Sending" : "Sign the guestbook"}
              </button>
              <p className="compose__status" data-phase={phase} role="status">
                {status}
              </p>
            </div>
          </form>
        </MacWindow>
      </div>
    </section>
  );
}
