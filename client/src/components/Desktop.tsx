/**
 * The first screen as a working desktop. Windows can be dragged by their
 * title bar, sent to the Dock and brought back; Bit hops to whichever window
 * is in front, and into the game while it is played. The sites themselves are
 * shown once, in the Work section; their Dock icons go there.
 * Phones show one window at a time, switched from the Dock.
 * The Dock buttons are the keyboard way to do everything a window can do.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { AboutCard } from "@/components/AboutCard";
import { AppIcon } from "@/components/AppIcon";
import { Bit } from "@/components/Bit";
import { BitRun } from "@/components/BitRun";
import { TrafficLights } from "@/components/MacWindow";
import { Terminal } from "@/components/Terminal";
import { liveProjects } from "@/data/portfolio";
import { goToSite } from "@/lib/cascade";
import { onTerminalRun } from "@/lib/terminalEvent";

const PHONE = "(max-width: 999px)";

const apps = [
  { id: "terminal", name: "Terminal", title: "hazqeel, zsh", says: "Type help, it really answers." },
  { id: "game", name: "Bit Run", title: "Bit Run", says: "Press play and I'll jump in." },
  { id: "about", name: "About Hazqeel", title: "About me", says: "This is the short version of him." },
] as const;

type AppId = (typeof apps)[number]["id"];

const LINES_DESKTOP = [
  "Drag a window by its title bar.",
  "Press an icon in the Dock and I'll hop over.",
  "Press the arches behind me. They ring.",
  "Fancy a game? Open Bit Run.",
  "Need something built? The form is at the bottom.",
];
const LINES_PHONE = [
  "Tap an icon and I'll hop over.",
  "Press the arches behind me. They ring.",
  "Fancy a game? Open Bit Run.",
  "Need something built? The form is at the bottom.",
];

/** Back to front; windows that aren't listed are in the Dock. */
const START: readonly AppId[] = ["terminal", "game", "about"];
const START_PHONE: readonly AppId[] = ["about", "game", "terminal"];

export function Desktop() {
  const deskRef = useRef<HTMLDivElement>(null);
  const windows = useRef(new Map<string, HTMLElement>());
  const icons = useRef(new Map<string, HTMLElement>());
  const [stack, setStack] = useState<readonly AppId[]>(START);
  const [phone, setPhone] = useState(false);
  const [say, setSay] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [startGame, setStartGame] = useState(0);
  const [request, setRequest] = useState<{ command: string; n: number } | null>(null);
  const front = stack.at(-1);

  useEffect(() => {
    const query = window.matchMedia(PHONE);
    const sync = () => {
      setPhone(query.matches);
      // A phone opens on the terminal rather than on the About card.
      if (query.matches) setStack(s => (s === START ? START_PHONE : s));
    };
    sync();
    query.addEventListener("change", sync);
    // On a first visit Bit greets once the startup screen has gone.
    const booting = document.documentElement.hasAttribute("data-boot");
    const hello = window.setTimeout(() => setSay("Hi, I'm Bit. I live here."), booting ? 2100 : 1200);
    return () => {
      query.removeEventListener("change", sync);
      window.clearTimeout(hello);
    };
  }, []);

  /** Points a window's closed position at its Dock icon. */
  const aimAtDock = useCallback((id: string) => {
    const win = windows.current.get(id);
    const icon = icons.current.get(id)?.getBoundingClientRect();
    const desk = deskRef.current?.getBoundingClientRect();
    if (!win || !icon || !desk) return;
    // Layout position, unaffected by the transform being transitioned.
    const x = win.offsetLeft + win.offsetWidth / 2;
    const y = win.offsetTop + win.offsetHeight / 2;
    win.style.setProperty("--dock-x", `${icon.left + icon.width / 2 - desk.left - x}px`);
    win.style.setProperty("--dock-y", `${icon.top + icon.height / 2 - desk.top - y}px`);
  }, []);

  function raise(id: AppId) {
    if (id === front) return;
    if (!stack.includes(id)) {
      const win = windows.current.get(id);
      if (win) {
        // Start the opening from the icon, wherever the Dock is now.
        win.style.transition = "none";
        aimAtDock(id);
        void win.offsetWidth;
        win.style.transition = "";
      }
    }
    setStack(s => [...s.filter(w => w !== id), id]);
    setSay(apps.find(a => a.id === id)?.says ?? null);
  }

  function putAway(id: AppId) {
    aimAtDock(id);
    const rest = stack.filter(w => w !== id);
    setStack(rest);
    setSay(rest.length ? null : "All tidy. Pick an icon to open a window.");
  }

  function startDrag(event: React.PointerEvent<HTMLElement>, id: AppId) {
    raise(id);
    const win = windows.current.get(id);
    const desk = deskRef.current;
    if (phone || event.button !== 0 || !win || !desk) return;
    const bar = event.currentTarget;
    const [x0 = 0, y0 = 0] = (win.style.translate || "0px 0px").split(" ").map(parseFloat);
    const start = { x: event.clientX, y: event.clientY };
    // Keep a grabbable piece of the title bar on the desk.
    const min = { x: 120 - win.offsetLeft - win.offsetWidth, y: 64 - win.offsetTop };
    const max = {
      x: desk.clientWidth - 120 - win.offsetLeft,
      y: desk.clientHeight - 130 - win.offsetTop,
    };
    const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

    bar.setPointerCapture(event.pointerId);
    win.dataset.dragging = "";
    const move = (e: PointerEvent) => {
      const x = clamp(x0 + e.clientX - start.x, min.x, max.x);
      const y = clamp(y0 + e.clientY - start.y, min.y, max.y);
      win.style.translate = `${x}px ${y}px`;
    };
    const end = () => {
      delete win.dataset.dragging;
      bar.removeEventListener("pointermove", move);
    };
    bar.addEventListener("pointermove", move);
    bar.addEventListener("lostpointercapture", end, { once: true });
  }

  function play() {
    raise("game");
    setStartGame(n => n + 1);
  }

  const raiseRef = useRef(raise);
  useEffect(() => {
    raiseRef.current = raise;
  });
  useEffect(
    () =>
      onTerminalRun(command => {
        raiseRef.current("terminal");
        setRequest(r => ({ command, n: (r?.n ?? 0) + 1 }));
      }),
    [],
  );

  // While the game is on, Bit is inside it.
  const bit = playing && front === "game" ? null : (
    <Bit lines={phone ? LINES_PHONE : LINES_DESKTOP} say={say} />
  );

  return (
    <div
      className="desk"
      data-start={stack === START || undefined}
      ref={deskRef}
    >
      <div className="desk__windows">
        {apps.map(({ id, name, title }) => {
          const open = stack.includes(id);
          const isFront = id === front;
          return (
            <div
              aria-label={name}
              className={`desk-window desk-window--${id}`}
              data-front={isFront || undefined}
              data-open={open || undefined}
              inert={!open || (phone && !isFront)}
              key={id}
              ref={el => {
                if (el) windows.current.set(id, el);
              }}
              role="group"
              style={{ zIndex: open ? stack.indexOf(id) + 1 : 0 }}
            >
              {isFront ? bit : null}
              <div className="window">
                <div
                  className="window__bar"
                  onPointerDown={event => startDrag(event, id)}
                >
                  <span
                    className="window__put-away"
                    onClick={() => putAway(id)}
                    onPointerDown={event => event.stopPropagation()}
                    title="Send to the Dock"
                  >
                    <TrafficLights />
                  </span>
                  <p className="window__title">{title}</p>
                </div>
                <div
                  onFocus={event => {
                    // Keyboard focus must not land on a window behind another.
                    if (event.target.matches(":focus-visible")) raise(id);
                  }}
                  onPointerDown={() => raise(id)}
                >
                  {id === "terminal" ? <Terminal onPlay={play} request={request} /> : null}
                  {id === "about" ? <AboutCard /> : null}
                  {id === "game" ? (
                    <BitRun
                      active={isFront}
                      onPlaying={(on, result) => {
                        setPlaying(on);
                        if (on) setSay(null);
                        if (result)
                          setSay(result.best ? `New best: ${result.score}!` : `${result.score} points. Once more?`);
                      }}
                      startSignal={startGame}
                    />
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="dock-area">
        {stack.length === 0 ? <div className="dock__bit">{bit}</div> : null}
        <ul aria-label="Dock" className="dock">
          {apps.map(({ id, name }) => {
            const open = stack.includes(id);
            return (
              <li key={id}>
                <button
                  aria-label={name}
                  aria-pressed={phone ? id === front : open}
                  className="dock__app"
                  data-current={id === front || undefined}
                  onClick={() =>
                    id === front && !phone ? putAway(id) : raise(id)
                  }
                  ref={el => {
                    if (el) icons.current.set(id, el);
                  }}
                  type="button"
                >
                  <AppIcon id={id} />
                  <span aria-hidden="true" className="dock__tip">
                    {name}
                  </span>
                </button>
              </li>
            );
          })}
          {liveProjects.map((site, i) => (
            <li className={`dock__site ${i === 0 ? "dock__site--first" : ""}`} key={site.id}>
              <a
                aria-label={`See ${site.short}`}
                className="dock__app"
                href="#work"
                onClick={event => {
                  event.preventDefault();
                  goToSite(site.id);
                }}
              >
                <AppIcon id={site.id} />
                <span aria-hidden="true" className="dock__tip">
                  {site.short}
                </span>
              </a>
            </li>
          ))}
          <li className="dock__mail">
            <a aria-label="Sign the guestbook" className="dock__app" href="#guestbook">
              <AppIcon id="guestbook" />
              <span aria-hidden="true" className="dock__tip">
                Sign the guestbook
              </span>
            </a>
          </li>
          <li>
            <a aria-label="Write to me" className="dock__app" href="#contact">
              <AppIcon id="mail" />
              <span aria-hidden="true" className="dock__tip">
                Write to me
              </span>
            </a>
          </li>
        </ul>
      </div>
    </div>
  );
}
