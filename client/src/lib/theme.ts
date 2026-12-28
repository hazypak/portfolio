/**
 * Theme state lives on <html data-theme>, set before paint by
 * /theme-init.js. Switching reveals the new theme as a circle growing from
 * the toggle; browsers without View Transitions, and visitors who prefer
 * reduced motion, get an instant swap.
 */
import { useSyncExternalStore } from "react";

export type Theme = "dark" | "light";

const THEME_COLORS: Record<Theme, string> = {
  dark: "#120f10",
  light: "#f5f3f4",
};

const readTheme = (): Theme =>
  document.documentElement.dataset.theme === "dark" ? "dark" : "light";

function subscribe(onChange: () => void) {
  window.addEventListener("themechange", onChange);
  return () => window.removeEventListener("themechange", onChange);
}

export const useTheme = () =>
  useSyncExternalStore(subscribe, readTheme, (): Theme => "light");

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", THEME_COLORS[theme]);
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // Private mode or blocked storage: the choice just won't persist.
  }
  window.dispatchEvent(new Event("themechange"));
}

export function toggleTheme(origin: HTMLElement): Theme {
  const next: Theme = readTheme() === "dark" ? "light" : "dark";
  if (
    !document.startViewTransition ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    applyTheme(next);
    return next;
  }

  const rect = origin.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  const transition = document.startViewTransition(() => applyTheme(next));
  // On a slow computer the page snapshot can take most of a second. Give up
  // on the animation then, so the switch never feels stuck.
  const giveUp = window.setTimeout(() => transition.skipTransition(), 250);
  transition.ready
    .then(() => {
      window.clearTimeout(giveUp);
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 480,
          easing: "cubic-bezier(0.23, 1, 0.32, 1)",
          pseudoElement: "::view-transition-new(root)",
        }
      );
    })
    .catch(() => undefined);
  return next;
}
