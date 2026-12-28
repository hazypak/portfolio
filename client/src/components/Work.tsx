/**
 * The five live sites as full-width windows. On a large screen each window
 * sticks under the one before it, so the title bars pile up like windows on
 * a desk. That is CSS `position: sticky` only: no scroll script.
 */
import { ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import { MacWindow } from "@/components/MacWindow";
import { SkeletonImg } from "@/components/SkeletonImg";
import { unbroken } from "@/components/unbroken";
import { liveProjects, type PortfolioProject } from "@/data/portfolio";
import { hostname } from "@/lib/format";

function Site({ project }: { project: PortfolioProject }) {
  const href = project.href!;
  return (
    <MacWindow
      accessory={
        <a
          aria-label={`Open ${hostname(href)} (new tab)`}
          className="window__open"
          href={href}
          rel="noopener noreferrer"
          target="_blank"
        >
          <ArrowUpRight aria-hidden="true" size={15} />
        </a>
      }
      title={hostname(href)}
    >
      <article aria-labelledby={`${project.id}-title`} className="site">
        <div className="site__text">
          <h3 id={`${project.id}-title`}>{project.title}</h3>
          <p className="site__summary">{unbroken(project.summary)}</p>
          <dl className="site__facts">
            <div>
              <dt>Kind</dt>
              <dd>{project.kind}</dd>
            </div>
            <div>
              <dt>My role</dt>
              <dd>{project.role}</dd>
            </div>
            {project.location ? (
              <div>
                <dt>Where</dt>
                <dd>{project.location}</dd>
              </div>
            ) : null}
            <div>
              <dt>Includes</dt>
              <dd>{unbroken(project.tags.join(", "))}</dd>
            </div>
          </dl>
          <a
            className="btn btn--primary site__visit"
            href={href}
            rel="noopener noreferrer"
            target="_blank"
          >
            Visit {project.short}
          </a>
        </div>
        <div className="site__shots">
          <SkeletonImg
            alt={`The ${project.title} home page on a computer`}
            className={`site__desktop ${project.centred ? "site__desktop--centred" : ""}`}
            height={1000}
            loading="lazy"
            sizes="(min-width: 1000px) 780px, 94vw"
            src={`/projects/${project.shot}-800.webp`}
            srcSet={`/projects/${project.shot}-800.webp 800w, /projects/${project.shot}.webp 1600w`}
            width={1600}
          />
          <span className="phone">
            <SkeletonImg
              alt={`The ${project.title} home page on a phone`}
              height={1125}
              loading="lazy"
              src={`/projects/${project.shot}-phone.webp`}
              width={520}
            />
          </span>
        </div>
      </article>
    </MacWindow>
  );
}

export function Work() {
  const listRef = useRef<HTMLOListElement>(null);

  /** Tabbing into a window that others cover scrolls back to where it is on top. */
  function uncover(event: React.FocusEvent<HTMLLIElement>, index: number) {
    const list = listRef.current;
    const item = event.currentTarget;
    const next = item.nextElementSibling;
    if (!list || !next || !event.target.matches(":focus-visible")) return;
    if (getComputedStyle(item).position !== "sticky") return;
    if (next.getBoundingClientRect().top > event.target.getBoundingClientRect().bottom)
      return;
    const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
    const top = list.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: top + index * (item.offsetHeight + gap) - parseFloat(getComputedStyle(item).top),
      behavior: "instant",
    });
  }

  return (
    <section aria-labelledby="work-heading" className="section work" id="work">
      <div className="wrap section__head">
        <h2 id="work-heading">Five sites you can open right now</h2>
        <p>
          Built and deployed by me. Two are for businesses, and three are products
          of my own.
        </p>
      </div>
      <ol className="wrap cascade" ref={listRef}>
        {liveProjects.map((project, i) => (
          <li
            key={project.id}
            onFocus={event => uncover(event, i)}
            style={{ "--i": i, "--back": liveProjects.length - 1 - i } as React.CSSProperties}
          >
            <Site project={project} />
          </li>
        ))}
      </ol>
    </section>
  );
}
