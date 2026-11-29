/** Light/dark as a two-segment control, with a soft synthesized tick. */
import { Moon, Sun } from "lucide-react";
import { playThemeSwitch } from "@/lib/sfx";
import { useTheme } from "@/lib/theme";

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const isLight = theme === "light";

  return (
    <button
      aria-checked={!isLight}
      aria-label="Dark theme"
      className="theme-toggle"
      data-on={isLight}
      onClick={event => {
        const next = toggle(event.currentTarget);
        playThemeSwitch(next === "light");
      }}
      role="switch"
      title={isLight ? "Switch to dark theme" : "Switch to light theme"}
      type="button"
    >
      <span aria-hidden="true" className="theme-toggle__knob" />
      <Sun
        aria-hidden="true"
        className="theme-toggle__icon theme-toggle__icon--sun"
        size={14}
      />
      <Moon
        aria-hidden="true"
        className="theme-toggle__icon theme-toggle__icon--moon"
        size={14}
      />
    </button>
  );
}
