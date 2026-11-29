/** Translucent header: content scrolls under it; a hairline appears once the page moves. */
import { Github } from "lucide-react";
import { useEffect, useState } from "react";
import { BrandMark } from "@/components/portfolio/BrandMark";
import { ThemeToggle } from "@/components/portfolio/ThemeToggle";
import { profile } from "@/data/portfolio";

const links = [
  { href: "#work", label: "Work" },
  { href: "#experience", label: "Experience" },
  { href: "#credentials", label: "Credentials" },
] as const;

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header
      className={`site-header fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-300 ${scrolled ? "border-line" : "site-header--top border-transparent"}`}
    >
      <div className="mx-auto flex h-14 w-full max-w-[1200px] items-center justify-between gap-3 px-5 sm:px-8">
        <a
          aria-label="Muhammad Hazqeel Abdullah, back to top"
          className="flex min-w-0 items-center gap-2"
          href="#top"
        >
          <BrandMark className="h-7 w-7 shrink-0 text-frost" />
          <span className="truncate text-[0.95rem] font-semibold tracking-[-0.01em]">
            Hazqeel
          </span>
        </a>

        <nav aria-label="Sections" className="flex items-center gap-1 sm:gap-2">
          {links.map(link => (
            <a
              className="hidden rounded-full px-3 py-1.5 text-sm text-mist transition-colors hover:text-frost md:inline-flex"
              href={link.href}
              key={link.href}
            >
              {link.label}
            </a>
          ))}
          <ThemeToggle />
          <a
            aria-label="GitHub profile"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-mist transition-colors hover:text-frost"
            href={profile.github}
            rel="noopener noreferrer"
            target="_blank"
          >
            <Github aria-hidden="true" size={17} strokeWidth={1.8} />
          </a>
          <a
            className="btn btn-primary hidden min-h-8 px-3.5 text-[0.82rem] sm:inline-flex"
            href="#contact"
          >
            Contact
          </a>
        </nav>
      </div>
    </header>
  );
}
