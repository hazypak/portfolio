/** A frosted menu bar: his name, the sections, UAE time and the theme. */
import { Github, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { BrandMark } from "@/components/BrandMark";
import { profile } from "@/data/portfolio";
import { playThemeSwitch } from "@/lib/sfx";
import { toggleTheme, useTheme } from "@/lib/theme";

const links = [
  { href: "#work", label: "Work" },
  { href: "#systems", label: "Systems" },
  { href: "#experience", label: "Experience" },
  { href: "#credentials", label: "Certificates" },
] as const;

const uaeTime = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Dubai",
});

function Clock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () => setTime(uaeTime.format(new Date()));
    tick();
    const timer = window.setInterval(tick, 10_000);
    return () => window.clearInterval(timer);
  }, []);
  return <p className="header__clock">{time ? `${time} in the UAE` : ""}</p>;
}

function ThemeToggle() {
  const theme = useTheme();
  return (
    <button
      aria-checked={theme === "dark"}
      aria-label="Dark theme"
      className="theme-toggle"
      onClick={event => playThemeSwitch(toggleTheme(event.currentTarget) === "light")}
      role="switch"
      type="button"
    >
      <span aria-hidden="true" className="theme-toggle__knob" />
      <Sun aria-hidden="true" size={14} />
      <Moon aria-hidden="true" size={14} />
    </button>
  );
}

/** The section whose top has most recently passed under the header. */
function useCurrentSection() {
  const [current, setCurrent] = useState("");
  useEffect(() => {
    const sections = links.map(l => document.querySelector<HTMLElement>(l.href)!);
    const contact = document.querySelector("#contact");
    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries)
          if (entry.isIntersecting) setCurrent(`#${entry.target.id}`);
      },
      { rootMargin: "-30% 0px -65% 0px" }
    );
    for (const el of [document.querySelector("#top"), ...sections, contact])
      if (el) observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return current;
}

export function Header() {
  const current = useCurrentSection();
  return (
    <header className="header">
      <div className="header__inner">
        <a aria-label="Muhammad Hazqeel, back to the top" className="header__brand" href="#top">
          <BrandMark />
          <span>{profile.lastName}</span>
        </a>
        <nav aria-label="Sections" className="header__nav">
          {links.map(link => (
            <a
              aria-current={current === link.href ? "location" : undefined}
              href={link.href}
              key={link.href}
            >
              {link.label}
            </a>
          ))}
        </nav>
        <div className="header__right">
          <Clock />
          <a
            aria-label="GitHub profile (new tab)"
            className="icon-btn"
            href={profile.github}
            rel="noopener noreferrer"
            target="_blank"
          >
            <Github aria-hidden="true" size={17} strokeWidth={1.9} />
          </a>
          <ThemeToggle />
          <a className="btn btn--primary btn--small" href="#contact">
            Contact
          </a>
        </div>
      </div>
    </header>
  );
}
