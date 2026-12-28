/** The window around Bit Run. The whole picture is one button: press to play, press to jump. */
import { useCallback, useEffect, useRef, useState } from "react";
import { BitRunner } from "@/lib/bitRun";
import { playHit, playJump, playSpark } from "@/lib/sfx";

const BEST = "bit-run-best";

function savedBest() {
  try {
    return Number(localStorage.getItem(BEST)) || 0;
  } catch {
    return 0;
  }
}

interface BitRunProps {
  /** False while the window is in the Dock or behind another one. */
  active: boolean;
  /** Changes when the terminal asks for a game. */
  startSignal: number;
  onPlaying: (playing: boolean, result?: { score: number; best: boolean }) => void;
}

export function BitRun({ active, startSignal, onPlaying }: BitRunProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const game = useRef<BitRunner | null>(null);
  const report = useRef(onPlaying);
  /** This press was a jump, so letting go must not start a new game. */
  const jumped = useRef(false);
  const endedAt = useRef(0);
  const [phase, setPhase] = useState<"ready" | "running" | "over">("ready");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);

  useEffect(() => {
    report.current = onPlaying;
  });

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    setBest(savedBest());
    const runner = new BitRunner(el, {
      onScore: setScore,
      onJump: playJump,
      onSpark: playSpark,
      onOver: final => {
        const previous = savedBest();
        const isBest = final > previous;
        if (isBest) {
          setBest(final);
          try {
            localStorage.setItem(BEST, String(final));
          } catch {
            // Blocked storage: the best score lasts until the page closes.
          }
        }
        playHit();
        endedAt.current = performance.now();
        setPhase("over");
        report.current(false, { score: final, best: isBest });
      },
    });
    game.current = runner;
    const repaint = () => runner.resize();
    const size = new ResizeObserver(repaint);
    size.observe(el);
    window.addEventListener("themechange", repaint);
    return () => {
      runner.pause();
      size.disconnect();
      window.removeEventListener("themechange", repaint);
    };
  }, []);

  const play = useCallback(() => {
    setScore(0);
    setPhase("running");
    report.current(true);
    game.current?.start();
    button.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (startSignal) play();
  }, [startSignal, play]);

  // Rest whenever nobody can see it.
  useEffect(() => {
    const runner = game.current;
    const el = canvas.current;
    if (!runner || !el || phase !== "running") return;
    let onScreen = true;
    const sync = () =>
      active && onScreen && !document.hidden ? runner.resume() : runner.pause();
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry?.isIntersecting ?? true;
      sync();
    });
    observer.observe(el);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [active, phase]);

  function press() {
    if (phase === "running") game.current?.press();
    // A last hurried jump must not skip past the score.
    else if (performance.now() - endedAt.current > 450) play();
  }
  const jumpKeys = [" ", "ArrowUp", "Enter"];

  return (
    <button
      aria-label={
        phase === "running"
          ? `Bit Run, score ${score}. Press to jump.`
          : "Play Bit Run: jump over the bugs"
      }
      className="game"
      data-phase={phase}
      onClick={() => {
        // Starting waits for the click, so swiping past the game does nothing.
        if (!jumped.current && phase !== "running") press();
        jumped.current = false;
      }}
      onContextMenu={event => event.preventDefault()}
      onKeyDown={event => {
        if (!jumpKeys.includes(event.key)) return;
        event.preventDefault();
        if (!event.repeat) press();
      }}
      onKeyUp={event => {
        if (!jumpKeys.includes(event.key)) return;
        event.preventDefault();
        game.current?.release();
      }}
      onPointerDown={event => {
        if (event.button !== 0) return;
        jumped.current = phase === "running";
        if (jumped.current) press();
      }}
      onPointerLeave={() => game.current?.release()}
      onPointerUp={() => game.current?.release()}
      ref={button}
      type="button"
    >
      <canvas aria-hidden="true" ref={canvas} />
      <span aria-hidden="true" className="game__score">
        {best > 0 ? <span>Best {best}</span> : null}
        {phase === "ready" ? null : <b>{score}</b>}
      </span>
      {phase === "running" ? null : (
        <span aria-hidden="true" className="game__card">
          <b>{phase === "over" ? "Caught by a bug" : "Bit Run"}</b>
          <span>{phase === "over" ? "Press to try again" : "Press to play, press to jump"}</span>
        </span>
      )}
    </button>
  );
}
