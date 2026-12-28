/**
 * The wallpaper's arches are a set of bells: press one and it rings, the wide
 * outer arches low and the small inner ones high.
 */
import { playBell } from "@/lib/sfx";

/** Radii in the wallpaper's own 1440x900 drawing, widest first. */
export const RADII = [820, 690, 565, 445, 330, 220, 120] as const;
export const CX = 1010;
export const SPRING = 800;

/** Two octaves of a pentatonic scale: any two arches sound right together. */
const NOTES = [196, 220, 261.6, 293.7, 329.6, 392, 440] as const;

const arches = () => document.querySelectorAll<SVGPathElement>(".hero .wallpaper__arch");

function ring(index: number, delay = 0) {
  playBell(NOTES[index]!, delay / 1000);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  // The pressed arch lights up, then the ones around it, wider and fainter.
  for (let i = index; i >= Math.max(0, index - 3); i--) {
    const far = index - i;
    arches()[i]?.animate(
      { strokeWidth: ["1.5px", `${9 - far * 2.2}px`, "1.5px"], fillOpacity: [1, 0.55 + far * 0.13, 1] },
      { duration: 700, delay: delay + far * 80, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
    );
  }
}

/** Rings the smallest arch under a point on the first screen. */
export function ringAt(x: number, y: number) {
  const matrix = arches()[0]?.ownerSVGElement?.getScreenCTM();
  if (!matrix) return;
  const p = new DOMPoint(x, y).matrixTransform(matrix.inverse());
  const reach = p.y > SPRING ? Math.abs(p.x - CX) : Math.hypot(p.x - CX, p.y - SPRING);
  const index = RADII.findLastIndex(r => reach <= r);
  if (index >= 0) ring(index);
}

export function playArches() {
  [0, 2, 4, 6, 5, 3, 4].forEach((arch, i) => ring(arch, i * 170));
}
