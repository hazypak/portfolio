/**
 * The section links. Hovering one opens a panel under it; moving to the next
 * link keeps the same panel, which changes size and place while the contents
 * slide past each other. By keyboard: arrow down opens, Escape closes.
 */
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AppIcon } from "@/components/AppIcon";
import { certificates, liveProjects, studio } from "@/data/portfolio";
import { goToSite } from "@/lib/cascade";

export const links = [
  { href: "#work", label: "Work" },
  { href: "#systems", label: "Systems" },
  { href: "#studio", label: "Studio" },
  { href: "#experience", label: "Model UN" },
  { href: "#credentials", label: "Certificates" },
  { href: "#guestbook", label: "Guestbook" },
] as const;

/** Goes to one window or panel in a stack. */
const toCard = (id: string) => (event: React.MouseEvent) => {
  event.preventDefault();
  goToSite(id);
};

const panes: readonly { href: string; wide?: boolean; items: ReactNode }[] = [
  {
    href: "#work",
    wide: true,
    items: liveProjects.map(site => (
      <a className="menu__item menu__item--icon" href="#work" key={site.id} onClick={toCard(site.id)}>
        <AppIcon id={site.id} />
        <span>
          <b>{site.short}</b>
          {site.kind.replace(/, live as .*/, "")}
        </span>
      </a>
    )),
  },
  {
    href: "#systems",
    items: [
      ["#agents", "Agent networks", "Local AI agents that share the work"],
      ["#pipelines", "Content pipelines", "Video made and posted on a schedule"],
      ["#this-site", "This site", "Its scores and its security"],
    ].map(([href, title, note]) => (
      <a className="menu__item" href={href} key={href}>
        <b>{title}</b>
        {note}
      </a>
    )),
  },
  {
    href: "#studio",
    items: studio.map(({ id, title }) => (
      <a className="menu__item menu__item--swatch" data-tone={id} href="#studio" key={id} onClick={toCard(id)}>
        <b>{title}</b>
      </a>
    )),
  },
  {
    href: "#credentials",
    wide: true,
    items: certificates.map(cert => (
      <a className="menu__item" href="#credentials" key={cert.id}>
        <img
          alt=""
          height={cert.imageHeight}
          src={cert.imageSmall}
          width={cert.imageWidth}
        />
        <b>{cert.title.replace("Oracle Cloud Infrastructure 2025 Certified ", "Oracle ")}</b>
        {cert.issuer}
      </a>
    )),
  },
];

const paneIndex = (href: string) => panes.findIndex(p => p.href === href);

export function NavMenu({ current }: { current: string }) {
  const nav = useRef<HTMLElement>(null);
  const closing = useRef(0);
  const focusFirst = useRef(false);
  const [open, setOpen] = useState(false);
  /** The pane last shown; -1 until the menu is first used, so nothing loads before. */
  const [shown, setShown] = useState(-1);
  /** Opening from closed: the panel appears in place instead of travelling there. */
  const [fresh, setFresh] = useState(true);
  const [box, setBox] = useState({ x: 0, w: 0, h: 0 });

  function show(href: string) {
    window.clearTimeout(closing.current);
    const index = paneIndex(href);
    if (index < 0) return setOpen(false);
    setFresh(!open);
    setShown(index);
    setOpen(true);
  }

  function hide(delay = 0) {
    window.clearTimeout(closing.current);
    closing.current = window.setTimeout(() => setOpen(false), delay);
  }

  useLayoutEffect(() => {
    const root = nav.current;
    if (!root || !open) return;
    const pane = root.querySelectorAll<HTMLElement>(".menu__pane")[shown]!;
    const link = root.querySelector<HTMLElement>(`[href="${panes[shown]!.href}"]`)!;
    const x = link.offsetLeft + link.offsetWidth / 2 - pane.offsetWidth / 2;
    setBox({ x: Math.max(0, x), w: pane.offsetWidth, h: pane.offsetHeight });
    if (focusFirst.current) pane.querySelector("a")?.focus();
    focusFirst.current = false;
  }, [open, shown]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const root = nav.current;
      if (root?.querySelector(".menu")?.contains(document.activeElement))
        root.querySelector<HTMLElement>(`[href="${panes[shown]!.href}"]`)?.focus();
      setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, shown]);

  return (
    <nav
      aria-label="Sections"
      className="header__nav"
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) hide();
      }}
      onPointerLeave={() => hide(140)}
      ref={nav}
    >
      {links.map(({ href, label }) => {
        const has = paneIndex(href) >= 0;
        return (
          <a
            aria-controls={has ? "nav-panel" : undefined}
            aria-current={current === href ? "location" : undefined}
            aria-expanded={has ? open && panes[shown]?.href === href : undefined}
            className="header__link"
            href={href}
            key={href}
            onClick={() => hide()}
            onKeyDown={event => {
              if (event.key !== "ArrowDown" || !has) return;
              event.preventDefault();
              focusFirst.current = true;
              show(href);
            }}
            onPointerEnter={event => event.pointerType === "mouse" && show(href)}
          >
            {label}
          </a>
        );
      })}
      <div
        className="menu"
        data-fresh={fresh || undefined}
        data-open={open || undefined}
        id="nav-panel"
        onClick={() => hide()}
        onPointerEnter={() => window.clearTimeout(closing.current)}
        style={{ "--x": `${box.x}px`, width: box.w, height: box.h } as React.CSSProperties}
      >
        {shown < 0
          ? null
          : panes.map((pane, i) => (
              <div
                className={`menu__pane${pane.wide ? " menu__pane--wide" : ""}`}
                data-side={i < shown ? "before" : i > shown ? "after" : undefined}
                inert={!open || i !== shown}
                key={pane.href}
              >
                {pane.items}
              </div>
            ))}
      </div>
    </nav>
  );
}
