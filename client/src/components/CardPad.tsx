/** The sheet of paper: draw with a mouse, pen or finger in one of three inks. */
import { useRef, useState } from "react";
import { INKS, type Line, SHEET, linePath } from "@/lib/card";

/** Kept under the server's limits (see CARD in api/contact.ts). */
const MAX_LINES = 80;
const MAX_NUMBERS = 3900;

export function CardLines({ lines }: { lines: readonly Line[] }) {
  return lines.map((line, i) => (
    <path d={linePath(line)} key={i} stroke={INKS[line[0]!]?.color} />
  ));
}

interface CardPadProps {
  lines: readonly Line[];
  onChange: (lines: readonly Line[]) => void;
}

export function CardPad({ lines, onChange }: CardPadProps) {
  const [ink, setInk] = useState(0);
  const [current, setCurrent] = useState<Line | null>(null);
  const live = useRef<number[] | null>(null);
  const used = lines.reduce((n, line) => n + line.length, 0);
  const full = lines.length >= MAX_LINES || used >= MAX_NUMBERS - 10;

  function point(event: { clientX: number; clientY: number }, sheet: Element) {
    const box = sheet.getBoundingClientRect();
    const at = (v: number, start: number, size: number, max: number) =>
      Math.min(max, Math.max(0, Math.round(((v - start) / size) * max)));
    return [
      at(event.clientX, box.left, box.width, SHEET.width),
      at(event.clientY, box.top, box.height, SHEET.height),
    ] as const;
  }

  function begin(event: React.PointerEvent<SVGSVGElement>) {
    if (event.button !== 0 || !event.isPrimary || full) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    live.current = [ink, ...point(event, event.currentTarget)];
    setCurrent([...live.current, live.current[1]!, live.current[2]!]);
  }

  function draw(event: React.PointerEvent<SVGSVGElement>) {
    const line = live.current;
    if (!line) return;
    const events = event.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const e of events.length ? events : [event]) {
      const [x, y] = point(e, event.currentTarget);
      // Three units apart keeps the curve smooth and the card small.
      if (Math.hypot(x - line.at(-2)!, y - line.at(-1)!) >= 3 && used + line.length < MAX_NUMBERS)
        line.push(x, y);
    }
    if (line.length > 3) setCurrent([...line]);
  }

  function end() {
    const line = live.current;
    if (!line) return;
    live.current = null;
    setCurrent(null);
    // A tap leaves a dot.
    onChange([...lines, line.length > 3 ? line : [...line, line[1]!, line[2]!]]);
  }

  return (
    <div className="pad">
      <svg
        aria-label="Drawing area. If you can't draw here, a few words below are enough."
        className="ink pad__sheet"
        onLostPointerCapture={end}
        onPointerDown={begin}
        onPointerMove={draw}
        role="img"
        viewBox={`0 0 ${SHEET.width} ${SHEET.height}`}
      >
        <CardLines lines={current ? [...lines, current] : lines} />
      </svg>
      {lines.length || current ? null : <p className="pad__hint">Draw here</p>}
      <div className="pad__tools">
        <div aria-label="Ink" className="pad__inks" role="group">
          {INKS.map(({ name, color }, i) => (
            <button
              aria-label={`${name} ink`}
              aria-pressed={ink === i}
              key={name}
              onClick={() => setInk(i)}
              style={{ "--ink": color } as React.CSSProperties}
              type="button"
            />
          ))}
        </div>
        {full ? <p className="pad__full">The card is full.</p> : null}
        <button
          className="pad__action"
          disabled={!lines.length}
          onClick={() => onChange(lines.slice(0, -1))}
          type="button"
        >
          Undo
        </button>
        <button
          className="pad__action"
          disabled={!lines.length}
          onClick={() => onChange([])}
          type="button"
        >
          Clear
        </button>
      </div>
    </div>
  );
}
