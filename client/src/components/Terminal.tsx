/**
 * A small terminal that really answers: it lists and opens the sites, prints
 * this site's own security headers, switches the theme and starts the game.
 */
import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";
import {
  certificates,
  claudeBadges,
  liveProjects,
  mun,
  profile,
  specSheet,
} from "@/data/portfolio";
import { siteHeaders } from "@/data/siteHeaders";
import { describeSite, useSiteStatus } from "@/hooks/useSiteStatus";
import { playArches } from "@/lib/arches";
import { goToSite } from "@/lib/cascade";
import { hostname } from "@/lib/format";
import { toggleTheme } from "@/lib/theme";

interface Entry {
  id: number;
  command: string;
  output: ReactNode;
}

const HELP = [
  ["sites", "the live sites, press one to see it"],
  ["open <name>", "open a site in a new tab"],
  ["status", "are the sites up right now?"],
  ["about", "what I do and study"],
  ["studio", "Roblox games, effects, videos"],
  ["certs", "my certificates"],
  ["headers", "this site's security headers"],
  ["theme", "switch light and dark"],
  ["play", "help Bit jump over bugs"],
  ["chime", "ring the arches"],
  ["guestbook", "draw me a card"],
  ["contact", "write to me"],
  ["clear", "empty this window"],
] as const;

const CHIPS = ["help", "status", "headers", "play"] as const;

const Rows = ({ rows }: { rows: readonly (readonly [string, string])[] }) => (
  <dl className="term__rows">
    {rows.map(([key, value]) => (
      <div key={key}>
        <dt>{key}</dt>
        <dd>{value}</dd>
      </div>
    ))}
  </dl>
);

const Sites = () => (
  <ul className="term__sites">
    {liveProjects.map(site => (
      <li key={site.id}>
        <button onClick={() => goToSite(site.id)} type="button">
          <span>{site.short}</span>
          <span>{site.kind.replace(/, live as .*/, "")}</span>
        </button>
      </li>
    ))}
  </ul>
);

function StatusRows() {
  const status = useSiteStatus();
  return <Rows rows={liveProjects.map(site => [site.short!, describeSite(status, site.id)] as const)} />;
}

const FIRST: Entry = { id: 0, command: "sites", output: <Sites /> };

function jumpTo(id: string) {
  document.getElementById(id)?.scrollIntoView();
}

interface TerminalProps {
  /** A command sent from elsewhere on the page; `n` makes each one new. */
  request: { command: string; n: number } | null;
  onPlay: () => void;
}

export function Terminal({ request, onPlay }: TerminalProps) {
  const [entries, setEntries] = useState<readonly Entry[]>([FIRST]);
  const [value, setValue] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const past = useRef<string[]>([]);
  const back = useRef(0);
  const nextId = useRef(1);

  function answer(line: string): ReactNode {
    const [name = "", ...rest] = line.toLowerCase().split(/\s+/);
    const target = rest.join(" ");
    switch (name) {
      case "help":
        return <Rows rows={HELP} />;
      case "sites":
      case "ls":
        return <Sites />;
      case "open": {
        const site = liveProjects.find(
          p =>
            target.length > 1 &&
            `${p.short} ${p.title} ${hostname(p.href!)}`.toLowerCase().includes(target),
        );
        if (!site) return "Which one? Try: open virgo";
        window.open(site.href, "_blank", "noopener,noreferrer");
        return `Opening ${hostname(site.href!)} in a new tab.`;
      }
      case "status":
        return <StatusRows />;
      case "chime":
        playArches();
        return "Listen. You can press the arches yourself too.";
      case "studio":
      case "roblox":
        jumpTo("studio");
        return "Roblox games, game UI, visual effects and AI videos.";
      case "guestbook":
        jumpTo("guestbook");
        return "The paper is further down the page.";
      case "about":
      case "whoami":
        return (
          <Rows
            rows={[
              ["role", profile.role],
              ["based in", profile.location],
              ...specSheet.map(row => [row.label.toLowerCase(), row.value] as const),
            ]}
          />
        );
      case "certs":
        return (
          <Rows
            rows={[...certificates, ...claudeBadges].map(
              cert => [cert.title, cert.issuer] as const,
            )}
          />
        );
      case "mun":
        return `${mun.role}, ${mun.committee}, ${mun.conference}, ${mun.date}.`;
      case "headers":
      case "curl":
        return <Rows rows={siteHeaders} />;
      case "theme":
        return `Switched to ${toggleTheme(input.current ?? document.body)}.`;
      case "play":
        onPlay();
        return "Good luck. Space, or a press, makes Bit jump.";
      case "contact":
        jumpTo("contact");
        return "The message window is at the bottom of the page.";
      case "sudo":
        return "Nice try. Bit has been told.";
      default:
        return `Command not found: ${name}. Type help to see them all.`;
    }
  }

  function run(raw: string) {
    const line = raw.trim().slice(0, 80);
    if (!line) return;
    past.current.push(line);
    back.current = 0;
    if (line.toLowerCase() === "clear") return setEntries([]);
    const output = answer(line);
    setEntries(list => [...list.slice(-14), { id: nextId.current++, command: line, output }]);
  }

  const runRef = useRef(run);
  useEffect(() => {
    runRef.current = run;
  });
  useEffect(() => {
    if (request) runRef.current(request.command);
  }, [request]);

  // Show the start of the newest answer, scrolling this window only.
  useEffect(() => {
    const box = log.current;
    const last = box?.lastElementChild as HTMLElement | null;
    if (box && last && entries.length > 1) box.scrollTop = last.offsetTop - 14;
  }, [entries]);

  function submit(event: FormEvent) {
    event.preventDefault();
    run(value);
    setValue("");
  }

  function recall(event: React.KeyboardEvent) {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    const step = event.key === "ArrowUp" ? 1 : -1;
    back.current = Math.max(0, Math.min(past.current.length, back.current + step));
    setValue(back.current ? past.current.at(-back.current)! : "");
  }

  return (
    <div className="term">
      <div aria-label="Terminal output" className="term__log" ref={log} role="log" tabIndex={0}>
        {entries.map(entry => (
          <div className="term__entry" key={entry.id}>
            <p>
              <span className="term__prompt">$</span> {entry.command}
            </p>
            {typeof entry.output === "string" ? (
              <p className="term__text">{entry.output}</p>
            ) : (
              entry.output
            )}
          </div>
        ))}
      </div>
      <form className="term__line" method="post" onSubmit={submit}>
        <label className="term__prompt" htmlFor="term-input">
          <span aria-hidden="true">$</span>
          <span className="sr-only">Type a command</span>
        </label>
        <input
          autoCapitalize="none"
          autoComplete="off"
          enterKeyHint="go"
          id="term-input"
          maxLength={80}
          onChange={event => setValue(event.target.value)}
          onKeyDown={recall}
          placeholder="type help"
          ref={input}
          spellCheck={false}
          type="text"
          value={value}
        />
      </form>
      <div className="term__chips">
        {CHIPS.map(chip => (
          <button key={chip} onClick={() => run(chip)} type="button">
            {chip}
          </button>
        ))}
      </div>
    </div>
  );
}
