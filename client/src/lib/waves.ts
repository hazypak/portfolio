/**
 * The wallpaper is a stack of silk waves, and each one is a bell: the wide
 * pale ones at the back ring low, the deep ones at the front ring high.
 */
import { playBell } from "@/lib/sfx";

/** Crests in the wallpaper's own 1440x900 drawing, back to front. */
export const CRESTS = [
  "M0 730C560 800 640 110 1440 30",
  "M0 795C600 850 720 220 1440 140",
  "M0 850C660 890 800 330 1440 255",
  "M100 900C700 900 860 440 1440 370",
  "M380 900C820 890 960 545 1440 485",
  "M660 900C960 890 1090 655 1440 605",
  "M930 900C1120 890 1220 765 1440 725",
] as const;

/** Two octaves of a pentatonic scale: any two waves sound right together. */
const NOTES = [196, 220, 261.6, 293.7, 329.6, 392, 440] as const;

const waves = () => [...document.querySelectorAll<SVGPathElement>(".hero .wallpaper__wave")];

function ring(index: number, delay = 0) {
  playBell(NOTES[index]!, delay / 1000);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  // The pressed wave lifts, and the ones behind it follow, each a little less.
  const all = waves();
  for (let i = index; i >= Math.max(0, index - 3); i--) {
    const far = index - i;
    all[i]?.animate(
      {
        transform: ["none", `translateY(${far * 4 - 16}px)`, "none"],
        strokeWidth: ["1.5px", `${7 - far * 1.6}px`, "1.5px"],
      },
      { duration: 800, delay: delay + far * 80, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
    );
  }
}

/** Rings the frontmost wave under a point on the first screen. */
export function ringAt(x: number, y: number) {
  const all = waves();
  const matrix = all[0]?.ownerSVGElement?.getScreenCTM();
  if (!matrix) return;
  const point = new DOMPoint(x, y).matrixTransform(matrix.inverse());
  const index = all.findLastIndex(wave => wave.isPointInFill(point));
  if (index >= 0) ring(index);
}

export function playWaves() {
  [0, 2, 4, 6, 5, 3, 4].forEach((wave, i) => ring(wave, i * 170));
}
