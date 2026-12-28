/**
 * The five live sites as full-width windows. On a large screen each window
 * sticks under the one before it, so the title bars pile up like windows on
 * a desk. That is CSS `position: sticky` only: no scroll script.
 */
import { ArrowUpRight } from "lucide-react";
import { MacWindow } from "@/components/MacWindow";
import { SkeletonImg } from "@/components/SkeletonImg";
import { unbroken } from "@/components/unbroken";
import { liveProjects, type PortfolioProject } from "@/data/portfolio";
import { type Status, describeAll, describeSite, useSiteStatus } from "@/hooks/useSiteStatus";
import { useInView } from "@/hooks/useInView";
import { pinnedTop } from "@/lib/cascade";
import { hostname } from "@/lib/format";

interface SiteProps {
  project: PortfolioProject;
  status: Status | null | undefined;
}

function Site({ project, status }: SiteProps) {
  const href = project.href!;
  // A full-page picture scrolls under the pointer, or by itself on a touch screen.
  const [shots, inView] = useInView<HTMLDivElement>();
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
            <div>
              <dt>Status</dt>
              <dd>{describeSite(status, project.id)}</dd>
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
        <div className="site__shots" data-run={inView || undefined} data-tall={project.tall ? "" : undefined} ref={shots}>
          {project.tall ? (
            <SkeletonImg
              alt={`The ${project.title} home page, from top to bottom`}
              height={project.tall}
              loading="lazy"
              sizes="(min-width: 1000px) 780px, 94vw"
              src={`/projects/${project.shot}-tall-800.webp`}
              srcSet={`/projects/${project.shot}-tall-800.webp 800w, /projects/${project.shot}-tall.webp 1200w`}
              width={1200}
            />
          ) : (
            <SkeletonImg
              alt={`The ${project.title} home page`}
              height={1000}
              loading="lazy"
              sizes="(min-width: 1000px) 780px, 94vw"
              src={`/projects/${project.shot}-800.webp`}
              srcSet={`/projects/${project.shot}-800.webp 800w, /projects/${project.shot}.webp 1600w`}
              width={1600}
            />
          )}
        </div>
      </article>
    </MacWindow>
  );
}

/** Tabbing into a window scrolls to where it is pinned and nothing covers it. */
function uncover(event: React.FocusEvent<HTMLLIElement>) {
  const item = event.currentTarget;
  if (!event.target.matches(":focus-visible")) return;
  if (getComputedStyle(item).position !== "sticky") return;
  const top = pinnedTop(item);
  // After the browser's own scroll to the focused element, which this replaces.
  requestAnimationFrame(() => window.scrollTo({ top, behavior: "instant" }));
}

export function Work() {
  const status = useSiteStatus();
  return (
    <section aria-labelledby="work-heading" className="section work" id="work">
      <div className="wrap section__head">
        <h2 id="work-heading">Five sites you can open right now</h2>
        <p>
          Built and deployed by me. Two are for businesses, and three are products
          of my own.
          {status ? ` ${describeAll(status)}` : null}
        </p>
      </div>
      <ol className="wrap cascade">
        {liveProjects.map((project, i) => (
          <li
            data-site={project.id}
            key={project.id}
            onFocus={uncover}
            style={{ "--i": i, "--back": liveProjects.length - 1 - i } as React.CSSProperties}
          >
            <Site project={project} status={status} />
          </li>
        ))}
      </ol>
    </section>
  );
}
