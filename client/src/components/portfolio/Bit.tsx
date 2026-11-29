/**
 * Bit, the site's pixel mascot: a small robot that perches on the About
 * window. Its eyes follow the pointer, it blinks, its antenna glows, it waves
 * when hovered and hops when clicked, saying one short line each time.
 * Drawn as a 16x16 pixel grid in SVG; motion stops under reduced motion.
 */
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { liveProjects } from "@/data/portfolio";

const LINES = [
  "Hi, I'm Bit. I live on this window.",
  `${liveProjects.length} sites are live right now.`,
  "Scroll down: the work windows fan out.",
  "This site runs on React and plain CSS 3D.",
  "Need something built? The terminal is at the bottom.",
] as const;

type Px = readonly [x: number, y: number, w: number, h: number];

const BODY: readonly Px[] = [
  [3, 3, 10, 1],
  [2, 4, 12, 7],
  [3, 11, 10, 1],
];
const LIGHT: readonly Px[] = [
  [3, 4, 3, 1],
  [2, 5, 1, 2],
];
const SHADE: readonly Px[] = [
  [13, 5, 1, 6],
  [3, 11, 10, 1],
];
const LEGS: readonly Px[] = [
  [4, 12, 2, 2],
  [10, 12, 2, 2],
];

function Pixels({ cells, className }: { cells: readonly Px[]; className: string }) {
  return (
    <g className={className}>
      {cells.map(([x, y, w, h]) => (
        <rect height={h} key={`${x}-${y}-${w}-${h}`} width={w} x={x} y={y} />
      ))}
    </g>
  );
}

export function Bit({ className = "" }: { className?: string }) {
  const reduceMotion = useReducedMotion() ?? false;
  const ref = useRef<HTMLButtonElement>(null);
  const [look, setLook] = useState<[number, number]>([0, 0]);
  const [blink, setBlink] = useState(false);
  const [waving, setWaving] = useState(false);
  const [hop, setHop] = useState(0);
  const [line, setLine] = useState<number | null>(null);
  const nextLine = useRef(0);
  const hideTimer = useRef(0);

  function say(i: number) {
    setLine(i);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setLine(null), 3400);
  }

  // Eyes follow a fine pointer, one pixel at most in each direction. Each axis
  // needs a clear lead to move and a clear return to come back (hysteresis),
  // so the eyes don't flicker when the pointer sits near a boundary.
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    let frame = 0;
    const onMove = (event: PointerEvent) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const box = ref.current?.getBoundingClientRect();
        if (!box) return;
        const dx = event.clientX - (box.left + box.width / 2);
        const dy = event.clientY - (box.top + box.height * 0.4);
        const dist = Math.hypot(dx, dy) || 1;
        const axis = (d: number, prev: number) => {
          const share = Math.abs(d) / dist;
          if (prev !== 0 && prev === Math.sign(d)) {
            return Math.abs(d) > 36 && share > 0.22 ? prev : 0;
          }
          return Math.abs(d) > 80 && share > 0.42 ? Math.sign(d) : 0;
        };
        setLook(prev => {
          const next: [number, number] = [axis(dx, prev[0]), axis(dy, prev[1])];
          return prev[0] === next[0] && prev[1] === next[1] ? prev : next;
        });
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  // Blink every few seconds.
  useEffect(() => {
    let timer = 0;
    const schedule = () => {
      timer = window.setTimeout(() => {
        setBlink(true);
        timer = window.setTimeout(() => {
          setBlink(false);
          schedule();
        }, 140);
      }, 2400 + Math.random() * 3200);
    };
    schedule();
    return () => window.clearTimeout(timer);
  }, []);

  // A short hello once the page has settled.
  useEffect(() => {
    const timer = window.setTimeout(() => say(0), 1600);
    nextLine.current = 1;
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(hideTimer.current);
    };
  }, []);

  const [lx, ly] = look;
  const eyeY = blink ? 7 : 6;
  const eyeH = blink ? 1 : 2;

  return (
    <div className={`bit ${className}`}>
      <div aria-live="polite" className="bit-bubble-slot">
        {/* One bubble: new lines replace the text in place, never stack. */}
        <AnimatePresence>
          {line !== null ? (
            <motion.p
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="bit-bubble"
              exit={{ opacity: 0, y: 4, scale: 0.96 }}
              initial={reduceMotion ? false : { opacity: 0, y: 6, scale: 0.94 }}
              key="bubble"
              transition={{ type: "spring", bounce: 0.25, duration: 0.4 }}
            >
              <motion.span
                animate={{ opacity: 1 }}
                className="block"
                initial={reduceMotion ? false : { opacity: 0 }}
                key={line}
                transition={{ duration: 0.18 }}
              >
                {LINES[line]}
              </motion.span>
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>

      <button
        aria-label="Bit, the site mascot. Press for a tip."
        className="bit-button"
        onBlur={() => setWaving(false)}
        onClick={() => {
          say(nextLine.current);
          nextLine.current = (nextLine.current + 1) % LINES.length;
          if (!reduceMotion) setHop(h => h + 1);
        }}
        onFocus={() => setWaving(true)}
        onPointerEnter={() => setWaving(true)}
        onPointerLeave={() => setWaving(false)}
        ref={ref}
        type="button"
      >
        <svg
          aria-hidden="true"
          className="bit-sprite"
          data-hopping={hop > 0 || undefined}
          key={hop}
          shapeRendering="crispEdges"
          viewBox="0 0 16 14"
        >
          <Pixels cells={LEGS} className="bit-leg" />
          <g className={reduceMotion ? "" : "bit-bob"}>
            <rect className="bit-bulb" height={2} width={2} x={7} y={0} />
            <rect className="bit-leg" height={1} width={2} x={7} y={2} />
            <Pixels cells={BODY} className="bit-body" />
            <Pixels cells={LIGHT} className="bit-light" />
            <Pixels cells={SHADE} className="bit-shade" />
            <rect className="bit-visor" height={4} width={8} x={4} y={5} />
            <g
              className="bit-eye"
              style={{ transform: `translate(${lx}px, ${ly}px)` }}
            >
              <rect height={eyeH} width={2} x={5} y={eyeY} />
              <rect height={eyeH} width={2} x={9} y={eyeY} />
            </g>
            <rect className="bit-body" height={2} width={1} x={1} y={7} />
            {waving ? (
              <g className="bit-body">
                <rect height={2} width={1} x={14} y={4} />
                <rect height={2} width={1} x={15} y={2} />
              </g>
            ) : (
              <rect className="bit-body" height={2} width={1} x={14} y={7} />
            )}
          </g>
        </svg>
      </button>
    </div>
  );
}
