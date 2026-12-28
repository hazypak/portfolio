/**
 * Bit, the site's pixel mascot. Its eyes follow the pointer, it blinks, waves
 * when hovered, and hops and says one short line when pressed. There is only
 * ever one bubble: a new line replaces the text in place.
 * Drawn on a 16x14 pixel grid; motion stops under reduced motion.
 */
import { useCallback, useEffect, useRef, useState } from "react";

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

/** Eyes that look one pixel towards a fine pointer. */
function useLook(ref: React.RefObject<HTMLElement | null>) {
  const [look, setLook] = useState<readonly [number, number]>([0, 0]);

  // Each axis needs a clear lead to move and a clear return to come back
  // (hysteresis), so the eyes don't flicker when the pointer sits on an edge.
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    let frame = 0;
    const onMove = (event: PointerEvent) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const box = ref.current?.getBoundingClientRect();
        if (!box || box.bottom < 0 || box.top > window.innerHeight) return;
        const dx = event.clientX - (box.left + box.width / 2);
        const dy = event.clientY - (box.top + box.height * 0.4);
        const dist = Math.hypot(dx, dy) || 1;
        const axis = (d: number, prev: number) => {
          const share = Math.abs(d) / dist;
          if (prev !== 0 && prev === Math.sign(d))
            return Math.abs(d) > 36 && share > 0.22 ? prev : 0;
          return Math.abs(d) > 80 && share > 0.42 ? Math.sign(d) : 0;
        };
        setLook(prev => {
          const next = [axis(dx, prev[0]), axis(dy, prev[1])] as const;
          return prev[0] === next[0] && prev[1] === next[1] ? prev : next;
        });
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, [ref]);

  return look;
}

function useBlink() {
  const [blink, setBlink] = useState(false);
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
  return blink;
}

interface BitProps {
  /** Lines said in turn, one per press. */
  lines: readonly string[];
  /** Said once by itself; pass a new string to say something new. */
  say?: string | null;
  className?: string;
}

export function Bit({ lines, say = null, className = "" }: BitProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const sprite = useRef<SVGSVGElement>(null);
  const look = useLook(ref);
  const blink = useBlink();
  const [waving, setWaving] = useState(false);
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const next = useRef(0);
  const hideTimer = useRef(0);

  const speak = useCallback((line: string) => {
    setText(line);
    setOpen(true);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setOpen(false), 3600);
  }, []);

  useEffect(() => () => window.clearTimeout(hideTimer.current), []);
  useEffect(() => {
    if (!say) return;
    const timer = window.setTimeout(() => speak(say), 350);
    return () => window.clearTimeout(timer);
  }, [say, speak]);

  function press() {
    speak(lines[next.current % lines.length]!);
    next.current += 1;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    sprite.current?.animate(
      { transform: ["translateY(0)", "translateY(-21px)", "translateY(0)"] },
      { duration: 420, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
    );
  }

  const eyeY = blink ? 7 : 6;
  const eyeH = blink ? 1 : 2;

  return (
    <div className={`bit ${className}`}>
      <p className="bit__bubble" data-open={open || undefined} role="status">
        {text}
      </p>
      <button
        aria-label="Bit, the site mascot. Press for a tip."
        className="bit__button"
        onBlur={() => setWaving(false)}
        onClick={press}
        onFocus={() => setWaving(true)}
        onPointerEnter={() => setWaving(true)}
        onPointerLeave={() => setWaving(false)}
        ref={ref}
        type="button"
      >
        <svg
          aria-hidden="true"
          className="bit__sprite"
          ref={sprite}
          shapeRendering="crispEdges"
          viewBox="0 0 16 14"
        >
          <Pixels cells={LEGS} className="bit__leg" />
          <g className="bit__bob">
            <rect className="bit__bulb" height={2} width={2} x={7} y={0} />
            <rect className="bit__leg" height={1} width={2} x={7} y={2} />
            <Pixels cells={BODY} className="bit__body" />
            <Pixels cells={LIGHT} className="bit__light" />
            <Pixels cells={SHADE} className="bit__shade" />
            <rect className="bit__visor" height={4} width={8} x={4} y={5} />
            <g
              className="bit__eye"
              style={{ transform: `translate(${look[0]}px, ${look[1]}px)` }}
            >
              <rect height={eyeH} width={2} x={5} y={eyeY} />
              <rect height={eyeH} width={2} x={9} y={eyeY} />
            </g>
            <rect className="bit__body" height={2} width={1} x={1} y={7} />
            {waving ? (
              <g className="bit__body">
                <rect height={2} width={1} x={14} y={4} />
                <rect height={2} width={1} x={15} y={2} />
              </g>
            ) : (
              <rect className="bit__body" height={2} width={1} x={14} y={7} />
            )}
          </g>
        </svg>
      </button>
    </div>
  );
}
