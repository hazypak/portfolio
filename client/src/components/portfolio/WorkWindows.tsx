/**
 * Selected work as macOS windows holding real screenshots of each live site.
 * They start as a cascaded stack, fan out as the page scrolls, then travel
 * Cover Flow style with a short dwell on each window. Pure CSS 3D: one rAF
 * loop writes transforms and only runs while the scroll target is moving.
 * The tabs and the caption link are the real, accessible controls; under
 * reduced motion the section is a plain switcher with no scroll coupling.
 */
import { ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { MacWindow } from "@/components/portfolio/MacWindow";
import { SkeletonImg } from "@/components/portfolio/SkeletonImg";
import { liveProjects } from "@/data/portfolio";

/** Share of the scroll spent fanning the stack out. */
const STACK_END = 0.16;
/** Exponential smoothing time constant for scroll-driven motion. */
const SMOOTHING_MS = 110;
/** Screenshot box: 16:10 image under a 36px title bar. */
const WINDOW_RATIO = 10 / 16;
const TITLEBAR = 36;
/** Extra height the cascaded stack needs, as a share of window width. */
const STACK_SPREAD = 0.1;

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/** Scroll progress to a continuous window index that pauses on each window. */
function indexFromProgress(p: number, n: number) {
  const raw = clamp((p - STACK_END) / (1 - STACK_END), 0, 1) * (n - 1);
  const k = Math.floor(raw);
  return Math.min(n - 1, k + smoothstep(0.2, 0.8, raw - k));
}

/** Where window i sits for a fan-out amount f (0 stacked, 1 fanned) and active index a. */
function pose(i: number, n: number, a: number, f: number, w: number) {
  const d = i - a;
  const ad = Math.abs(d);
  const flowX =
    Math.sign(d) * (ad <= 1 ? ad * 0.6 * w : 0.6 * w + (ad - 1) * 0.16 * w);
  const flowZ = -Math.min(ad, 3) * 0.32 * w;
  const flowRotate = clamp(-d * 42, -42, 42);
  const flowOpacity = ad > 2.4 ? Math.max(0, 1 - (ad - 2.4) * 2) : 1;

  // Cascaded stack: each window a step up and to the right, further back.
  const mid = (n - 1) / 2;
  const stackX = (i - mid) * 0.04 * w;
  const stackY = -(i - mid) * 0.02 * w;
  const stackZ = -i * 0.07 * w;

  const x = lerp(stackX, flowX, f);
  const y = lerp(stackY, 0, f);
  const z = lerp(stackZ, flowZ, f);
  return {
    transform: `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${(flowRotate * f).toFixed(2)}deg)`,
    opacity: lerp(1, flowOpacity, f),
    zIndex: 100 - Math.round(ad * 10),
  };
}

function hostname(href: string) {
  return new URL(href).hostname.replace(/^www\./, "");
}

function tabLabel(title: string) {
  return title.replace(/ Mobility Car Wash$/, "");
}

export default function WorkWindows() {
  const projects = liveProjects;
  const n = projects.length;
  const reduceMotion = useReducedMotion() ?? false;

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const windowRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const widthRef = useRef(720);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);
  const [width, setWidth] = useState(720);
  const tabsRef = useRef<HTMLDivElement>(null);

  function place(a: number, f: number) {
    windowRefs.current.forEach((el, i) => {
      if (!el) return;
      const p = pose(i, n, a, f, widthRef.current);
      el.style.transform = p.transform;
      el.style.opacity = String(p.opacity);
      el.style.zIndex = String(p.zIndex);
    });
    const nearest = Math.round(a);
    if (nearest !== activeRef.current) {
      activeRef.current = nearest;
      setActive(nearest);
    }
  }

  // Fit the window to the stage: wide on phones, about 60% on desktop.
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const fit = () => {
      const share = stage.clientWidth < 640 ? 0.84 : 0.58;
      const byHeight =
        (stage.clientHeight - 24 - TITLEBAR) / (WINDOW_RATIO + STACK_SPREAD);
      const w = Math.round(
        clamp(Math.min(stage.clientWidth * share, byHeight, 880), 240, 880)
      );
      widthRef.current = w;
      setWidth(w);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  // Scroll-driven motion.
  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (reduceMotion) {
      place(activeRef.current, 1);
      return;
    }

    const progress = () => {
      const rect = section.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      return travel > 0 ? clamp(-rect.top / travel, 0, 1) : 0;
    };

    let target = progress();
    let current = target;
    let frame = 0;
    let last = 0;

    const render = () =>
      place(indexFromProgress(current, n), smoothstep(0, STACK_END, current));

    const tick = (now: number) => {
      const dt = last ? now - last : 16;
      last = now;
      current += (target - current) * (1 - Math.exp(-dt / SMOOTHING_MS));
      if (Math.abs(target - current) < 0.0004) current = target;
      render();
      if (current === target) {
        frame = 0;
        last = 0;
      } else {
        frame = requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      target = progress();
      if (!frame) frame = requestAnimationFrame(tick);
    };

    render();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
    // place() only reads refs; width changes re-run to re-pose at the new size.
  }, [reduceMotion, width, n]);

  // Keep the active tab in view when the tab strip scrolls (phones).
  useEffect(() => {
    const strip = tabsRef.current;
    const tab = strip?.children[active] as HTMLElement | undefined;
    if (!strip || !tab || strip.scrollWidth <= strip.clientWidth) return;
    strip.scrollTo({
      left: tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [active, reduceMotion]);

  function goTo(i: number) {
    if (reduceMotion) {
      activeRef.current = i;
      setActive(i);
      place(i, 1);
      return;
    }
    const section = sectionRef.current;
    if (!section) return;
    const travel = section.offsetHeight - window.innerHeight;
    const p = STACK_END + (1 - STACK_END) * (n > 1 ? i / (n - 1) : 0);
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + p * travel + 1, behavior: "smooth" });
  }

  const project = projects[active];

  return (
    <section
      aria-labelledby="work-heading"
      className="relative"
      id="work"
      ref={sectionRef}
      style={reduceMotion ? undefined : { height: `${n * 70 + 60}vh` }}
    >
      <div
        className={`${reduceMotion ? "" : "sticky top-0"} flex h-[100svh] min-h-[620px] flex-col overflow-hidden pb-6 pt-20`}
      >
        <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
          <p className="pill">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-violet" />
            Selected work · {n} live sites
          </p>
          <h2 className="section-title mt-3" id="work-heading">
            Shipped and live
          </h2>
        </div>

        <div className="stack-stage relative w-full flex-1" ref={stageRef}>
          {projects.map((p, i) => (
            <a
              aria-hidden="true"
              className="stack-window"
              href={p.href}
              key={p.id}
              onClick={event => {
                if (i !== activeRef.current) {
                  event.preventDefault();
                  goTo(i);
                }
              }}
              ref={el => {
                windowRefs.current[i] = el;
              }}
              rel="noopener noreferrer"
              style={{ width }}
              tabIndex={-1}
              target="_blank"
            >
              <MacWindow title={p.href ? hostname(p.href) : p.title}>
                <SkeletonImg
                  alt=""
                  decoding="async"
                  height={750}
                  loading="lazy"
                  sizes={`${width}px`}
                  src={`/projects/${p.shot}-640.webp`}
                  srcSet={`/projects/${p.shot}-640.webp 640w, /projects/${p.shot}.webp 1200w`}
                  width={1200}
                />
              </MacWindow>
            </a>
          ))}
        </div>

        <div className="relative z-[200] mx-auto w-full max-w-[1200px] px-5 sm:px-8">
          <div
            className="relative mx-auto flex w-max max-w-full gap-1 overflow-x-auto rounded-full bg-sand p-1 [scrollbar-width:none]"
            ref={tabsRef}
          >
            {projects.map((p, i) => (
              <button
                aria-current={i === active}
                className="stack-tab shrink-0"
                key={p.id}
                onClick={() => goTo(i)}
                type="button"
              >
                {tabLabel(p.title)}
              </button>
            ))}
          </div>

          <div
            aria-live="polite"
            className="mx-auto mt-5 h-[8.5rem] max-w-2xl text-center"
          >
            <AnimatePresence initial={false} mode="wait">
              <motion.div
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                key={project.id}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="eyebrow">
                  {project.kind}
                  {project.location ? ` · ${project.location}` : ""}
                </p>
                <h3 className="card-title mt-1 text-xl sm:text-2xl">
                  {project.title}
                </h3>
                <p className="mx-auto mt-2 line-clamp-2 max-w-xl text-pretty text-sm leading-relaxed text-mist">
                  {project.summary}
                </p>
                {project.href ? (
                  <a
                    className="text-link mt-2 inline-flex items-center gap-1 text-sm font-medium"
                    href={project.href}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    Visit {hostname(project.href)}
                    <ArrowUpRight aria-hidden="true" size={14} />
                  </a>
                ) : null}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
